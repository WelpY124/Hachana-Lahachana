import json
import os
import re

def load_json(path):
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)

def save_json(path, data):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

def normalize_spaces(s):
    return re.sub(r"\s+", " ", s).strip()

def remove_qmark(s):
    return s.replace("?", "").replace("？", "")

def normalize_answer(s):
    return normalize_spaces(s)

def normalize_answers_list(lst):
    return tuple(sorted(normalize_answer(x) for x in lst))


def build_maps(target_data):
    exact_map = {}      # exact question -> list of questions
    noqmark_map = {}    # question without ? -> list of questions

    for q in target_data:
        raw = normalize_spaces(q.get("question", ""))
        noqm = remove_qmark(raw)

        exact_map.setdefault(raw, []).append(q)
        noqmark_map.setdefault(noqm, []).append(q)

    return exact_map, noqmark_map


def process_file(hachana_file_path, target_file_path):
    hachana_data = load_json(hachana_file_path)
    target_data = load_json(target_file_path)

    exact_map, noqmark_map = build_maps(target_data)

    found = 0
    missing = 0
    conflicts = 0

    for hq in hachana_data:
        raw_hq = normalize_spaces(hq.get("question", ""))
        noqm_hq = remove_qmark(raw_hq)
        hq_correct_norm = normalize_answers_list(hq.get("correct", []))

        candidates = None
        used_mode = None

        # 1) Try exact match first
        if raw_hq in exact_map:
            candidates = exact_map[raw_hq]
            used_mode = "exact"
        # 2) Try without question mark
        elif noqm_hq in noqmark_map:
            candidates = noqmark_map[noqm_hq]
            used_mode = "no-qmark"

        if not candidates:
            print("❌ NOT FOUND:")
            print("   File:", os.path.basename(target_file_path))
            print("   Question:", raw_hq)
            print("")
            missing += 1
            continue

        matched = False

        for tq in candidates:
            tq_correct_norm = normalize_answers_list(tq.get("correct", []))

            if tq_correct_norm == hq_correct_norm:
                tq["isHachana"] = True
                found += 1
                matched = True
                break

        if not matched:
            print("⚠️ CONFLICT (question matched via", used_mode, "but answers differ):")
            print("   File:", os.path.basename(target_file_path))
            print("   Question:", raw_hq)
            print("   Hachana correct:", hq.get("correct", []))
            print("   Target correct options:")
            for tq in candidates:
                print("     -", tq.get("correct", []))
            print("")
            conflicts += 1

    save_json(target_file_path, target_data)

    print("  ✔ Found:", found, "❌ Missing:", missing, "⚠️ Conflicts:", conflicts)


# --- Main ---
if __name__ == "__main__":
    base_dir = ""
    hachana_dir = os.path.join(base_dir, "hachana")

    for filename in os.listdir(hachana_dir):
        if not filename.endswith(".json"):
            continue

        name = filename.replace(" סופי.json", "")
        hachana_file = os.path.join(hachana_dir, filename)
        target_file = os.path.join(base_dir, name, filename)

        if not os.path.exists(target_file):
            print("⚠️ Target file not found:", target_file)
            continue

        print("🔍 Processing:", filename)
        process_file(hachana_file, target_file)

    print("✅ Done.")
