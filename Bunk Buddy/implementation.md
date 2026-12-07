# Bunk Buddy — Implementation Plan & Project Guide

> **Project:** Level 1 - Task 2: **Bunk Buddy** (75% Attendance Calculator)  
> **Core Rule:** HTML & CSS define the structure, layout, and visual states. **All JavaScript logic, DOM manipulation, math, and state management are written by you.**

---

## 1. Project Overview (How to Explain It in 30 Seconds)

**Bunk Buddy** is a client-side web application that solves a real student problem: tracking the mandatory **75% attendance rule**.  
Instead of manually doing mental math every week, a student enters:
1. **Total Classes Held**
2. **Classes Attended**

The app **instantly** calculates:
- Current attendance percentage
- Whether the student is in the **Safe Zone (≥ 75%)** or **Danger Zone (< 75%)**
- **If ≥ 75%:** The exact number of upcoming classes they can safely skip (*bunk*) without dropping below 75%.
- **If < 75%:** The exact number of consecutive classes they must attend in a row to recover back to 75%.

**Level-Up Feature (Multi-Subject Tracker):**  
Students don't have just one class—they have 5–6 subjects per semester. The Level-Up version lets users add multiple subjects (e.g., *DSA*, *DBMS*, *OS*), track each subject's attendance independently, persist them in `localStorage`, and view an overall summary.

---

## 2. Recommended Folder Structure

Keep the project clean, modular, and easy to scale from the single calculator (MVP) to the multi-subject tracker (Level-Up):

```text
Bunk Buddy/
│
├── index.html              # Semantic HTML structure & DOM hooks (IDs / classes)
├── implementation.md       # This blueprint & reference guide
├── README.md               # Project documentation for GitHub / portfolio
│
├── css/
│   ├── reset.css           # (Optional) Basic CSS reset / box-sizing
│   └── styles.css          # Variables, layout, cards, progress ring/bar, status themes
│
└── js/
    ├── math.js             # Pure calculation & validation functions (no DOM code)
    ├── storage.js          # (Level-Up) localStorage read/write helpers
    └── app.js              # DOM selection, event listeners, UI rendering
```

> **Why split `js/` into `math.js`, `storage.js`, and `app.js`?**  
> This is **Separation of Concerns**. Your math logic stays pure (easy to test and reason about), your storage logic stays isolated, and `app.js` only connects user events to calculations and DOM updates. Interviewers love seeing this in vanilla JS projects.

---

## 3. The Core Math (No Guessing, 100% Exact)

Let:
- $A$ = `attended` (classes attended)
- $T$ = `total` (total classes held)
- Target = $75\%$ ($0.75$)

### A. Current Percentage
$$\text{Percentage} = \left(\frac{A}{T}\right) \times 100$$
- Guard against $T = 0$ (division by zero gives `NaN` or `Infinity`).

### B. Safe Zone ($A / T \ge 0.75$) — "How many classes can I bunk?"
When you bunk $x$ upcoming classes:
- `attended` stays $A$
- `total` becomes $T + x$

We need the new ratio to stay at least $0.75$:
$$\frac{A}{T + x} \ge 0.75$$

Solving for $x$:
$$A \ge 0.75T + 0.75x$$
$$0.75x \le A - 0.75T$$
$$x \le \frac{A - 0.75T}{0.75}$$

Because you cannot bunk a fraction of a class (and rounding up would drop you *below* 75%), use **`Math.floor()`**:
$$x_{\text{bunk}} = \left\lfloor \frac{4A - 3T}{3} \right\rfloor$$

> **Pro Tip (Floating-Point Safety):**  
> Notice how $\frac{A - 0.75T}{0.75}$ simplifies to $\frac{4A - 3T}{3}$. Using integer multiplication (`4 * attended - 3 * total`) avoids JavaScript floating-point quirks like `5.999999999999999`!

**Sanity Check:**
- $A = 80, T = 100$ (80%) → $\lfloor (320 - 300) / 3 \rfloor = \lfloor 6.66 \rfloor = 6$ bunks.  
  Check: $80 / 106 = 75.47\%$ (Safe), $80 / 107 = 74.77\%$ (Danger).
- $A = 75, T = 100$ (75%) → $\lfloor (300 - 300) / 3 \rfloor = 0$ bunks (Right on the edge!).

