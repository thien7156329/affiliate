"""
Collect clean, open-licensed (Apache-2.0 / CC-BY-4.0) Vietnamese voice samples from Hugging Face
and enroll/train them into VieNeu-TTS custom presets (`voices/trained/vieneu_custom_presets.json`).

Sources:
  1. DongLao/DongLaoAudio-Vi-5000h (Apache-2.0, 48 kHz studio multi-speaker Vietnamese)
  2. anonymous-vivoice34/ViVoice34 (CC-BY-4.0, regional Vietnamese dialects: Tiền Giang, Huế, ...)

Usage:
  .venv-vieneu/Scripts/python.exe scripts/collect-voices.py --download-only
  .venv-vieneu/Scripts/python.exe scripts/collect-voices.py --train
  .venv-vieneu/Scripts/python.exe scripts/collect-voices.py --all
"""
from __future__ import annotations

import argparse
import glob
import json
import shutil
import subprocess
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "voices" / "collected"
CUSTOM_PRESETS = ROOT / "voices" / "trained" / "vieneu_custom_presets.json"
DEMO_DIR = ROOT / "out" / "voice-samples" / "collected"
CACHE_DIR = ROOT / ".cache" / "vieneu"


def find_ffmpeg() -> str:
    on_path = shutil.which("ffmpeg")
    if on_path:
        return on_path
    for pat in [
        str(ROOT / "node_modules" / "@remotion" / "*" / "ffmpeg.exe"),
        str(ROOT / "node_modules" / "ffmpeg-static" / "ffmpeg.exe"),
    ]:
        hits = glob.glob(pat)
        if hits:
            return hits[0]
    return "ffmpeg"


FFMPEG = find_ffmpeg()

DEMO_LINE = "Đêm rằm tháng Bảy, sương giăng trắng mặt rạch Mưng Lớn, tiếng gió thổi qua hàng dừa nước nghe lạnh cả sống lưng."

MALE_NAMES = [
    ("Minh Khang", "Nam trầm ấm · Kể chuyện (DongLao Apache-2.0)"),
    ("Hoàng Long", "Nam chững chạc · Tự sự (DongLao Apache-2.0)"),
    ("Quốc Bảo", "Nam rõ tiếng · Kể chuyện (DongLao Apache-2.0)"),
    ("Tấn Phát", "Nam trung niên · Truyền cảm (DongLao Apache-2.0)"),
    ("Hữu Nghĩa", "Nam sâu lắng · Đọc truyện (DongLao Apache-2.0)"),
]
FEMALE_NAMES = [
    ("Ngọc Hà", "Nữ dịu dàng · Kể chuyện (DongLao Apache-2.0)"),
    ("Thanh Thảo", "Nữ trong trẻo · Tự sự (DongLao Apache-2.0)"),
    ("Lan Anh", "Nữ truyền cảm · Đọc truyện (DongLao Apache-2.0)"),
    ("Minh Thư", "Nữ rõ tiếng · Kể chuyện (DongLao Apache-2.0)"),
    ("Bích Ngọc", "Nữ ấm áp · Tự sự (DongLao Apache-2.0)"),
]


def fetch_json(url: str, timeout: int = 20) -> dict:
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read().decode("utf8"))


def download_to_wav(url: str, dst: Path, max_sec: float = 8.0) -> float:
    raw = dst.with_suffix(".raw")
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=30) as r:
        raw.write_bytes(r.read())
    # Convert to clean 48 kHz mono 16-bit WAV, trim to max_sec (ideal 5-8s for VieNeu cloning)
    subprocess.run(
        [
            FFMPEG, "-y", "-v", "error", "-i", str(raw),
            "-t", f"{max_sec:.2f}", "-ac", "1", "-ar", "48000", "-c:a", "pcm_s16le",
            str(dst),
        ],
        check=True,
    )
    raw.unlink(missing_ok=True)
    # Probe duration
    import soundfile as sf
    info = sf.info(str(dst))
    return float(info.duration)


