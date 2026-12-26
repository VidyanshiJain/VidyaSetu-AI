import base64
import html
import io
import json
import os
import re
import time
import traceback
from dotenv import load_dotenv
from google import genai
from google.genai import types
from PIL import Image, ImageOps, ImageEnhance

try:
    import fitz  # PyMuPDF
except ImportError:
    fitz = None

load_dotenv()

GEMINI_REQUEST_TIMEOUT_MS = 100_000  # 100s hard HTTP timeout per attempt

try:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY was not found in your .env file.")
    client = genai.Client(
        api_key=api_key,
        http_options=types.HttpOptions(
            timeout=GEMINI_REQUEST_TIMEOUT_MS,
            retry_options=types.HttpRetryOptions(attempts=1),
        ),
    )
except Exception as e:
    print(f"Gemini Client setup error: {e}", flush=True)
    client = None


def test_gemini() -> str:
    try:
        if client is None:
            raise RuntimeError("Gemini client is not initialized. Check your .env API key.")
        response = client.models.generate_content(
            model="gemini-3.1-flash-lite",
            contents="Write a short welcome message for the VidyaSetu-AI app."
        )
        return response.text
    except Exception as e:
        print(f"test_gemini error: {e}", flush=True)
        return f"AI connection test failed: {str(e)}"


def _strip_code_fences(raw_text: str) -> str:
    try:
        if not raw_text:
            return ""
        cleaned = raw_text.strip()
        cleaned = re.sub(r"^```(?:html|json|svg)?\s*", "", cleaned, flags=re.IGNORECASE)
        cleaned = re.sub(r"\s*```$", "", cleaned)
        return cleaned.strip()
    except Exception as e:
        print(f"_strip_code_fences error: {e}", flush=True)
        return raw_text or ""


def _parse_json_safely(raw_text: str) -> dict:
    try:
        cleaned = _strip_code_fences(raw_text)
        if not cleaned:
            return {"content_html": "", "has_diagram": False, "diagrams": []}
        try:
            return json.loads(cleaned, strict=False)
        except json.JSONDecodeError:
            # Agar JSON ke aas-paas extra text ho toh sirf { ... } extract karein
            match = re.search(r"\{[\s\S]*\}", cleaned)
            if match:
                try:
                    return json.loads(match.group(0), strict=False)
                except json.JSONDecodeError:
                    pass

            # Truncated / malformed JSON fallback: regex se content_html nikal lein
            html_match = re.search(r'"content_html"\s*:\s*"((?:[^"\\]|\\.)*)', cleaned, flags=re.DOTALL)
            if html_match:
                extracted_html = (
                    html_match.group(1)
                    .replace('\\"', '"')
                    .replace("\\n", "\n")
                    .replace("\\t", "\t")
                    .replace("\\\\", "\\")
                )
                return {
                    "content_html": _strip_code_fences(extracted_html),
                    "has_diagram": False,
                    "diagrams": [],
                }

            return {
                "content_html": cleaned,
                "has_diagram": False,
                "diagrams": [],
            }
    except Exception as e:
        print(f"_parse_json_safely fallback error: {e}", flush=True)
        return {"content_html": raw_text or "", "has_diagram": False, "diagrams": []}


def _call_model_with_fallback(
    parts: list,
    models_to_try: list,
    thinking_budget: int,
    max_output_tokens: int,
    task_label: str,
    expect_json: bool = False,
    status_callback=None,
):
    if client is None:
        raise RuntimeError("Gemini client is not ready. Please check GEMINI_API_KEY in your .env file.")

    # Ensure no empty Part.from_bytes or empty strings
    clean_parts = [p for p in (parts or []) if p is not None and (not isinstance(p, str) or p.strip() != "")]
    if not clean_parts:
        raise ValueError(f"[{task_label}] Empty prompt/parts passed to Gemini.")

    def _notify(msg: str):
        if callable(status_callback):
            try:
                status_callback(msg)
            except Exception:
                pass

    last_error = None
    total_models = len(models_to_try or [])

    for model_idx, model_name in enumerate(models_to_try, start=1):
        use_thinking = thinking_budget is not None
        use_json_mime = bool(expect_json)
        transient_retried = False

        for attempt in range(1, 4):
            start = time.time()
            try:
                print(
                    f"[{task_label}] Attempt {attempt} with {model_name} "
                    f"(model {model_idx}/{total_models}, thinking={use_thinking}, json_mime={use_json_mime}, timeout_ms={GEMINI_REQUEST_TIMEOUT_MS})",
                    flush=True,
                )
                _notify(f"Waiting on {model_name}...")

                config_kwargs = {
                    "temperature": 0.2,
                    "max_output_tokens": max_output_tokens,
                    "http_options": types.HttpOptions(
                        timeout=GEMINI_REQUEST_TIMEOUT_MS,
                        retry_options=types.HttpRetryOptions(attempts=1),
                    ),
                }
                if use_thinking:
                    config_kwargs["thinking_config"] = types.ThinkingConfig(thinking_budget=thinking_budget)
                if use_json_mime:
                    config_kwargs["response_mime_type"] = "application/json"

                response = client.models.generate_content(
                    model=model_name,
                    contents=clean_parts,
                    config=types.GenerateContentConfig(**config_kwargs),
                )

                elapsed = round(time.time() - start, 2)
                usage = getattr(response, "usage_metadata", None)
                thought_tokens = getattr(usage, "thoughts_token_count", 0) or 0
                output_tokens = getattr(usage, "candidates_token_count", 0) or 0
                print(
                    f"[{task_label}] Success with {model_name} in {elapsed}s "
                    f"(thinking: {thought_tokens}, output: {output_tokens})",
                    flush=True,
                )
                return response.text
            except Exception as e:
                elapsed = round(time.time() - start, 2)
                err_str = str(e).upper()
                print(f"[{task_label}] {model_name} attempt {attempt} failed after {elapsed}s: {e}", flush=True)
                last_error = e

                is_bad_request = ("400" in err_str) or ("INVALID_ARGUMENT" in err_str)
                is_rate_or_busy = (
                    ("429" in err_str)
                    or ("RESOURCE_EXHAUSTED" in err_str)
                    or ("503" in err_str)
                    or ("UNAVAILABLE" in err_str)
                )
                is_timeout = (
                    ("TIMEOUT" in err_str)
                    or ("TIMED OUT" in err_str)
                    or ("DEADLINE_EXCEEDED" in err_str)
                )

                if is_bad_request:
                    if use_thinking:
                        use_thinking = False
                        continue
                    if use_json_mime:
                        use_json_mime = False
                        continue
                    break

                if is_timeout:
                    print(f"[{task_label}] {model_name} timed out after {elapsed}s — moving to fallback model.", flush=True)
                    _notify(f"{model_name} timed out — trying fallback model...")
                    break

                if is_rate_or_busy and not transient_retried:
                    transient_retried = True
                    print(f"[{task_label}] Rate limit / server busy — waiting 2.5s before retry...", flush=True)
                    _notify(f"Server busy on {model_name} — retrying...")
                    time.sleep(2.5)
                    continue

                if model_idx < total_models:
                    _notify(f"{model_name} failed — trying fallback model...")
                break

    raise last_error if last_error else RuntimeError(f"[{task_label}] All AI models failed.")


def _build_file_parts(files_data: list, prompt: str) -> list:
    if not files_data:
        raise ValueError("No files were uploaded.")
    parts = [
        types.Part.from_bytes(data=file_bytes, mime_type=mime_type)
        for file_bytes, mime_type in files_data
    ]
    parts.append(prompt)
    return parts


def get_pdf_info(file_bytes: bytes) -> dict:
    """Return total_pages and is_digital for an uploaded PDF in < 0.2s."""
    doc = None
    try:
        if fitz is None:
            raise RuntimeError("PyMuPDF (pymupdf) is not installed.")
        doc = fitz.open(stream=file_bytes, filetype="pdf")
        if doc.is_encrypted:
            raise ValueError("This PDF is password-protected. Please remove the password and upload again.")

        total_pages = doc.page_count
        sample_count = min(5, total_pages)
        total_chars = 0
        for idx in range(sample_count):
            page = doc.load_page(idx)
            total_chars += len(page.get_text("text").strip())

        avg_chars = (total_chars / sample_count) if sample_count > 0 else 0
        return {
            "total_pages": total_pages,
            "is_digital": avg_chars > 80,
        }
    except ValueError:
        raise
    except Exception as e:
        traceback.print_exc()
        raise ValueError(f"Error reading PDF: {str(e)}")
    finally:
        if doc is not None:
            doc.close()


def _point_in_any_bbox(cx: float, cy: float, bboxes: list) -> bool:
    try:
        for tx0, ty0, tx1, ty1 in bboxes:
            if (tx0 - 2) <= cx <= (tx1 + 2) and (ty0 - 2) <= cy <= (ty1 + 2):
                return True
        return False
    except Exception:
        return False


