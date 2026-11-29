import base64
import json

import pytest

from src import render


def test_no_key_raises():
    with pytest.raises(RuntimeError):
        render.render("a room", api_key="")


def test_generation_decodes_b64(monkeypatch):
    payload = {"data": [{"b64_json": base64.b64encode(b"PNGDATA").decode()}]}

    class Resp:
        def read(self):
            return json.dumps(payload).encode()

        def __enter__(self):
            return self

        def __exit__(self, *a):
            return False

    monkeypatch.setattr(render.urllib.request, "urlopen", lambda *a, **k: Resp())
    assert render.render("a room", api_key="k") == b"PNGDATA"


def test_failure_is_loud(monkeypatch):
    def boom(*a, **k):
        raise render.urllib.error.URLError("down")

    monkeypatch.setattr(render.urllib.request, "urlopen", boom)
    monkeypatch.setattr(render.time, "sleep", lambda *_: None)
    with pytest.raises(RuntimeError):
        render.render("a room", api_key="k", retries=1)
