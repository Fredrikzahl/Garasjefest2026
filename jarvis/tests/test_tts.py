import json
import sys
from pathlib import Path

import httpx
import pytest

sys.path.insert(0, str(Path(__file__).parent.parent))


def _client(handler):
    return httpx.AsyncClient(transport=httpx.MockTransport(handler))


@pytest.mark.asyncio
async def test_sends_balanced_latency_and_assembles_stream():
    import tts
    seen = {}

    def handler(request: httpx.Request) -> httpx.Response:
        seen["url"] = str(request.url)
        seen["auth"] = request.headers.get("authorization")
        seen["body"] = json.loads(request.content)
        return httpx.Response(200, content=b"ID3" + b"\x00" * 100)

    async with _client(handler) as c:
        r = await tts.synthesize_chunk("Good evening, sir.", api_key="k", voice_id="v", client=c)
    assert seen["url"] == tts.FISH_TTS_URL
    assert seen["auth"] == "Bearer k"
    assert seen["body"] == {"text": "Good evening, sir.", "reference_id": "v",
                            "format": "mp3", "mp3_bitrate": 128, "latency": "balanced"}
    assert r is not None and r.audio.startswith(b"ID3") and len(r.audio) == 103
    assert r.first_byte_sec >= 0 and r.total_sec >= r.first_byte_sec


@pytest.mark.asyncio
async def test_non_200_returns_none():
    import tts
    async with _client(lambda req: httpx.Response(401, content=b"nope")) as c:
        assert await tts.synthesize_chunk("x", api_key="k", voice_id="v", client=c) is None


@pytest.mark.asyncio
async def test_transport_error_returns_none():
    import tts

    def boom(request):
        raise httpx.ConnectError("down")

    async with _client(boom) as c:
        assert await tts.synthesize_chunk("x", api_key="k", voice_id="v", client=c) is None


@pytest.mark.asyncio
async def test_empty_text_or_missing_key_short_circuits():
    import tts
    calls = []

    async with _client(lambda req: calls.append(1) or httpx.Response(200, content=b"x")) as c:
        assert await tts.synthesize_chunk("   ", api_key="k", voice_id="v", client=c) is None
        assert await tts.synthesize_chunk("hi", api_key="", voice_id="v", client=c) is None
    assert calls == []


@pytest.mark.asyncio
async def test_elevenlabs_used_when_key_set(monkeypatch):
    import tts
    monkeypatch.setenv("ELEVENLABS_API_KEY", "ek")
    monkeypatch.setenv("ELEVENLABS_VOICE_ID", "vid")
    monkeypatch.delenv("ELEVENLABS_MODEL_ID", raising=False)
    seen = {}

    def handler(request: httpx.Request) -> httpx.Response:
        seen["url"] = str(request.url)
        seen["key"] = request.headers.get("xi-api-key")
        seen["auth"] = request.headers.get("authorization")
        seen["body"] = json.loads(request.content)
        return httpx.Response(200, content=b"ID3" + b"\x00" * 10)

    async with _client(handler) as c:
        r = await tts.synthesize_chunk("Good evening, sir.", api_key="", voice_id="", client=c)
    assert tts.provider() == "elevenlabs"
    assert seen["url"].startswith("https://api.elevenlabs.io/v1/text-to-speech/vid/stream")
    assert seen["key"] == "ek" and seen["auth"] is None
    assert seen["body"]["text"] == "Good evening, sir." and seen["body"]["model_id"] == "eleven_flash_v2_5"
    assert r is not None and r.audio.startswith(b"ID3")


@pytest.mark.asyncio
async def test_fish_without_key_and_without_elevenlabs_returns_none(monkeypatch):
    import tts
    monkeypatch.delenv("ELEVENLABS_API_KEY", raising=False)
    assert await tts.synthesize_chunk("x", api_key="", voice_id="v") is None
