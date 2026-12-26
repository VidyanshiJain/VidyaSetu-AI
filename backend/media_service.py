import html
import io
import math
import os
import re
import shutil
import subprocess
import tempfile
import time
import traceback
import uuid
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path

try:
    from PIL import Image
except ImportError:
    Image = None

try:
    import fitz  # PyMuPDF
except ImportError:
    fitz = None

try:
    from docx2pdf import convert as docx2pdf_convert
except ImportError:
    docx2pdf_convert = None

try:
    import pythoncom
except ImportError:
    pythoncom = None

try:
    from lxml import etree as LxmlET
except ImportError:
    LxmlET = None

from backend.ai_service import (
    _call_model_with_fallback,
    _strip_code_fences,
    client,
)

try:
    from docx import Document as DocxDocument
    from docx.oxml.table import CT_Tbl
    from docx.oxml.text.paragraph import CT_P
    from docx.table import Table as DocxTable
    from docx.text.paragraph import Paragraph as DocxParagraph
except ImportError:
    DocxDocument = None

try:
    from pptx import Presentation
except ImportError:
    Presentation = None


# Configurable upload guardrails (MB)
MAX_MEDIA_UPLOAD_MB = int(os.getenv("MAX_MEDIA_UPLOAD_MB", "200"))
MAX_DOC_IMAGE_UPLOAD_MB = int(os.getenv("MAX_DOC_IMAGE_UPLOAD_MB", "50"))

# Supported lowercase extension sets
DOC_EXTENSIONS = {".pdf", ".docx", ".txt", ".md", ".pptx"}
IMAGE_EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp"}
VIDEO_EXTENSIONS = {".mp4", ".webm", ".mov", ".mkv", ".avi"}
AUDIO_EXTENSIONS = {".mp3", ".wav", ".m4a", ".ogg", ".flac", ".aac"}
ALL_SUPPORTED_EXTENSIONS = DOC_EXTENSIONS | IMAGE_EXTENSIONS | VIDEO_EXTENSIONS | AUDIO_EXTENSIONS

# Safe extension-to-MIME fallback map (Windows browsers often send blank or application/octet-stream)
EXT_TO_MIME = {
    ".pdf": "application/pdf",
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    ".txt": "text/plain",
    ".md": "text/markdown",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".mp4": "video/mp4",
    ".webm": "video/webm",
    ".mov": "video/quicktime",
    ".mkv": "video/x-matroska",
    ".avi": "video/x-msvideo",
    ".mp3": "audio/mpeg",
    ".wav": "audio/wav",
    ".m4a": "audio/mp4",
    ".ogg": "audio/ogg",
    ".flac": "audio/flac",
    ".aac": "audio/aac",
}

MEDIA_POLL_INTERVAL_SECONDS = 3
MEDIA_POLL_TIMEOUT_SECONDS = 240
FALLBACK_MODELS = ["gemini-3.1-flash-lite", "gemini-3.8-flash", "gemini-3.5-flash-lite"]


class MediaSizeLimitError(Exception):
    """Raised when an uploaded file exceeds the configured size guardrail (HTTP 413)."""


def resolve_mime_and_category(filename: str, content_type: str = "") -> tuple[str, str, str]:
    """Validate file extension and return (ext, category, resolved_mime_type)."""
    try:
        clean_name = (filename or "").strip()
        ext = Path(clean_name).suffix.lower()

        if ext == ".doc":
            raise ValueError(
                "Legacy .doc format is not supported directly. Please convert it to .docx or .pdf and upload again."
            )

        if not ext or ext not in ALL_SUPPORTED_EXTENSIONS:
            raise ValueError(
                f"Unsupported file format '{ext or 'unknown'}'. "
                "Supported formats: PDF, DOCX, PPTX, TXT, MD, PNG, JPG, WEBP, MP4, WebM, MOV, MKV, AVI, MP3, WAV, M4A, OGG, FLAC, AAC."
            )

        if ext == ".pdf":
            category = "pdf"
        elif ext in {".docx", ".pptx", ".txt", ".md"}:
            category = ext.lstrip(".")
        elif ext in IMAGE_EXTENSIONS:
            category = "image"
        elif ext in VIDEO_EXTENSIONS:
            category = "video"
        elif ext in AUDIO_EXTENSIONS:
            category = "audio"
        else:
            category = "unknown"

        raw_mime = (content_type or "").split(";")[0].strip().lower()
        if not raw_mime or raw_mime == "application/octet-stream":
            resolved_mime = EXT_TO_MIME.get(ext, "application/octet-stream")
        else:
            resolved_mime = raw_mime

        return ext, category, resolved_mime
    except ValueError:
        raise
    except Exception as e:
        traceback.print_exc()
        raise ValueError(f"Error validating file type: {str(e)}")


def get_max_upload_bytes(category: str) -> int:
    """Return max allowed bytes based on file category."""
    try:
        if category in {"video", "audio"}:
            return MAX_MEDIA_UPLOAD_MB * 1024 * 1024
        return MAX_DOC_IMAGE_UPLOAD_MB * 1024 * 1024
    except Exception:
        return 50 * 1024 * 1024


W_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
M_NS = "http://schemas.openxmlformats.org/officeDocument/2006/math"
MC_NS = "http://schemas.openxmlformats.org/markup-compatibility/2006"
A_NS = "http://schemas.openxmlformats.org/drawingml/2006/main"
R_NS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
V_NS = "urn:schemas-microsoft-com:vml"

BROWSER_SAFE_IMG_EXTS = {".png", ".jpg", ".jpeg", ".webp", ".gif"}
CONVERTIBLE_IMG_EXTS = {".bmp", ".tif", ".tiff"}
VECTOR_IMG_EXTS = {".emf", ".wmf"}


def _xml_fromstring(xml_bytes: bytes):
    if LxmlET is not None:
        return LxmlET.fromstring(xml_bytes)
    return ET.fromstring(xml_bytes)


def _local_tag(elem) -> str:
    tag = getattr(elem, "tag", "")
    if not isinstance(tag, str):
        return ""
    return tag.split("}", 1)[-1] if "}" in tag else tag


def _ns_tag(elem) -> tuple[str, str]:
    tag = getattr(elem, "tag", "")
    if not isinstance(tag, str):
        return "", ""
    if tag.startswith("{") and "}" in tag:
        ns, local = tag[1:].split("}", 1)
        return ns, local
    return "", tag


def _parse_docx_rels(zf: zipfile.ZipFile) -> dict[str, str]:
    """Parse word/_rels/document.xml.rels mapping rId -> normalized zip path (skipping external links)."""
    rels_map: dict[str, str] = {}
    try:
        rels_path = "word/_rels/document.xml.rels"
        if rels_path not in zf.namelist():
            return rels_map
        root = _xml_fromstring(zf.read(rels_path))
        for rel in root:
            if _local_tag(rel) != "Relationship":
                continue
            target_mode = (rel.attrib.get("TargetMode") or "").strip().lower()
            if target_mode == "external":
                continue
            rid = (rel.attrib.get("Id") or "").strip()
            target = (rel.attrib.get("Target") or "").strip().lstrip("/")
            if not rid or not target:
                continue
            if not target.startswith("word/"):
                target = f"word/{target}"
            rels_map[rid] = target
    except Exception as err:
        print(f"_parse_docx_rels warning: {err}", flush=True)
    return rels_map