def collect_samples() -> list[dict]:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    manifest: list[dict] = []

    # 1) DongLao/DongLaoAudio-Vi-5000h (Apache-2.0): pick 5 distinct male + 5 distinct female (5-9s clips)
    print("[1/2] Fetching DongLao/DongLaoAudio-Vi-5000h (Apache-2.0)...")
    data = fetch_json(
        "https://datasets-server.huggingface.co/rows?dataset=DongLao/DongLaoAudio-Vi-5000h&config=default&split=train&offset=0&length=100"
    )
    seen_spk: set[str] = set()
    males: list[dict] = []
    females: list[dict] = []
    for item in data.get("rows", []):
        row = item.get("row", {})
        spk = str(row.get("speaker_id") or "")
        gender = str(row.get("gender") or "").lower()
        text = str(row.get("text") or "").strip()
        audio = row.get("audio") or []
        if not spk or spk in seen_spk or not audio or not isinstance(audio, list):
            continue
        # Prefer medium-length sentences (~15-35 words => ~5-9s) for best speaker embedding quality
        wc = len(text.split())
        if wc < 14 or wc > 42:
            continue
        src_url = audio[0].get("src") if isinstance(audio[0], dict) else None
        if not src_url:
            continue
        if gender == "male" and len(males) < len(MALE_NAMES):
            seen_spk.add(spk)
            name, desc = MALE_NAMES[len(males)]
            males.append({"name": name, "gender": "male", "description": desc, "speaker_id": spk, "source": "DongLao/DongLaoAudio-Vi-5000h (Apache-2.0)", "url": src_url, "text": text})
        elif gender == "female" and len(females) < len(FEMALE_NAMES):
            seen_spk.add(spk)
            name, desc = FEMALE_NAMES[len(females)]
            females.append({"name": name, "gender": "female", "description": desc, "speaker_id": spk, "source": "DongLao/DongLaoAudio-Vi-5000h (Apache-2.0)", "url": src_url, "text": text})
        if len(males) >= len(MALE_NAMES) and len(females) >= len(FEMALE_NAMES):
            break

    for entry in [*males, *females]:
        slug = entry["name"].lower().replace(" ", "-")
        wav_path = OUT_DIR / f"{slug}.wav"
        try:
            dur = download_to_wav(entry["url"], wav_path, max_sec=8.0)
            if dur < 3.0:
                wav_path.unlink(missing_ok=True)
                continue
            entry["file"] = str(wav_path.relative_to(ROOT)).replace("\\", "/")
            entry["duration"] = round(dur, 2)
            del entry["url"]
            manifest.append(entry)
            print(f"  + {entry['name']} ({entry['gender']}, {dur:.1f}s) <- {entry['speaker_id']}")
        except Exception as e:
            print(f"  ! Failed {entry['name']}: {e}")

    # 2) anonymous-vivoice34/ViVoice34 (CC-BY-4.0): grab regional voices (Tiền Giang Southern + Huế Central)
    print("[2/2] Fetching regional samples from anonymous-vivoice34/ViVoice34 (CC-BY-4.0)...")
    regional_targets = [
        ("Tiền Giang", "Hai Lúa Tiền Giang", "Giọng miền Tây Tiền Giang (ViVoice34 CC-BY-4.0)"),
        ("Thừa Thiên Huế", "Cố Đô Huế", "Giọng miền Trung Huế (ViVoice34 CC-BY-4.0)"),
    ]
    found_provinces: set[str] = set()
    for off in range(0, 400, 100):
        if len(found_provinces) >= len(regional_targets):
            break
        d2 = fetch_json(
            f"https://datasets-server.huggingface.co/rows?dataset=anonymous-vivoice34/ViVoice34&config=default&split=train&offset={off}&length=100"
        )
        for item in d2.get("rows", []):
            row = item.get("row", {})
            prov = str(row.get("province") or "")
            for target_prov, vname, vdesc in regional_targets:
                if prov == target_prov and target_prov not in found_provinces:
                    audio = row.get("audio") or []
                    src_url = audio[0].get("src") if isinstance(audio, list) and audio and isinstance(audio[0], dict) else None
                    if not src_url:
                        continue
                    slug = vname.lower().replace(" ", "-")
                    wav_path = OUT_DIR / f"{slug}.wav"
                    try:
                        dur = download_to_wav(src_url, wav_path, max_sec=7.5)
                        manifest.append({
                            "name": vname,
                            "gender": str(row.get("gender") or "male").lower(),
                            "description": vdesc,
                            "speaker_id": str(row.get("speaker_id") or prov),
                            "source": "anonymous-vivoice34/ViVoice34 (CC-BY-4.0)",
                            "file": str(wav_path.relative_to(ROOT)).replace("\\", "/"),
                            "duration": round(dur, 2),
                            "text": str(row.get("transcript") or "")[:160],
                        })
                        found_provinces.add(target_prov)
                        print(f"  + {vname} ({prov}, {row.get('gender')}, {dur:.1f}s)")
                    except Exception as e:
                        print(f"  ! Failed {vname}: {e}")

    (OUT_DIR / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), "utf8")
    print(f"Saved {len(manifest)} reference clips to {OUT_DIR}")
    return manifest


