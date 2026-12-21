"""Draw a reproducible thin thought bubble over a supplied photo (no network)."""
import argparse
import json
import math
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps


def annotate(image, out, text, font, box=(0.56, 0.06, 0.92, 0.31),
             font_size=62, seed=17, tail=True, overwrite=False):
    source, destination = Path(image).resolve(), Path(out).resolve()
    if destination == source:
        raise ValueError("Input and output must differ; keep the original photo.")
    if destination.exists() and not overwrite:
        raise ValueError("Output already exists; choose another name or use --overwrite.")
    if destination.suffix.lower() != ".png":
        raise ValueError("Output must use the .png extension.")
    if not Path(font).is_file():
        raise ValueError("Font file not found; provide a licensed CJK font.")
    if len(box) != 4 or not all(math.isfinite(v) for v in box):
        raise ValueError("Box must contain four finite coordinates.")
    left, top, right, bottom = box
    if not (0 <= left < right <= 1 and 0 <= top < bottom <= 1):
        raise ValueError("Box must be inside the image, with left < right and top < bottom.")
    lines = text.replace("|", "\n").splitlines()
    if not lines or any(not line.strip() for line in lines):
        raise ValueError("Provide nonempty text lines, separated by | or newlines.")
    if not math.isfinite(font_size) or font_size <= 0:
        raise ValueError("Font size must be positive and finite.")

    with Image.open(source) as opened:
        base = ImageOps.exif_transpose(opened).convert("RGB")
    width, height = base.size
    scale = width / 1080
    supersample = 2
    canvas = base.resize((width * supersample, height * supersample), Image.Resampling.LANCZOS)
    draw = ImageDraw.Draw(canvas)
    size = max(1, round(font_size * scale * supersample))
    face = ImageFont.truetype(str(font), size)
    x0, y0, x1, y1 = (left * width * supersample, top * height * supersample,
                      right * width * supersample, bottom * height * supersample)
    # Keep content away from the rounded corners as well as the thin contour.
    pad = max(28 * scale * supersample, (x1 - x0) * .10)
    text_boxes = [draw.textbbox((0, 0), line, font=face) for line in lines]
    line_widths = [b[2] - b[0] for b in text_boxes]
    line_heights = [b[3] - b[1] for b in text_boxes]
    gap = size * .27
    text_height = sum(line_heights) + gap * (len(lines) - 1)
    if max(line_widths) > x1 - x0 - 2 * pad or text_height > y1 - y0 - 2 * pad:
        raise ValueError("Text does not fit. Shorten/rebreak the copy or enlarge the bubble.")

    stroke = max(2, round(2.4 * scale * supersample))
    white = (245, 244, 238)
    rng = random.Random(seed)
    phases = [rng.random() * math.tau for _ in range(3)]
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    # Inset the irregular contour so the declared box really contains it.
    rx, ry = (x1 - x0) / 2 - stroke * 3, (y1 - y0) / 2 - stroke * 3
    if min(rx, ry) <= stroke:
        raise ValueError("Bubble is too small.")
    points = []
    for i in range(361):
        angle = i * math.tau / 360
        cosine, sine = math.cos(angle), math.sin(angle)
        wave = 1 + .012 * math.sin(7 * angle + phases[0]) + .008 * math.sin(13 * angle + phases[1])
        xx = math.copysign(abs(cosine) ** .56, cosine)
        yy = math.copysign(abs(sine) ** .56, sine)
        points.append((cx + rx * xx * wave, cy + ry * yy * wave))
    if any(not (x0 <= x <= x1 and y0 <= y <= y1) for x, y in points):
        # For very large boxes the inset alone is insufficient; constrain the contour.
        points = [(min(x1 - stroke, max(x0 + stroke, x)),
                   min(y1 - stroke, max(y0 + stroke, y))) for x, y in points]
    draw.line(points, fill=white, width=stroke, joint="curve")
    if tail:
        unit = scale * supersample
        tx = cx - .02 * (x1 - x0)
        ellipses = [(tx - 18 * unit, y1 + 12 * unit, tx + 18 * unit, y1 + 28 * unit),
                    (tx - 8 * unit, y1 + 43 * unit, tx + 8 * unit, y1 + 52 * unit)]
        if any(e[0] < stroke or e[1] < stroke or
               e[2] + stroke >= width * supersample or
               e[3] + stroke >= height * supersample for e in ellipses):
            raise ValueError("Bubble tail exceeds image; move the box inward or use --tail none.")
        for ellipse in ellipses:
            draw.ellipse(ellipse, outline=white, width=stroke)

    y = cy - text_height / 2
    for line, bounds, line_width, line_height in zip(lines, text_boxes, line_widths, line_heights):
        draw.text((cx - line_width / 2 - bounds[0], y - bounds[1]), line, font=face, fill=white)
        y += line_height + gap
    result = canvas.resize(base.size, Image.Resampling.LANCZOS)
    destination.parent.mkdir(parents=True, exist_ok=True)
    result.save(destination, format="PNG")
    return {"output": str(destination), "size": list(base.size), "box": list(box),
            "lines": lines, "font": str(Path(font).resolve())}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--image", required=True)
    parser.add_argument("--out", required=True)
    parser.add_argument("--text", required=True)
    parser.add_argument("--font", required=True)
    parser.add_argument("--box", type=float, nargs=4, default=(.56, .06, .92, .31))
    parser.add_argument("--font-size", type=float, default=62)
    parser.add_argument("--seed", type=int, default=17)
    parser.add_argument("--tail", choices=("thought", "none"), default="thought")
    parser.add_argument("--overwrite", action="store_true")
    args = parser.parse_args()
    try:
        report = annotate(args.image, args.out, args.text, args.font, args.box,
                          args.font_size, args.seed, args.tail == "thought", args.overwrite)
    except (ValueError, OSError) as exc:
        parser.exit(2, f"Error: {exc}\n")
    print(json.dumps(report, ensure_ascii=False))


if __name__ == "__main__":
    main()
