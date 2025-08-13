# backend/src/tts.py
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
import edge_tts

router = APIRouter(prefix="/tts", tags=["tts"])

@router.post("")
async def synthesize(payload: dict):
    text: str = payload.get("text", "")
    voice: str = payload.get("voice", "en-GB-SoniaNeural")  # pick your default voice
    rate: str = payload.get("rate", "+0%")                  # e.g. "-10%", "+15%"
    volume: str = payload.get("volume", "+0%")              # e.g. "+0%", "-5%"

    if not text.strip():
        return StreamingResponse(iter(()), media_type="audio/mpeg")

    communicate = edge_tts.Communicate(text, voice=voice, rate=rate, volume=volume)

    async def gen():
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                yield chunk["data"]

    return StreamingResponse(gen(), media_type="audio/mpeg")


# Simple GET variant so the browser <audio> element can stream directly from the URL
@router.get("")
async def synthesize_get(text: str = "", voice: str = "en-GB-SoniaNeural", rate: str = "+0%", volume: str = "+0%"):
    if not text.strip():
        return StreamingResponse(iter(()), media_type="audio/mpeg")

    communicate = edge_tts.Communicate(text, voice=voice, rate=rate, volume=volume)

    async def gen():
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                yield chunk["data"]

    return StreamingResponse(gen(), media_type="audio/mpeg")
