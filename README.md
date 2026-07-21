<<<<<<< HEAD
# Hachana LeHachana (הכנה להכנה)

A responsive web application designed to help officer candidates practice for their entrance exams. The app features multiple-choice quizzes on various IDF topics such as Weaponry, First Aid, History, and more.

## Features

- **Dynamic Data Loading**: Questions are loaded directly from JSON files in the `data/` directory.
- **Responsive Design**: Optimized for both mobile and desktop devices with a clean, modern UI.
- **Quiz Mode**: Practice questions with immediate feedback.
- **Summary & Analytics**: View a detailed summary of your results and review mistakes.
- **Settings**: Toggle Dark Mode and randomize answers.

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm

### Installation

1.  Clone the repository:
    ```bash
    git clone https://github.com/DolevCohen2104/Hachana-Lehachana.git
    cd Hachana-Lehachana
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

3.  Run the development server:
    ```bash
    npm run dev
    ```

4.  Open [http://localhost:3000](http://localhost:3000) to view the app.

## Data Structure

The application reads data from the `data/` directory. Each topic has its own folder containing a JSON file ending in `סופי.json`.

- **To add a new topic**: Create a new folder in `data/` and add a `... סופי.json` file with the question structure.
- **Structure**:
    ```json
    [
      {
        "question": "Question text...",
        "correct": ["Correct Answer"],
        "incorrect": ["Wrong Answer 1", "Wrong Answer 2"]
      }
    ]
    ```

## Deployment

### Docker (Google Cloud Run)

This project includes a `Dockerfile` optimized for Google Cloud Run.

1.  **Build the image**:
    ```bash
    docker build -t hachana-lehachana .
    ```

2.  **Run locally**:
    ```bash
    docker run -p 8080:8080 hachana-lehachana
    ```

3.  **Deploy to Google Cloud Run**:
    ```bash
    gcloud run deploy hachana-lehachana --source . --port 8080 --allow-unauthenticated
    ```
=======
<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1RlHOHliOcM62qwniNUdM2B7_axV2rycv

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`
>>>>>>> 4ebc9e3b9b74c903aa3be5a0b0f0a62d300c2374