### C. Danger Zone ($A / T < 0.75$) — "How many classes must I attend in a row?"
When you attend $y$ upcoming classes consecutively:
- `attended` becomes $A + y$
- `total` becomes $T + y$

We need the new ratio to reach at least $0.75$:
$$\frac{A + y}{T + y} \ge 0.75$$

Solving for $y$:
$$A + y \ge 0.75T + 0.75y$$
$$0.25y \ge 0.75T - A$$
$$y \ge \frac{0.75T - A}{0.25}$$

Because you must attend whole classes and reach *at least* 75%, use **`Math.ceil()`**:
$$y_{\text{attend}} = \left\lceil 3T - 4A \right\rceil$$

**Sanity Check:**
- $A = 70, T = 100$ (70%) → $\lceil 300 - 280 \rceil = 20$ classes.  
  Check: $(70 + 20) / (100 + 20) = 90 / 120 = 75.00\%$.
- $A = 1, T = 2$ (50%) → $\lceil 6 - 4 \rceil = 2$ classes.  
  Check: $3 / 4 = 75.00\%$.

---

## 4. Input Validation & Edge Cases Checklist

Your JS validation function should check these **in order** before running any calculation:

| Case | Condition | Expected Behavior |
| :--- | :--- | :--- |
| **Empty input** | `total === ""` or `attended === ""` | Reset result card to neutral/waiting state (don't show an error just because the user cleared a field). |
| **Non-numeric / NaN** | `Number.isNaN(total)` or `Number.isNaN(attended)` | Show error message: *"Please enter valid numbers."* |
| **Decimals** | `!Number.isInteger(total)` or `!Number.isInteger(attended)` | Show error: *"Class counts must be whole numbers."* (Or disallow `.` / `e` in number inputs). |
| **Negative values** | `total < 0` or `attended < 0` | Show error: *"Values cannot be negative."* |
| **Zero total** | `total === 0 && attended === 0` | Show neutral message: *"Enter total classes greater than 0."* (Avoid `0 / 0 = NaN`). |
| **Attended > Total** | `attended > total` | Show error: *"Attended classes cannot exceed total classes."* Disable/clear result output. |
| **Exactly 75%** | `percentage === 75` | Safe zone, but highlight: *"You are right at 75%! You cannot bunk any more classes."* |

---

## 5. UI & DOM Contract (HTML/CSS ↔ Your JS)

Design your HTML with clear `id` and `data-*` hooks so your JavaScript stays clean and readable:

### MVP Section (Quick Calculator)
- **Inputs:**
  - `#total-classes` (`<input type="number" min="0" step="1">`)
  - `#attended-classes` (`<input type="number" min="0" step="1">`)
  - `#reset-btn` (`<button type="button">`)
- **Validation Feedback:**
  - `#error-message` (`<p role="alert" aria-live="polite">`)
- **Result Display:**
  - `#result-card` — toggle a state class or `data-status="neutral | safe | warning | danger"` so CSS automatically changes colors (green / amber / red).
  - `#percentage-value` — displays e.g. `78.57%`
  - `#progress-bar-fill` — update `style.width = percentage + "%"` for a visual progress bar (plus a 75% threshold marker in CSS).
  - `#status-badge` — displays *"Safe Zone"*, *"On the Edge"*, or *"Danger Zone"*
  - `#action-message` — displays *"You can safely bunk X classes"* or *"Attend Y classes in a row to reach 75%"*

### Level-Up Section (Multiple Subjects)
- **Add Subject Form (`#subject-form`):**
  - `#subject-name` (`<input type="text">`)
  - `#subject-total` (`<input type="number" min="0" step="1">`)
  - `#subject-attended` (`<input type="number" min="0" step="1">`)
- **Subject List (`#subjects-list`):**
  - Container where JS dynamically renders subject cards (using `document.createElement` or template cloning — avoid raw `innerHTML` with user-typed subject names to prevent XSS!).
  - Each subject card should have:
    - Subject name, `attended / total`, percentage, bunk/attend recommendation
    - Quick action buttons: **`+1 Attended`** and **`+1 Bunked (Total +1)`** so students can actually use it daily!
    - **`Delete`** button (use Event Delegation on `#subjects-list` via `data-id` and `data-action`).
- **Overall Summary (`#overall-summary`):**
  - Shows total attended across all subjects vs. total classes held, plus overall percentage.

---

## 6. Step-by-Step Build Plan (Your Roadmap)

### Phase 1: HTML & CSS Foundation
1. Build semantic HTML in `index.html` with the Quick Calculator card, Error slot, Result card, and Level-Up Subject Manager section.
2. Style `css/styles.css` with:
   - Clean CSS variables (`--color-safe`, `--color-danger`, `--color-warning`, `--bg-card`, etc.)
   - Responsive layout (works on mobile & desktop)
   - Visual status states driven by `[data-status="safe"]`, `[data-status="danger"]`, `[data-status="neutral"]`
   - A progress bar with a visible `75%` marker line.

### Phase 2: Pure Math & Validation (`js/math.js`)
Write and test these pure functions first (you can test them in the browser console):
1. `validateAttendance(attended, total)` → returns `{ isValid: boolean, error: string | null, isEmpty: boolean }`
2. `calculateAttendance(attended, total)` → returns `{ percentage, status, classesToBunk, classesToAttend }`

### Phase 3: Interactive MVP (`js/app.js`)
1. Grab DOM elements once at the top of `app.js`.
2. Attach `input` event listeners to `#total-classes` and `#attended-classes` (using `input` instead of only `click` makes the percentage update **instantly** as the user types!).
3. On every `input` event:
   - Parse values (`Number()` / `parseInt()`)
   - Run `validateAttendance()`
   - If invalid → show `#error-message`, reset result card to neutral
   - If valid → run `calculateAttendance()`, update text, progress bar width, and `data-status` attribute.
4. Wire up `#reset-btn` to clear inputs and reset UI.

### Phase 4: Level-Up Multi-Subject Tracker (`js/storage.js` + `js/app.js`)
1. Maintain an array of subject objects in state:
   ```text
   { id: string, name: string, attended: number, total: number }
   ```
2. On form submit (`event.preventDefault()`):
   - Validate subject name (non-empty, not duplicate if desired) + `validateAttendance()`.
   - Push new subject to state array, save to `localStorage`, re-render list.
3. Implement **Event Delegation** on `#subjects-list`:
   - Listen for clicks on the parent container.
   - Check `event.target.closest("[data-action]")`.
   - Handle `"attend"` (`attended + 1, total + 1`), `"bunk"` (`total + 1`), and `"delete"` (filter out by `id`).
4. Save and load subjects using `JSON.stringify()` / `JSON.parse()` wrapped in `try/catch` in `storage.js`.

---

## 7. Interview & Mentor Q&A Prep

Be ready to answer these questions confidently:

1. **Q: Why did you use the `input` event instead of just a "Calculate" button?**  
   *A:* The `input` event fires immediately whenever the user types, pastes, or uses the number spinner. That gives instant feedback without an extra click, which matches the requirement to "show current attendance percentage instantly."

2. **Q: Why is the recovery formula `Math.ceil(3*T - 4*A)` instead of just `(0.75*T - A)`?**  
   *A:* Because when you attend future classes, *both* the numerator (`attended`) and denominator (`total`) increase by $y$. Solving $\frac{A + y}{T + y} \ge 0.75$ gives $0.25y \ge 0.75T - A$, so dividing by $0.25$ multiplies by $4$. And we use `Math.ceil` because attending fewer than the fractional result leaves you below 75%.

3. **Q: Why use `Math.floor` for bunks and `Math.ceil` for recovery?**  
   *A:* For bunks, rounding up would push attendance *below* 75%, so we floor to stay safe. For recovery, rounding down would leave attendance *below* 75%, so we ceil to guarantee reaching at least 75%.

4. **Q: How did you prevent `NaN` or floating-point bugs?**  
   *A:* I guarded against `total === 0` and empty/non-numeric inputs before dividing, and simplified the 75% equations into integer-friendly forms (`(4*A - 3*T) / 3` and `3*T - 4*A`).

5. **Q: How did you handle multiple subjects cleanly without adding hundreds of event listeners?**  
   *A:* I used **Event Delegation**—attaching one click listener to the parent `#subjects-list` container and reading `data-action` and `data-id` attributes from the clicked button. Also, I created DOM nodes with `document.createElement` and `textContent` rather than raw `innerHTML` to prevent XSS when users type subject names.
