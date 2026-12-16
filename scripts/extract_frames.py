"""Turn public/character.mp4 into the still frames the hero canvas draws.

    python scripts/extract_frames.py --inspect   # timeline report + contact sheet
    python scripts/extract_frames.py             # write public/frames/*.webp
    (add --theme dark for public/character_black.mp4 and public/frames/dark)

frame_00 looks UP and the index runs clockwise, 360/64 = 5.625 degrees a step
(16 = right, 32 = down, 48 = left). center.webp is the neutral, eye-contact pose.
"""
import argparse
import json
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
COUNT = 64
QUALITY = 92

# One clip per theme. `center` is the eye-contact pose. `poses` lists (degrees
# clockwise from up, source frame), read off the contact sheet and checked against
# the head and the eyes. Between two poses the clip is sampled evenly.
CLIPS = {
    # The clip never sweeps from up-left to up: it goes up-left -> centre. Frames
    # 76..92 of that return carry the head round, and the ring closes on frame 8.
    "light": dict(
        video="character.mp4", out="frames", center=95,
        poses=[(0, 8), (45, 21), (90, 33), (135, 44), (180, 53), (225, 60), (270, 68), (315, 76), (354.375, 92)],
    ),
    # The return from up-left blinks in frames 71..74, so those are skipped. After it
    # the head is nearly frontal, and the ring closes on the eyes-up frames from 4 on.
    "dark": dict(
        video="character_black.mp4", out="frames/dark", center=92,
        poses=[(0, 8), (45, 17), (90, 26), (135, 34), (180, 41), (225, 48), (270, 56), (315, 63), (331.875, 69),
               (337.5, 75), (343.125, 77), (348.75, 4), (354.375, 6)],
    ),
}


def read_video(video):
    cap = cv2.VideoCapture(str(video))
    fps = cap.get(cv2.CAP_PROP_FPS)
    frames = []
    while True:
        ok, frame = cap.read()
        if not ok:
            break
        frames.append(frame)
    if not frames:
        raise SystemExit(f"Could not read {video}")
    return frames, fps


