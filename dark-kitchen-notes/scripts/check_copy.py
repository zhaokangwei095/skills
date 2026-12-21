"""Count body letters/numbers only; validate both publish-copy length ranges."""
import argparse
import json
import unicodedata
from pathlib import Path


def count_body(text):
    return sum(unicodedata.category(char)[0] in {"L", "N"} for char in text)


def validate_copy(data, short_range=(180, 260), long_range=(900, 1100)):
    if not isinstance(data, dict):
        raise ValueError("Copy JSON must be an object.")
    results = {}
    for key, bounds in (("short", short_range), ("long", long_range)):
        if len(bounds) != 2 or not (0 <= bounds[0] <= bounds[1]):
            raise ValueError(f"Invalid {key} length range.")
        item = data.get(key)
        if not isinstance(item, dict):
            raise ValueError(f"Missing {key} copy object.")
        for field in ("title", "body"):
            if not isinstance(item.get(field), str) or not item[field].strip():
                raise ValueError(f"{key}.{field} must be a nonempty string.")
        if not isinstance(item.get("tags"), list) or not item["tags"] or any(
                not isinstance(tag, str) or not tag.strip() for tag in item["tags"]):
            raise ValueError(f"{key}.tags must be a nonempty list of strings.")
        count = count_body(item["body"])
        results[key] = {"body_count": count, "range": list(bounds),
                        "passed": bounds[0] <= count <= bounds[1]}
    return {"counting": "Unicode letters and numbers; body only",
            "versions": results, "passed": all(v["passed"] for v in results.values())}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", required=True)
    parser.add_argument("--short-range", type=int, nargs=2, default=(180, 260))
    parser.add_argument("--long-range", type=int, nargs=2, default=(900, 1100))
    args = parser.parse_args()
    try:
        data = json.loads(Path(args.input).read_text(encoding="utf-8-sig"))
        report = validate_copy(data, args.short_range, args.long_range)
    except (ValueError, OSError) as exc:
        parser.exit(2, f"Error: {exc}\n")
    print(json.dumps(report, ensure_ascii=False, indent=2))
    raise SystemExit(0 if report["passed"] else 1)


if __name__ == "__main__":
    main()
