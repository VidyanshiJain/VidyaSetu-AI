import json
import re
import time
import traceback
import urllib.parse
import urllib.request

from google.genai import types

from backend.ai_service import (
    _call_model_with_fallback,
    _parse_json_safely,
    _strip_code_fences,
)

try:
    from youtube_transcript_api import YouTubeTranscriptApi
except ImportError:
    YouTubeTranscriptApi = None


def extract_video_id(url: str) -> str:
    """Extract 11-char YouTube video ID from watch, youtu.be, shorts, embed, or live URLs."""
    try:
        raw = (url or "").strip()
        if not raw:
            raise ValueError("YouTube URL khali hai.")

        if not raw.startswith(("http://", "https://")):
            raw = "https://" + raw

        parsed = urllib.parse.urlparse(raw)
        host = (parsed.netloc or "").lower()
        path = parsed.path or ""

        video_id = ""
        if "youtu.be" in host:
            video_id = path.strip("/").split("/")[0]
        elif "youtube.com" in host or "youtube-nocookie.com" in host:
            if path == "/watch":
                qs = urllib.parse.parse_qs(parsed.query)
                video_id = (qs.get("v") or [""])[0]
            else:
                match = re.match(r"^/(?:shorts|embed|live|v)/([A-Za-z0-9_-]{11})", path)
                if match:
                    video_id = match.group(1)

        if not re.match(r"^[A-Za-z0-9_-]{11}$", video_id or ""):
            raise ValueError("Valid YouTube video URL daalein (e.g., https://youtu.be/... ya https://www.youtube.com/watch?v=...).")

        return video_id
    except ValueError:
        raise
    except Exception as e:
        traceback.print_exc()
        raise ValueError(f"YouTube URL parse nahi ho paaya: {str(e)}")


def fetch_youtube_metadata(url: str) -> dict:
    """Fetch public YouTube oEmbed metadata with safe fallbacks."""
    try:
        video_id = extract_video_id(url)
        canonical_url = f"https://www.youtube.com/watch?v={video_id}"
        thumbnail_url = f"https://img.youtube.com/vi/{video_id}/hqdefault.jpg"
        title = f"YouTube Lecture ({video_id})"
        author = "YouTube Channel"

        try:
            oembed_url = (
                "https://www.youtube.com/oembed?url="
                + urllib.parse.quote(canonical_url, safe="")
                + "&format=json"
            )
            req = urllib.request.Request(
                oembed_url,
                headers={"User-Agent": "VidyaSetu-AI/1.0"},
            )
            with urllib.request.urlopen(req, timeout=6) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                if isinstance(data, dict):
                    title = str(data.get("title") or title).strip()
                    author = str(data.get("author_name") or author).strip()
                    if data.get("thumbnail_url"):
                        thumbnail_url = str(data["thumbnail_url"])
        except Exception as oembed_err:
            print(f"YouTube oEmbed fallback for {video_id}: {oembed_err}", flush=True)

        return {
            "video_id": video_id,
            "title": title,
            "author": author,
            "thumbnail_url": thumbnail_url,
            "canonical_url": canonical_url,
        }
    except ValueError:
        raise
    except Exception as e:
        traceback.print_exc()
        raise ValueError(f"YouTube metadata fetch error: {str(e)}")


def _format_mm_ss(seconds_float: float) -> str:
    try:
        total_sec = max(0, int(seconds_float))
        mins, secs = divmod(total_sec, 60)
        hours, mins = divmod(mins, 60)
        if hours > 0:
            return f"{hours:02d}:{mins:02d}:{secs:02d}"
        return f"{mins:02d}:{secs:02d}"
    except Exception:
        return "00:00"