def _save_docx_image_bytes(
    raw_bytes: bytes,
    orig_ext: str,
    output_dir: str,
    safe_prefix: str,
    img_idx: int,
) -> tuple[str, str]:
    """
    Save an extracted .docx image to output_dir with a unique safe filename.
    Converts .bmp/.tif/.tiff (and attempts .emf/.wmf) to .png via Pillow.
    Returns (saved_filename, public_url) or ("", "") if skipped.
    """
    try:
        if not raw_bytes or not output_dir:
            return "", ""
        os.makedirs(output_dir, exist_ok=True)
        ext = (orig_ext or "").lower()
        uid = uuid.uuid4().hex[:8]
        base_name = re.sub(r"[^a-zA-Z0-9_-]+", "_", safe_prefix or "docx").strip("_") or "docx"

        if ext in BROWSER_SAFE_IMG_EXTS:
            out_name = f"{base_name}_{uid}_{img_idx}{ext}"
            out_path = os.path.join(output_dir, out_name)
            with open(out_path, "wb") as f:
                f.write(raw_bytes)
            return out_name, f"/static/extracted_images/{out_name}"

        if ext in CONVERTIBLE_IMG_EXTS or ext in VECTOR_IMG_EXTS:
            if Image is None:
                print(f"[DOCX_IMG] Pillow missing; skipping {ext} image #{img_idx}.", flush=True)
                return "", ""
            try:
                with Image.open(io.BytesIO(raw_bytes)) as im:
                    rgb = im.convert("RGBA") if im.mode in ("RGBA", "LA", "P") else im.convert("RGB")
                    out_name = f"{base_name}_{uid}_{img_idx}.png"
                    out_path = os.path.join(output_dir, out_name)
                    rgb.save(out_path, format="PNG")
                return out_name, f"/static/extracted_images/{out_name}"
            except Exception as conv_err:
                print(f"[DOCX_IMG] Could not convert {ext} image #{img_idx} to PNG: {conv_err}", flush=True)
                return "", ""

        print(f"[DOCX_IMG] Unsupported image extension '{ext}' skipped.", flush=True)
        return "", ""
    except Exception as err:
        print(f"_save_docx_image_bytes warning: {err}", flush=True)
        return "", ""


def _collect_image_markers_in_element(
    node,
    zf: zipfile.ZipFile | None,
    rels_map: dict[str, str],
    stats: dict,
    out_markers: list[str],
) -> None:
    """Walk an XML node in document order (ignoring <w:del> and <mc:Fallback>) to extract embedded images."""
    try:
        if zf is None or not stats.get("image_output_dir"):
            return
        names_set = stats.get("zip_names_set") or set()

        for child in node:
            ns, local = _ns_tag(child)
            if not local:
                continue
            if ns == W_NS and local in {"del", "moveFrom"}:
                continue
            if ns == MC_NS and local == "Fallback":
                continue

            rid = ""
            if ns == A_NS and local == "blip":
                rid = child.attrib.get(f"{{{R_NS}}}embed") or child.attrib.get(f"{{{R_NS}}}link") or ""
            elif ns == V_NS and local == "imagedata":
                rid = child.attrib.get(f"{{{R_NS}}}id") or child.attrib.get("id") or ""

            if rid and rid in rels_map:
                target_path = rels_map[rid]
                if target_path in names_set and target_path.lower().startswith("word/media/"):
                    img_idx = len(stats["extracted_images_list"]) + 1
                    orig_ext = Path(target_path).suffix.lower()
                    raw_bytes = zf.read(target_path)
                    saved_name, public_url = _save_docx_image_bytes(
                        raw_bytes,
                        orig_ext,
                        stats["image_output_dir"],
                        stats.get("doc_prefix", "docx"),
                        img_idx,
                    )
                    if public_url:
                        marker = f"[[IMG_REF_{img_idx}]]"
                        alt_text = f"Document image {img_idx}"
                        stats["extracted_images_list"].append({
                            "marker": marker,
                            "url": public_url,
                            "filename": saved_name,
                            "alt": alt_text,
                            "source_target": target_path,
                        })
                        stats["image_map"][marker] = {
                            "url": public_url,
                            "alt": alt_text,
                            "filename": saved_name,
                        }
                        out_markers.append(marker)
                continue

            _collect_image_markers_in_element(child, zf, rels_map, stats, out_markers)
    except Exception as err:
        print(f"_collect_image_markers_in_element warning: {err}", flush=True)


def extract_docx_images_in_order(
    docx_path: str,
    output_dir: str,
    doc_prefix: str = "docx",
) -> list[dict]:
    """
    Extract embedded images from a .docx file in exact document order into output_dir.
    Returns list of dicts: [{"marker": "[[IMG_REF_1]]", "url": "/static/extracted_images/...", "filename": ..., "alt": ...}].
    """
    try:
        _, stats = _extract_docx_xml_complete(
            docx_path,
            image_output_dir=output_dir,
            doc_prefix=doc_prefix,
        )
        return stats.get("extracted_images_list", [])
    except Exception as err:
        traceback.print_exc()
        print(f"extract_docx_images_in_order error: {err}", flush=True)
        return []


def inject_docx_images_html(html_text: str, image_map: dict, chunk_text: str = "") -> str:
    """Replace [[IMG_REF_N]] markers in HTML with valid <figure class="note-image"><img .../></figure> tags."""
    try:
        if not image_map:
            return html_text or ""

        result = str(html_text or "")
        unplaced_figures = []

        for marker, meta in image_map.items():
            # Only inject markers that belong to this chunk (if chunk_text is provided)
            if chunk_text and marker not in chunk_text and marker not in result:
                continue

            safe_url = html.escape(str(meta.get("url") or ""), quote=True)
            safe_alt = html.escape(str(meta.get("alt") or "Document image"), quote=True)
            fig_html = (
                f'<figure class="note-image" contenteditable="false">'
                f'<img src="{safe_url}" alt="{safe_alt}" loading="lazy" />'
                f'</figure>'
            )

            pattern = (
                rf"<p[^>]*>\s*{re.escape(marker)}\s*</p>"
                rf"|{re.escape(marker)}"
            )
            if re.search(pattern, result):
                result = re.sub(pattern, lambda _m: fig_html, result)
            else:
                unplaced_figures.append(fig_html)

        if unplaced_figures:
            result = result + "\n" + "\n".join(unplaced_figures)

        return result
    except Exception as err:
        print(f"inject_docx_images_html warning: {err}", flush=True)
        return html_text or ""


def _parse_docx_styles_map(zf: zipfile.ZipFile) -> dict[str, str]:
    """Map Word styleId -> lowercase style name (e.g., 'Heading1' -> 'heading 1')."""
    styles_map: dict[str, str] = {}
    try:
        if "word/styles.xml" not in zf.namelist():
            return styles_map
        root = _xml_fromstring(zf.read("word/styles.xml"))
        for style_el in root.iter(f"{{{W_NS}}}style"):
            sid = style_el.attrib.get(f"{{{W_NS}}}styleId") or style_el.attrib.get("styleId") or ""
            name_el = style_el.find(f"{{{W_NS}}}name")
            sname = ""
            if name_el is not None:
                sname = name_el.attrib.get(f"{{{W_NS}}}val") or name_el.attrib.get("val") or ""
            if sid:
                styles_map[sid] = (sname or sid).strip().lower()
    except Exception as err:
        print(f"_parse_docx_styles_map warning: {err}", flush=True)
    return styles_map