def _extract_digital_page_html(doc, page, page_num: int) -> tuple[str, int]:
    """Extract tables, structured text, and genuine embedded images locally in reading order."""
    elements = []
    img_count = 0
    table_bboxes = []

    try:
        # 1) Real HTML Tables (page.find_tables)
        try:
            tables_finder = page.find_tables()
            for tbl in getattr(tables_finder, "tables", []) or []:
                try:
                    bbox = getattr(tbl, "bbox", None)
                    rows = tbl.extract()
                    if not rows:
                        continue

                    non_empty = any(
                        any(str(cell or "").strip() for cell in row)
                        for row in rows
                    )
                    if not non_empty:
                        continue

                    if bbox and len(bbox) == 4:
                        table_bboxes.append(tuple(float(v) for v in bbox))

                    thead_cells = "".join(
                        f"<th>{html.escape(str(c or '').strip()).replace(chr(10), '<br/>')}</th>"
                        for c in rows[0]
                    )
                    tbody_rows = []
                    for r in rows[1:]:
                        tds = "".join(
                            f"<td>{html.escape(str(c or '').strip()).replace(chr(10), '<br/>')}</td>"
                            for c in r
                        )
                        tbody_rows.append(f"<tr>{tds}</tr>")

                    table_html = (
                        f'<table class="extracted-table">'
                        f"<thead><tr>{thead_cells}</tr></thead>"
                        f"<tbody>{''.join(tbody_rows)}</tbody>"
                        f"</table>"
                    )
                    y0 = float(bbox[1]) if bbox else 0.0
                    elements.append((y0, table_html))
                except Exception as tbl_err:
                    print(f"Table parse skipped on page {page_num}: {tbl_err}", flush=True)
        except Exception as finder_err:
            print(f"find_tables skipped on page {page_num}: {finder_err}", flush=True)

        # 2) Structured Text Blocks (skipping table regions & isolated footer page numbers)
        try:
            page_dict = page.get_text("dict")
            page_height = float(page.rect.height or 800)
            for block in page_dict.get("blocks", []):
                try:
                    if block.get("type") != 0:
                        continue
                    bx0, by0, bx1, by1 = block.get("bbox", (0, 0, 0, 0))
                    cx, cy = (bx0 + bx1) / 2.0, (by0 + by1) / 2.0
                    if _point_in_any_bbox(cx, cy, table_bboxes):
                        continue

                    max_size = 0.0
                    all_bold = True
                    plain_parts = []
                    html_parts = []

                    for line in block.get("lines", []):
                        line_spans = []
                        for span in line.get("spans", []):
                            stxt = span.get("text", "")
                            if not stxt:
                                continue
                            plain_parts.append(stxt)
                            ssize = float(span.get("size", 11))
                            sflags = int(span.get("flags", 0))
                            is_bold = bool(sflags & 16) or ("bold" in str(span.get("font", "")).lower())
                            if ssize > max_size:
                                max_size = ssize
                            if stxt.strip() and not is_bold:
                                all_bold = False
                            esc = html.escape(stxt)
                            line_spans.append(f"<strong>{esc}</strong>" if is_bold else esc)
                        if line_spans:
                            html_parts.append("".join(line_spans))

                    plain_text = " ".join("".join(plain_parts).split()).strip()
                    if not plain_text:
                        continue

                    if by0 > page_height * 0.88 and re.match(
                        r"^(?:page\s*)?\d{1,4}$", plain_text, flags=re.IGNORECASE
                    ):
                        continue

                    if max_size >= 15.0:
                        snippet = f"<h2>{html.escape(plain_text)}</h2>"
                    elif max_size >= 12.2 and all_bold:
                        snippet = f"<h3>{html.escape(plain_text)}</h3>"
                    else:
                        snippet = f"<p>{' '.join(html_parts)}</p>"

                    elements.append((float(by0), snippet))
                except Exception as blk_err:
                    print(f"Text block skipped on page {page_num}: {blk_err}", flush=True)
        except Exception as dict_err:
            print(f"get_text dict error on page {page_num}: {dict_err}", flush=True)

        # 3) Real Embedded Images & Logos (composite render for landscape slides / large overlays)
        try:
            seen_xrefs = set()
            page_w = float(page.rect.width or 1.0)
            page_h = float(page.rect.height or 1.0)
            is_landscape_page = page_w > page_h
            emitted_composite_slide = False

            for img_info in page.get_image_info(xrefs=True):
                try:
                    xref = img_info.get("xref", 0)
                    if not xref or xref in seen_xrefs:
                        continue
                    bbox = img_info.get("bbox", (0, 0, 0, 0))
                    bw = float(bbox[2] - bbox[0])
                    bh = float(bbox[3] - bbox[1])
                    if bw < 45 or bh < 45:
                        continue

                    seen_xrefs.add(xref)
                    data_url = None
                    is_wide_or_tall = (bw >= page_w * 0.50) or (bh >= page_h * 0.50)

                    # For landscape slides or large >=50% image layers, render the composite PDF page
                    # so overlaid slide text/shapes are never stripped or horizontally sliced
                    if is_landscape_page and is_wide_or_tall:
                        if emitted_composite_slide:
                            continue
                        emitted_composite_slide = True
                        try:
                            pix = page.get_pixmap(dpi=150, alpha=False)
                            png_bytes = pix.tobytes("png")
                            pix = None
                            b64 = base64.b64encode(png_bytes).decode("utf-8")
                            data_url = f"data:image/png;base64,{b64}"
                            fig_html = build_inline_diagram_html(data_url, f"Figure (Page {page_num})")
                            elements.append((0.0, fig_html))
                            img_count += 1
                            continue
                        except Exception as comp_err:
                            print(f"Composite slide render failed on page {page_num}: {comp_err}", flush=True)

                    # 1) Try direct doc.extract_image(xref) for small/sub-page portrait images
                    if not is_wide_or_tall:
                        try:
                            extracted = doc.extract_image(xref)
                            if extracted and extracted.get("image"):
                                pw = int(extracted.get("width", 0))
                                ph = int(extracted.get("height", 0))
                                if pw < 50 or ph < 50:
                                    continue
                                ext = str(extracted.get("ext", "png")).lower()
                                has_smask = bool(extracted.get("smask", 0))
                                if ext in ("png", "jpg", "jpeg", "webp", "gif") and not has_smask:
                                    mime = "image/jpeg" if ext in ("jpg", "jpeg") else f"image/{ext}"
                                    b64 = base64.b64encode(extracted["image"]).decode("utf-8")
                                    data_url = f"data:{mime};base64,{b64}"
                        except Exception as ext_err:
                            print(f"extract_image({xref}) fallback to clip on page {page_num}: {ext_err}", flush=True)

                    # 2) Fallback: clip-render exact bbox (full width if >=50% wide)
                    if not data_url:
                        try:
                            if bw >= page_w * 0.50:
                                clip_rect = fitz.Rect(0.0, max(0.0, float(bbox[1])), page_w, min(page_h, float(bbox[3])))
                            else:
                                clip_rect = fitz.Rect(bbox) & page.rect
                            if clip_rect.width >= 45 and clip_rect.height >= 45:
                                pix = page.get_pixmap(clip=clip_rect, dpi=150, alpha=False)
                                if pix.width >= 50 and pix.height >= 50:
                                    png_bytes = pix.tobytes("png")
                                    pix = None
                                    b64 = base64.b64encode(png_bytes).decode("utf-8")
                                    data_url = f"data:image/png;base64,{b64}"
                        except Exception as clip_err:
                            print(f"Clip render failed on page {page_num}: {clip_err}", flush=True)

                    # 3) If both failed for a valid-sized image/logo box, insert interactive placeholder
                    if data_url:
                        fig_html = build_inline_diagram_html(data_url, f"Figure (Page {page_num})")
                    else:
                        fig_html = build_placeholder_box_html(
                            f"Image / Logo (Page {page_num})",
                            "Auto-extraction failed — click Upload to add manually",
                        )

                    if fig_html:
                        elements.append((float(bbox[1]), fig_html))
                        img_count += 1
                except Exception as img_err:
                    print(f"Embedded image skipped on page {page_num}: {img_err}", flush=True)
        except Exception as imgs_err:
            print(f"get_image_info skipped on page {page_num}: {imgs_err}", flush=True)

        elements.sort(key=lambda x: x[0])
        return "\n".join(el[1] for el in elements), img_count
    except Exception as e:
        traceback.print_exc()
        return f"<p>{html.escape(page.get_text('text') or '')}</p>", 0


def extract_pdf_page_range(
    files_data: list,
    start_page: int = 1,
    end_page: int = 0,
) -> tuple[list, dict]:
    """Extract only [start_page, end_page] from PDFs using Smart Digital-vs-Scanned Fast Path."""
    try:
        if not files_data:
            raise ValueError("No files were uploaded.")

        items = []
        total_pages = 0
        has_pdf = False
        actual_start = 1
        actual_end = 0
        img_counter = 0

        for file_bytes, mime_type in files_data:
            is_pdf = (mime_type == "application/pdf") or bool(file_bytes and file_bytes[:4] == b"%PDF")

            if is_pdf:
                has_pdf = True
                if fitz is None:
                    raise RuntimeError(
                        "PyMuPDF (pymupdf) is not installed. Run '.venv\\Scripts\\python.exe -m pip install pymupdf' to read PDFs."
                    )

                doc = None
                try:
                    doc = fitz.open(stream=file_bytes, filetype="pdf")
                    if doc.is_encrypted:
                        raise ValueError(
                            "This PDF is password-protected. Please remove the password and upload again."
                        )

                    doc_total = doc.page_count
                    total_pages += doc_total

                    s_page = max(1, min(int(start_page or 1), doc_total))
                    if not end_page or int(end_page) <= 0:
                        e_page = doc_total
                    else:
                        e_page = max(s_page, min(int(end_page), doc_total))

                    actual_start = s_page
                    actual_end = e_page

                    for page_num in range(s_page, e_page + 1):
                        page = doc.load_page(page_num - 1)
                        raw_text = page.get_text("text").strip()

                        if len(raw_text) >= 60:
                            page_html, emb_count = _extract_digital_page_html(doc, page, page_num)
                            items.append({
                                "kind": "digital_html",
                                "page_num": page_num,
                                "html": page_html,
                                "image_count": emb_count,
                                "bytes": None,
                                "mime_type": None,
                            })
                        else:
                            from backend.media_service import render_pdf_page_adaptive
                            img_bytes, img_mime, img_w, img_h = render_pdf_page_adaptive(
                                page,
                                dpi=200,
                                max_edge_px=2048,
                                jpeg_quality=92,
                            )
                            items.append({
                                "kind": "image",
                                "page_num": page_num,
                                "html": "",
                                "image_count": 0,
                                "bytes": img_bytes,
                                "mime_type": img_mime,
                                "width": img_w,
                                "height": img_h,
                            })
                except ValueError:
                    raise
                except Exception as pdf_err:
                    raise ValueError(f"PDF file is corrupted or unreadable: {str(pdf_err)}")
                finally:
                    if doc is not None:
                        doc.close()
            elif mime_type and mime_type.startswith("image/"):
                total_pages += 1
                img_counter += 1
                actual_end = img_counter
                items.append({
                    "kind": "image",
                    "page_num": img_counter,
                    "html": "",
                    "image_count": 0,
                    "bytes": file_bytes,
                    "mime_type": mime_type,
                })

        meta = {
            "total_pages": total_pages,
            "processed_pages": len(items),
            "start_page": actual_start,
            "end_page": actual_end,
            "has_pdf": has_pdf,
        }
        return items, meta
    except Exception as e:
        traceback.print_exc()
        raise e


def _prepare_mindmap_inputs(
    files_data: list,
    start_page: int = 1,
    end_page: int = 0,
) -> tuple[list, dict]:
    """Prepare either fast digital text or up to 15 evenly-spaced rendered pages for Mindmap mode."""
    try:
        if not files_data:
            raise ValueError("No files were uploaded.")

        has_pdf = any(
            (mime == "application/pdf") or bool(b and b[:4] == b"%PDF")
            for b, mime in files_data
        )

        if not has_pdf:
            image_parts = [
                types.Part.from_bytes(data=b, mime_type=m)
                for b, m in files_data
                if m and m.startswith("image/")
            ]
            return image_parts, {
                "total_pages": len(image_parts),
                "processed_pages": len(image_parts),
                "was_sampled": False,
                "sample_notice": "",
            }

        if fitz is None:
            raise RuntimeError("PyMuPDF (pymupdf) is not installed.")

        all_text_chunks = []
        total_pages = 0
        range_pages = []  # (file_bytes, page_num)

        for file_bytes, mime_type in files_data:
            is_pdf = (mime_type == "application/pdf") or bool(file_bytes and file_bytes[:4] == b"%PDF")
            if not is_pdf:
                continue

            doc = None
            try:
                doc = fitz.open(stream=file_bytes, filetype="pdf")
                if doc.is_encrypted:
                    raise ValueError("Yeh PDF password-protected/encrypted hai. Pehle password hata kar upload karein.")

                doc_total = doc.page_count
                total_pages += doc_total
                s_page = max(1, min(int(start_page or 1), doc_total))
                e_page = doc_total if (not end_page or int(end_page) <= 0) else max(s_page, min(int(end_page), doc_total))

                for p_num in range(s_page, e_page + 1):
                    page = doc.load_page(p_num - 1)
                    txt = page.get_text("text").strip()
                    if txt:
                        all_text_chunks.append(f"[Page {p_num}]\n{txt}")
                    range_pages.append(p_num)
            finally:
                if doc is not None:
                    doc.close()

        combined_text = "\n\n".join(all_text_chunks)
        range_count = len(range_pages)

        # Digital PDF fast path: use selectable text directly (truncated safely at 80,000 chars)
        if len(combined_text) > 300 and (len(combined_text) / max(1, range_count)) > 60:
            safe_text = combined_text[:80000]
            return [safe_text], {
                "total_pages": total_pages,
                "processed_pages": range_count,
                "was_sampled": False,
                "sample_notice": "",
            }

        # Scanned/handwritten PDF path: render up to 15 evenly-spaced pages across [start_page, end_page]
        was_sampled = range_count > 15
        if was_sampled:
            sample_indices = sorted({round(i * (range_count - 1) / 14) for i in range(15)})
            selected_page_nums = {range_pages[idx] for idx in sample_indices}
        else:
            selected_page_nums = set(range_pages)

        rendered_parts = []
        for file_bytes, mime_type in files_data:
            is_pdf = (mime_type == "application/pdf") or bool(file_bytes and file_bytes[:4] == b"%PDF")
            if not is_pdf:
                if mime_type and mime_type.startswith("image/"):
                    rendered_parts.append(types.Part.from_bytes(data=file_bytes, mime_type=mime_type))
                continue

            doc = None
            try:
                doc = fitz.open(stream=file_bytes, filetype="pdf")
                doc_total = doc.page_count
                s_page = max(1, min(int(start_page or 1), doc_total))
                e_page = doc_total if (not end_page or int(end_page) <= 0) else max(s_page, min(int(end_page), doc_total))

                for p_num in range(s_page, e_page + 1):
                    if p_num in selected_page_nums:
                        page = doc.load_page(p_num - 1)
                        png_bytes = page.get_pixmap(dpi=150, alpha=False).tobytes("png")
                        rendered_parts.append(types.Part.from_bytes(data=png_bytes, mime_type="image/png"))
            finally:
                if doc is not None:
                    doc.close()

        sample_notice = (
            f"Note: Sampled 15 evenly-spaced pages out of {range_count} pages from the scanned PDF. "
            "Select a smaller chapter range (e.g., 15–20 pages) for deeper detail."
            if was_sampled
            else ""
        )
        return rendered_parts, {
            "total_pages": total_pages,
            "processed_pages": len(rendered_parts),
            "was_sampled": was_sampled,
            "sample_notice": sample_notice,
        }
    except Exception as e:
        traceback.print_exc()
        raise e