def _cap_transcript_evenly(text: str, max_chars: int = 75000) -> str:
    try:
        if len(text) <= max_chars:
            return text
        part_len = max_chars // 3
        mid_start = max(0, (len(text) // 2) - (part_len // 2))
        return (
            text[:part_len]
            + "\n\n[... middle section sampled ...]\n\n"
            + text[mid_start : mid_start + part_len]
            + "\n\n[... concluding section ...]\n\n"
            + text[-part_len:]
        )
    except Exception:
        return text[:max_chars]


def fetch_youtube_transcript(video_id: str) -> dict:
    """Fetch and timestamp-group YouTube transcript (supports both v1.x and v0.x APIs)."""
    try:
        if YouTubeTranscriptApi is None:
            raise RuntimeError(
                "youtube-transcript-api install nahi hai. '.venv\\Scripts\\python.exe -m pip install youtube-transcript-api' run karein."
            )

        # Support both v0.x (class method list_transcripts) and v1.x (instance method list)
        if hasattr(YouTubeTranscriptApi, "list_transcripts"):
            transcript_list = YouTubeTranscriptApi.list_transcripts(video_id)
        else:
            api = YouTubeTranscriptApi()
            transcript_list = api.list(video_id)

        preferred_langs = ["en", "en-IN", "en-US", "en-GB", "hi"]
        chosen_transcript = None

        try:
            chosen_transcript = transcript_list.find_transcript(preferred_langs)
        except Exception:
            try:
                chosen_transcript = transcript_list.find_generated_transcript(preferred_langs)
            except Exception:
                for t in transcript_list:
                    chosen_transcript = t
                    break

        if chosen_transcript is None:
            raise ValueError("Is video ke liye koi bhi caption/transcript track nahi mila.")

        raw_entries = chosen_transcript.fetch()
        entries = list(raw_entries)
        if not entries:
            raise ValueError("Video transcript khali hai.")

        # Group snippets into ~35-second timestamped blocks
        grouped_lines = []
        bucket_start = None
        bucket_texts = []
        last_end_sec = 0

        for entry in entries:
            if isinstance(entry, dict):
                txt = str(entry.get("text", "")).replace("\n", " ").strip()
                start_sec = float(entry.get("start", 0))
                dur_sec = float(entry.get("duration", 0))
            else:
                txt = str(getattr(entry, "text", "")).replace("\n", " ").strip()
                start_sec = float(getattr(entry, "start", 0))
                dur_sec = float(getattr(entry, "duration", 0))

            last_end_sec = max(last_end_sec, int(start_sec + dur_sec))
            if not txt:
                continue

            if bucket_start is None:
                bucket_start = start_sec

            if (start_sec - bucket_start) >= 35 and bucket_texts:
                grouped_lines.append(f"[{_format_mm_ss(bucket_start)}] {' '.join(bucket_texts)}")
                bucket_start = start_sec
                bucket_texts = [txt]
            else:
                bucket_texts.append(txt)

        if bucket_texts and bucket_start is not None:
            grouped_lines.append(f"[{_format_mm_ss(bucket_start)}] {' '.join(bucket_texts)}")

        transcript_text = _cap_transcript_evenly("\n".join(grouped_lines), max_chars=75000)
        lang_code = getattr(chosen_transcript, "language_code", "en") or "en"

        return {
            "transcript_text": transcript_text,
            "language": lang_code,
            "duration_seconds": last_end_sec,
            "snippet_count": len(entries),
        }
    except ValueError:
        raise
    except Exception as e:
        print(f"fetch_youtube_transcript error for {video_id}: {e}", flush=True)
        raise ValueError(
            "Is video ke liye YouTube captions/subtitles available nahi hain (captions disabled ya blocked hain). "
            "Aap niche Manual Transcript box mein text paste karke notes generate kar sakte hain."
        )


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


def _linkify_timestamps(html_text: str, video_id: str) -> str:
    """Convert [MM:SS] or [HH:MM:SS] markers into clickable YouTube timestamp links."""
    try:
        if not html_text or not video_id:
            return html_text or ""

        def _replacer(match_obj):
            ts_label = match_obj.group(1)
            sec = _timestamp_to_seconds(ts_label)
            href = f"https://www.youtube.com/watch?v={video_id}&t={sec}s"
            return (
                f'<a class="yt-timestamp" href="{href}" target="_blank" '
                f'rel="noopener noreferrer">[{ts_label}]</a>'
            )

        # Avoid double-wrapping timestamps already inside <a ...>...</a>
        segments = re.split(r"(<a\b[^>]*>.*?</a>)", html_text, flags=re.IGNORECASE | re.DOTALL)
        out = []
        for idx, seg in enumerate(segments):
            if idx % 2 == 1:
                out.append(seg)
            else:
                out.append(re.sub(r"\[(\d{1,2}:\d{2}(?::\d{2})?)\]", _replacer, seg))
        return "".join(out)
    except Exception as e:
        print(f"_linkify_timestamps error: {e}", flush=True)
        return html_text or ""


def _language_instruction(output_lang: str) -> str:
    lang = (output_lang or "english").strip().lower()
    if lang == "hinglish":
        return (
            "Write the notes in easy-to-revise natural Hinglish (Roman Hindi + English), "
            "keeping all technical terms, definitions, and formulas in clear English."
        )
    if lang == "auto":
        return "Write the notes in the primary language of the lecture transcript (keeping technical terms clear)."
    return "Write the notes in crisp, exam-ready English."


def extract_youtube_notes(
    video_id: str,
    transcript_text: str,
    mode: str = "exact",
    output_lang: str = "english",
) -> str:
    """Convert a YouTube transcript into structured HTML study notes with clickable timestamps."""
    try:
        lang_rule = _language_instruction(output_lang)

        if mode == "exact":
            prompt = (
                f"{lang_rule}\n"
                "Convert the following timestamped YouTube lecture transcript into comprehensive, well-structured HTML study notes "
                "(<h1>, <h2>, <h3>, <p>, <ul>, <li>, <strong>, and <table class=\"extracted-table\"> if comparisons exist).\n"
                "IMPORTANT RULES:\n"
                "- Include concise timestamp markers like [02:15] or [14:30] at major topic headings/sections matching the transcript.\n"
                "- Cover definitions, step-by-step explanations, formulas, code/examples, and key takeaways taught in the video.\n"
                "- Return ONLY raw HTML without markdown code fences.\n\n"
                f"TRANSCRIPT:\n{transcript_text}"
            )
            task_label = "YT_EXACT_NOTES"
        else:
            prompt = (
                f"{lang_rule}\n"
                "Convert the following timestamped YouTube lecture transcript into crisp, high-yield exam revision notes in clean HTML:\n"
                "- <h2>Core Summary</h2> (2 to 3 crisp sentences)\n"
                "- <h2>Key Concepts</h2> (bullet list with <strong>bold key terms</strong> and [MM:SS] timestamp markers)\n"
                "- <h2>Formulas & Quick Takeaways</h2> (key takeaways, formulas, or exam tips from the lecture)\n"
                "Return ONLY raw HTML without markdown code fences.\n\n"
                f"TRANSCRIPT:\n{transcript_text}"
            )
            task_label = "YT_MINDMAP_NOTES"

        raw_html = _call_model_with_fallback(
            parts=[prompt],
            models_to_try=["gemini-3.1-flash-lite", "gemini-3.8-flash", "gemini-3.5-flash-lite"],
            thinking_budget=0,
            max_output_tokens=4096,
            task_label=task_label,
            expect_json=False,
        )
        cleaned = _strip_code_fences(raw_html)
        return _linkify_timestamps(cleaned, video_id)
    except Exception as e:
        traceback.print_exc()
        raise e


def generate_youtube_mindmap_json(transcript_text: str, output_lang: str = "english") -> dict:
    """Generate a structured Mindmap JSON object from a YouTube lecture transcript."""
    try:
        lang_rule = _language_instruction(output_lang)
        prompt = (
            f"{lang_rule}\n"
            "Analyze this YouTube lecture transcript and generate a clean, structured Mindmap as a single JSON object.\n"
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
            "- Return ONLY raw JSON, no markdown fences.\n\n"
            f"TRANSCRIPT:\n{transcript_text}"
        )

        raw_text = _call_model_with_fallback(
            parts=[prompt],
            models_to_try=["gemini-3.1-flash-lite", "gemini-3.8-flash", "gemini-3.5-flash-lite"],
            thinking_budget=0,
            max_output_tokens=1600,
            task_label="YT_MINDMAP_JSON",
            expect_json=True,
        )
        parsed = _parse_json_safely(raw_text)
        if not isinstance(parsed, dict) or not parsed.get("branches"):
            raise ValueError("YouTube Mindmap JSON mein branches missing hain.")
        return parsed
    except Exception as e:
        traceback.print_exc()
        raise e


def _call_gemini_video_url(
    video_id: str,
    prompt: str,
    models_to_try: list,
    max_output_tokens: int,
    task_label: str,
    expect_json: bool = False,
) -> str:
    """Pass a public YouTube URL directly to Gemini with a 2s transient 400 retry."""
    video_url = f"https://www.youtube.com/watch?v={video_id}"
    video_part = types.Part.from_uri(file_uri=video_url, mime_type="video/mp4")

    last_err = None
    for attempt in range(2):
        try:
            return _call_model_with_fallback(
                parts=[video_part, prompt],
                models_to_try=models_to_try,
                thinking_budget=0,
                max_output_tokens=max_output_tokens,
                task_label=task_label,
                expect_json=expect_json,
            )
        except Exception as e:
            last_err = e
            err_str = str(e).upper()
            if (("400" in err_str) or ("INVALID_ARGUMENT" in err_str)) and attempt == 0:
                print(f"[{task_label}] Transient 400 on YouTube URL — retrying in 2s...", flush=True)
                time.sleep(2)
                continue
            break

    raise ValueError(
        f"Direct YouTube video watch fail hua ({str(last_err)}). "
        "Ensure karein ki video public hai aur ~45 min se kam duration ka hai "
        "(private/unlisted ya age-restricted videos direct watch nahi ho sakte). "
        "Aap niche Manual Transcript bhi paste kar sakte hain."
    )


def extract_youtube_notes_from_video_url(
    video_id: str,
    mode: str = "exact",
    output_lang: str = "english",
) -> str:
    """Fallback: Have Gemini watch the public YouTube video directly (audio + screen) when no captions exist."""
    try:
        lang_rule = _language_instruction(output_lang)

        if mode == "exact":
            prompt = (
                f"{lang_rule}\n"
                "Watch and listen carefully to this YouTube lecture video (both spoken audio AND any formulas, "
                "diagrams, slides, or code shown on the screen/whiteboard).\n"
                "Convert the lecture into comprehensive, well-structured HTML study notes "
                "(<h1>, <h2>, <h3>, <p>, <ul>, <li>, <strong>, and <table class=\"extracted-table\"> if comparisons exist).\n"
                "IMPORTANT RULES:\n"
                "- Include accurate timestamp markers like [02:15] or [14:30] at major topic headings/sections.\n"
                "- Cover definitions, step-by-step explanations, formulas, code/examples, and key takeaways.\n"
                "- Return ONLY raw HTML without markdown code fences."
            )
            task_label = "YT_DIRECT_VIDEO_EXACT"
        else:
            prompt = (
                f"{lang_rule}\n"
                "Watch and listen carefully to this YouTube lecture video (both audio AND screen/whiteboard content).\n"
                "Convert it into crisp, high-yield exam revision notes in clean HTML:\n"
                "- <h2>Core Summary</h2> (2 to 3 crisp sentences)\n"
                "- <h2>Key Concepts</h2> (bullet list with <strong>bold key terms</strong> and [MM:SS] timestamp markers)\n"
                "- <h2>Formulas & Quick Takeaways</h2> (key formulas, code, or exam tips shown/taught)\n"
                "Return ONLY raw HTML without markdown code fences."
            )
            task_label = "YT_DIRECT_VIDEO_MINDMAP_NOTES"

        raw_html = _call_gemini_video_url(
            video_id=video_id,
            prompt=prompt,
            models_to_try=["gemini-3.8-flash", "gemini-3.1-flash-lite"],
            max_output_tokens=4096,
            task_label=task_label,
            expect_json=False,
        )
        cleaned = _strip_code_fences(raw_html)
        return _linkify_timestamps(cleaned, video_id)
    except Exception as e:
        traceback.print_exc()
        raise e


def generate_youtube_mindmap_from_video_url(
    video_id: str,
    output_lang: str = "english",
) -> dict:
    """Fallback: Generate Mindmap JSON directly from a public YouTube video URL."""
    try:
        lang_rule = _language_instruction(output_lang)
        prompt = (
            f"{lang_rule}\n"
            "Watch and listen to this YouTube lecture video (both audio and screen/whiteboard content) "
            "and generate a clean, structured Mindmap as a single JSON object.\n"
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

        raw_text = _call_gemini_video_url(
            video_id=video_id,
            prompt=prompt,
            models_to_try=["gemini-3.8-flash", "gemini-3.1-flash-lite"],
            max_output_tokens=1600,
            task_label="YT_DIRECT_VIDEO_MINDMAP_JSON",
            expect_json=True,
        )
        parsed = _parse_json_safely(raw_text)
        if not isinstance(parsed, dict) or not parsed.get("branches"):
            raise ValueError("Direct YouTube Mindmap JSON mein branches missing hain.")
        return parsed
    except Exception as e:
        traceback.print_exc()
        raise e