def _extract_inline_xml_runs(node, buf: list[str], stats: dict, seen_txbx: set, styles_map: dict) -> None:
    """
    Recursively walk inline XML inside <w:p> preserving exact characters, tabs, breaks,
    hyperlinks, tracked insertions (<w:ins>), fields (<w:fldSimple>), SDTs, and math (<m:t>).
    Skips <w:del>, <w:moveFrom>, <w:instrText>, and <mc:Fallback>.
    """
    try:
        for child in node:
            ns, local = _ns_tag(child)
            if not local:
                continue

            # Skip deleted changes, field instructions, and AlternateContent Fallback
            if ns == W_NS and local in {"del", "moveFrom", "instrText", "pPr", "rPr", "sectPr", "bookmarkStart", "bookmarkEnd", "proofErr"}:
                continue
            if ns == MC_NS and local == "Fallback":
                continue

            # Math text & containers
            if ns == M_NS:
                if local in {"oMath", "oMathPara"}:
                    stats["has_equations"] = True
                if local == "t" and child.text:
                    buf.append(child.text)
                else:
                    _extract_inline_xml_runs(child, buf, stats, seen_txbx, styles_map)
                continue

            # Drawing/textbox content inside <mc:Choice> or <w:pict>
            if ns == W_NS and local == "txbxContent":
                stats["has_textboxes"] = True
                tb_lines: list[str] = []
                _walk_block_container(child, styles_map, stats, seen_txbx, tb_lines)
                joined_tb = "\n".join(tb_lines).strip()
                if joined_tb and joined_tb not in seen_txbx:
                    seen_txbx.add(joined_tb)
                    stats["textbox_blocks"].append(joined_tb)
                continue

            # Embedded images inside drawings/picts (if not inside Fallback)
            if (ns == W_NS and local in {"drawing", "pict", "object"}) or (ns == MC_NS and local == "AlternateContent"):
                img_markers: list[str] = []
                _collect_image_markers_in_element(
                    child,
                    stats.get("zf"),
                    stats.get("rels_map") or {},
                    stats,
                    img_markers,
                )
                for mk in img_markers:
                    buf.append(f"\n{mk}\n")
                # Also walk any textboxes inside drawing/AlternateContent
                _extract_inline_xml_runs(child, buf, stats, seen_txbx, styles_map)
                continue

            if ns == W_NS:
                if local in {"t", "delText"}:
                    if child.text:
                        buf.append(child.text)
                    continue
                if local == "tab":
                    buf.append("\t")
                    continue
                if local in {"br", "cr"}:
                    br_type = child.attrib.get(f"{{{W_NS}}}type") or child.attrib.get("type") or ""
                    if br_type.lower() != "page":
                        buf.append("\n")
                    continue
                if local == "noBreakHyphen":
                    buf.append("-")
                    continue
                if local == "softHyphen":
                    continue

            _extract_inline_xml_runs(child, buf, stats, seen_txbx, styles_map)
    except Exception as err:
        print(f"_extract_inline_xml_runs warning: {err}", flush=True)


def _extract_paragraph_xml(p_elem, styles_map: dict, stats: dict, seen_txbx: set, preserve_heading: bool = True) -> str:
    """Extract a <w:p> element into exact text with optional Markdown heading/list prefix."""
    try:
        buf: list[str] = []
        _extract_inline_xml_runs(p_elem, buf, stats, seen_txbx, styles_map)
        raw_text = "".join(buf)
        # Trim only leading/trailing newline/spaces while preserving internal tabs/newlines/Unicode
        text = raw_text.strip(" \r\n")
        if not text:
            return ""

        if preserve_heading:
            pPr = p_elem.find(f"{{{W_NS}}}pPr")
            if pPr is not None:
                pStyle = pPr.find(f"{{{W_NS}}}pStyle")
                if pStyle is not None:
                    sid = pStyle.attrib.get(f"{{{W_NS}}}val") or pStyle.attrib.get("val") or ""
                    sname = styles_map.get(sid, sid.lower())
                    if sname == "title" or "heading 1" in sname or sname == "heading1":
                        return f"# {text}"
                    if "heading 2" in sname or sname == "heading2":
                        return f"## {text}"
                    if "heading 3" in sname or sname == "heading3":
                        return f"### {text}"
                    if "heading 4" in sname or sname == "heading4":
                        return f"#### {text}"
                    if "heading" in sname:
                        return f"### {text}"
                numPr = pPr.find(f"{{{W_NS}}}numPr")
                if numPr is not None and not text.startswith(("• ", "- ", "* ")):
                    return f"• {text}"
        return text
    except Exception as err:
        print(f"_extract_paragraph_xml warning: {err}", flush=True)
        return ""


def _extract_table_xml(tbl_elem, styles_map: dict, stats: dict, seen_txbx: set) -> list[str]:
    """Walk <w:tr> -> <w:tc> directly to extract exact table cells without duplicating merged cells."""
    lines: list[str] = []
    try:
        for tr in tbl_elem.findall(f"{{{W_NS}}}tr"):
            row_cells: list[str] = []
            for tc in tr.findall(f"{{{W_NS}}}tc"):
                tcPr = tc.find(f"{{{W_NS}}}tcPr")
                if tcPr is not None:
                    vMerge = tcPr.find(f"{{{W_NS}}}vMerge")
                    if vMerge is not None:
                        vm_val = vMerge.attrib.get(f"{{{W_NS}}}val") or vMerge.attrib.get("val") or ""
                        if vm_val.lower() != "restart":
                            # Continuation of vertical merge: keep empty cell placeholder to align columns
                            row_cells.append("")
                            continue

                cell_blocks: list[str] = []
                _walk_block_container(tc, styles_map, stats, seen_txbx, cell_blocks, preserve_heading=False)
                cell_text = " / ".join(b.replace("\n", " ").strip() for b in cell_blocks if b.strip())
                row_cells.append(cell_text)

            if any(c.strip() for c in row_cells):
                # Escape pipe chars inside cells so Markdown table structure stays clean
                escaped_cells = [c.replace("|", "\\|") for c in row_cells]
                lines.append("| " + " | ".join(escaped_cells) + " |")
    except Exception as err:
        print(f"_extract_table_xml warning: {err}", flush=True)
    return lines


def _walk_block_container(
    container_elem,
    styles_map: dict,
    stats: dict,
    seen_txbx: set,
    out_lines: list[str],
    preserve_heading: bool = True,
) -> None:
    """Walk <w:p>, <w:tbl>, and <w:sdt>/<w:sdtContent> in exact document order."""
    try:
        for child in container_elem:
            ns, local = _ns_tag(child)
            if ns != W_NS:
                continue
            if local == "p":
                p_text = _extract_paragraph_xml(child, styles_map, stats, seen_txbx, preserve_heading=preserve_heading)
                if p_text:
                    out_lines.append(p_text)
            elif local == "tbl":
                tbl_lines = _extract_table_xml(child, styles_map, stats, seen_txbx)
                if tbl_lines:
                    out_lines.append("\n".join(tbl_lines))
            elif local == "sdt":
                sdt_content = child.find(f"{{{W_NS}}}sdtContent")
                if sdt_content is not None:
                    _walk_block_container(sdt_content, styles_map, stats, seen_txbx, out_lines, preserve_heading=preserve_heading)
    except Exception as err:
        print(f"_walk_block_container warning: {err}", flush=True)


