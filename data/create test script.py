import json

def createTestFromQuestions(questions_filename, output_filename):
    # Load the JSON data
    with open(questions_filename, "r", encoding="utf-8") as f:
        data = json.load(f)

    # Create a map of option id -> option attributes
    options_map = {}
    for item in data:
        if item.get("type") == "options":
            options_map[item["id"]] = item["attributes"]

    # Process questions
    result = []
    for item in data:
        if item.get("type") == "questions":
            question_title = item["attributes"]["title"]

            correct = []
            incorrect = []

            option_refs = item.get("relationships", {}).get("options", {}).get("data", [])
            for opt_ref in option_refs:
                opt_id = opt_ref["id"]
                opt_attr = options_map.get(opt_id)
                if not opt_attr:
                    continue

                if opt_attr.get("quiz_score") == 1:
                    correct.append(opt_attr["title"])
                else:
                    incorrect.append(opt_attr["title"])

            result.append({
                "question": question_title,
                "correct": correct,
                "incorrect": incorrect
            })

    # Save output
    with open(output_filename, "w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, indent=2)

    print("✅ Done! Output saved to:", output_filename)


# --- Main Execution ---
if __name__ == "__main__":
    name = "מקראות 1-3"
    # הגדרת שמות הקבצים
    questions_filename = name + "/" + name + " שאלות.json"
    output_filename = name + "/" + name + " סופי.json"

    # הרצת הפונקציה
    # וודא שהקבצים נמצאים באותה תיקייה שבה אתה מריץ את הסקריפט
    createTestFromQuestions(questions_filename, output_filename)
