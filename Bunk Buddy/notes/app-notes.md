# Revision Notes: `js/app.js`

**Role:** Controller & UI layer — listens to user events, calls `math.js` and `storage.js`, and updates the DOM.

---

## Part 1: Quick Calculator (MVP)

### DOM Elements Selected
- **Inputs (Interactive):** `#total-classes`, `#attended-classes`, `#reset-btn`
- **Outputs (Display only):** `#error-message`, `#result-card`, `#status-badge`, `#percentage-value`, `#progress-bar-fill`, `#action-message`

### Event Flow
1. `"input"` on `#total-classes` → calls `updateUI()`
2. `"input"` on `#attended-classes` → calls `updateUI()`
3. `"click"` on `#reset-btn` → clears both `.value = ""`, then calls `updateUI()`

### Inside `updateUI()` (Step-by-Step)
1. **Validate:** `const check = validateAttendance(attendedclasses.value, totalclasses.value);`
2. **If invalid (`!check.isValid`):**
   - If `check.isEmpty` → hide `#error-message` (`classList.add("hidden")`), reset badge to `"Waiting for Input"`, reset action message.
   - Else → set `errormessage.textContent = check.error` and show it (`classList.remove("hidden")`).
   - Reset `resultcard.dataset.status = "neutral"`, `percentagevalue.textContent = "0.00%"`, `progresstrackbar.style.width = "0%"`, and `return`.
3. **If valid:**
   - Hide `#error-message`, call `const data = calculateAttendance(check.attended, check.total)`.
   - Set `resultcard.dataset.status = data.status` (`"safe"`, `"warning"`, or `"danger"` — Tailwind `data-[status=...]` in `css/input.css` automatically switches the colors!).
   - Set `percentagevalue.textContent = data.percentage.toFixed(2) + "%"` and `progresstrackbar.style.width = data.percentage + "%"`.
   - Use `if / else if / else` on `data.status` to set `#status-badge` and `#action-message`.

---

## Part 2: Multi-Subject Tracker (Level-Up)

### State
- `let subjects = loadSubjects();` loads saved subjects on startup, then `renderSubjects()` draws them immediately.

### Adding a Subject (`#subject-form` `"submit"`)
1. `e.preventDefault();` → **critical** so submitting the form doesn't reload the page.
2. Trim subject name (`subjectName.value.trim()`) and reject empty names.
3. Reuse `validateAttendance(subjectAttended.value, subjectTotal.value)` to validate counts.
4. Push `{ id: Date.now(), name, total: check.total, attended: check.attended }` into `subjects`.
5. Call `saveSubjects(subjects)`, `subjectForm.reset()`, and `renderSubjects()`.

### Rendering (`renderSubjects()`)
1. Clears `#subjects-list` and toggles `#empty-subjects` (`hidden` when `subjects.length > 0`).
2. Loops over `subjects`:
   - Sums `totalAll` and `attendedAll` for the `#overall-summary` pill.
   - Calls `calculateAttendance(sub.attended, sub.total)` for each subject's percentage and advice.
   - Creates DOM nodes with `document.createElement` and sets `title.textContent = sub.name` (**XSS-safe**—user input is never injected via `innerHTML`).
   - Creates `+1 Attend`, `+1 Bunk`, and `Delete` buttons via `createActionButton(id, action, label, className)` with `data-id` and `data-action`.
3. Updates `#overall-percentage` and `#overall-counts` (handling `totalAll === 0` so overall doesn't show `NaN%`).

### Event Delegation (`#subjects-list` `"click"`)
- Instead of attaching 3 separate listeners to every subject card, **one** listener on `#subjects-list` handles all cards:
  1. `const btn = e.target.closest("button[data-action]");` (ignores clicks outside buttons).
  2. Reads `Number(btn.dataset.id)` and `btn.dataset.action`.
  3. `"attend"` → `attended += 1; total += 1;`
  4. `"bunk"` → `total += 1;`
  5. `"delete"` → `subjects = subjects.filter(sub => sub.id !== id);`
  6. Calls `saveSubjects(subjects)` and `renderSubjects()`.

---

## Where You Got Stuck & Lessons Learned
1. **Trying to add `addEventListener` to `#result-card`:** Listeners only go on elements the user *interacts with* (inputs, buttons, forms). Output elements like `#result-card` are just *updated* inside `updateUI()`.
2. **Using `"..."` instead of `` `...` `` for template strings:** `"You can bunk ${data.classesToBunk}"` prints `${data.classesToBunk}` literally—you must use backticks `` ` `` for `${...}` interpolation.
3. **Why `#subject-form` uses `"submit"` instead of button `"click"`:** Listening to `"submit"` on the `<form>` handles both clicking **+ Add Subject** and pressing `Enter`—just remember `e.preventDefault()`!
4. **Why `createElement` + `textContent` beats `innerHTML`:** If a user types `<img src=x onerror=alert(1)>` as a subject name, `textContent` renders it safely as plain text.

---

## Quick Interview Q&A
- **Q: What is Event Delegation and why did you use it on `#subjects-list`?**  
  *A: Instead of attaching listeners to every dynamically created button, we attach one listener to the parent `<ul>` and use `e.target.closest("button[data-action]")` + `dataset`. It uses less memory and keeps working automatically whenever cards are re-rendered.*
- **Q: How do you prevent XSS when rendering user-entered subject names?**  
  *A: By building elements with `document.createElement` and setting `textContent` instead of `innerHTML`.*