def _extract_docx_xml_complete(
    file_path: str,
    image_output_dir: str = "",
    doc_prefix: str = "docx",
) -> tuple[str, dict]:
    """
    Complete XML-accurate .docx extractor reading document.xml, headers, footers,
    footnotes, endnotes, math equations, textboxes, SmartArt, and embedded images in a single zip open.
    """
    stats = {
        "has_equations": False,
        "has_textboxes": False,
        "textbox_blocks": [],
        "embedded_images": 0,
        "extracted_images_list": [],
        "image_map": {},
        "image_output_dir": image_output_dir or "",
        "doc_prefix": doc_prefix or Path(file_path).stem or "docx",
        "zf": None,
        "zip_names_set": set(),
        "rels_map": {},
        "page_count": 1,
        "page_count_source": "estimated",
        "is_estimated": True,
    }
    seen_txbx: set[str] = set()
    out_lines: list[str] = []

    with zipfile.ZipFile(file_path, "r") as zf:
        names = zf.namelist()
        stats["zf"] = zf
        stats["zip_names_set"] = set(names)
        stats["rels_map"] = _parse_docx_rels(zf) if image_output_dir else {}
        styles_map = _parse_docx_styles_map(zf)

        # Embedded media count
        stats["embedded_images"] = sum(
            1 for name in names if name.lower().startswith("word/media/") and not name.endswith("/")
        )

        # 1) Main document body
        doc_xml_bytes = zf.read("word/document.xml") if "word/document.xml" in names else b""
        if doc_xml_bytes:
            doc_root = _xml_fromstring(doc_xml_bytes)
            body = doc_root.find(f"{{{W_NS}}}body")
            if body is not None:
                _walk_block_container(body, styles_map, stats, seen_txbx, out_lines)

        # Append unique textbox blocks that weren't already emitted inline
        existing_joined = "\n".join(out_lines)
        for tb in stats["textbox_blocks"]:
            if tb not in existing_joined:
                out_lines.append(tb)

        # 2) Headers & Footers (skip bare page numbers)
        hf_names = sorted(
            n for n in names
            if re.match(r"^word/(header|footer)\d*\.xml$", n, flags=re.IGNORECASE)
        )
        hf_seen = set()
        for hf_name in hf_names:
            try:
                hf_root = _xml_fromstring(zf.read(hf_name))
                hf_lines: list[str] = []
                _walk_block_container(hf_root, styles_map, stats, seen_txbx, hf_lines, preserve_heading=False)
                for ln in hf_lines:
                    clean_ln = ln.strip()
                    if clean_ln and not clean_ln.isdigit() and clean_ln not in hf_seen and clean_ln not in existing_joined:
                        hf_seen.add(clean_ln)
                        out_lines.append(clean_ln)
            except Exception as hf_err:
                print(f"Header/footer read skipped ({hf_name}): {hf_err}", flush=True)

        # 3) Footnotes & Endnotes
        for note_xml in ("word/footnotes.xml", "word/endnotes.xml"):
            if note_xml in names:
                try:
                    n_root = _xml_fromstring(zf.read(note_xml))
                    note_lines: list[str] = []
                    for note_el in n_root:
                        n_type = note_el.attrib.get(f"{{{W_NS}}}type") or note_el.attrib.get("type") or ""
                        if n_type in {"separator", "continuationSeparator"}:
                            continue
                        _walk_block_container(note_el, styles_map, stats, seen_txbx, note_lines, preserve_heading=False)
                    if note_lines:
                        out_lines.extend(note_lines)
                except Exception as fn_err:
                    print(f"Footnote/endnote read skipped ({note_xml}): {fn_err}", flush=True)

        # 4) SmartArt diagrams (word/diagrams/data*.xml <a:t>)
        diag_names = sorted(
            n for n in names if re.match(r"^word/diagrams/data\d*\.xml$", n, flags=re.IGNORECASE)
        )
        for d_name in diag_names:
            try:
                d_root = _xml_fromstring(zf.read(d_name))
                diag_texts = [el.text.strip() for el in d_root.iter(f"{{{A_NS}}}t") if el.text and el.text.strip()]
                if diag_texts:
                    out_lines.append(" • ".join(diag_texts))
            except Exception as d_err:
                print(f"SmartArt read skipped ({d_name}): {d_err}", flush=True)

        extracted = "\n\n".join(out_lines).strip()
        word_count = len(extracted.split()) if extracted else 0

        # 5) Page count from app.xml -> document.xml breaks -> word-count estimate
        page_count = None
        page_source = "estimated"
        is_estimated = True

        if "docProps/app.xml" in names:
            try:
                app_root = _xml_fromstring(zf.read("docProps/app.xml"))
                for elem in app_root.iter():
                    if _local_tag(elem) == "Pages" and elem.text and elem.text.strip().isdigit():
                        pages_meta = int(elem.text.strip())
                        if pages_meta >= 1 and not (pages_meta == 1 and word_count > 500):
                            page_count = pages_meta
                            page_source = "metadata"
                            is_estimated = False
                            break
            except Exception as meta_err:
                print(f"app.xml Pages check skipped: {meta_err}", flush=True)

        if page_count is None and doc_xml_bytes:
            try:
                break_count = 0
                for elem in doc_root.iter():
                    ltag = _local_tag(elem)
                    if ltag == "lastRenderedPageBreak":
                        break_count += 1
                    elif ltag == "br":
                        br_type = elem.attrib.get(f"{{{W_NS}}}type") or elem.attrib.get("type") or ""
                        if br_type.lower() == "page":
                            break_count += 1
                if break_count + 1 > 1:
                    page_count = break_count + 1
                    page_source = "breaks"
                    is_estimated = False
            except Exception as br_err:
                print(f"document.xml breaks check skipped: {br_err}", flush=True)

        if page_count is None:
            page_count = max(1, math.ceil(word_count / 320)) if word_count > 0 else 1
            page_source = "estimated"
            is_estimated = True

        stats["page_count"] = page_count
        stats["page_count_source"] = page_source
        stats["is_estimated"] = is_estimated
        stats["zf"] = None

    if image_output_dir and stats["embedded_images"] > 0:
        print(
            f"[DOCX_IMAGES] extracted_images={len(stats['extracted_images_list'])} vs "
            f"total_media_files={stats['embedded_images']}",
            flush=True,
        )

    return extracted, stats


def _inspect_docx_zip_metadata(file_path: str, word_count: int) -> tuple[int, str, bool, int]:
    """
    Single-pass zip inspection for .docx:
      - Counts embedded media files in word/media/
      - Reads docProps/app.xml <Pages>
      - Falls back to word/document.xml page break tags if needed
      - Falls back to word-count estimate: max(1, ceil(word_count / 320))
    Returns (page_count, page_count_source, is_estimated, embedded_image_count).
    """
    embedded_images = 0
    try:
        with zipfile.ZipFile(file_path, "r") as zf:
            names = zf.namelist()
            embedded_images = sum(
                1
                for name in names
                if name.lower().startswith("word/media/") and not name.endswith("/")
            )

            # a) Primary: docProps/app.xml <Pages>
            if "docProps/app.xml" in names:
                try:
                    app_xml = zf.read("docProps/app.xml")
                    root = ET.fromstring(app_xml)
                    for elem in root.iter():
                        tag_name = elem.tag.split("}")[-1] if "}" in elem.tag else elem.tag
                        if tag_name == "Pages" and elem.text and elem.text.strip().isdigit():
                            pages_meta = int(elem.text.strip())
                            if pages_meta >= 1 and not (pages_meta == 1 and word_count > 500):
                                return pages_meta, "metadata", False, embedded_images
                except Exception as meta_err:
                    print(f"_inspect_docx_zip_metadata app.xml skipped: {meta_err}", flush=True)

            # b) Fallback 1: XML page breaks in word/document.xml
            if "word/document.xml" in names:
                try:
                    doc_xml = zf.read("word/document.xml")
                    root = ET.fromstring(doc_xml)
                    w_ns = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
                    break_count = 0
                    for elem in root.iter():
                        tag_name = elem.tag.split("}")[-1] if "}" in elem.tag else elem.tag
                        if tag_name == "lastRenderedPageBreak":
                            break_count += 1
                        elif tag_name == "br":
                            br_type = elem.attrib.get(f"{{{w_ns}}}type") or elem.attrib.get("type") or ""
                            if br_type.lower() == "page":
                                break_count += 1
                    if break_count + 1 > 1:
                        return break_count + 1, "breaks", False, embedded_images
                except Exception as br_err:
                    print(f"_inspect_docx_zip_metadata breaks skipped: {br_err}", flush=True)

        # c) Fallback 2: Word-count estimate
        estimated = max(1, math.ceil(word_count / 320)) if word_count > 0 else 1
        return estimated, "estimated", True, embedded_images
    except Exception as e:
        print(f"_inspect_docx_zip_metadata error: {e}", flush=True)
        estimated = max(1, math.ceil(word_count / 320)) if word_count > 0 else 1
        return estimated, "estimated", True, embedded_images


def _count_docx_embedded_images(file_path: str) -> int:
    """Count embedded media files inside word/media/ of a .docx archive."""
    try:
        _, _, _, count = _inspect_docx_zip_metadata(file_path, 0)
        return count
    except Exception as err:
        print(f"_count_docx_embedded_images error: {err}", flush=True)
        return 0


