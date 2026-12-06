"""
tts.py — speech synthesis, one request per sentence chunk.

ElevenLabs is used when ELEVENLABS_API_KEY is set (voice: ELEVENLABS_VOICE_ID,
model: ELEVENLABS_MODEL_ID). Otherwise Fish Audio, as upstream.

The response is streamed so time-to-first-byte can be measured; the chunk is
returned whole because the browser decodes one complete MP3 per chunk.
"""
from __future__ import annotations

import logging
import os
import time
from dataclasses import dataclass
from typing import Optional

import httpx

log = logging.getLogger("jarvis.tts")

FISH_TTS_URL = "https://api.fish.audio/v1/tts"
ELEVEN_TTS_URL = "https://api.elevenlabs.io/v1/text-to-speech/{voice_id}/stream?output_format=mp3_44100_128"
# "George": a warm British narrator from the ElevenLabs default library. Override with ELEVENLABS_VOICE_ID.
ELEVEN_DEFAULT_VOICE = "JBFqnCBsd6RMkjVDRZzb"


def provider() -> str:
    """Which TTS provider is configured: 'elevenlabs', 'fish' or ''."""
    if os.environ.get("ELEVENLABS_API_KEY", "").strip():
        return "elevenlabs"
    if os.environ.get("FISH_API_KEY", "").strip():
        return "fish"
    return ""


@dataclass
class SynthResult:
    audio: bytes
    first_byte_sec: float
    total_sec: float


async def synthesize_chunk(text: str, *, api_key: str, voice_id: str,
                           client: Optional[httpx.AsyncClient] = None,
                           latency: str = "balanced", timeout: float = 15.0) -> Optional[SynthResult]:
    text = (text or "").strip()
    eleven_key = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    if eleven_key:
        url = ELEVEN_TTS_URL.format(voice_id=os.environ.get("ELEVENLABS_VOICE_ID", "").strip() or ELEVEN_DEFAULT_VOICE)
        headers = {"xi-api-key": eleven_key, "Content-Type": "application/json", "Accept": "audio/mpeg"}
        body = {"text": text, "model_id": os.environ.get("ELEVENLABS_MODEL_ID", "").strip() or "eleven_flash_v2_5",
                "voice_settings": {"stability": 0.5, "similarity_boost": 0.8}}
    else:
        url = FISH_TTS_URL
        headers = {"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"}
        body = {"text": text, "reference_id": voice_id, "format": "mp3", "mp3_bitrate": 128, "latency": latency}
        if not api_key:
            return None
    if not text:
        return None
    own = client is None
    client = client or httpx.AsyncClient(timeout=timeout)
    t0 = time.monotonic()
    first: Optional[float] = None
    buf = bytearray()
    try:
        async with client.stream(
            "POST", url, headers=headers, json=body, timeout=timeout,
        ) as resp:
            if resp.status_code != 200:
                log.error(f"TTS {resp.status_code} for {text[:40]!r}")
                return None
            async for part in resp.aiter_bytes():
                if first is None:
                    first = time.monotonic() - t0
                buf.extend(part)
    except (httpx.HTTPError, OSError) as e:
        log.error(f"TTS error: {e}")
        return None
    finally:
        if own:
            try:
                await client.aclose()
            except Exception as e:      # never turn a clean None into an exception
                log.debug(f"TTS client close failed: {e}")
    if not buf:
        return None
    return SynthResult(bytes(buf), first if first is not None else 0.0, time.monotonic() - t0)
