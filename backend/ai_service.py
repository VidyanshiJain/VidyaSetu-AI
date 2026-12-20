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

try:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY .env file mein nahi mili.")
    client = genai.Client(api_key=api_key)
except Exception as e:
    print(f"Gemini Client setup error: {e}", flush=True)
    client = None


def test_gemini() -> str:
    try:
        if client is None:
            raise RuntimeError("Gemini client initialize nahi hua hai. Apni .env API key check karein.")
        response = client.models.generate_content(
            model="gemini-3.1-flash-lite",
            contents="MockMind app ke liye ek short welcome message likho."
        )
        return response.text
    except Exception as e:
        print(f"test_gemini error: {e}", flush=True)
        return f"AI connection test fail hua: {str(e)}"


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
        try:
            return json.loads(cleaned)
        except json.JSONDecodeError:
            # Agar JSON ke aas-paas extra text ho toh sirf { ... } extract karein
            match = re.search(r"\{[\s\S]*\}", cleaned)
            if not match:
                raise ValueError("AI response mein valid JSON object nahi mila.")
            return json.loads(match.group(0))
    except Exception as e:
        print(f"_parse_json_safely error: {e}", flush=True)
        raise


def _call_model_with_fallback(
    parts: list,
    models_to_try: list,
    thinking_budget: int,
    max_output_tokens: int,
    task_label: str,
    expect_json: bool = False,
):
    if client is None:
        raise RuntimeError("Gemini client ready nahi hai. .env mein GEMINI_API_KEY check karein.")

    last_error = None

    for model_name in models_to_try:
        for attempt in range(2):
            start = time.time()
            try:
                print(f"[{task_label}] Trying model: {model_name} (attempt {attempt + 1})", flush=True)

                config_kwargs = {
                    "temperature": 0.2,
                    "max_output_tokens": max_output_tokens,
                    "thinking_config": types.ThinkingConfig(thinking_budget=thinking_budget),
                }
                if expect_json:
                    config_kwargs["response_mime_type"] = "application/json"

                try:
                    response = client.models.generate_content(
                        model=model_name,
                        contents=parts,
                        config=types.GenerateContentConfig(**config_kwargs),
                    )
                except Exception as cfg_err:
                    # Agar kisi model par thinking_config supported na ho toh bina uske retry karein
                    if "thinking" in str(cfg_err).lower():
                        config_kwargs.pop("thinking_config", None)
                        response = client.models.generate_content(
                            model=model_name,
                            contents=parts,
                            config=types.GenerateContentConfig(**config_kwargs),
                        )
                    else:
                        raise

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
                print(f"[{task_label}] {model_name} failed after {elapsed}s: {e}", flush=True)
                last_error = e
                is_rate_limit = ("429" in err_str) or ("RESOURCE_EXHAUSTED" in err_str)
                if is_rate_limit and attempt == 0:
                    print(f"[{task_label}] Rate limit (429) hit — waiting 3s before retry...", flush=True)
                    time.sleep(3)
                    continue
                break

    raise last_error if last_error else RuntimeError(f"[{task_label}] Saare AI models fail ho gaye.")


def _build_file_parts(files_data: list, prompt: str) -> list:
    if not files_data:
        raise ValueError("Koi bhi file upload nahi hui hai.")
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
            raise RuntimeError("PyMuPDF (pymupdf) install nahi hai.")
        doc = fitz.open(stream=file_bytes, filetype="pdf")
        if doc.is_encrypted:
            raise ValueError("Yeh PDF password-protected/encrypted hai. Pehle password hata kar upload karein.")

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
        raise ValueError(f"PDF read karne mein error: {str(e)}")
    finally:
        if doc is not None:
            doc.close()