# ================= CALL 1: FAST TEXT NOTES + BOUNDING BOX DETECTION =================
DENSE_PAGE_TIMEOUT_MS = 55_000  # 55s per attempt for dense PDF/image pages
DENSE_PAGE_MAX_WALL_SECONDS = 120.0  # 120s total cap across fallback attempts per page/batch


def _get_image_dims_safe(img_bytes: bytes) -> tuple[int, int]:
    try:
        with Image.open(io.BytesIO(img_bytes)) as im:
            return im.size
    except Exception:
        return (0, 0)


def _call_extract_with_adaptive_retry(
    batch_files: list,
    prompt: str,
    models_to_try: list,
    task_label: str,
    page_label: str,
    cancel_check=None,
) -> tuple[str, list]:
    """
    Call Gemini for exact-word PDF/image extraction with:
    - 55s per-attempt timeout, thinking_budget=0 (safely skipped if model rejects), temperature=0.05
    - Max 1 compact-image retry on timeout/504/503/429, then fast model fallback
    - Total wall-clock cap of 120s per page/batch
    Returns (response_text, final_batch_files_used).
    """
    if client is None:
        raise RuntimeError("Gemini client is not ready. Please check GEMINI_API_KEY in your .env file.")

    from backend.media_service import make_compact_retry_image

    wall_start = time.time()
    current_files = list(batch_files)
    compact_applied = False
    last_error = None

    def _ensure_compact():
        nonlocal current_files, compact_applied
        if compact_applied:
            return
        compact_list = []
        for b, m in current_files:
            cb, cm, _, _ = make_compact_retry_image(b, max_edge_px=1550, jpeg_quality=82)
            compact_list.append((cb, cm))
        current_files = compact_list
        compact_applied = True

    for model_idx, model_name in enumerate(models_to_try, start=1):
        use_thinking = True
        use_json_mime = True
        compact_retried_this_model = False

        for attempt in range(1, 3):
            if callable(cancel_check) and cancel_check():
                raise RuntimeError("Extraction cancelled by user.")
            if (time.time() - wall_start) >= DENSE_PAGE_MAX_WALL_SECONDS:
                raise TimeoutError(f"{page_label} exceeded {int(DENSE_PAGE_MAX_WALL_SECONDS)}s total limit.")

            w, h = _get_image_dims_safe(current_files[0][0]) if current_files else (0, 0)
            kb = round(sum(len(b) for b, _ in current_files) / 1024.0, 1)
            parts = _build_file_parts(current_files, prompt)
            start = time.time()
            try:
                config_kwargs = {
                    "temperature": 0.05,
                    "max_output_tokens": 4096,
                    "http_options": types.HttpOptions(
                        timeout=DENSE_PAGE_TIMEOUT_MS,
                        retry_options=types.HttpRetryOptions(attempts=1),
                    ),
                }
                if use_thinking:
                    config_kwargs["thinking_config"] = types.ThinkingConfig(thinking_budget=0)
                if use_json_mime:
                    config_kwargs["response_mime_type"] = "application/json"

                response = client.models.generate_content(
                    model=model_name,
                    contents=parts,
                    config=types.GenerateContentConfig(**config_kwargs),
                )
                elapsed = round(time.time() - start, 2)
                print(
                    f"[extract] page={page_label} model={model_name} attempt={attempt} "
                    f"size={w}x{h} ({kb}KB) timeout=55s status=ok elapsed={elapsed}s",
                    flush=True,
                )
                return (response.text or ""), current_files
            except Exception as e:
                elapsed = round(time.time() - start, 2)
                err_str = str(e).upper()
                last_error = e
                print(
                    f"[extract] page={page_label} model={model_name} attempt={attempt} "
                    f"size={w}x{h} ({kb}KB) timeout=55s status=err elapsed={elapsed}s",
                    flush=True,
                )

                is_bad_request = ("400" in err_str) or ("INVALID_ARGUMENT" in err_str)
                is_auth_err = ("401" in err_str) or ("403" in err_str) or ("PERMISSION_DENIED" in err_str)
                is_timeout = (
                    ("TIMEOUT" in err_str)
                    or ("TIMED OUT" in err_str)
                    or ("DEADLINE_EXCEEDED" in err_str)
                    or ("504" in err_str)
                )
                is_transient = (
                    is_timeout
                    or ("429" in err_str)
                    or ("RESOURCE_EXHAUSTED" in err_str)
                    or ("503" in err_str)
                    or ("UNAVAILABLE" in err_str)
                )

                if is_auth_err:
                    raise e
                if is_bad_request:
                    if use_thinking:
                        use_thinking = False
                        continue
                    if use_json_mime:
                        use_json_mime = False
                        continue
                    break

                if is_transient and not compact_retried_this_model:
                    compact_retried_this_model = True
                    _ensure_compact()
                    if (time.time() - wall_start) + 1.5 < DENSE_PAGE_MAX_WALL_SECONDS:
                        if callable(cancel_check) and cancel_check():
                            raise RuntimeError("Extraction cancelled by user.")
                        time.sleep(1.5)
                        continue
                break

    raise last_error if last_error else RuntimeError(f"[{task_label}] All AI models failed.")


_MATRIX_CAPTION_RE = re.compile(r"\b(matrix|matrices|determinant)\b", re.IGNORECASE)
_GENUINE_FIGURE_KEYWORDS = (
    "diagram",
    "graph",
    "plot",
    "chart",
    "flowchart",
    "figure",
    "architecture",
    "tree",
    "circuit",
)


def is_false_positive_figure_caption(caption: str) -> bool:
    """Narrow matrix-only guard: skip only standalone matrix/determinant captions without diagram keywords."""
    try:
        clean = re.sub(r"^\(page\s*\d+\)\s*", "", str(caption or "").strip().lower())
        if not clean:
            return False
        if any(kw in clean for kw in _GENUINE_FIGURE_KEYWORDS):
            return False
        return bool(_MATRIX_CAPTION_RE.search(clean))
    except Exception:
        return False


