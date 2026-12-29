"""Generate the bundled Spanish pronunciation clips.

Requires:  pip install edge-tts
Usage:     python tools/build_audio.py [--force]
Re-run only if you change the Spanish text in tools/content.json.
The app itself plays the MP3s in assets/audio and needs no network.
"""
import asyncio
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "tools" / "content.json"
OUT_DIR = ROOT / "assets" / "audio"


async def main():
    import edge_tts

    data = json.loads(CONTENT.read_text(encoding="utf-8"))
    voice = data.get("voice", "es-CO-SalomeNeural")
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    force = "--force" in sys.argv
    made = skipped = failed = 0

    for part in data["parts"]:
        jobs = [
            ("word", part["es"], "-3%"),
            ("slow", part["es"], "-30%"),
            ("example", part["example"]["es"], "-4%"),
        ]
        for kind, text, rate in jobs:
            out = OUT_DIR / f"{part['id']}-{kind}.mp3"
            if not force and out.exists() and out.stat().st_size > 1500:
                skipped += 1
                continue
            for attempt in range(3):
                try:
                    comm = edge_tts.Communicate(text, voice, rate=rate)
                    await comm.save(str(out))
                    made += 1
                    print(f"ok   {out.name:24s} {text}", flush=True)
                    break
                except Exception as exc:  # network hiccup -> retry
                    if attempt == 2:
                        failed += 1
                        print(f"FAIL {out.name}: {exc}", flush=True)
                    await asyncio.sleep(1.5)
            await asyncio.sleep(0.12)

    print(f"\nGenerated {made}, skipped {skipped}, failed {failed}. Voice: {voice}")


if __name__ == "__main__":
    asyncio.run(main())