def get_docx_page_count(file_path: str, extracted_text: str) -> tuple[int, str, bool]:
    """
    Accurately determine .docx page count using single-pass zip inspection.
    Returns (page_count, page_count_source, is_estimated).
    """
    try:
        word_count = len((extracted_text or "").split())
        page_count, page_source, is_estimated, _ = _inspect_docx_zip_metadata(file_path, word_count)
        return page_count, page_source, is_estimated
    except Exception as e:
        print(f"get_docx_page_count error: {e}", flush=True)
        word_count = len((extracted_text or "").split())
        return max(1, math.ceil(word_count / 320)), "estimated", True


def extract_document_details(
    file_path: str,
    ext: str,
    image_output_dir: str = "",
    doc_prefix: str = "",
) -> dict:
    """
    Extract complete document text and accurate page/slide/word metadata without silent truncation.
    Returns dict with: text, page_count, page_count_source, is_estimated, word_count, char_count,
    unit_label, embedded_image_count, warning_message.
    """
    try:
        t_start = time.perf_counter()
        clean_ext = (ext or Path(file_path).suffix).lower()
        filename = Path(file_path).name

        if clean_ext == ".doc":
            raise ValueError(
                "Legacy .doc format is not supported directly. Please convert it to .docx or .pdf and upload again."
            )

        if clean_ext in {".txt", ".md"}:
            with open(file_path, "r", encoding="utf-8", errors="replace") as f:
                content = f.read().strip()
            if not content:
                raise ValueError("Uploaded text/markdown file is empty.")
            word_count = len(content.split())
            char_count = len(content)
            est_pages = max(1, math.ceil(word_count / 320))
            read_ms = int((time.perf_counter() - t_start) * 1000)
            print(
                f"[DOC_EXTRACT] {filename} ({clean_ext}) | ~{est_pages} pages (estimated) | "
                f"{word_count} words | {char_count} chars | read_ms={read_ms}",
                flush=True,
            )
            return {
                "text": content,
                "page_count": est_pages,
                "page_count_source": "estimated",
                "is_estimated": True,
                "word_count": word_count,
                "char_count": char_count,
                "unit_label": "pages",
                "embedded_image_count": 0,
                "warning_message": "",
                "read_ms": read_ms,
            }

        if clean_ext == ".docx":
            t_xml = time.perf_counter()
            extracted, xml_stats = _extract_docx_xml_complete(
                file_path,
                image_output_dir=image_output_dir,
                doc_prefix=doc_prefix or Path(filename).stem,
            )
            xml_ms = int((time.perf_counter() - t_xml) * 1000)

            embedded_images = int(xml_stats.get("embedded_images", 0))
            image_map = xml_stats.get("image_map", {})
            extracted_img_count = len(xml_stats.get("extracted_images_list", []))
            page_count = int(xml_stats.get("page_count", 1))
            page_source = str(xml_stats.get("page_count_source", "estimated"))
            is_estimated = bool(xml_stats.get("is_estimated", True))
            has_equations = bool(xml_stats.get("has_equations", False))
            has_textboxes = bool(xml_stats.get("has_textboxes", False))

            if not extracted:
                if embedded_images > 0 and extracted_img_count == 0:
                    raise ValueError(
                        f"No readable text was found in this DOCX file, though it contains {embedded_images} embedded image(s). "
                        "Please export it as a PDF and upload again for OCR/vision extraction."
                    )
                if not extracted_img_count:
                    raise ValueError("No readable text was found in this DOCX file.")

            word_count = len(extracted.split())
            char_count = len(extracted)

            warning_msg = ""
            if word_count < 200 and page_count >= 3 and embedded_images > 0 and extracted_img_count == 0:
                warning_msg = (
                    f"Note: This .docx has {page_count} pages and {embedded_images} embedded images but only {word_count} words of text. "
                    "It appears to contain mostly screenshots/scanned images (which plain text extraction skips)."
                )

            read_ms = int((time.perf_counter() - t_start) * 1000)
            preview_300 = extracted[:300].replace("\n", "\\n")
            print(
                f"[DOCX_XML_EXTRACT] {filename} | page_count={page_count} (source={page_source}) | "
                f"words={word_count} | chars={char_count} | embedded_images={embedded_images} | "
                f"extracted_images={extracted_img_count} | has_equations={has_equations} | "
                f"has_textboxes={has_textboxes} | xml_ms={xml_ms} | total_read_ms={read_ms}\n"
                f"[DOCX_PREVIEW_300] {preview_300}",
                flush=True,
            )

            return {
                "text": extracted,
                "page_count": page_count,
                "page_count_source": page_source,
                "is_estimated": is_estimated,
                "word_count": word_count,
                "char_count": char_count,
                "unit_label": "pages",
                "embedded_image_count": embedded_images,
                "extracted_image_count": extracted_img_count,
                "image_map": image_map,
                "has_equations": has_equations,
                "has_textboxes": has_textboxes,
                "warning_message": warning_msg,
                "read_ms": read_ms,
            }

        if clean_ext == ".pptx":
            if Presentation is None:
                raise RuntimeError("python-pptx is not installed. Please install requirements.")
            prs = Presentation(file_path)
            slide_blocks = []

            for idx, slide in enumerate(prs.slides, start=1):
                try:
                    slide_lines = []
                    title_text = ""
                    try:
                        if slide.shapes.title and slide.shapes.title.text:
                            title_text = slide.shapes.title.text.strip()
                    except Exception:
                        title_text = ""

                    header = f"Slide {idx}: {title_text}" if title_text else f"Slide {idx}:"
                    slide_lines.append(header)

                    for shape in slide.shapes:
                        try:
                            if shape.has_text_frame:
                                para_texts = []
                                for p in shape.text_frame.paragraphs:
                                    t = (p.text or "").strip()
                                    if t and t != title_text:
                                        para_texts.append(t)
                                if para_texts:
                                    slide_lines.append("\n".join(para_texts))

                            if shape.has_table:
                                tbl_lines = []
                                for row in shape.table.rows:
                                    cells = [
                                        re.sub(r"\s+", " ", (cell.text or "").strip())
                                        for cell in row.cells
                                    ]
                                    if any(cells):
                                        tbl_lines.append("| " + " | ".join(cells) + " |")
                                if tbl_lines:
                                    slide_lines.append("\n".join(tbl_lines))
                        except Exception as shape_err:
                            print(f"PPTX shape skipped on slide {idx}: {shape_err}", flush=True)
                            continue

                    if len(slide_lines) > 1 or title_text:
                        slide_blocks.append("\n".join(slide_lines))
                except Exception as slide_err:
                    print(f"PPTX slide {idx} skipped: {slide_err}", flush=True)
                    continue

            extracted = "\n\n---\n\n".join(slide_blocks).strip()
            if not extracted:
                raise ValueError("No readable slide text was found in this PPTX presentation.")
            slide_count = len(prs.slides)
            word_count = len(extracted.split())
            char_count = len(extracted)
            read_ms = int((time.perf_counter() - t_start) * 1000)
            print(
                f"[PPTX_EXTRACT] {filename} | {slide_count} slides | {word_count} words | {char_count} chars | read_ms={read_ms}",
                flush=True,
            )
            return {
                "text": extracted,
                "page_count": slide_count,
                "page_count_source": "slides",
                "is_estimated": False,
                "word_count": word_count,
                "char_count": char_count,
                "unit_label": "slides",
                "embedded_image_count": 0,
                "warning_message": "",
                "read_ms": read_ms,
            }

        raise ValueError(f"Document text extraction is not supported for '{clean_ext}'.")
    except ValueError:
        raise
    except Exception as e:
        traceback.print_exc()
        raise ValueError(f"Error parsing document: {str(e)}")


def extract_text_from_document(file_path: str, ext: str) -> str:
    """Extract clean structured text from .docx, .pptx, .txt, or .md files."""
    details = extract_document_details(file_path, ext)
    return details["text"]