def extract_text_notes(
    files_data: list,
    mode: str = "exact",
    start_page: int = 1,
    end_page: int = 0,
    cancel_check=None,
    failed_pages_out: list = None,
) -> dict:
    try:
        if mode == "exact":
            items, meta = extract_pdf_page_range(files_data, start_page=start_page, end_page=end_page)
            if not items:
                raise ValueError("Could not process any valid image or PDF page.")

            total_doc_pages = meta.get("total_pages", len(items))
            show_page_headers = total_doc_pages > 1 or len(items) > 1

            # Digital pages stay individual (0 API calls); Vision pages batch in groups of 2
            groups = []
            for item in items:
                if item["kind"] == "digital_html":
                    groups.append([item])
                elif groups and groups[-1][0]["kind"] == "image" and len(groups[-1]) < 2:
                    groups[-1].append(item)
                else:
                    groups.append([item])

            html_chunks = []
            total_diagrams_count = 0

            vision_prompt = (
                "Transcribe the EXACT text, headings, definitions, and formulas from these handwritten/PDF notes "
                "into clean HTML (<h1>, <h2>, <p>, <ul>, <li>, <strong>).\n"
                "ALSO detect any visual diagrams, sketches, graphs, circuits, cycles, or flowcharts on the uploaded image(s) "
                "(do NOT include plain text paragraphs or standalone equations as diagrams).\n"
                "Transcribe mathematical matrices and determinants directly as text/LaTeX instead of marking them as figures.\n"
                "CRITICAL INLINE PLACEMENT RULE: Whenever a diagram appears in the notes/PDF, assign it an integer \"id\" "
                "(0, 1, 2... matching its index in this batch's diagrams array) and insert the exact placeholder token "
                "[[DIAGRAM_0]], [[DIAGRAM_1]], etc. directly inside content_html at the exact position between paragraphs/headings "
                "where that diagram belongs on the page.\n"
                "Return STRICTLY valid JSON matching this exact schema:\n"
                "{\n"
                '  "content_html": "<clean HTML transcription with [[DIAGRAM_0]] tokens placed inline>",\n'
                '  "has_diagram": true or false,\n'
                '  "diagrams": [\n'
                "    {\n"
                '      "id": 0,\n'
                '      "image_index": 0,\n'
                '      "box_2d": [ymin, xmin, ymax, xmax],\n'
                '      "caption": "Short 2-5 word diagram label"\n'
                "    }\n"
                "  ]\n"
                "}\n"
                "RULES:\n"
                "- If there are no diagrams on the page(s), return \"has_diagram\": false and \"diagrams\": [].\n"
                "- Do NOT generate any <svg> or diagram code inside content_html.\n"
                "- Return ONLY raw JSON without markdown code fences."
            )

            for group in groups:
                if callable(cancel_check) and cancel_check():
                    raise RuntimeError("Extraction cancelled by user.")

                p_start = group[0]["page_num"]
                p_end = group[-1]["page_num"]
                page_label = f"Page {p_start}" if p_start == p_end else f"Pages {p_start}–{p_end}"

                try:
                    if group[0]["kind"] == "digital_html":
                        if show_page_headers:
                            html_chunks.append(f'<div class="page-divider"><span>{page_label}</span></div>')
                        html_chunks.append(group[0]["html"])
                        total_diagrams_count += int(group[0].get("image_count", 0))
                    else:
                        batch_files = [(it["bytes"], it["mime_type"]) for it in group]
                        raw_text, used_files = _call_extract_with_adaptive_retry(
                            batch_files=batch_files,
                            prompt=vision_prompt,
                            models_to_try=["gemini-3.1-flash-lite", "gemini-3.8-flash", "gemini-3.5-flash-lite"],
                            task_label=f"TEXT_EXACT_BBOX_{p_start}_{p_end}",
                            page_label=page_label,
                            cancel_check=cancel_check,
                        )
                        parsed = _parse_json_safely(raw_text)
                        if not isinstance(parsed, dict) or "content_html" not in parsed:
                            raise ValueError("Exact text extraction response is missing content_html.")

                        if show_page_headers:
                            html_chunks.append(f'<div class="page-divider"><span>{page_label}</span></div>')

                        batch_html = _strip_code_fences(str(parsed.get("content_html", "")))
                        batch_diagram_meta = []

                        batch_diagrams = parsed.get("diagrams", [])
                        if isinstance(batch_diagrams, list):
                            for fallback_idx, diag in enumerate(batch_diagrams):
                                if not isinstance(diag, dict):
                                    continue
                                local_idx = int(diag.get("image_index", 0))
                                if local_idx < 0 or local_idx >= len(group):
                                    continue
                                actual_page_num = group[local_idx]["page_num"]
                                raw_caption = str(diag.get("caption") or "Extracted Diagram").strip()
                                diag_id = diag.get("id")
                                if diag_id is None:
                                    diag_id = fallback_idx
                                if is_false_positive_figure_caption(raw_caption):
                                    print(f"[figure-filter] Skipped false-positive figure '{raw_caption}' on {page_label}", flush=True)
                                    batch_html = re.sub(
                                        rf"\[\[\s*DIAGRAM_{re.escape(str(diag_id))}\s*\]\]",
                                        "",
                                        batch_html,
                                        flags=re.IGNORECASE,
                                    )
                                    continue
                                caption = (
                                    f"(Page {actual_page_num}) {raw_caption}"
                                    if show_page_headers
                                    else raw_caption
                                )
                                batch_diagram_meta.append({
                                    "id": diag_id,
                                    "image_index": local_idx,
                                    "box_2d": diag.get("box_2d"),
                                    "caption": caption,
                                })

                        batch_cropped = crop_and_clean_diagrams(used_files, batch_diagram_meta)
                        total_diagrams_count += len(batch_cropped)
                        batch_html = inject_diagrams_inline(batch_html, batch_cropped, batch_diagram_meta)
                        html_chunks.append(batch_html)
                except Exception as batch_err:
                    if "cancelled" in str(batch_err).lower():
                        raise
                    print(f"Batch {page_label} failed: {batch_err}", flush=True)
                    if isinstance(failed_pages_out, list):
                        failed_pages_out.append({"page_label": page_label, "error": str(batch_err)})
                    html_chunks.append(
                        f'<div class="error-state" style="text-align:left;padding:12px 16px;background:#fef2f2;border:1px solid #fecaca;border-radius:10px;margin:10px 0;">'
                        f"<strong>{page_label} Error:</strong> {str(batch_err)}</div>"
                    )

            return {
                "content_html": "\n".join(html_chunks),
                "has_diagram": total_diagrams_count > 0,
                "diagrams": [],
                "diagram_count": total_diagrams_count,
                "meta": meta,
            }
        else:
            mm_parts, meta = _prepare_mindmap_inputs(files_data, start_page=start_page, end_page=end_page)
            prompt = (
                "Convert these notes into crisp, high-yield exam revision notes in clean HTML:\n"
                "- <h2>Core Summary</h2> (2 to 3 crisp sentences)\n"
                "- <h2>Key Concepts</h2> (bullet list with <strong>bold key terms</strong>)\n"
                "- <h2>Formulas & Quick Facts</h2> (only if formulas/dates/facts exist in the notes)\n"
                "STRICT RULE: Do NOT generate any <svg> or mindmap here (mindmap is handled separately). "
                "Return ONLY raw HTML without markdown code fences."
            )
            parts = mm_parts + [prompt]
            raw_text = _call_model_with_fallback(
                parts=parts,
                models_to_try=["gemini-3.1-flash-lite", "gemini-3.8-flash", "gemini-3.5-flash-lite"],
                thinking_budget=0,
                max_output_tokens=2000,
                task_label="TEXT_MINDMAP",
                expect_json=False,
            )
            return {
                "content_html": _strip_code_fences(raw_text),
                "has_diagram": True,
                "diagrams": [],
                "meta": meta,
            }
    except Exception as e:
        traceback.print_exc()
        raise e


# ================= FAST PILLOW AUTO-CROP & WHITEBOARD-CLEAN =================
def crop_and_clean_diagrams(files_data: list, diagrams_meta: list) -> list:
    cleaned_diagrams = []
    try:
        if not files_data or not diagrams_meta:
            return []

        for item in diagrams_meta:
            try:
                if not isinstance(item, dict):
                    continue

                img_idx = int(item.get("image_index", 0))
                if img_idx < 0 or img_idx >= len(files_data):
                    continue

                file_bytes, mime_type = files_data[img_idx]
                if not mime_type or not mime_type.startswith("image/"):
                    # PDF ya non-image file ko cleanly skip karein
                    continue

                caption_str = str(item.get("caption") or "Extracted Diagram")
                if is_false_positive_figure_caption(caption_str):
                    continue

                box_2d = item.get("box_2d")
                if not isinstance(box_2d, (list, tuple)) or len(box_2d) != 4:
                    continue

                ymin, xmin, ymax, xmax = [float(v) for v in box_2d]
                if ymin > ymax:
                    ymin, ymax = ymax, ymin
                if xmin > xmax:
                    xmin, xmax = xmax, xmin

                with Image.open(io.BytesIO(file_bytes)) as img:
                    img = ImageOps.exif_transpose(img)
                    img_w, img_h = img.size

                    span_y = ymax - ymin
                    span_x = xmax - xmin
                    is_landscape = img_w > img_h

                    # For landscape pages / slides or wide/tall figures (>= 50% of page),
                    # never horizontally slice — save full rendered page or preserve full width
                    if is_landscape or span_x >= 500.0 or span_y >= 500.0:
                        if is_landscape or (span_x >= 500.0 and span_y >= 500.0):
                            left, top, right, bottom = 0, 0, img_w, img_h
                        else:
                            # Portrait page with wide horizontal diagram: keep full horizontal width + 7% vertical pad
                            left, right = 0, img_w
                            pad_y = int(img_h * 0.07)
                            top = max(0, int((ymin / 1000.0) * img_h) - pad_y)
                            bottom = min(img_h, int((ymax / 1000.0) * img_h) + pad_y)
                    else:
                        top = int((ymin / 1000.0) * img_h)
                        left = int((xmin / 1000.0) * img_w)
                        bottom = int((ymax / 1000.0) * img_h)
                        right = int((xmax / 1000.0) * img_w)

                        # 7% clamped padding on all 4 sides for sub-page portrait diagrams
                        pad_x = int(img_w * 0.07)
                        pad_y = int(img_h * 0.07)

                        left = max(0, left - pad_x)
                        top = max(0, top - pad_y)
                        right = min(img_w, right + pad_x)
                        bottom = min(img_h, bottom + pad_y)

                        # Fall back to full page width whenever horizontal margins look tight
                        if left < int(img_w * 0.08) or right > int(img_w * 0.92):
                            left, right = 0, img_w

                    if (right - left) < 25 or (bottom - top) < 25:
                        left, top, right, bottom = 0, 0, img_w, img_h

                    cropped = img.crop((left, top, right, bottom)).convert("RGB")

                    # Whiteboard-Clean filter: crisp near-white paper + sharp pen ink
                    cropped = ImageOps.autocontrast(cropped, cutoff=2)
                    cropped = ImageEnhance.Brightness(cropped).enhance(1.10)
                    cropped = ImageEnhance.Contrast(cropped).enhance(1.35)

                    buf = io.BytesIO()
                    cropped.save(buf, format="PNG")
                    b64_str = base64.b64encode(buf.getvalue()).decode("utf-8")

                    caption = str(item.get("caption") or "Extracted Diagram").strip()
                    cleaned_diagrams.append({
                        "id": item.get("id"),
                        "image_data_url": f"data:image/png;base64,{b64_str}",
                        "caption": caption,
                    })
            except Exception as crop_err:
                print(f"Single diagram crop skipped due to error: {crop_err}", flush=True)
                continue

        return cleaned_diagrams
    except Exception as e:
        print(f"crop_and_clean_diagrams error: {e}", flush=True)
        traceback.print_exc()
        return cleaned_diagrams


def build_inline_diagram_html(image_data_url: str, caption: str) -> str:
    """Build a self-contained non-editable HTML figure card for an inline cropped diagram."""
    try:
        escaped_caption = html.escape(str(caption or "Extracted Diagram"), quote=True)
        safe_url = html.escape(str(image_data_url or ""), quote=True)
        return (
            f'<figure class="inline-diagram-card" contenteditable="false">\n'
            f'  <div class="inline-diagram-header">\n'
            f'    <span class="inline-diagram-caption">{escaped_caption}</span>\n'
            f'    <button type="button" class="inline-diagram-download-btn" data-caption="{escaped_caption}">⬇ Download PNG</button>\n'
            f'  </div>\n'
            f'  <img src="{safe_url}" alt="{escaped_caption}" class="inline-diagram-img" />\n'
            f'</figure>'
        )
    except Exception as e:
        print(f"build_inline_diagram_html error: {e}", flush=True)
        return ""


def build_placeholder_box_html(
    label: str = "Logo / Image Placeholder",
    reason: str = "Could not extract visual",
) -> str:
    """Build a clean non-editable interactive placeholder card when visual extraction fails."""
    try:
        escaped_label = html.escape(str(label or "Logo / Image Placeholder"), quote=True)
        escaped_reason = html.escape(str(reason or "Could not extract visual"), quote=True)
        return (
            f'<figure class="inline-placeholder-card" contenteditable="false">\n'
            f'  <div class="inline-placeholder-body">\n'
            f'    <span class="placeholder-icon">🖼️</span>\n'
            f'    <strong class="placeholder-title">{escaped_label}</strong>\n'
            f'    <span class="placeholder-sub">{escaped_reason}</span>\n'
            f'    <div class="placeholder-actions">\n'
            f'      <button type="button" class="placeholder-replace-btn">⬆ Upload Image</button>\n'
            f'      <button type="button" class="placeholder-remove-btn" title="Remove placeholder">✕ Remove</button>\n'
            f'    </div>\n'
            f'  </div>\n'
            f'</figure>'
        )
    except Exception as e:
        print(f"build_placeholder_box_html error: {e}", flush=True)
        return ""


def inject_diagrams_inline(
    content_html: str,
    cropped_diagrams: list,
    expected_diagrams_meta: list = None,
) -> str:
    """Replace [[DIAGRAM_{id}]] tokens inline with <figure> cards or placeholder boxes on crop failure."""
    try:
        result_html = str(content_html or "")
        unplaced_cards = []
        caption_by_id = {}

        for meta_item in expected_diagrams_meta or []:
            if isinstance(meta_item, dict) and meta_item.get("id") is not None:
                caption_by_id[str(meta_item["id"])] = str(meta_item.get("caption") or "Diagram / Logo Placeholder")

        for diag in cropped_diagrams or []:
            try:
                card_html = build_inline_diagram_html(
                    diag.get("image_data_url", ""),
                    diag.get("caption", "Extracted Diagram"),
                )
                if not card_html:
                    continue

                diag_id = diag.get("id")
                if diag_id is not None:
                    token_pattern = (
                        rf"<p[^>]*>\s*\[\[DIAGRAM_{re.escape(str(diag_id))}\]\]\s*</p>"
                        rf"|\[\[DIAGRAM_{re.escape(str(diag_id))}\]\]"
                    )
                    if re.search(token_pattern, result_html):
                        result_html = re.sub(token_pattern, lambda _m: card_html, result_html)
                    else:
                        unplaced_cards.append(card_html)
                else:
                    unplaced_cards.append(card_html)
            except Exception as item_err:
                print(f"inject_diagrams_inline item error: {item_err}", flush=True)
                continue

        # Replace any remaining [[DIAGRAM_{id}]] tokens (whose crop failed) with an interactive placeholder box
        result_html = re.sub(
            r"<p[^>]*>\s*\[\[DIAGRAM_([^\]]+)\]\]\s*</p>|\[\[DIAGRAM_([^\]]+)\]\]",
            lambda m: _replace_failed_token_groups(m, caption_by_id),
            result_html,
        )

        if unplaced_cards:
            result_html = result_html + "\n" + "\n".join(unplaced_cards)

        return result_html
    except Exception as e:
        print(f"inject_diagrams_inline error: {e}", flush=True)
        traceback.print_exc()
        return content_html or ""


