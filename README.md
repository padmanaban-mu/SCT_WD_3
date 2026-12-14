# QUIZORA — Interactive Knowledge Arena

**QUIZORA** is a responsive interactive quiz application built with semantic HTML5, modern CSS3, and vanilla JavaScript. Designed as a bright, high-energy knowledge arena around a Cobalt, Coral, Mustard, Cream, and Ink palette, it features 12 curated questions across General Knowledge, Science, Technology, and Logical Reasoning, drift-free per-question countdown timing, strict answer locking, instant explanations, and full answer review.

Created as **Task 03** for the SkillCraft Technology Web Development Internship.

---
## 🌐 Live Demo

[Visit QUIZORA](https://sct-wd-3.padmanabanm002.workers.dev/)
---

## Features

- **Welcome Arena**: Introduces the QUIZORA brand, challenge overview, topic coverage, question count (`12`), per-question time limit (`20s`), and concise keyboard/mouse instructions.
- **12 Curated Multi-Discipline Questions**: Three balanced questions each across General Knowledge, Science, Technology, and Logical Reasoning—each with one verified correct answer, three plausible distractors, and an explanation revealed after submission.
- **Two-Step Selection & Answer Locking**: Players can compare and switch between options A–D before clicking **Lock Answer** without prematurely revealing the solution. Once locked, options become immutable, feedback and explanation appear, and the running score updates.
- **Drift-Free Countdown Timer**: Anchored to `performance.now()` deadlines rather than decrementing a counter on every interval tick, maintaining accuracy even across browser tab throttling and visibility changes.
- **Safe Time-Expiration Handling**: If the 20-second clock expires before locking an answer, the question locks cleanly as timed out, displays the correct answer and explanation, and advances automatically (with manual advance also available without double-skipping).
- **Results & Question Review**: Displays a circular accuracy progress ring, performance tier badge, final score, correct count, incorrect/unanswered count, percentage score, and a full 12-question review list.
- **Clean Session Restart**: **RESTART QUIZ** clears all timers, timeouts, score, progress, and recorded responses with zero stale state carried over.
- **Accessibility & Responsive Design**:
  - Semantic landmarks, native `<progress>` bar and circular progress ring, `role="radiogroup"` / `role="radio"` options, visible `:focus-visible` outlines, and keyboard shortcuts (`1`–`4`, `A`–`D`, Arrow keys).
  - Centralized `aria-live="polite"` announcer for discrete transitions only—timer ticks are never spammed to screen readers.
  - Respects `prefers-reduced-motion` and Windows `forced-colors` mode, and adapts cleanly across desktop (`1280px+`), tablet (`768px`), and mobile (`375px`) with zero horizontal overflow.

---

## Technologies Used

- **HTML5**: Semantic document landmarks (`<header>`, `<main>`, `<footer>`, `<section>`), native `<progress>` elements, and ARIA radiogroup semantics.
- **CSS3**: Custom design tokens, `@property` animated progress ring with `conic-gradient()` and `mask-image` fallback, fluid `clamp()` typography, `dvb` viewport sizing, `@media (prefers-reduced-motion: no-preference)`, and `@media (forced-colors: active)`.
- **Vanilla JavaScript (ES2022+)**: IIFE-encapsulated state machine, `performance.now()` monotonic deadline calculations, delegated event handling, and safe DOM construction via `document.createElement()` and `Element.prototype.replaceChildren()`.
- **Typography**: Google Fonts (`Outfit` for headings and prominent UI controls, `DM Sans` for body text and supporting copy).

---

## Project Structure

```text
Task 03 — QUIZORA Interactive Quiz Application/
├── index.html   # Semantic structure for Welcome, Quiz, and Results screens
├── style.css    # QUIZORA palette, responsive layout, progress bars, and motion rules
├── script.js    # Encapsulated quiz state machine, question bank, and countdown timer
└── README.md    # Project overview, setup guide, and logic documentation
```

---

## Local Setup Instructions

QUIZORA requires zero build tools, package managers, or backend services.

### Option 1: Open directly
Open `index.html` directly in any modern browser (Chrome, Edge, Firefox, or Safari).

### Option 2: Run with a local static server (recommended)
From the project root folder, launch a local HTTP server:

```bash
# Using Python
python -m http.server 8080

# Or using Node.js
npx serve .
```

Then navigate to `http://localhost:8080` in your browser.

---

## Quiz Logic Explanation

1. **State & Screen Lifecycle**:
   All mutable session data (`screen`, `currentIndex`, `score`, `selectedIndex`, `isLocked`, `responses`, `timerId`, `autoAdvanceId`, `questionDeadline`) lives inside a single IIFE-scoped `state` object. Only one screen (`welcome`, `quiz`, or `results`) is visible at a time via the HTML `hidden` attribute.
2. **Selection vs. Locking**:
   Selecting an option updates `state.selectedIndex` and visual/ARIA state (`aria-checked="true"`), enabling **Lock Answer** without revealing correctness. Calling `lockAnswer()` stops the active timer, sets `state.isLocked = true`, disables all options, records the response, increments `state.score` when accurate, reveals the explanation, and enables **Next Question** (or **View Results** on question 12).
3. **Monotonic Countdown Timing**:
   `startTimer()` always clears any prior interval first to prevent duplicate timers, then computes `questionDeadline = performance.now() + 20_000`. Each `100ms` check (and `visibilitychange` event) derives `remainingMs = Math.max(0, questionDeadline - performance.now())`, displaying `Math.ceil(remainingMs / 1000)` seconds.
4. **Timeout & Progression Guards**:
   When `remainingMs <= 0`, `handleTimeExpired()` records the question as timed out, highlights the correct option, and schedules a single `1.4s` auto-advance timeout (`state.autoAdvanceId`). Both manual clicks on **Next Question** and the auto-advance callback route through `advanceQuestion()`, which clears `autoAdvanceId` immediately so a question can never be skipped twice.
5. **Complete Restart Isolation**:
   `startQuiz()` invokes `resetQuizState()` before rendering Question 1, clearing any running interval or pending timeout and resetting score, index, selection, lock state, and response history.
