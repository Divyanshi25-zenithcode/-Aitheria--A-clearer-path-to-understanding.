# Aitheria

> **A clearer path to understanding.**

Aitheria is a calm, responsive introductory machine learning study coach demo. It guides students through a structured 7-step learning flow without requiring sign-in:

**Topic → Check-in → Lesson → Video → Visualizer → Quiz → Results**

## Highlights

- **Coordinated Pastel Theme System (Light & Dark Mode)**
  - **Light mode:** Soft pastel surfaces with subtle, slowly drifting thin black-line earth and botanical greenery artwork in the background.
  - **Dark mode:** Deep slate sky retaining soft pastel accents on cards and controls, paired with gentle, sparse falling stars rendered on canvas.
  - Respects `prefers-reduced-motion` and persists theme preference in `localStorage` / `sessionStorage`.
  - Coordinated section accents:
    - **Lavender** — Tailored text lesson & worked example
    - **Soft Blue** — Verified video resource
    - **Mint** — Interactive visualizer
    - **Peach / Soft Coral** — Practice quiz with hints & explicit criteria
    - **Pastel Green** — Results summary & actionable future study tips

- **Topics Included**
  - **Linear Regression** (full lesson, worked example, interactive add/drag scatter plot with OLS fit & residuals, 5-question quiz)
  - **Gradient Descent** (full lesson, worked example, interactive loss valley & learning-rate simulator, 5-question quiz)
  - **Classification** (lesson, worked example, interactive decision boundary explorer, 5-question quiz)
  - **Overfitting** (lesson, worked example, interactive polynomial complexity slider, 5-question quiz)
  - **Neural Networks** (lesson, worked example, interactive single-neuron playground, 5-question quiz)
  - Searching an unsupported topic displays a clear notice explaining it is outside the demo and suggests supported topics.

- **Rule-Based Personalization & Transparency**
  - Diagnostic check-in answers adapt lesson pacing (`beginner`, `intermediate`, `advanced`) and surface targeted clarifier cards with quick checks (e.g., Slope vs. Intercept, Squared Residuals, Step Direction, Learning Rate).
  - No external AI API or database is active; all content uses reviewed sample lessons and deterministic rule-based personalization.
  - Videos use verified YouTube educational links (`StatQuest` and `3Blue1Brown`); the UI falls back to a labeled developer placeholder if a video entry is unconfigured.

- **Teacher Overview**
  - Accessible from the header toggle (`Teacher Overview`), displaying clearly labeled **illustrative demo cohort statistics** and common sticking points per topic without exposing any individual learner's responses.

## Project Structure

```text
aitheria/
├── index.html                  # App shell + light botanical SVG & dark starfield canvas
├── .nojekyll                   # Ensures GitHub Pages serves static assets as-is
├── serve.ps1                   # Zero-dependency PowerShell static HTTP server
├── README.md
├── tokens.css                  # Light/dark pastel tokens & section accent colors
├── base.css                    # Layout, header, progress bar, animations, reduced motion
├── components.css              # Cards, visualizers, quiz options, results, teacher table
├── main.js                     # App bootstrap & view router
├── topics.js                   # Reviewed ML lessons, diagnostics, videos, quizzes, demo cohort stats
├── store.js                    # Reactive in-memory session store + theme persistence
├── personalization.js          # Rule-based lesson adaptation, short-answer rubric grader, results builder
├── background.js               # Dark-mode sparse falling stars canvas controller
├── header.js                   # Brand header, Student/Teacher switch, Light/Dark toggle
├── progressStepper.js          # 7-step clickable progress indicator
├── topicSelector.js            # Hero search + topic cards + unsupported-topic state
├── diagnosticView.js           # Short check-in questionnaire
├── lessonView.js               # Tailored lesson, definitions, targeted clarifier, worked example
├── videoView.js                # Verified YouTube embed + direct watch link
├── visualizerView.js           # Interactive SVG visualizers for all 5 topics
├── quizView.js                 # 5-question quiz (4 MCQ + 1 rubric-graded short answer) with hints
├── resultsView.js              # Score, performance review, study tips, helpfulness feedback
└── teacherView.js              # Educator cohort overview with labeled sample data
```

## Deploying to GitHub Pages

All HTML, CSS, and ES module JavaScript files live in the repository root with relative `./` paths, so uploading the files directly or pushing the repository works cleanly on any GitHub Pages subpath (such as `https://<username>.github.io/<repo>/`). Include `.nojekyll` so GitHub Pages skips Jekyll processing.

## Running Locally

Because Aitheria uses native ES modules (`<script type="module">`), serve the directory over HTTP rather than opening `index.html` via `file://`.

### Option 1: Built-in PowerShell server (Windows, zero dependencies)

```powershell
powershell -ExecutionPolicy Bypass -File .\serve.ps1 -Port 8080
```

Then open **http://localhost:8080/** in your browser.

### Option 2: Any static server (Node / Python)

```bash
npx serve . -l 8080
# or
python -m http.server 8080
```