def split_text_into_chunks(
    text: str,
    target_chars: int = 26000,
    overlap_chars: int = 400,
) -> list[str]:
    """
    Split long document text along headings or paragraph breaks (\n\n) into balanced chunks
    so sections stay coherent and a ~32-page doc splits into ~2-5 chunks.
    """
    try:
        t0 = time.perf_counter()
        clean_text = (text or "").strip()
        if not clean_text:
            return []
        if len(clean_text) <= target_chars:
            return [clean_text]

        paragraphs = re.split(r"\n{2,}", clean_text)
        raw_chunks = []
        current = []
        current_len = 0

        for para in paragraphs:
            p = para.strip()
            if not p:
                continue

            if len(p) > target_chars:
                if current:
                    raw_chunks.append("\n\n".join(current))
                    current = []
                    current_len = 0
                for i in range(0, len(p), target_chars):
                    raw_chunks.append(p[i : i + target_chars])
                continue

            is_heading = p.startswith("#")
            projected = current_len + len(p) + 2
            if current and (projected > target_chars or (is_heading and current_len >= int(target_chars * 0.6))):
                raw_chunks.append("\n\n".join(current))
                current = [p]
                current_len = len(p)
            else:
                current.append(p)
                current_len = projected

        if current:
            raw_chunks.append("\n\n".join(current))

        split_ms = int((time.perf_counter() - t0) * 1000)
        print(
            f"[DOC_SPLIT] {len(clean_text)} chars -> {len(raw_chunks)} chunk(s) "
            f"(target={target_chars}, non-duplicating) in {split_ms}ms",
            flush=True,
        )
        return raw_chunks
    except Exception as err:
        print(f"split_text_into_chunks error: {err}", flush=True)
        return [text[i : i + target_chars] for i in range(0, len(text), target_chars)]


def get_chunk_overlap_context(prev_chunk: str, overlap_chars: int = 400) -> str:
    """Return a clean read-only tail snippet from the previous chunk for AI context (never rendered)."""
    try:
        if not prev_chunk or overlap_chars <= 0:
            return ""
        tail = prev_chunk[-overlap_chars:].lstrip()
        space_idx = tail.find(" ")
        if 0 <= space_idx < len(tail) - 1:
            tail = tail[space_idx + 1 :].strip()
        return tail
    except Exception:
        return ""


def convert_docx_to_temp_pdf(docx_path: str) -> tuple[str, str, str]:
    """
    Convert a .docx file to a temporary PDF for exact PDF-pipeline parity.
    Tries:
      1) LibreOffice headless (soffice)
      2) MS Word via docx2pdf (with pythoncom.CoInitialize/CoUninitialize for worker threads)
    Returns (temp_pdf_path, converter_used, fallback_notice).
    Never modifies the original .docx file.
    """
    temp_dir = None
    temp_pdf_path = ""
    try:
        if not docx_path or not os.path.exists(docx_path):
            return "", "none", "Source .docx file not found."

        # 1) Try LibreOffice headless
        soffice_bin = shutil.which("soffice")
        if not soffice_bin:
            win_lo = r"C:\Program Files\LibreOffice\program\soffice.exe"
            if os.path.exists(win_lo):
                soffice_bin = win_lo

        if soffice_bin:
            try:
                temp_dir = tempfile.mkdtemp(prefix="vs_lo_pdf_")
                proc = subprocess.run(
                    [soffice_bin, "--headless", "--convert-to", "pdf", "--outdir", temp_dir, docx_path],
                    capture_output=True,
                    text=True,
                    timeout=90,
                )
                expected_pdf = os.path.join(temp_dir, Path(docx_path).stem + ".pdf")
                if proc.returncode == 0 and os.path.exists(expected_pdf) and os.path.getsize(expected_pdf) > 0:
                    if fitz is not None:
                        with fitz.open(expected_pdf) as pdf_doc:
                            if pdf_doc.page_count >= 1:
                                print(f"[DOCX_TO_PDF] Converted via LibreOffice ({pdf_doc.page_count} pages): {expected_pdf}", flush=True)
                                return expected_pdf, "libreoffice", ""
                    else:
                        return expected_pdf, "libreoffice", ""
            except Exception as lo_err:
                print(f"[DOCX_TO_PDF] LibreOffice conversion skipped: {lo_err}", flush=True)
                if temp_dir and os.path.exists(temp_dir):
                    shutil.rmtree(temp_dir, ignore_errors=True)
                    temp_dir = None

        # 2) Try MS Word via docx2pdf (Windows COM)
        if docx2pdf_convert is not None:
            com_initialized = False
            try:
                with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf", prefix="vs_word_") as tmp_pdf:
                    temp_pdf_path = tmp_pdf.name

                if pythoncom is not None:
                    pythoncom.CoInitialize()
                    com_initialized = True

                docx2pdf_convert(docx_path, temp_pdf_path)

                if os.path.exists(temp_pdf_path) and os.path.getsize(temp_pdf_path) > 0:
                    if fitz is not None:
                        with fitz.open(temp_pdf_path) as pdf_doc:
                            if pdf_doc.page_count >= 1:
                                print(f"[DOCX_TO_PDF] Converted via MS Word ({pdf_doc.page_count} pages): {temp_pdf_path}", flush=True)
                                return temp_pdf_path, "ms_word", ""
                    else:
                        return temp_pdf_path, "ms_word", ""
            except Exception as word_err:
                print(f"[DOCX_TO_PDF] MS Word conversion failed: {word_err}", flush=True)
                if temp_pdf_path and os.path.exists(temp_pdf_path):
                    try:
                        os.remove(temp_pdf_path)
                    except Exception:
                        pass
                temp_pdf_path = ""
            finally:
                if com_initialized and pythoncom is not None:
                    try:
                        pythoncom.CoUninitialize()
                    except Exception:
                        pass

        notice = (
            "DOCX-to-PDF converter unavailable (LibreOffice not found; MS Word / docx2pdf not available). "
            "Using XML text fallback. For full visual + diagram parity, install LibreOffice or run: pip install docx2pdf."
        )
        return "", "xml_fallback", notice
    except Exception as e:
        traceback.print_exc()
        return "", "xml_fallback", f"DOCX-to-PDF conversion error: {str(e)}"


def _split_text_into_chunks(text: str, chunk_size: int = 26000) -> list[str]:
    return split_text_into_chunks(text, target_chars=chunk_size, overlap_chars=0)


