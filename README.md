# FL Studio Mastery

An interactive, self-paced **12-week course that teaches you how to use FL Studio like a professional** — the interface, recording, mixing, mastering, audio processing, and the stock plugins. It teaches **tools and technique only**: no genres, chords, melodies, or sounds are ever prescribed. Your creative choices stay yours.

A single static web app — **HTML, CSS, and vanilla JavaScript**, no build step, no backend. All progress is saved locally in your browser via `localStorage`.

## Features

- **12-week curriculum** (36 lessons) from Foundations → Advanced FL Studio
- Each lesson has **Learn / Videos / Drills / Flashcards / Quiz** tabs
- **Progress dashboard**, **XP + mastery levels**, **streaks**, **study timer**, and **achievement badges**
- **Skill tree** with per-week progress rings
- **Practice tracker** with an auto-generated progress report
- **Notes & journal** system (saved notes, practice journal, saved tips)
- Searchable **FAQ** (30+ answers) and **Knowledge Base** glossary (45+ terms)
- Curated YouTube video cards (beginner / intermediate / advanced) with mark-watched, save-for-later, and per-video notes
- Interactive diagrams (frequency spectrum, signal flow, controls), flashcard flips, and quizzes with explanations
- Premium **dark theme**, smooth animations, fully **mobile responsive**

## Run locally

Just open `index.html` in a browser. (For best results, serve the folder over HTTP, e.g. `python -m http.server`.)

## Deploy to GitHub Pages

Push these files to a GitHub repo, then in **Settings → Pages**, set the source to the `main` branch (root). The site goes live at `https://<user>.github.io/<repo>/`.

## Files

| File | Purpose |
|------|---------|
| `index.html` | App shell (sidebar, top bar, view mount point) |
| `styles.css` | Design system and all component styles |
| `script.js` | Data (course/FAQ/glossary), state store, router, gamification, and views |
