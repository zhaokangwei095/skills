#!/usr/bin/env python3
"""Build a self-contained interactive teaching game from JSON and an HTML template."""

from __future__ import annotations

import base64
import html
import io
import json
import sys
from pathlib import Path
from typing import Any

try:
    from PIL import Image
except ImportError as exc:
    raise SystemExit("Pillow is required. Install it with: python -m pip install Pillow") from exc

SUPPORTED_EXTENSIONS = (".png", ".jpg", ".jpeg", ".webp")
MAX_IMAGE_WIDTH = 1920
JPEG_QUALITY = 85


class BuildError(ValueError):
    """A configuration or asset error that should be shown directly to the author."""


def fail(message: str) -> None:
    raise BuildError(message)


def require_string(value: Any, field: str) -> str:
    if not isinstance(value, str) or not value.strip():
        fail(f"{field} must be a non-empty string.")
    return value.strip()


def resolve_image(config_dir: Path, relative_path: str, field: str) -> Path:
    candidate = config_dir / relative_path
    if candidate.is_file():
        return candidate
    stem = candidate.with_suffix("")
    for extension in SUPPORTED_EXTENSIONS:
        alternative = stem.with_suffix(extension)
        if alternative.is_file():
            return alternative
    fail(f"Image not found for {field}: {relative_path}. Expected it below {config_dir}.")


def validate_config(data: Any, config_dir: Path) -> dict[str, Any]:
    if not isinstance(data, dict):
        fail("The root of game_config.json must be an object.")
    for field in ("title", "intro", "cover_image", "start_scene_id"):
        require_string(data.get(field), field)
    scenes = data.get("scenes")
    if not isinstance(scenes, list) or not 5 <= len(scenes) <= 10:
        fail("scenes must contain between 5 and 10 scenes.")

    ids: set[str] = set()
    for index, scene in enumerate(scenes, start=1):
        label = f"scenes[{index}]"
        if not isinstance(scene, dict):
            fail(f"{label} must be an object.")
        scene_id = require_string(scene.get("id"), f"{label}.id")
        if scene_id in ids:
            fail(f"Duplicate scene id: {scene_id}.")
        ids.add(scene_id)
        require_string(scene.get("text"), f"{label}.text")
        image_path = require_string(scene.get("image"), f"{label}.image")
        resolve_image(config_dir, image_path, f"{label}.image")
        choices = scene.get("choices")
        if not isinstance(choices, list) or len(choices) != 3:
            fail(f"{label}.choices must contain exactly 3 choices.")
        if sum(choice.get("is_correct") is True for choice in choices if isinstance(choice, dict)) != 1:
            fail(f"{label}.choices must contain exactly 1 correct choice.")
        for choice_index, choice in enumerate(choices, start=1):
            choice_label = f"{label}.choices[{choice_index}]"
            if not isinstance(choice, dict):
                fail(f"{choice_label} must be an object.")
            require_string(choice.get("text"), f"{choice_label}.text")
            require_string(choice.get("feedback"), f"{choice_label}.feedback")
            if not isinstance(choice.get("is_correct"), bool):
                fail(f"{choice_label}.is_correct must be true or false.")
            target = choice.get("next_scene_id")
            if target is not None:
                require_string(target, f"{choice_label}.next_scene_id")
            if not choice["is_correct"] and target != scene_id:
                fail(f"{choice_label}: an incorrect choice must point back to scene id {scene_id}.")

    if data["start_scene_id"] not in ids:
        fail("start_scene_id must match an existing scene id.")
    for scene in scenes:
        for choice in scene["choices"]:
            target = choice.get("next_scene_id")
            if target is not None and target not in ids:
                fail(f"Scene {scene['id']} links to missing scene id {target}.")
    if not any(choice.get("is_correct") and choice.get("next_scene_id") is None for scene in scenes for choice in scene["choices"]):
        fail("At least one correct final choice must use next_scene_id: null.")

    review = data.get("review")
    if not isinstance(review, dict):
        fail("review must be an object.")
    for field in ("knowledge_points", "discussion"):
        items = review.get(field)
        if not isinstance(items, list) or not items or not all(isinstance(item, str) and item.strip() for item in items):
            fail(f"review.{field} must be a non-empty list of strings.")
    resolve_image(config_dir, data["cover_image"], "cover_image")
    return data


def image_data_url(image_path: Path) -> str:
    with Image.open(image_path) as source:
        image = source.convert("RGB")
        if image.width > MAX_IMAGE_WIDTH:
            height = round(image.height * MAX_IMAGE_WIDTH / image.width)
            image = image.resize((MAX_IMAGE_WIDTH, height), Image.Resampling.LANCZOS)
        buffer = io.BytesIO()
        image.save(buffer, format="JPEG", quality=JPEG_QUALITY, optimize=True)
    encoded = base64.b64encode(buffer.getvalue()).decode("ascii")
    return f"data:image/jpeg;base64,{encoded}"


def embed_images(data: dict[str, Any], config_dir: Path) -> dict[str, Any]:
    packaged = json.loads(json.dumps(data, ensure_ascii=False))
    packaged["cover_image"] = image_data_url(resolve_image(config_dir, packaged["cover_image"], "cover_image"))
    for scene in packaged["scenes"]:
        scene["image"] = image_data_url(resolve_image(config_dir, scene["image"], f"scene {scene['id']} image"))
    return packaged


def main(argv: list[str]) -> int:
    if len(argv) != 4:
        print("Usage: python build_game.py <game_config.json> <template.html> <output.html>", file=sys.stderr)
        return 2
    config_path, template_path, output_path = map(Path, argv[1:])
    if not config_path.is_file():
        print(f"Configuration file not found: {config_path}", file=sys.stderr)
        return 2
    if not template_path.is_file():
        print(f"Template file not found: {template_path}", file=sys.stderr)
        return 2
    try:
        data = json.loads(config_path.read_text(encoding="utf-8-sig"))
        data = validate_config(data, config_path.parent)
        packed_data = embed_images(data, config_path.parent)
        template = template_path.read_text(encoding="utf-8")
        if "{{ title }}" not in template or "{{ game_data }}" not in template:
            fail("Template must contain both {{ title }} and {{ game_data }} placeholders.")
        serialized_data = json.dumps(packed_data, ensure_ascii=False, separators=(",", ":"))
        # Prevent text authored in the JSON from closing the script element.
        serialized_data = serialized_data.replace("<", "\\u003c").replace(">", "\\u003e").replace("&", "\\u0026")
        output = template.replace("{{ title }}", html.escape(data["title"])).replace("{{ game_data }}", serialized_data)
        output_path.parent.mkdir(parents=True, exist_ok=True)
        output_path.write_text(output, encoding="utf-8")
    except (OSError, json.JSONDecodeError, BuildError) as exc:
        print(f"Build failed: {exc}", file=sys.stderr)
        return 1
    print(f"Built offline game: {output_path.resolve()}")
    print(f"Output size: {output_path.stat().st_size / 1024 / 1024:.2f} MB")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