def generate_document_chunk_notes(
    chunk_text: str,
    chunk_index: int,
    total_chunks: int,
    original_name: str,
    subject: str = "General",
    unit: str = "Unit 1",
    ext: str = ".txt",
    mode: str = "exact",
    prev_context: str = "",
    status_callback=None,
) -> str:
    """Generate clean semantic HTML notes for a single document chunk (1-indexed)."""
    try:
        if not (chunk_text or "").strip():
            return ""

        clean_subject = (subject or "General").strip()
        clean_unit = (unit or "Unit 1").strip()
        clean_name = (original_name or "Document").strip()
        part_label = f"Part {chunk_index} of {total_chunks}" if total_chunks > 1 else "Full Document"
        img_rule = (
            "- IMPORTANT: Preserve any [[IMG_REF_...]] placeholder tokens verbatim at their exact position in the HTML.\n"
            if "[[IMG_REF_" in chunk_text
            else ""
        )

        if mode == "mindmap":
            prompt = (
                f"Context: Subject = {clean_subject}, Unit = {clean_unit}, File = {clean_name} ({ext}), {part_label}.\n"
                "Convert the following document content into crisp, high-yield exam revision notes in clean HTML:\n"
                "- <h1>Main Topic Title</h1>\n"
                "- <h2>Core Summary</h2> (2 to 3 crisp sentences)\n"
                "- <h2>Key Concepts</h2> (bullet list with <strong>bold key terms</strong>)\n"
                "- <h2>Formulas & Quick Takeaways</h2> (only if formulas/dates/comparisons exist)\n"
                "- Use <table class=\"extracted-table\"> if comparison tables help.\n"
                f"{img_rule}"
                "Return ONLY raw semantic HTML without markdown code fences.\n\n"
                f"DOCUMENT CONTENT:\n{chunk_text}"
            )
            task_label = f"DOC_MINDMAP_NOTES_{ext.lstrip('.').upper()}"
        else:
            prompt = (
                f"Context: Subject = {clean_subject}, Unit = {clean_unit}, File = {clean_name} ({ext}), {part_label}.\n"
                "Transcribe the EXACT text, headings, definitions, formulas, code snippets, and tables from this document into clean HTML "
                "(<h1>, <h2>, <h3>, <p>, <ul>, <li>, <strong>, <table class=\"extracted-table\">).\n"
                "STRICT RULES:\n"
                "- Preserve every exact word, technical term, number, unit, formula, and table cell in original order.\n"
                "- Do NOT summarize, condense, paraphrase, or add a 'Key Takeaways' summary section.\n"
                f"{img_rule}"
                "- Return ONLY raw semantic HTML without markdown code fences.\n\n"
                f"DOCUMENT CONTENT:\n{chunk_text}"
            )
            task_label = f"DOC_EXACT_NOTES_{ext.lstrip('.').upper()}"

        raw_html = _call_model_with_fallback(
            parts=[prompt],
            models_to_try=FALLBACK_MODELS,
            thinking_budget=0,
            max_output_tokens=6144,
            task_label=task_label,
            expect_json=False,
            status_callback=status_callback,
        )
        return _strip_code_fences(raw_html)
    except Exception as e:
        traceback.print_exc()
        raise e


def generate_notes_from_document_text(
    extracted_text: str,
    original_name: str,
    subject: str = "General",
    unit: str = "Unit 1",
    ext: str = ".txt",
    mode: str = "exact",
) -> str:
    """Convert extracted document text (.docx/.pptx/.txt/.md) into structured exam-ready HTML notes."""
    try:
        if not (extracted_text or "").strip():
            raise ValueError("No text was found to extract from the document.")

        chunks = split_text_into_chunks(extracted_text, target_chars=26000, overlap_chars=400)
        total_chunks = len(chunks)
        section_html_parts = []

        for idx, chunk_text in enumerate(chunks, start=1):
            cleaned_chunk = generate_document_chunk_notes(
                chunk_text=chunk_text,
                chunk_index=idx,
                total_chunks=total_chunks,
                original_name=original_name,
                subject=subject,
                unit=unit,
                ext=ext,
                mode=mode,
            )
            if cleaned_chunk:
                section_html_parts.append(cleaned_chunk)

        if len(section_html_parts) == 1:
            return section_html_parts[0]
        return "\n<hr class=\"section-divider\" />\n".join(section_html_parts)
    except Exception as e:
        traceback.print_exc()
        raise e


def _timestamp_to_seconds(ts_str: str) -> int:
    try:
        parts = [int(p) for p in ts_str.strip().split(":")]
        if len(parts) == 2:
            return parts[0] * 60 + parts[1]
        if len(parts) == 3:
            return parts[0] * 3600 + parts[1] * 60 + parts[2]
        return 0
    except Exception:
        return 0


def linkify_media_timestamps(html_text: str) -> str:
    """Convert [MM:SS] or [HH:MM:SS] markers into clickable media seek badges."""
    try:
        if not html_text:
            return ""

        def _replacer(match_obj):
            ts_label = match_obj.group(1)
            sec = _timestamp_to_seconds(ts_label)
            return (
                f'<button type="button" class="media-timestamp" data-seconds="{sec}" '
                f'contenteditable="false">[{ts_label}]</button>'
            )

        # Avoid double-wrapping timestamps already inside <button ...> or <a ...>
        segments = re.split(
            r"(<(?:button|a)\b[^>]*>.*?</(?:button|a)>)",
            html_text,
            flags=re.IGNORECASE | re.DOTALL,
        )
        out = []
        for idx, seg in enumerate(segments):
            if idx % 2 == 1:
                out.append(seg)
            else:
                out.append(re.sub(r"\[(\d{1,2}:\d{2}(?::\d{2})?)\]", _replacer, seg))
        return "".join(out)
    except Exception as e:
        print(f"linkify_media_timestamps error: {e}", flush=True)
        return html_text or ""


def _get_file_state_name(file_obj) -> str:
    try:
        state = getattr(file_obj, "state", None)
        if state is None:
            return ""
        name = getattr(state, "name", None)
        if name:
            return str(name).upper()
        return str(state).split(".")[-1].upper()
    except Exception:
        return ""


def process_uploaded_media_with_gemini(
    file_path: str,
    mime_type: str,
    source_kind: str,
    original_name: str,
    subject: str = "General",
    unit: str = "Unit 1",
    mode: str = "exact",
) -> str:
    """Upload audio/video to Gemini Files API, poll until ACTIVE, generate notes, and delete remote file."""
    uploaded_file = None
    try:
        if client is None:
            raise RuntimeError("Gemini client is not ready. Please check GEMINI_API_KEY in your .env file.")

        clean_subject = (subject or "General").strip()
        clean_unit = (unit or "Unit 1").strip()
        clean_name = (original_name or "Lecture Media").strip()
        media_label = "video lecture" if source_kind == "video" else "audio lecture"

        print(f"[MEDIA_UPLOAD] Uploading {source_kind} '{clean_name}' ({mime_type}) to Gemini Files API...", flush=True)
        try:
            uploaded_file = client.files.upload(
                file=file_path,
                config={"mime_type": mime_type},
            )
        except Exception as upload_err:
            err_msg = str(upload_err).upper()
            if "UNSUPPORTED" in err_msg or "MIME" in err_msg or "CODEC" in err_msg or "INVALID_ARGUMENT" in err_msg:
                raise ValueError(
                    f"This {source_kind} container or codec is not supported by the Gemini API. "
                    "Please convert it to .mp4 (video) or .mp3 / .wav (audio) and upload again."
                )
            raise

        # Poll file status safely until ACTIVE
        start_poll = time.time()
        state_name = _get_file_state_name(uploaded_file)

        while state_name == "PROCESSING":
            if (time.time() - start_poll) > MEDIA_POLL_TIMEOUT_SECONDS:
                raise TimeoutError(
                    "Media processing on Gemini took longer than 240 seconds. "
                    "Please try a shorter clip or compressed .mp4/.mp3 file."
                )
            time.sleep(MEDIA_POLL_INTERVAL_SECONDS)
            uploaded_file = client.files.get(name=uploaded_file.name)
            state_name = _get_file_state_name(uploaded_file)

        if state_name == "FAILED":
            raise ValueError(
                f"Processing failed for this {source_kind} file (unsupported codec or corrupted file). "
                "Please try a standard .mp4 (video) or .mp3 / .wav (audio) format."
            )

        if mode == "mindmap":
            prompt = (
                f"Context: Subject = {clean_subject}, Unit = {clean_unit}, Media = {clean_name} ({media_label}).\n"
                f"Analyze this uploaded {media_label} carefully (including spoken explanations and any visual slides/board frames).\n"
                "If the lecture is in Hindi, Hinglish, or another non-English language, produce crisp, structured English study notes while preserving key technical terms.\n"
                "Generate high-yield exam revision notes in clean semantic HTML:\n"
                "- <h1>Main Lecture Title</h1>\n"
                "- <h2>Core Summary</h2> (2-3 crisp sentences)\n"
                "- <h2>Key Concepts</h2> (bullet list with <strong>bold key terms</strong> and clickable timestamp markers like [02:15] or [01:05:30] for long files)\n"
                "- <h2>Formulas & Quick Takeaways</h2>\n"
                "Return ONLY raw HTML without markdown code fences."
            )
            task_label = f"MEDIA_MINDMAP_{source_kind.upper()}"
        else:
            prompt = (
                f"Context: Subject = {clean_subject}, Unit = {clean_unit}, Media = {clean_name} ({media_label}).\n"
                f"Analyze this uploaded {media_label} thoroughly (listening to spoken explanations and reading any visual slides/board diagrams if video).\n"
                "If the lecture is in Hindi, Hinglish, or another non-English language, produce crisp, structured English study notes while preserving key technical terms.\n"
                "Generate comprehensive, exam-oriented study notes in clean semantic HTML:\n"
                "- Include a clear <h1> title, <h2>Overview</h2>, logical <h2>/<h3> section headings, "
                "<ul>/<li> bullet points with <strong>bold key terms</strong>, and <table class=\"extracted-table\"> for comparisons where useful.\n"
                "- Include clickable timestamp markers formatted strictly as [MM:SS] (or [HH:MM:SS] for files over 1 hour) anchored to major topics, spoken explanations, or visual frames.\n"
                "- End with <h2>Key Takeaways & Formulas</h2>.\n"
                "- Return ONLY raw semantic HTML without markdown code fences."
            )
            task_label = f"MEDIA_NOTES_{source_kind.upper()}"

        try:
            raw_html = _call_model_with_fallback(
                parts=[uploaded_file, prompt],
                models_to_try=FALLBACK_MODELS,
                thinking_budget=0,
                max_output_tokens=4096,
                task_label=task_label,
                expect_json=False,
            )
        except Exception as gen_err:
            err_upper = str(gen_err).upper()
            if any(k in err_upper for k in ("CODEC", "UNSUPPORTED", "MIME", "DECODE", "CORRUPT", "400", "INVALID_ARGUMENT")):
                raise ValueError(
                    f"Could not process this {source_kind} file (possible unsupported codec or container). "
                    "Please try a standard .mp4 (video) or .mp3 / .wav (audio) format."
                )
            raise

        cleaned_html = _strip_code_fences(raw_html)
        return linkify_media_timestamps(cleaned_html)
    except (ValueError, TimeoutError, RuntimeError):
        raise
    except Exception as e:
        traceback.print_exc()
        raise ValueError(f"Media processing error: {str(e)}")
    finally:
        if uploaded_file is not None and getattr(uploaded_file, "name", None):
            try:
                client.files.delete(name=uploaded_file.name)
                print(f"[MEDIA_CLEANUP] Deleted remote Gemini file: {uploaded_file.name}", flush=True)
            except Exception as del_err:
                print(f"[MEDIA_CLEANUP] Remote file delete skipped: {del_err}", flush=True)


