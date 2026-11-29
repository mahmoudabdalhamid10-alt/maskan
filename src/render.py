"""The real render path: an image model call, with the prompt from src/prompt.py.

No key ships with this repository, so the browser demo draws a deterministic procedural scene
instead and says so. This module is what runs when IMAGE_API_KEY is set.
"""
from __future__ import annotations

import base64
import json
import os
import time
import urllib.error
import urllib.request

DEFAULT_BASE = "https://api.openai.com/v1"
DEFAULT_MODEL = "gpt-image-1"


def render(prompt: str, image_bytes: bytes | None = None, api_key: str | None = None,
           model: str | None = None, base_url: str | None = None,
           size: str = "1024x1024", retries: int = 2) -> bytes:
    key = api_key or os.environ.get("IMAGE_API_KEY", "")
    if not key:
        raise RuntimeError("no API key: set IMAGE_API_KEY or pass api_key")
    model = model or os.environ.get("IMAGE_MODEL", DEFAULT_MODEL)
    base = (base_url or os.environ.get("IMAGE_BASE_URL", DEFAULT_BASE)).rstrip("/")

    if image_bytes:
        boundary = "----maskan" + base64.urlsafe_b64encode(os.urandom(9)).decode().rstrip("=")
        fields = {"model": model, "prompt": prompt, "size": size, "n": "1"}
        body = b""
        for k, v in fields.items():
            body += (f"--{boundary}\r\nContent-Disposition: form-data; name=\"{k}\"\r\n\r\n{v}\r\n").encode()
        body += (f"--{boundary}\r\nContent-Disposition: form-data; name=\"image\"; filename=\"room.png\"\r\n"
                 f"Content-Type: image/png\r\n\r\n").encode() + image_bytes + b"\r\n"
        body += f"--{boundary}--\r\n".encode()
        url = f"{base}/images/edits"
        headers = {"authorization": f"Bearer {key}", "content-type": f"multipart/form-data; boundary={boundary}"}
    else:
        body = json.dumps({"model": model, "prompt": prompt, "size": size, "n": 1}).encode()
        url = f"{base}/images/generations"
        headers = {"authorization": f"Bearer {key}", "content-type": "application/json"}

    last: Exception | None = None
    for attempt in range(retries + 1):
        try:
            req = urllib.request.Request(url, data=body, method="POST", headers=headers)
            with urllib.request.urlopen(req, timeout=120) as r:
                payload = json.loads(r.read().decode())
            data = payload["data"][0]
            if data.get("b64_json"):
                return base64.b64decode(data["b64_json"])
            if data.get("url"):
                with urllib.request.urlopen(data["url"], timeout=120) as r:
                    return r.read()
            raise ValueError("response had neither b64_json nor url")
        except (urllib.error.URLError, KeyError, ValueError, json.JSONDecodeError) as exc:
            last = exc
            time.sleep(0.8 * (attempt + 1))
    raise RuntimeError(f"render failed after {retries + 1} attempts: {last}")
