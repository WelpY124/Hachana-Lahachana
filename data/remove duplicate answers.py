import json
import os

def dedupe_list_preserve_order(lst):
    seen = set()
    out = []
    removed = 0

    for x in lst:
        key = x.strip()
        if key in seen:
            removed += 1
            continue
        seen.add(key)
        out.append(x)

    return out, removed


def clean_duplicate_answers(input_filename, output_filename):
    with open(input_filename, "r", encoding="utf-8") as f:
        data = json.load(f)

    total_removed = 0
    questions_fixed = 0

    for item in data:
        changed = False

        correct = item.get("correct", [])
        incorrect = item.get("incorrect", [])

        new_correct, removed_c = dedupe_list_preserve_order(correct)
        new_incorrect, removed_i = dedupe_list_preserve_order(incorrect)

        if removed_c > 0 or removed_i > 0:
            item["correct"] = new_correct
            item["incorrect"] = new_incorrect
            total_removed += removed_c + removed_i
            questions_fixed += 1

    print("  Questions fixed:", questions_fixed)
    print("  Answers removed:", total_removed)

    with open(output_filename, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)


# --- Main ---
if __name__ == "__main__":
    base_dir = "./"

    for name in os.listdir(base_dir):
        folder_path = os.path.join(base_dir, name)

        if not os.path.isdir(folder_path):
            continue

        input_file = os.path.join(folder_path, name + " סופי.json")

        if not os.path.exists(input_file):
            print("⏭️ Skipping (no file):", input_file)
            continue

        print("🧽 Cleaning duplicate answers in:", input_file)
        clean_duplicate_answers(input_file, input_file)

    print("✅ Done cleaning answers in all folders.")
