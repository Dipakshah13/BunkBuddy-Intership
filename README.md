# Bunk Buddy — 75% Attendance Calculator

> **Web Development Internship — Level 1, Task 2**  (Basic Task)
> A student-friendly attendance tracker that calculates your current attendance percentage, tells you how many classes you can safely bunk above 75%, or how many consecutive classes you must attend to recover if you fall below 75%.

---

## Features

### Quick Calculator (Core Task)
- **Instant Calculation:** Updates attendance percentage and status live as you type.
- **75% Rule Insights:**
  - **Safe Zone (`> 75%`):** Shows exact number of classes you can safely bunk (`Math.floor`).
  - **On the Edge (`= 75%`):** Warns you that skipping the next class will drop you below 75%.
  - **Danger Zone (`< 75%`):** Shows exact consecutive classes you need to attend to reach 75% (`Math.ceil`).
- **Visual Progress Bar:** Includes a `75%` threshold marker and status-driven color themes (`neutral`, `safe`, `warning`, `danger`).
- **Strict Input Validation:** Rejects empty/invalid numbers, decimals, negative values, `total === 0`, and `attended > total`.
- **Reset:** One-click reset back to the neutral state.

### Subject-Wise Tracker (Level-Up)
- **Add Multiple Subjects:** Track attendance separately per subject.
- **Quick Actions:** `+1 Attend`, `+1 Bunk`, and `Delete` per subject card using **Event Delegation**.
- **Overall Summary:** Displays combined attendance percentage and class counts across all subjects.
- **Persistent Storage:** Automatically saves and restores subjects via browser `localStorage` (with safe `try/catch` JSON parsing).

---

## Tech Stack

- **HTML5** — Semantic, accessible markup
- **Tailwind CSS v4** (`tailwindcss` & `@tailwindcss/cli`) — Utility-first styling organized into clean component classes in `css/input.css` via `@apply` and compiled to `css/output.css`
- **Vanilla JavaScript (ES6+)** — Modularized into pure math/validation, storage, and DOM/UI layers
- **Browser `localStorage`** — Client-side persistence with zero backend required

---

## Project Structure

```text
Bunk Buddy/
├── index.html             # Semantic HTML structure
├── package.json           # Tailwind CLI scripts (watch:css, build:css)
├── css/
│   ├── input.css          # Tailwind v4 @import & @layer components
│   └── output.css         # Compiled CSS loaded by index.html
├── js/
│   ├── math.js            # Pure validation & 75% attendance math (no DOM)
│   ├── storage.js         # localStorage load/save helpers
│   └── app.js             # DOM manipulation, event handling & rendering
├── notes/                 # Revision notes & edge-case guides per JS module
└── implementation.md      # Full architecture & implementation plan
```

---

## The 75% Math Behind It

- **Current Percentage:**
  $$\text{Percentage} = \left(\frac{\text{attended}}{\text{total}}\right) \times 100$$
- **Classes You Can Safely Bunk (`>= 75%`):**
  $$\text{Bunks} = \left\lfloor \frac{4 \times \text{attended} - 3 \times \text{total}}{3} \right\rfloor$$
- **Consecutive Classes to Attend (`< 75%`):**
  $$\text{Recover} = \left\lceil 3 \times \text{total} - 4 \times \text{attended} \right\rceil$$

---

## Getting Started

1. **Run directly:** Open `index.html` in any browser (or with VS Code **Live Server**).
2. **Modify styles (optional):**
   ```bash
   npm install
   npm run watch:css
   ```
   *(Builds `css/input.css` → `css/output.css` automatically on save.)*

