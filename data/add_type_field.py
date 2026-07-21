"""
One-off script: add "type": "american" to every existing question JSON file in this dir.
Preserves UTF-8 (Hebrew) text and re-writes with 2-space indent, ensure_ascii=False.
"""
import json
from pathlib import Path

DATA_DIR = Path(__file__).resolve().parent


def process_file(path: Path) -> None:
    with path.open("r", encoding="utf-8") as f:
        data = json.load(f)

    if not isinstance(data, list):
        print(f"Skipping (not a list): {path}")
        return

    changed = 0
    for q in data:
        if isinstance(q, dict) and "type" not in q:
            # Insert "type" first so it appears at the top of each question
            new_q = {"type": "american"}
            for k, v in q.items():
                new_q[k] = v
            q.clear()
            q.update(new_q)
            changed += 1

    if changed:
        with path.open("w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        print(f"Updated {changed} questions in {path.relative_to(DATA_DIR)}")
    else:
        print(f"No changes: {path.relative_to(DATA_DIR)}")


def main() -> None:
    for json_path in sorted(DATA_DIR.glob("*/*.json")):
        process_file(json_path)


if __name__ == "__main__":
    main()