def _replace_failed_token_groups(match_obj, caption_by_id: dict) -> str:
    try:
        tok_id = match_obj.group(1) or match_obj.group(2) or ""
        cap = caption_by_id.get(tok_id, "Diagram / Logo Placeholder")
        return build_placeholder_box_html(cap, "Auto-crop unavailable")
    except Exception:
        return build_placeholder_box_html("Diagram / Logo Placeholder", "Auto-crop unavailable")


# ================= CALL 2A: FAST MINDMAP JSON =================
def generate_mindmap_json(
    files_data: list,
    start_page: int = 1,
    end_page: int = 0,
) -> dict:
    try:
        prompt = (
            "Analyze these notes and generate a clean, structured Mindmap as a single JSON object.\n"
            "Return STRICTLY valid JSON matching this exact schema:\n"
            "{\n"
            '  "center": "Main Topic Title (2-4 words)",\n'
            '  "subtitle": "Short core idea (3-6 words)",\n'
            '  "badge": "CORE CONCEPT",\n'
            '  "icon": "🧠",\n'
            '  "branches": [\n'
            "    {\n"
            '      "title": "Branch Heading (2-4 words)",\n'
            '      "tag": "Short Pill Tag (1-2 words)",\n'
            '      "icon": "⚡",\n'
            '      "points": ["Short crisp point 1", "Short crisp point 2", "Short crisp point 3"]\n'
            "    }\n"
            "  ]\n"
            "}\n"
            "RULES:\n"
            "- Include 4 or 6 branches (even number looks best symmetrically, minimum 4).\n"
            "- Keep each branch to 2-4 crisp bullet points (max 6-8 words per point).\n"
            "- Pick meaningful emojis for icon fields (e.g., 💡, ⚡, ⚙️, 🧪, 📌, 🔍, 📈, 🧬).\n"
            "- Return ONLY raw JSON, no markdown fences."
        )

        mm_parts, meta = _prepare_mindmap_inputs(files_data, start_page=start_page, end_page=end_page)
        parts = mm_parts + [prompt]
        raw_text = _call_model_with_fallback(
            parts=parts,
            models_to_try=["gemini-3.1-flash-lite", "gemini-3.8-flash", "gemini-3.5-flash-lite"],
            thinking_budget=0,
            max_output_tokens=1400,
            task_label="MINDMAP_JSON",
            expect_json=True,
        )
        parsed = _parse_json_safely(raw_text)

        if not isinstance(parsed, dict) or not parsed.get("branches"):
            raise ValueError("Mindmap JSON is missing branches.")
        if meta.get("was_sampled"):
            parsed["_sample_notice"] = meta.get("sample_notice", "")
        return parsed
    except Exception as e:
        traceback.print_exc()
        raise e



# ================= PHASE 6: ACTIVE REVISION TOOLKIT GENERATORS =================
REVISION_MODELS = ["gemini-3.1-flash-lite", "gemini-3.8-flash", "gemini-3.5-flash-lite"]
GEMINI_REVISION_TIMEOUT_MS = 90_000