def extract_pdf_page_range(
    files_data: list,
    start_page: int = 1,
    end_page: int = 0,
) -> tuple[list, dict]:
    """Extract only [start_page, end_page] from PDFs using Smart Digital-vs-Scanned Fast Path."""
    try:
        if not files_data:
            raise ValueError("Koi bhi file upload nahi hui hai.")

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
                        "PyMuPDF (pymupdf) install nahi hai. PDF read karne ke liye '.venv\\Scripts\\python.exe -m pip install pymupdf' run karein."
                    )

                doc = None
                try:
                    doc = fitz.open(stream=file_bytes, filetype="pdf")
                    if doc.is_encrypted:
                        raise ValueError(
                            "Yeh PDF password-protected/encrypted hai. Pehle password hata kar upload karein."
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
                        text = page.get_text("text").strip()
                        has_visuals = (len(page.get_images()) > 0) or (len(page.get_drawings()) > 15)

                        if len(text) > 100 and not has_visuals:
                            items.append({
                                "kind": "digital_text",
                                "page_num": page_num,
                                "text": text,
                                "bytes": None,
                                "mime_type": None,
                            })
                        else:
                            png_bytes = page.get_pixmap(dpi=150, alpha=False).tobytes("png")
                            items.append({
                                "kind": "image",
                                "page_num": page_num,
                                "text": text,
                                "bytes": png_bytes,
                                "mime_type": "image/png",
                            })
                except ValueError:
                    raise
                except Exception as pdf_err:
                    raise ValueError(f"PDF file corrupt ya unreadable hai: {str(pdf_err)}")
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
                    "text": "",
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
            raise ValueError("Koi bhi file upload nahi hui hai.")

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
            raise RuntimeError("PyMuPDF (pymupdf) install nahi hai.")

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
            f"Note: Scanned PDF ke {range_count} pages mein se 15 evenly-spaced pages se overview banaya gaya hai. "
            "Deeper detail ke liye chhota chapter range (e.g., 15–20 pages) select karein."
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
def extract_text_notes(
    files_data: list,
    mode: str = "exact",
    start_page: int = 1,
    end_page: int = 0,
) -> dict:
    try:
        if mode == "exact":
            items, meta = extract_pdf_page_range(files_data, start_page=start_page, end_page=end_page)
            if not items:
                raise ValueError("Koi valid image ya PDF page process nahi ho paaya.")

            total_doc_pages = meta.get("total_pages", len(items))
            show_page_headers = total_doc_pages > 1 or len(items) > 1

            # Group consecutive items of the same kind ('digital_text' up to 8, 'image' up to 3)
            groups = []
            for item in items:
                max_g = 8 if item["kind"] == "digital_text" else 3
                if groups and groups[-1][0]["kind"] == item["kind"] and len(groups[-1]) < max_g:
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

            digital_prompt_header = (
                "Format the following extracted PDF text into clean, exact HTML "
                "(<h1>, <h2>, <p>, <ul>, <li>, <strong>) preserving the exact wording, definitions, and formulas.\n"
                "Do NOT summarize or omit content. Return ONLY raw HTML without markdown code fences.\n\n"
            )

            for group in groups:
                p_start = group[0]["page_num"]
                p_end = group[-1]["page_num"]
                page_label = f"Page {p_start}" if p_start == p_end else f"Pages {p_start}–{p_end}"

                try:
                    if group[0]["kind"] == "digital_text":
                        combined_text = "\n\n".join(
                            f"--- PAGE {it['page_num']} ---\n{it['text']}" for it in group
                        )
                        parts = [digital_prompt_header + combined_text]
                        raw_text = _call_model_with_fallback(
                            parts=parts,
                            models_to_try=["gemini-3.1-flash-lite", "gemini-3.8-flash", "gemini-3.5-flash-lite"],
                            thinking_budget=0,
                            max_output_tokens=3000,
                            task_label=f"TEXT_DIGITAL_{p_start}_{p_end}",
                            expect_json=False,
                        )
                        if show_page_headers:
                            html_chunks.append(f'<div class="page-divider"><span>{page_label}</span></div>')
                        html_chunks.append(_strip_code_fences(raw_text))
                    else:
                        batch_files = [(it["bytes"], it["mime_type"]) for it in group]
                        parts = _build_file_parts(batch_files, vision_prompt)
                        raw_text = _call_model_with_fallback(
                            parts=parts,
                            models_to_try=["gemini-3.1-flash-lite", "gemini-3.8-flash", "gemini-3.5-flash-lite"],
                            thinking_budget=0,
                            max_output_tokens=3000,
                            task_label=f"TEXT_EXACT_BBOX_{p_start}_{p_end}",
                            expect_json=True,
                        )
                        parsed = _parse_json_safely(raw_text)
                        if not isinstance(parsed, dict) or "content_html" not in parsed:
                            raise ValueError("Exact text extraction JSON mein content_html missing hai.")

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
                                caption = (
                                    f"(Page {actual_page_num}) {raw_caption}"
                                    if show_page_headers
                                    else raw_caption
                                )
                                diag_id = diag.get("id")
                                if diag_id is None:
                                    diag_id = fallback_idx
                                batch_diagram_meta.append({
                                    "id": diag_id,
                                    "image_index": local_idx,
                                    "box_2d": diag.get("box_2d"),
                                    "caption": caption,
                                })

                        batch_cropped = crop_and_clean_diagrams(batch_files, batch_diagram_meta)
                        total_diagrams_count += len(batch_cropped)
                        batch_html = inject_diagrams_inline(batch_html, batch_cropped)
                        html_chunks.append(batch_html)
                except Exception as batch_err:
                    print(f"Batch {page_label} failed: {batch_err}", flush=True)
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

                box_2d = item.get("box_2d")
                if not isinstance(box_2d, (list, tuple)) or len(box_2d) != 4:
                    continue

                ymin, xmin, ymax, xmax = [float(v) for v in box_2d]

                with Image.open(io.BytesIO(file_bytes)) as img:
                    img = ImageOps.exif_transpose(img)
                    img_w, img_h = img.size

                    top = int((ymin / 1000.0) * img_h)
                    left = int((xmin / 1000.0) * img_w)
                    bottom = int((ymax / 1000.0) * img_h)
                    right = int((xmax / 1000.0) * img_w)

                    # ~2.5% padding on all 4 sides, clamped safely within image bounds
                    pad_x = int(img_w * 0.025)
                    pad_y = int(img_h * 0.025)

                    left = max(0, left - pad_x)
                    top = max(0, top - pad_y)
                    right = min(img_w, right + pad_x)
                    bottom = min(img_h, bottom + pad_y)

                    if (right - left) < 25 or (bottom - top) < 25:
                        continue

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


def inject_diagrams_inline(content_html: str, cropped_diagrams: list) -> str:
    """Replace [[DIAGRAM_{id}]] tokens inline with <figure> cards and clean stray tokens."""
    try:
        result_html = str(content_html or "")
        unplaced_cards = []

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

        # Remove any stray/unmatched [[DIAGRAM_...]] placeholders
        result_html = re.sub(
            r"<p[^>]*>\s*\[\[DIAGRAM_[^\]]+\]\]\s*</p>|\[\[DIAGRAM_[^\]]+\]\]",
            "",
            result_html,
        )

        if unplaced_cards:
            result_html = result_html + "\n" + "\n".join(unplaced_cards)

        return result_html
    except Exception as e:
        print(f"inject_diagrams_inline error: {e}", flush=True)
        traceback.print_exc()
        return content_html or ""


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
            raise ValueError("Mindmap JSON mein branches missing hain.")
        if meta.get("was_sampled"):
            parsed["_sample_notice"] = meta.get("sample_notice", "")
        return parsed
    except Exception as e:
        traceback.print_exc()
        raise e