def train_and_demo() -> None:
    mpath = OUT_DIR / "manifest.json"
    if not mpath.exists():
        sys.exit("Run --download-only first (manifest.json missing)")
    manifest = json.loads(mpath.read_text("utf8"))
    if not manifest:
        sys.exit("No clips in manifest.json")

    sys.path.insert(0, str(ROOT / "scripts" / "lib" / "engines"))
    import vieneu_bridge  # type: ignore

    tts = vieneu_bridge.load("", CACHE_DIR)
    DEMO_DIR.mkdir(parents=True, exist_ok=True)

    custom_data = json.loads(CUSTOM_PRESETS.read_text("utf8")) if CUSTOM_PRESETS.exists() else {"presets": {}}
    custom_presets = custom_data.setdefault("presets", {})

    import vieneu
    pkg_voices = Path(vieneu.__file__).parent / "assets" / "voices_v3_turbo.json"
    pkg_data = json.loads(pkg_voices.read_text("utf8"))

    trained: list[str] = []
    for entry in manifest:
        name = entry["name"]
        wav = ROOT / entry["file"]
        if not wav.exists():
            continue
        print(f"[Train] Enrolling {name} ({wav.name})...")
        tts.add_voice(
            name=name,
            ref_audio=str(wav),
            denoise=True,
            use_ref_codes=True,
            description=entry["description"],
            gender=entry["gender"],
            save=True,
        )
        # Copy serialized preset from package json into voices/trained/vieneu_custom_presets.json
        pkg_data = json.loads(pkg_voices.read_text("utf8"))
        if name in pkg_data.get("presets", {}):
            custom_presets[name] = pkg_data["presets"][name]
            trained.append(name)
        # Generate short demo mp3 so user can audition
        demo_wav = DEMO_DIR / f"{name}.wav"
        demo_mp3 = DEMO_DIR / f"{name}.mp3"
        audio = tts.infer(DEMO_LINE, voice=name, temperature=0.4, top_p=0.9, apply_watermark=False)
        tts.save(audio, str(demo_wav))
        subprocess.run(
            [FFMPEG, "-y", "-v", "error", "-i", str(demo_wav), "-c:a", "libmp3lame", "-b:a", "192k", str(demo_mp3)],
            check=True,
        )
        demo_wav.unlink(missing_ok=True)
        print(f"  ✓ Trained & saved demo: {demo_mp3.name}")

    CUSTOM_PRESETS.write_text(json.dumps(custom_data, ensure_ascii=False), "utf8")
    print(f"Done! Trained {len(trained)} voices into {CUSTOM_PRESETS}")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--download-only", action="store_true")
    ap.add_argument("--train", action="store_true")
    ap.add_argument("--all", action="store_true")
    args = ap.parse_args()
    if args.download_only:
        collect_samples()
    elif args.train:
        train_and_demo()
    else:
        collect_samples()
        train_and_demo()