def _extract_clean_note_text(note_html: str, max_chars: int = 45000) -> tuple[str, bool]:
    """Strip HTML tags/scripts/styles/images into clean readable text; balance-sample if > max_chars."""
    try:
        raw = str(note_html or "")
        if not raw.strip():
            return "", False

        # Remove <script>, <style>, <noscript>, <svg>, and <img> tags (avoid huge base64 strings)
        cleaned = re.sub(r"<(script|style|noscript|svg)\b[^>]*>[\s\S]*?</\1>", " ", raw, flags=re.IGNORECASE)
        cleaned = re.sub(r"<img\b[^>]*>", " ", cleaned, flags=re.IGNORECASE)

        # Preserve structural breaks for headings, paragraphs, list items, and table rows/cells
        cleaned = re.sub(r"<(?:br|hr)\s*/?>", "\n", cleaned, flags=re.IGNORECASE)
        cleaned = re.sub(r"</(?:h[1-6]|p|div|li|tr|figure|blockquote)>", "\n", cleaned, flags=re.IGNORECASE)
        cleaned = re.sub(r"<(?:td|th)\b[^>]*>", " | ", cleaned, flags=re.IGNORECASE)
        cleaned = re.sub(r"<li\b[^>]*>", "• ", cleaned, flags=re.IGNORECASE)

        # Strip remaining tags and unescape entities
        cleaned = re.sub(r"<[^>]+>", "", cleaned)
        cleaned = html.unescape(cleaned)

        # Normalize excessive blank lines/spaces while preserving line structure
        lines = [re.sub(r"[ \t]+", " ", ln).strip() for ln in cleaned.splitlines()]
        non_empty = [ln for ln in lines if ln]
        plain_text = "\n".join(non_empty).strip()

        if len(plain_text) <= max_chars:
            return plain_text, False

        # Balanced representative sample: beginning (~40%), middle (~30%), end (~30%)
        head_len = int(max_chars * 0.4)
        mid_len = int(max_chars * 0.3)
        tail_len = max_chars - head_len - mid_len
        mid_start = max(head_len, (len(plain_text) // 2) - (mid_len // 2))

        sampled = (
            plain_text[:head_len].rstrip()
            + "\n\n[... middle section sampled ...]\n\n"
            + plain_text[mid_start : mid_start + mid_len].strip()
            + "\n\n[... concluding section ...]\n\n"
            + plain_text[-tail_len:].lstrip()
        )
        return sampled, True
    except Exception as e:
        print(f"_extract_clean_note_text error: {e}", flush=True)
        fallback = re.sub(r"<[^>]+>", " ", str(note_html or "")).strip()
        return fallback[:max_chars], len(fallback) > max_chars


def _sanitize_cheatsheet_html(raw_html: str) -> str:
    """Strip unsafe tags, event handlers, and outer <html>/<body> wrappers from Cheat Sheet HTML."""
    try:
        cleaned = _strip_code_fences(raw_html or "")
        cleaned = re.sub(r"</?(?:html|head|body|!DOCTYPE)[^>]*>", "", cleaned, flags=re.IGNORECASE)
        cleaned = re.sub(r"<(script|iframe|object|embed|style|link|meta)\b[^>]*>[\s\S]*?</\1>", "", cleaned, flags=re.IGNORECASE)
        cleaned = re.sub(r"<(script|iframe|object|embed|link|meta)\b[^>]*/?>", "", cleaned, flags=re.IGNORECASE)
        cleaned = re.sub(r"\s+on[a-z]+\s*=\s*(?:\"[^\"]*\"|'[^']*'|[^\s>]+)", "", cleaned, flags=re.IGNORECASE)
        cleaned = re.sub(r"(href|src)\s*=\s*([\"'])\s*javascript:[^\"']*\2", r"\1=\2#\2", cleaned, flags=re.IGNORECASE)
        return cleaned.strip()
    except Exception as e:
        print(f"_sanitize_cheatsheet_html error: {e}", flush=True)
        return f"<p>{html.escape(str(raw_html or ''))}</p>"


def _call_revision_gemini(
    prompt: str,
    task_label: str,
    max_output_tokens: int = 3200,
    expect_json: bool = False,
) -> str:
    """Call Gemini with explicit 90s timeout and max 1 transient retry per model for Phase 6 tools."""
    if client is None:
        raise RuntimeError("Gemini client is not ready. Please check GEMINI_API_KEY in your .env file.")

    last_error = None
    for model_name in REVISION_MODELS:
        use_json_mime = bool(expect_json)
        transient_retried = False

        for attempt in range(1, 3):
            start = time.time()
            try:
                print(f"[{task_label}] Attempt {attempt} with {model_name} (timeout_ms={GEMINI_REVISION_TIMEOUT_MS})", flush=True)
                config_kwargs = {
                    "temperature": 0.2,
                    "max_output_tokens": max_output_tokens,
                    "http_options": types.HttpOptions(
                        timeout=GEMINI_REVISION_TIMEOUT_MS,
                        retry_options=types.HttpRetryOptions(attempts=1),
                    ),
                }
                if use_json_mime:
                    config_kwargs["response_mime_type"] = "application/json"

                response = client.models.generate_content(
                    model=model_name,
                    contents=[prompt],
                    config=types.GenerateContentConfig(**config_kwargs),
                )
                elapsed = round(time.time() - start, 2)
                print(f"[{task_label}] Success with {model_name} in {elapsed}s", flush=True)
                return response.text or ""
            except Exception as e:
                elapsed = round(time.time() - start, 2)
                err_str = str(e).upper()
                print(f"[{task_label}] {model_name} attempt {attempt} failed after {elapsed}s: {e}", flush=True)
                last_error = e

                if ("400" in err_str or "INVALID_ARGUMENT" in err_str) and use_json_mime:
                    use_json_mime = False
                    continue

                if any(k in err_str for k in ("TIMEOUT", "TIMED OUT", "DEADLINE_EXCEEDED")):
                    break

                if any(k in err_str for k in ("429", "RESOURCE_EXHAUSTED", "503", "UNAVAILABLE")) and not transient_retried:
                    transient_retried = True
                    time.sleep(2.0)
                    continue

                break

    raise last_error if last_error else RuntimeError(f"[{task_label}] All revision models failed.")


def generate_flashcards_from_note(note_title: str, note_html: str, count: int = 12) -> dict:
    """Generate grounded flashcards strictly from saved note content."""
    try:
        safe_count = max(5, min(int(count or 12), 30))
        plain_text, truncated = _extract_clean_note_text(note_html, max_chars=45000)
        if not plain_text:
            raise ValueError("This note has no text content to generate flashcards from.")

        prompt = (
            f"Note Title: {note_title or 'Study Note'}\n"
            f"Create exactly {safe_count} ATOMIC RAPID-RECALL FLASHCARDS STRICTLY from the provided note content below.\n"
            "STRICT GROUNDING RULE: Do NOT invent facts, formulas, or definitions outside the provided note.\n"
            "FLASHCARD FORMAT RULES:\n"
            "- Front: Short rapid-recall cue (a single term, acronym, formula name, date, symbol, or 3–8 word prompt).\n"
            "- Back: Crisp, punchy answer (1–2 concise lines max — exact definition, formula, or value).\n"
            "- AVOID long essay-style 'Explain how...' or multi-part 'Compare...' questions (those belong in Recall Q&A, NOT flashcards).\n"
            "Return STRICTLY valid JSON as a JSON array matching this schema (no markdown code fences):\n"
            "[\n"
            "  {\n"
            '    "front": "Short term, symbol, or 3-8 word cue",\n'
            '    "back": "1-2 line exact definition, formula, or value",\n'
            '    "hint": "Optional 2-5 word memory clue (empty string if none)",\n'
            '    "difficulty": "easy | medium | hard"\n'
            "  }\n"
            "]\n\n"
            f"NOTE CONTENT:\n{plain_text}"
        )

        raw_text = _call_revision_gemini(
            prompt=prompt,
            task_label="PHASE6_FLASHCARDS",
            max_output_tokens=3600,
            expect_json=True,
        )
        cleaned = _strip_code_fences(raw_text)
        try:
            parsed = json.loads(cleaned, strict=False)
        except json.JSONDecodeError:
            match = re.search(r"\[[\s\S]*\]", cleaned)
            if not match:
                raise ValueError("AI did not return valid Flashcards JSON. Please try again.")
            parsed = json.loads(match.group(0), strict=False)

        if isinstance(parsed, dict) and isinstance(parsed.get("cards"), list):
            parsed = parsed["cards"]
        if not isinstance(parsed, list) or not parsed:
            raise ValueError("Generated flashcards list was empty.")

        cards = []
        for item in parsed[:safe_count]:
            if not isinstance(item, dict):
                continue
            front = str(item.get("front") or "").strip()
            back = str(item.get("back") or "").strip()
            if not front or not back:
                continue
            hint = str(item.get("hint") or "").strip()
            diff = str(item.get("difficulty") or "medium").strip().lower()
            if diff not in {"easy", "medium", "hard"}:
                diff = "medium"
            cards.append({"front": front, "back": back, "hint": hint, "difficulty": diff})

        if not cards:
            raise ValueError("Could not parse any valid flashcards.")

        return {"cards": cards, "truncated_input": truncated}
    except Exception as e:
        traceback.print_exc()
        raise e


def generate_cheatsheet_from_note(note_title: str, note_html: str) -> dict:
    """Generate a crisp semantic-HTML Quick Revision Cheat Sheet strictly from saved note content."""
    try:
        plain_text, truncated = _extract_clean_note_text(note_html, max_chars=45000)
        if not plain_text:
            raise ValueError("This note has no text content to generate a Cheat Sheet from.")

        prompt = (
            f"Note Title: {note_title or 'Study Note'}\n"
            "Create a crisp, scannable Quick Revision Cheat Sheet STRICTLY from the provided note content below.\n"
            "STRICT GROUNDING RULE: Do NOT invent facts, formulas, or examples outside the provided note.\n"
            "Structure into clean semantic HTML (NO <html>, <body>, <script>, or <style> tags; NO markdown code fences):\n"
            "- <h2>Key Definitions</h2> (concise bullet list with <strong>term</strong>: definition)\n"
            "- <h2>Formulas, Numbers & Rules</h2> (include ONLY if formulas/numbers/rules exist in the note)\n"
            "- <h2>Core Concepts & Mechanisms</h2> (crisp structured bullets)\n"
            "- <h2>Key Comparisons</h2> (use <table class=\"extracted-table\"> ONLY if comparisons exist in the note)\n"
            "- <h2>Quick Exam Takeaways</h2> (3 to 6 high-yield bullets from the note)\n\n"
            f"NOTE CONTENT:\n{plain_text}"
        )

        raw_html = _call_revision_gemini(
            prompt=prompt,
            task_label="PHASE6_CHEATSHEET",
            max_output_tokens=3600,
            expect_json=False,
        )
        sanitized = _sanitize_cheatsheet_html(raw_html)
        if not sanitized:
            raise ValueError("Could not generate Cheat Sheet.")

        return {"html_content": sanitized, "truncated_input": truncated}
    except Exception as e:
        traceback.print_exc()
        raise e


def generate_recall_qa_from_note(note_title: str, note_html: str, count: int = 10) -> dict:
    """Generate viva / short-answer active recall questions strictly from saved note content."""
    try:
        safe_count = max(5, min(int(count or 10), 20))
        plain_text, truncated = _extract_clean_note_text(note_html, max_chars=45000)
        if not plain_text:
            raise ValueError("This note has no text content to generate Recall Q&A from.")

        prompt = (
            f"Note Title: {note_title or 'Study Note'}\n"
            f"Create {safe_count} CONCEPTUAL, VIVA, AND SHORT-ANSWER EXAM QUESTIONS STRICTLY from the provided note content below.\n"
            "STRICT GROUNDING RULE: Do NOT invent facts outside the provided note.\n"
            "RECALL Q&A FORMAT RULES:\n"
            "- Focus on WHY, HOW, cause-and-effect, trade-offs, comparisons, failure cases, and step-by-step mechanisms.\n"
            "- Provide structured 3–5 line or concise bulleted exam-ready answers.\n"
            "- EXPLICITLY AVOID trivial single-word definition prompts ('What is X? -> X is...').\n"
            "Return STRICTLY valid JSON as a JSON array matching this schema (no markdown code fences):\n"
            "[\n"
            "  {\n"
            '    "question": "Conceptual viva/short-answer question (Why / How / Compare / Trade-off)",\n'
            '    "answer": "Structured 3-5 line or concise bulleted answer from the note",\n'
            '    "topic_tag": "Short 1-3 word topic label",\n'
            '    "difficulty": "easy | medium | hard"\n'
            "  }\n"
            "]\n\n"
            f"NOTE CONTENT:\n{plain_text}"
        )

        raw_text = _call_revision_gemini(
            prompt=prompt,
            task_label="PHASE6_RECALL_QA",
            max_output_tokens=3600,
            expect_json=True,
        )
        cleaned = _strip_code_fences(raw_text)
        try:
            parsed = json.loads(cleaned, strict=False)
        except json.JSONDecodeError:
            match = re.search(r"\[[\s\S]*\]", cleaned)
            if not match:
                raise ValueError("AI did not return valid Recall Q&A JSON. Please try again.")
            parsed = json.loads(match.group(0), strict=False)

        if isinstance(parsed, dict) and isinstance(parsed.get("questions"), list):
            parsed = parsed["questions"]
        if not isinstance(parsed, list) or not parsed:
            raise ValueError("Generated Recall Q&A list was empty.")

        questions = []
        for item in parsed[:safe_count]:
            if not isinstance(item, dict):
                continue
            q_text = str(item.get("question") or "").strip()
            a_text = str(item.get("answer") or "").strip()
            if not q_text or not a_text:
                continue
            topic = str(item.get("topic_tag") or "").strip()
            diff = str(item.get("difficulty") or "medium").strip().lower()
            if diff not in {"easy", "medium", "hard"}:
                diff = "medium"
            questions.append({"question": q_text, "answer": a_text, "topic_tag": topic, "difficulty": diff})

        if not questions:
            raise ValueError("Could not parse any valid Recall Q&A items.")

        return {"questions": questions, "truncated_input": truncated}
    except Exception as e:
        traceback.print_exc()
        raise e



def _normalize_mindmap_tree(raw_node, fallback_title: str = "Main Topic", depth: int = 0) -> dict:
    """Recursively normalize hierarchical mindmap nodes to {title, children} (max depth 3)."""
    try:
        if isinstance(raw_node, str):
            return {"title": raw_node.strip() or fallback_title, "children": []}
        if not isinstance(raw_node, dict):
            return {"title": fallback_title, "children": []}

        title = str(raw_node.get("title") or raw_node.get("center") or fallback_title).strip() or fallback_title
        if depth >= 3:
            return {"title": title, "children": []}

        raw_children = raw_node.get("children")
        if not isinstance(raw_children, list):
            raw_children = raw_node.get("branches") if isinstance(raw_node.get("branches"), list) else []

        children = []
        limit = 7 if depth == 0 else 5
        for child in raw_children[:limit]:
            norm = _normalize_mindmap_tree(child, fallback_title="Detail", depth=depth + 1)
            if norm.get("title"):
                children.append(norm)

        return {"title": title, "children": children}
    except Exception:
        return {"title": fallback_title, "children": []}


def generate_summary_mindmap_from_note(note_title: str, note_html: str) -> dict:
    """Generate structured Summary HTML and hierarchical Mindmap JSON strictly from saved note content."""
    try:
        plain_text, truncated = _extract_clean_note_text(note_html, max_chars=45000)
        if not plain_text:
            raise ValueError("This note has no text content to generate a summary and mindmap from.")

        prompt = (
            f"Note Title: {note_title or 'Study Note'}\n"
            "Create a concise Summary and a hierarchical Mindmap STRICTLY from the provided note content below.\n"
            "STRICT GROUNDING RULE: Do NOT invent facts, formulas, or examples outside the provided note.\n"
            "Return STRICTLY valid JSON (no markdown code fences) matching this exact schema:\n"
            "{\n"
            '  "summary_html": "<h3>Overview</h3><p>2-3 sentences.</p><h3>Key Points</h3><ul><li>...</li></ul><h3>Section Highlights</h3><ul><li>...</li></ul><h3>Main Takeaways</h3><ul><li>...</li></ul>",\n'
            '  "mindmap": {\n'
            '    "title": "Root Topic (2-5 words)",\n'
            '    "children": [\n'
            '      {\n'
            '        "title": "Main Branch (2-4 words)",\n'
            '        "children": [\n'
            '          { "title": "Detail (2-6 words)" }\n'
            "        ]\n"
            "      }\n"
            "    ]\n"
            "  }\n"
            "}\n"
            "RULES:\n"
            "- summary_html must be clean semantic HTML only (no <html>, <body>, <script>, or <style> tags) with Overview, Key Points, Section Highlights (only for sections present in the note), and Main Takeaways.\n"
            "- mindmap must be 2 to 3 levels deep with concise scannable node labels (5 to 7 main branches max, 2 to 5 child nodes per branch).\n\n"
            f"NOTE CONTENT:\n{plain_text}"
        )

        raw_text = _call_revision_gemini(
            prompt=prompt,
            task_label="PHASE6_SUMMARY_MINDMAP",
            max_output_tokens=4096,
            expect_json=True,
        )
        cleaned = _strip_code_fences(raw_text)
        try:
            parsed = json.loads(cleaned, strict=False)
        except json.JSONDecodeError:
            match = re.search(r"\{[\s\S]*\}", cleaned)
            if not match:
                raise ValueError("AI did not return valid Summary & Mindmap JSON. Please try again.")
            parsed = json.loads(match.group(0), strict=False)

        if not isinstance(parsed, dict):
            raise ValueError("Invalid Summary & Mindmap JSON structure.")

        summary_html = _sanitize_cheatsheet_html(str(parsed.get("summary_html") or ""))
        if not summary_html:
            raise ValueError("Generated summary was empty. Please try again.")

        mindmap = _normalize_mindmap_tree(
            parsed.get("mindmap"),
            fallback_title=note_title or "Study Note",
            depth=0,
        )
        if not mindmap.get("children"):
            raise ValueError("Generated mindmap had no branches. Please try again.")

        return {
            "summary_html": summary_html,
            "mindmap": mindmap,
            "truncated_input": truncated,
        }
    except Exception as e:
        traceback.print_exc()
        raise e



# ================= PHASE 7A: TIMED MCQ QUIZ GENERATOR =================
def generate_mcq_quiz_from_text(
    source_text: str,
    title: str = "Study Quiz",
    num_questions: int = 10,
    difficulty: str = "mixed",
) -> dict:
    """Generate a grounded MCQ quiz strictly from provided note content."""
    try:
        safe_count = max(5, min(int(num_questions or 10), 25))
        clean_diff = (difficulty or "mixed").strip().lower()
        if clean_diff not in {"easy", "medium", "hard", "mixed"}:
            clean_diff = "mixed"

        plain_text, truncated = _extract_clean_note_text(source_text, max_chars=45000)
        if not plain_text or len(plain_text) < 80:
            raise ValueError("Source content is too short to generate a quiz. Please add more study notes first.")

        diff_guidance = {
            "easy": "Focus on direct concepts, definitions, and clearly stated facts.",
            "medium": "Focus on application, how/why reasoning, and concept relationships.",
            "hard": "Focus on edge cases, subtle comparisons, and multi-step reasoning.",
            "mixed": "Use a balanced blend of easy, medium, and hard questions.",
        }[clean_diff]

        prompt = (
            f"Quiz Title: {title or 'Study Quiz'}\n"
            f"Target Difficulty: {clean_diff.upper()} — {diff_guidance}\n"
            f"Create strictly {safe_count} multiple-choice questions (MCQs) grounded ONLY in the provided study notes below.\n"
            "STRICT QUIZ RULES:\n"
            "- Do NOT fabricate facts outside the provided notes.\n"
            "- Each question must have EXACTLY 4 distinct, plausible options (no absurd giveaway distractors, no duplicate options, and avoid overusing 'All of the above' / 'None of the above').\n"
            "- Balance correct_index (0, 1, 2, 3) evenly across the quiz instead of clustering on 0/A.\n"
            "- Include a crisp 1-2 sentence explanation justifying the correct option, a brief source_excerpt phrase/line from the notes, and a short 1-3 word topic tag.\n"
            "- Return STRICTLY raw JSON as a JSON array (no markdown code fences, no prose):\n"
            "[\n"
            "  {\n"
            '    "id": 1,\n'
            '    "question": "...",\n'
            '    "options": ["Option A", "Option B", "Option C", "Option D"],\n'
            '    "correct_index": 0,\n'
            '    "explanation": "1-2 sentence justification from the notes.",\n'
            '    "source_excerpt": "Brief exact phrase from the notes.",\n'
            '    "topic": "Short Topic"\n'
            "  }\n"
            "]\n\n"
            f"STUDY NOTES:\n{plain_text}"
        )

        raw_text = _call_revision_gemini(
            prompt=prompt,
            task_label="PHASE7A_MCQ_QUIZ",
            max_output_tokens=6144,
            expect_json=True,
        )
        cleaned = _strip_code_fences(raw_text)
        try:
            parsed = json.loads(cleaned, strict=False)
        except json.JSONDecodeError:
            match = re.search(r"\[[\s\S]*\]", cleaned)
            if not match:
                raise ValueError("AI did not return valid MCQ JSON. Please try again.")
            parsed = json.loads(match.group(0), strict=False)

        if isinstance(parsed, dict) and isinstance(parsed.get("questions"), list):
            parsed = parsed["questions"]
        if not isinstance(parsed, list) or not parsed:
            raise ValueError("Generated quiz had no questions. Please try again.")

        validated = []
        for item in parsed[:safe_count]:
            if not isinstance(item, dict):
                continue
            q_text = str(item.get("question") or "").strip()
            raw_opts = item.get("options")
            if not q_text or not isinstance(raw_opts, list) or len(raw_opts) != 4:
                continue
            opts = [str(o or "").strip() for o in raw_opts]
            if any(not o for o in opts) or len({o.lower() for o in opts}) < 4:
                continue
            try:
                c_idx = int(item.get("correct_index"))
            except Exception:
                continue
            if c_idx < 0 or c_idx > 3:
                continue

            validated.append({
                "id": len(validated) + 1,
                "question": q_text,
                "options": opts,
                "correct_index": c_idx,
                "explanation": str(item.get("explanation") or "").strip() or "Derived directly from the study notes.",
                "source_excerpt": str(item.get("source_excerpt") or "").strip(),
                "topic": str(item.get("topic") or "").strip(),
            })

        if not validated:
            raise ValueError("Could not validate any complete 4-option MCQs from the AI response. Please try again.")

        return {"questions": validated, "truncated_input": truncated}
    except Exception as e:
        traceback.print_exc()
        raise e


# ================= PHASE 7B: SAMPLE PAPER GENERATOR & OCR HELPER =================
def extract_text_from_image_bytes(image_bytes: bytes, mime_type: str = "image/png") -> str:
    """Transcribe text cleanly from an image buffer using the existing Gemini client."""
    try:
        if client is None:
            raise RuntimeError("Gemini client is not ready. Please check GEMINI_API_KEY in your .env file.")
        if not image_bytes:
            return ""

        prompt = (
            "Transcribe all readable text, questions, marks, headings, and formulas from this image "
            "accurately in clean plain text. Preserve question numbers, sub-parts, and marks if visible. "
            "Do not summarize or omit text."
        )
        part = types.Part.from_bytes(data=image_bytes, mime_type=mime_type or "image/png")

        last_error = None
        for model_name in REVISION_MODELS:
            try:
                response = client.models.generate_content(
                    model=model_name,
                    contents=[part, prompt],
                    config=types.GenerateContentConfig(
                        temperature=0.1,
                        max_output_tokens=4096,
                        http_options=types.HttpOptions(
                            timeout=GEMINI_REVISION_TIMEOUT_MS,
                            retry_options=types.HttpRetryOptions(attempts=1),
                        ),
                    ),
                )
                return (response.text or "").strip()
            except Exception as e:
                last_error = e
                print(f"[PRACTICE_OCR] {model_name} failed: {e}", flush=True)
                continue

        if last_error:
            raise last_error
        return ""
    except Exception as e:
        traceback.print_exc()
        raise e


def generate_sample_paper(
    source_mode: str,
    title: str = "",
    subject: str = "",
    total_marks: int = 50,
    duration_minutes: int = 90,
    exam_pattern: str = "auto_pyq",
    include_answer_key: bool = True,
    pyq_text: str = "",
    notes_text: str = "",
) -> dict:
    """Generate a structured exam sample paper (and optional model answer key) as validated JSON."""
    try:
        clean_mode = (source_mode or "saved_notes").strip().lower()
        if clean_mode not in {"pyq", "pyq_and_notes", "upload_notes", "saved_notes"}:
            clean_mode = "saved_notes"

        safe_marks = max(10, min(int(total_marks or 50), 200))
        safe_duration = max(15, min(int(duration_minutes or 90), 240))
        clean_pattern = (exam_pattern or "auto_pyq").strip().lower()
        if clean_pattern not in {"auto_pyq", "university_standard", "mixed_objective_subjective"}:
            clean_pattern = "university_standard"

        pyq_clean, pyq_trunc = _extract_clean_note_text(pyq_text or "", max_chars=24000) if pyq_text else ("", False)
        notes_clean, notes_trunc = _extract_clean_note_text(notes_text or "", max_chars=28000) if notes_text else ("", False)
        truncated_input = bool(pyq_trunc or notes_trunc)

        if clean_mode in {"pyq", "pyq_and_notes"} and len(pyq_clean) < 40:
            raise ValueError("Uploaded PYQ text is too short or unreadable to analyze the exam pattern.")
        if clean_mode in {"upload_notes", "saved_notes"} and len(notes_clean) < 60:
            raise ValueError("Selected notes content is too short to generate a sample paper.")
        if clean_mode == "pyq_and_notes" and len(notes_clean) < 60:
            raise ValueError("Please provide readable notes alongside the PYQ for syllabus grounding.")

        pattern_desc = {
            "auto_pyq": (
                "Analyze the uploaded Previous Year Question Paper (PYQ) to detect its exact section layout, "
                "question types (MCQ, short answer, long answer, numerical/case-based), marks per question, "
                "internal OR choices, and difficulty. Follow that structure closely while scaling/adjusting marks "
                f"so the mandatory questions sum to {safe_marks} marks."
            ),
            "university_standard": (
                "Use a University Standard structure: Section A (2-mark short answer questions), "
                "Section B (5-mark medium analytical questions, optionally with internal OR choices), and "
                f"Section C (10-mark long/comprehensive questions with internal OR choices), summing to {safe_marks} marks."
            ),
            "mixed_objective_subjective": (
                "Use a Mixed Objective + Subjective structure: Section A (1-mark MCQs with 4 options each), "
                "Section B (3-mark or 5-mark short/medium questions), and Section C (8-mark or 10-mark long questions "
                f"with internal OR choices), summing to {safe_marks} marks."
            ),
        }[clean_pattern]

        if clean_mode == "pyq":
            mode_instructions = (
                "MODE: PYQ Pattern -> Brand-New Sample Paper.\n"
                "Analyze the PYQ below for structure, section style, marks distribution, difficulty, and topic coverage, "
                "then create a BRAND-NEW original sample paper on the same subject/topics. "
                "Do NOT copy PYQ questions verbatim — write fresh equivalent questions."
            )
            source_block = f"PREVIOUS YEAR QUESTION PAPER (PYQ):\n{pyq_clean}"
        elif clean_mode == "pyq_and_notes":
            mode_instructions = (
                "MODE: PYQ Pattern + Notes Grounding.\n"
                "Use the PYQ strictly for exam structure, marks pattern, internal OR choices, and difficulty level. "
                "Ground ALL fresh questions strictly in the provided STUDY NOTES."
            )
            source_block = f"PREVIOUS YEAR QUESTION PAPER (PYQ - PATTERN REFERENCE):\n{pyq_clean}\n\nSTUDY NOTES (CONTENT SOURCE):\n{notes_clean}"
        else:
            mode_instructions = (
                "MODE: Notes -> Exam-Pattern Sample Paper.\n"
                "Generate a fresh, well-balanced exam sample paper grounded strictly in the provided STUDY NOTES."
            )
            source_block = f"STUDY NOTES:\n{notes_clean}"

        prompt = (
            f"Paper Title: {title or 'Sample Question Paper'}\n"
            f"Subject: {subject or 'General'}\n"
            f"Target Total Marks: {safe_marks}\n"
            f"Time Allowed: {safe_duration} minutes\n"
            f"{mode_instructions}\n"
            f"PATTERN INSTRUCTIONS: {pattern_desc}\n"
            "STRICT OUTPUT RULES:\n"
            "- Generate ONLY the structured Question Paper JSON (do NOT include an answer_key in this step).\n"
            "- Return STRICTLY raw valid JSON (no markdown code fences, no extra prose).\n"
            "- Use clean, professional English.\n"
            "- Every question must have a unique `q_no` string (e.g., 'Q1', 'Q2', ...), clear `text`, `type` ('mcq'|'short'|'long'), "
            "integer `marks`, and optional `topic`. Include `options` (4 strings) ONLY when `type` is 'mcq'.\n"
            "- If a question has an internal choice, include `or_choice`: {\"text\": \"...\", \"options\": [...] (if mcq)}. "
            "An `or_choice` is an alternative for the same marks, so do NOT double-count its marks in the total.\n"
            f"- The sum of `marks` of all mandatory questions across all sections MUST equal {safe_marks}.\n"
            "JSON SCHEMA:\n"
            "{\n"
            '  "header": {\n'
            '    "title": "...",\n'
            '    "subject": "...",\n'
            f'    "time_allowed": "{safe_duration} Minutes",\n'
            f'    "max_marks": {safe_marks},\n'
            '    "instructions": ["All questions are compulsory unless an internal choice is specified.", "..."]\n'
            "  },\n"
            '  "pattern_summary": "1-2 sentence summary of the exam pattern.",\n'
            '  "sections": [\n'
            "    {\n"
            '      "name": "Section A",\n'
            '      "title": "Short Answer Questions",\n'
            '      "instructions": "Attempt all questions.",\n'
            '      "questions": [\n'
            "        {\n"
            '          "q_no": "Q1",\n'
            '          "text": "...",\n'
            '          "type": "short",\n'
            '          "marks": 2,\n'
            '          "topic": "Topic",\n'
            '          "or_choice": null\n'
            "        }\n"
            "      ]\n"
            "    }\n"
            "  ]\n"
            "}\n\n"
            f"{source_block}"
        )

        raw_text = _call_revision_gemini(
            prompt=prompt,
            task_label="PHASE7B_SAMPLE_PAPER",
            max_output_tokens=8192,
            expect_json=True,
        )
        cleaned = _strip_code_fences(raw_text)
        try:
            parsed = json.loads(cleaned, strict=False)
        except json.JSONDecodeError:
            match = re.search(r"\{[\s\S]*\}", cleaned)
            if not match:
                raise ValueError("AI did not return valid Sample Paper JSON. Please try again.")
            parsed = json.loads(match.group(0), strict=False)

        if not isinstance(parsed, dict) or not isinstance(parsed.get("sections"), list) or not parsed["sections"]:
            raise ValueError("Generated sample paper had no sections. Please try again.")

        header = parsed.get("header") if isinstance(parsed.get("header"), dict) else {}
        sections = []
        computed_marks = 0
        q_counter = 1

        for s_idx, sec in enumerate(parsed["sections"]):
            if not isinstance(sec, dict):
                continue
            raw_qs = sec.get("questions") if isinstance(sec.get("questions"), list) else []
            clean_qs = []
            for q in raw_qs:
                if not isinstance(q, dict):
                    continue
                q_text = str(q.get("text") or "").strip()
                if not q_text:
                    continue
                q_no = str(q.get("q_no") or f"Q{q_counter}").strip()
                q_counter += 1
                q_type = str(q.get("type") or "short").strip().lower()
                if q_type not in {"mcq", "short", "long"}:
                    q_type = "short"
                try:
                    q_marks = max(1, int(q.get("marks") or 1))
                except Exception:
                    q_marks = 1
                computed_marks += q_marks

                opts = []
                if q_type == "mcq" and isinstance(q.get("options"), list):
                    opts = [str(o or "").strip() for o in q["options"][:4] if str(o or "").strip()]

                or_obj = None
                if isinstance(q.get("or_choice"), dict) and str(q["or_choice"].get("text") or "").strip():
                    or_opts = []
                    if isinstance(q["or_choice"].get("options"), list):
                        or_opts = [str(o or "").strip() for o in q["or_choice"]["options"][:4] if str(o or "").strip()]
                    or_obj = {
                        "text": str(q["or_choice"]["text"]).strip(),
                        "options": or_opts,
                    }

                clean_qs.append({
                    "q_no": q_no,
                    "text": q_text,
                    "type": q_type,
                    "options": opts,
                    "marks": q_marks,
                    "topic": str(q.get("topic") or "").strip(),
                    "or_choice": or_obj,
                })

            if clean_qs:
                sections.append({
                    "name": str(sec.get("name") or f"Section {chr(65 + s_idx)}").strip(),
                    "title": str(sec.get("title") or "").strip(),
                    "instructions": str(sec.get("instructions") or "").strip(),
                    "questions": clean_qs,
                })

        if not sections:
            raise ValueError("Generated sample paper had no valid questions. Please try again.")

        final_marks = computed_marks if computed_marks > 0 else safe_marks
        final_header = {
            "title": str(title or header.get("title") or "Sample Question Paper").strip(),
            "subject": str(subject or header.get("subject") or "General").strip(),
            "time_allowed": str(header.get("time_allowed") or f"{safe_duration} Minutes").strip(),
            "max_marks": final_marks,
            "instructions": [
                str(inst).strip()
                for inst in (header.get("instructions") or [])
                if str(inst).strip()
            ] or ["All questions are compulsory unless an internal choice is specified."],
        }

        paper_obj = {
            "header": final_header,
            "sections": sections,
        }

        clean_ak = []
        if include_answer_key:
            combined_ref = "\n\n".join([p for p in [notes_clean, pyq_clean] if p]).strip()
            clean_ak = generate_detailed_answer_key(paper_obj, source_text=combined_ref)

        return {
            "paper": paper_obj,
            "pattern_summary": str(parsed.get("pattern_summary") or "").strip(),
            "answer_key": clean_ak,
            "total_marks": final_marks,
            "truncated_input": truncated_input,
        }
    except ValueError:
        raise
    except Exception as e:
        traceback.print_exc()
        raise e


def _generate_answer_key_batch(
    header: dict,
    batch_items: list[dict],
    source_context: str = "",
) -> list[dict]:
    """Generate mark-weighted model answers for a batch of questions (with OR choices)."""
    if not batch_items:
        return []

    q_payload = json.dumps(batch_items, ensure_ascii=False, indent=2)
    context_block = f"\nREFERENCE STUDY MATERIAL:\n{source_context[:18000]}" if source_context else ""

    prompt = (
        f"Exam Paper: {header.get('title', 'Sample Question Paper')} ({header.get('subject', 'General')})\n"
        "You are an expert university examiner writing the official Model Answer Key & Marking Scheme.\n"
        "STRICT MARK-WEIGHTED DEPTH RULES (FOLLOW FOR EVERY QUESTION):\n"
        "- 1 mark or MCQ: Very short answer — ~2 lines (exact answer/option letter + 1 crisp line explaining why).\n"
        "- 2–3 marks: Short answer — 3–5 complete lines (exact definition/core concept, key points, and 1 concise example, formula, or syntax snippet).\n"
        "- 4–6 marks: Well-structured medium answer — ~120–220 words (brief opening definition, 4–6 explained bullet/numbered points, a concrete example/formula/code snippet where relevant, and a 1-line wrap-up).\n"
        "- 7–10+ marks: Full university-exam long answer calibrated to the exact marks (e.g., 10 marks = ~300–450+ words) with clear sub-headings:\n"
        "  1. Introduction / Definition\n"
        "  2. Core Concept / Working / Architecture (detailed step-by-step points)\n"
        "  3. Concrete Example / Solved Numerical / Code Snippet (where relevant)\n"
        "  4. Advantages & Limitations (or Comparison)\n"
        "  5. Brief Conclusion\n"
        "- OR internal choice: Whenever `or_choice` is present (not null), `or_answer` MUST be written at the EXACT same full mark-weighted depth and include its own `marking_points`!\n"
        "- Ground answers in the reference study material when provided, and use accurate textbook knowledge where needed.\n"
        "- `marking_points`: list of mark allocations summing cleanly to `marks` (e.g., [\"Definition (2M)\", \"Working & Example (5M)\", \"Advantages/Limitations (2M)\", \"Conclusion (1M)\"]).\n"
        "- Return STRICTLY a raw JSON array (no markdown code fences, no extra prose):\n"
        "[\n"
        "  {\n"
        '    "section": "Section A",\n'
        '    "section_index": 0,\n'
        '    "q_no": "Q1",\n'
        '    "marks": 2,\n'
        '    "answer": "Detailed mark-weighted model answer (use \\n for line breaks, **Heading** for subheadings, - for bullets)...",\n'
        '    "marking_points": ["Definition (1M)", "Example (1M)"],\n'
        '    "or_answer": null\n'
        "  }\n"
        "]\n"
        "When `or_choice` is not null, set `or_answer` to:\n"
        '{"answer": "Full mark-weighted OR answer...", "marking_points": ["..."]}\n\n'
        f"QUESTIONS TO ANSWER:\n{q_payload}\n"
        f"{context_block}"
    )

    raw_text = _call_revision_gemini(
        prompt=prompt,
        task_label="PHASE7B_ANSWER_KEY",
        max_output_tokens=8192,
        expect_json=True,
    )
    cleaned = _strip_code_fences(raw_text)
    try:
        parsed = json.loads(cleaned, strict=False)
    except json.JSONDecodeError:
        match = re.search(r"\[[\s\S]*\]", cleaned)
        if not match:
            raise ValueError("AI did not return valid Answer Key JSON. Please try again.")
        parsed = json.loads(match.group(0), strict=False)

    if isinstance(parsed, dict) and isinstance(parsed.get("answer_key"), list):
        parsed = parsed["answer_key"]
    if not isinstance(parsed, list):
        return []

    out = []
    for idx, ak in enumerate(parsed):
        if not isinstance(ak, dict):
            continue
        fallback_item = batch_items[idx] if idx < len(batch_items) else {}
        q_no = str(ak.get("q_no") or fallback_item.get("q_no") or "").strip()
        sec_name = str(ak.get("section") or fallback_item.get("section") or "").strip()
        sec_idx = ak.get("section_index", fallback_item.get("section_index", 0))
        try:
            q_marks = int(ak.get("marks") or fallback_item.get("marks") or 1)
        except Exception:
            q_marks = int(fallback_item.get("marks") or 1)
        ans = str(ak.get("answer") or "").strip()
        pts = [str(p).strip() for p in (ak.get("marking_points") or []) if str(p).strip()]

        or_ans = None
        raw_or = ak.get("or_answer")
        if isinstance(raw_or, dict) and str(raw_or.get("answer") or "").strip():
            or_pts = [str(p).strip() for p in (raw_or.get("marking_points") or []) if str(p).strip()]
            or_ans = {
                "answer": str(raw_or["answer"]).strip(),
                "marking_points": or_pts,
            }

        if q_no and (ans or pts):
            out.append({
                "section": sec_name,
                "section_index": int(sec_idx) if sec_idx is not None else 0,
                "q_no": q_no,
                "marks": q_marks,
                "answer": ans,
                "marking_points": pts,
                "or_answer": or_ans,
            })
    return out


def generate_detailed_answer_key(paper_json: dict, source_text: str = "") -> list[dict]:
    """Generate mark-weighted model answers for an entire sample paper, chunked by section when needed."""
    try:
        if not isinstance(paper_json, dict):
            raise ValueError("Invalid sample paper structure.")
        header = paper_json.get("header") if isinstance(paper_json.get("header"), dict) else {}
        sections = paper_json.get("sections") if isinstance(paper_json.get("sections"), list) else []
        if not sections:
            raise ValueError("Sample paper has no sections.")

        clean_source = ""
        if source_text:
            clean_source, _ = _extract_clean_note_text(source_text, max_chars=24000)

        all_items = []
        section_batches = []
        for s_idx, sec in enumerate(sections):
            if not isinstance(sec, dict):
                continue
            sec_name = str(sec.get("name") or f"Section {chr(65 + s_idx)}").strip()
            sec_items = []
            for q in (sec.get("questions") or []):
                if not isinstance(q, dict):
                    continue
                item = {
                    "section": sec_name,
                    "section_index": s_idx,
                    "q_no": str(q.get("q_no") or "").strip(),
                    "type": str(q.get("type") or "short").strip(),
                    "marks": int(q.get("marks") or 1),
                    "text": str(q.get("text") or "").strip(),
                    "options": q.get("options") or [],
                    "or_choice": q.get("or_choice"),
                }
                all_items.append(item)
                sec_items.append(item)

            # Split large sections into batches of up to 5 questions so long answers never truncate
            for start in range(0, len(sec_items), 5):
                section_batches.append(sec_items[start : start + 5])

        total_marks = sum(it["marks"] for it in all_items)
        if len(all_items) <= 6 and total_marks <= 35:
            return _generate_answer_key_batch(header, all_items, clean_source)

        merged_answers = []
        for batch in section_batches:
            batch_ans = _generate_answer_key_batch(header, batch, clean_source)
            merged_answers.extend(batch_ans)
        return merged_answers
    except ValueError:
        raise
    except Exception as e:
        traceback.print_exc()
        raise e
