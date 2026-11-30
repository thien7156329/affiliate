"""
Pose reference sheet → key poses.
  .venv-motion/bin/python scripts/motion/extract_poses.py <sheet.png> <out.json>

The sheet shows the same person several times in one row (side view, plain background).
1. Split the row into figures by finding columns that differ from the background.
2. Run MediaPipe Pose on each crop.
3. Write every figure's 2D landmarks (pixels in the full sheet) + z (depth) to JSON, left → right.
"""
import json
import sys

import cv2
import mediapipe as mp
import numpy as np
from mediapipe.tasks.python import BaseOptions
from mediapipe.tasks.python import vision

MODEL = "vendor/motion-models/pose_landmarker_heavy.task"
NAMES = {
    0: "nose", 7: "l_ear", 8: "r_ear", 11: "l_sh", 12: "r_sh", 13: "l_el", 14: "r_el", 15: "l_wr", 16: "r_wr",
    19: "l_idx", 20: "r_idx", 23: "l_hip", 24: "r_hip", 25: "l_kn", 26: "r_kn", 27: "l_an", 28: "r_an",
    29: "l_heel", 30: "r_heel", 31: "l_toe", 32: "r_toe",
}


def figure_columns(img: np.ndarray) -> list[tuple[int, int]]:
    h, w = img.shape[:2]
    # background = median colour of the top band (sheets have empty space above the figures)
    bg = np.median(img[: max(4, h // 12)].reshape(-1, 3), axis=0)
    diff = np.abs(img.astype(np.int16) - bg.astype(np.int16)).sum(axis=2) > 60
    # only the band above the feet: floor shadows under the feet would glue neighbouring figures together
    diff[: int(h * 0.12)] = False
    diff[int(h * 0.82):] = False
    col = diff.sum(axis=0) > max(3, h * 0.01)
    runs, start = [], None
    for x, on in enumerate(col):
        if on and start is None:
            start = x
        elif not on and start is not None:
            runs.append([start, x])
            start = None
    if start is not None:
        runs.append([start, w])
    # merge runs separated by tiny gaps (hands, feet), drop slivers
    merged: list[list[int]] = []
    for r in runs:
        if merged and r[0] - merged[-1][1] < w * 0.012:
            merged[-1][1] = r[1]
        else:
            merged.append(r)
    return [(a, b) for a, b in merged if b - a > w * 0.03]


def main(src: str, out: str) -> None:
    img = cv2.cvtColor(cv2.imread(src), cv2.COLOR_BGR2RGB)
    h, w = img.shape[:2]
    def make(n: int):
        return vision.PoseLandmarker.create_from_options(
            vision.PoseLandmarkerOptions(
                base_options=BaseOptions(model_asset_path=MODEL), running_mode=vision.RunningMode.IMAGE, num_poses=n,
                min_pose_detection_confidence=0.3, min_pose_presence_confidence=0.3,
            )
        )

    # 1) whole sheet, many people at once
    res = make(12).detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(img)))
    found = []
    for lm in res.pose_landmarks:
        pts = {name: [lm[i].x * w, lm[i].y * h, lm[i].z, lm[i].visibility] for i, name in NAMES.items()}
        cx = (pts["l_hip"][0] + pts["r_hip"][0]) / 2
        found.append((cx, pts))
    # 2) people the first pass missed (folded poses): paint the found ones out with the background and look again,
    #    then try each remaining column on its own
    bg = np.median(img[: max(4, h // 12)].reshape(-1, 3), axis=0).astype(np.uint8)
    masked = img.copy()

    def paint(pts):
        xs = [v[0] for v in pts.values()]
        ys = [v[1] for v in pts.values()]
        mx = (max(xs) - min(xs)) * 0.12 + 12
        masked[max(0, int(min(ys) - 60)): int(max(ys) + 20), max(0, int(min(xs) - mx)): int(max(xs) + mx)] = bg

    for _, p in found:
        paint(p)
    det1 = make(1)
    for _ in range(4):
        res = det1.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(masked)))
        if not res.pose_landmarks:
            break
        lm = res.pose_landmarks[0]
        pts = {name: [lm[i].x * w, lm[i].y * h, lm[i].z, lm[i].visibility] for i, name in NAMES.items()}
        found.append(((pts["l_hip"][0] + pts["r_hip"][0]) / 2, pts))
        paint(pts)
    found.sort(key=lambda t: t[0])
    # 3) refine: each figure again on its own crop (multi-person passes sometimes borrow a neighbour's limb)
    refined = []
    for cx, p in found:
        ys = [v[1] for v in p.values()]
        size = max(ys) - min(ys)
        x0, x1 = max(0, int(cx - size * 0.75)), min(w, int(cx + size * 0.75))
        crop = masked_crop = np.ascontiguousarray(img[:, x0:x1].copy())
        # hide the neighbours that poke into the crop
        for ocx, op in found:
            if ocx == cx:
                continue
            oxs = [v[0] for v in op.values()]
            a2, b2 = int(min(oxs) - 10 - x0), int(max(oxs) + 10 - x0)
            if b2 > 0 and a2 < x1 - x0:
                lo, hi = max(0, a2), min(x1 - x0, b2)
                # keep the part closer to this figure than to the neighbour
                if ocx < cx:
                    masked_crop[:, : min(hi, int(cx - x0 - size * 0.2))] = bg if ocx < cx else masked_crop[:, :0]
                else:
                    masked_crop[:, max(lo, int(cx - x0 + size * 0.2)):] = bg
        res = det1.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=masked_crop))
        if res.pose_landmarks:
            lm = res.pose_landmarks[0]
            p = {name: [x0 + lm[i].x * (x1 - x0), lm[i].y * h, lm[i].z, lm[i].visibility] for i, name in NAMES.items()}
        refined.append((cx, p))
    found = refined
    figures = [{"found": True, "pts": p} for _, p in found]
    json.dump({"src": src, "w": w, "h": h, "figures": figures}, open(out, "w"), indent=1)
    print(f"{len(figures)} figures")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