def background(frames):
    """Median backdrop colour of both sides, above the shoulders."""
    h, w = frames[0].shape[:2]
    px = np.concatenate([
        np.concatenate([f[: int(h * .75), : w // 5], f[: int(h * .75), -w // 5:]], 1).reshape(-1, 3)
        for f in frames[::12]
    ])
    b, g, r = np.median(px, 0).astype(int)
    return f"#{r:02x}{g:02x}{b:02x}"


def shirt_mask(plate):
    """The pale sweater in the neutral frame: bright, unsaturated, lower part."""
    hsv = cv2.cvtColor(plate, cv2.COLOR_BGR2HSV)
    mask = ((hsv[..., 1] < 85) & (hsv[..., 2] > 130)).astype(np.uint8)
    mask[: int(plate.shape[0] * .72)] = 0
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
    n, labels, stats, _ = cv2.connectedComponentsWithStats(mask)
    return (labels == 1 + stats[1:, cv2.CC_STAT_AREA].argmax()).astype(np.uint8)


class BodyLock:
    """The generated clip lets the torso drift a few pixels. Register each frame
    on the sweater, then keep the neutral frame's sweater and outer backdrop, so
    only the head and neck differ between output frames."""

    def __init__(self, plate):
        h, w = plate.shape[:2]
        self.plate = plate.astype(np.float32)
        self.gray = cv2.cvtColor(plate, cv2.COLOR_BGR2GRAY)
        shirt = shirt_mask(plate)
        self.fit = cv2.dilate(shirt, np.ones((25, 25), np.uint8)) * 255
        lock = cv2.GaussianBlur(cv2.dilate(shirt, np.ones((7, 7), np.uint8)).astype(np.float32), (0, 0), 1.5)
        x = np.arange(w, dtype=np.float32) / w
        ramp = np.clip((x - .22) / .05, 0, 1) * np.clip((.78 - x) / .05, 0, 1)
        self.shirt = cv2.dilate(shirt, np.ones((13, 13), np.uint8))
        self.lock, self.ramp = lock, ramp[None]

    def chin(self, moved):
        """Where the turned chin hangs in front of the collar, it has to win."""
        hsv = cv2.cvtColor(moved, cv2.COLOR_BGR2HSV)
        over = (((hsv[..., 1] > 100) | (hsv[..., 2] < 120)) & (self.shirt > 0)).astype(np.uint8)
        over[int(moved.shape[0] * .86):] = 0
        # Opening drops the 1-2 px slivers that registration error leaves on edges.
        over = cv2.morphologyEx(over, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
        over = cv2.dilate(over, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
        return cv2.GaussianBlur(over.astype(np.float32), (0, 0), 1.2)

    def __call__(self, frame):
        warp = np.eye(2, 3, dtype=np.float32)
        crit = (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 200, 1e-6)
        _, warp = cv2.findTransformECC(
            self.gray, cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY), warp,
            cv2.MOTION_EUCLIDEAN, crit, self.fit, 5)
        h, w = frame.shape[:2]
        moved = cv2.warpAffine(frame, warp, (w, h), flags=cv2.INTER_LANCZOS4 | cv2.WARP_INVERSE_MAP,
                               borderMode=cv2.BORDER_REPLICATE)
        keep = ((1 - self.lock * (1 - self.chin(moved))) * self.ramp)[..., None]
        return np.clip(moved * keep + self.plate * (1 - keep), 0, 255).round().astype(np.uint8)


def inspect(frames, fps, clip):
    h, w = frames[0].shape[:2]
    print(f"{len(frames)} frames, {w}x{h}, {fps:g} fps, {len(frames) / fps:.2f}s, backdrop {background(frames)}")
    for degrees, i in [("center", clip["center"]), *clip["poses"]]:
        print(f"  {degrees:>7} frame {i:>2}  ({i / fps:.2f}s)")
    tiles = []
    for i in range(0, len(frames), 2):
        t = cv2.resize(frames[i], (320, round(320 * h / w)), interpolation=cv2.INTER_AREA)
        cv2.putText(t, str(i), (6, 26), cv2.FONT_HERSHEY_SIMPLEX, .8, (255, 255, 255), 2)
        tiles.append(t)
    while len(tiles) % 8:
        tiles.append(np.zeros_like(tiles[0]))
    path = ROOT / "scripts" / "contact-sheet.jpg"
    cv2.imwrite(str(path), np.vstack([np.hstack(tiles[r:r + 8]) for r in range(0, len(tiles), 8)]))
    print("contact sheet:", path)


def extract(frames, clip):
    out, center = ROOT / "public" / clip["out"], clip["center"]
    out.mkdir(parents=True, exist_ok=True)
    angles, sources = zip(*clip["poses"])
    picks = [int(round(np.interp(i * 360 / COUNT, angles, sources))) for i in range(COUNT)]
    lock = BodyLock(frames[center])
    params = [cv2.IMWRITE_WEBP_QUALITY, QUALITY]
    cv2.imwrite(str(out / "center.webp"), frames[center], params)
    for i, src in enumerate(picks):
        cv2.imwrite(str(out / f"frame_{i:02d}.webp"), lock(frames[src]), params)
    h, w = frames[0].shape[:2]
    meta = dict(count=COUNT, width=w, height=h, background=background(frames), source_frames=picks)
    (out / "manifest.json").write_text(json.dumps(meta) + "\n")
    print(json.dumps(meta))


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--inspect", action="store_true")
    ap.add_argument("--theme", choices=CLIPS, default="light")
    args = ap.parse_args()
    chosen = CLIPS[args.theme]
    video, rate = read_video(ROOT / "public" / chosen["video"])
    inspect(video, rate, chosen) if args.inspect else extract(video, chosen)
