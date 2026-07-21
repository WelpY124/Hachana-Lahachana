import json
import os

def normalize_answers(arr):
    # Ignore order and extra spaces
    return tuple(sorted(a.strip() for a in arr))

def remove_duplicate_questions(input_filename, output_filename):
    with open(input_filename, "r", encoding="utf-8") as f:
        data = json.load(f)

    seen = {}  # question_text -> normalized_correct_answers
    cleaned = []
    conflicts = 0
    removed = 0

    for item in data:
        q = item.get("question", "").strip()
        correct = item.get("correct", [])

        norm_correct = normalize_answers(correct)

        if q not in seen:
            seen[q] = norm_correct
            cleaned.append(item)
        else:
            if seen[q] == norm_correct:
                # True duplicate
                removed += 1
            else:
                # Conflict: same question, different answers
                conflicts += 1
                print("⚠️ CONFLICT:")
                print("   Question:", q)
                print("   Existing correct:", list(seen[q]))
                print("   New correct:", correct)
                # Keep both
                cleaned.append(item)

    print("  Original:", len(data))
    print("  After:", len(cleaned))
    print("  Removed duplicates:", removed)
    print("  Conflicts kept:", conflicts)

    with open(output_filename, "w", encoding="utf-8") as f:
        json.dump(cleaned, f, ensure_ascii=False, indent=2)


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

        print("🧹 Cleaning:", input_file)
        remove_duplicate_questions(input_file, input_file)

    print("✅ Done cleaning all folders.")