def extract_text_from_practice_upload(
    file_path: str,
    ext: str,
    mime_type: str = "",
    max_chars: int = 45000,
) -> str:
    """Extract clean plain text from an uploaded PYQ or notes file (.pdf, .png, .jpg, .jpeg, .webp, .txt, .md, .docx)."""
    try:
        clean_ext = (ext or "").strip().lower()
        if clean_ext in {".txt", ".md", ".docx"}:
            text = extract_text_from_document(file_path, clean_ext)
            return (text or "")[:max_chars].strip()

        if clean_ext == ".pdf":
            import fitz  # pymupdf
            from backend.ai_service import extract_text_from_image_bytes

            doc = fitz.open(file_path)
            try:
                page_texts = []
                for idx in range(len(doc)):
                    pg_txt = (doc[idx].get_text("text") or "").strip()
                    if pg_txt:
                        page_texts.append(f"--- Page {idx + 1} ---\n{pg_txt}")
                combined = "\n\n".join(page_texts).strip()

                # Fallback to lightweight Gemini vision OCR if PDF is scanned/image-only
                if len(combined) < 150 and len(doc) > 0:
                    ocr_parts = []
                    for idx in range(min(len(doc), 10)):
                        pix = doc[idx].get_pixmap(dpi=150)
                        png_bytes = pix.tobytes("png")
                        pg_ocr = extract_text_from_image_bytes(png_bytes, "image/png")
                        if pg_ocr:
                            ocr_parts.append(f"--- Page {idx + 1} ---\n{pg_ocr}")
                    combined = "\n\n".join(ocr_parts).strip()

                return combined[:max_chars].strip()
            finally:
                doc.close()

        if clean_ext in {".png", ".jpg", ".jpeg", ".webp"}:
            from backend.ai_service import extract_text_from_image_bytes

            with open(file_path, "rb") as f:
                img_bytes = f.read()
            text = extract_text_from_image_bytes(img_bytes, mime_type or "image/png")
            return (text or "")[:max_chars].strip()

        raise ValueError(f"Unsupported file format '{clean_ext}'. Allowed formats: .pdf, .png, .jpg, .jpeg, .webp, .txt, .docx.")
    except ValueError:
        raise
    except Exception as e:
        traceback.print_exc()
        raise ValueError(f"Could not extract text from uploaded file: {str(e)}")


# =========================================================================
# PHASE 9A: ADAPTIVE PDF PAGE RENDERING & COMPACT RETRY HELPERS
# =========================================================================


def render_pdf_page_adaptive(
    page,
    dpi: int = 200,
    max_edge_px: int = 2048,
    jpeg_quality: int = 90,
) -> tuple[bytes, str, int, int]:
    """
    Render a PyMuPDF page at readable DPI (default 200) capped at max_edge_px on the longest edge.
    Encodes as crisp RGB JPEG (or PNG if small) and releases pixmap resources immediately.
    Returns (image_bytes, mime_type, width, height).
    """
    import io as _io
    import fitz as _fitz
    from PIL import Image as _Image

    pix = None
    try:
        rect = page.rect
        base_zoom = max(1.0, float(dpi) / 72.0)
        longest_pt = max(float(rect.width), float(rect.height), 1.0)
        if longest_pt * base_zoom > max_edge_px:
            zoom = float(max_edge_px) / longest_pt
        else:
            zoom = base_zoom

        mat = _fitz.Matrix(zoom, zoom)
        pix = page.get_pixmap(matrix=mat, alpha=False)
        w, h = int(pix.width), int(pix.height)

        png_bytes = pix.tobytes("png")
        # Keep small PNGs directly; convert dense/large (>220 KB) pages to high-quality RGB JPEG
        if len(png_bytes) <= 220 * 1024:
            return png_bytes, "image/png", w, h

        img = _Image.frombytes("RGB", [w, h], pix.samples)
        buf = _io.BytesIO()
        img.save(buf, format="JPEG", quality=int(jpeg_quality), optimize=True)
        jpg_bytes = buf.getvalue()
        if len(jpg_bytes) < len(png_bytes):
            return jpg_bytes, "image/jpeg", w, h
        return png_bytes, "image/png", w, h
    except Exception as e:
        traceback.print_exc()
        raise e
    finally:
        pix = None


def make_compact_retry_image(
    img_bytes: bytes,
    max_edge_px: int = 1550,
    jpeg_quality: int = 82,
) -> tuple[bytes, str, int, int]:
    """
    Create a compact RGB JPEG retry variant capped at max_edge_px for slow/504 page retries.
    Returns (compact_bytes, 'image/jpeg', width, height).
    """
    import io as _io
    from PIL import Image as _Image

    try:
        with _Image.open(_io.BytesIO(img_bytes)) as img:
            rgb = img.convert("RGB")
            w, h = rgb.size
            longest = max(w, h, 1)
            if longest > max_edge_px:
                scale = float(max_edge_px) / float(longest)
                new_w = max(1, int(round(w * scale)))
                new_h = max(1, int(round(h * scale)))
                rgb = rgb.resize((new_w, new_h), _Image.Resampling.LANCZOS)
                w, h = new_w, new_h

            buf = _io.BytesIO()
            rgb.save(buf, format="JPEG", quality=int(jpeg_quality), optimize=True)
            return buf.getvalue(), "image/jpeg", w, h
    except Exception as e:
        traceback.print_exc()
        return img_bytes, "image/jpeg", 0, 0
