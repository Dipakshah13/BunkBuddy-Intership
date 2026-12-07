# Revision Notes: `js/math.js`

**Role:** Pure business logic — input validation and the 75% attendance math.  
**Golden Rule:** **Zero DOM code** (`document.querySelector`, `.textContent`, etc.) lives here. Because it only takes inputs and returns plain objects, you can reuse the exact same functions in both the **Quick Calculator** and the **Multi-Subject Tracker** (and test them easily).

---

## 1. `validateAttendance(attendedRaw, totalRaw)`

### What it does (Step-by-Step)
1. **Empty check first:**
   - `if (attendedRaw === "" || totalRaw === "")` → returns `{ isValid: false, isEmpty: true, error: "" }`.
   - *Why `isEmpty: true`?* So `app.js` knows the user hasn't finished typing (or clicked **Reset**) and can show `"Waiting for Input"` instead of a red error banner.
2. **Convert strings to numbers:**
   - HTML `<input>` `.value` is **always a string** (e.g., `"80"`, `""`, `"abc"`).
   - `const attended = Number(attendedRaw);`
   - `const total = Number(totalRaw);`
3. **Check `NaN` (`Number.isNaN`):**
   - `if (Number.isNaN(attended) || Number.isNaN(total))` → catches non-numeric text.
4. **Check whole numbers (`Number.isInteger`):**
   - `if (!Number.isInteger(attended) || !Number.isInteger(total))` → catches decimals like `10.5` classes.
5. **Check negatives (`< 0`):**
   - `if (attended < 0 || total < 0)` → you can't attend or hold negative classes.
6. **Check division by zero (`total === 0`):**
   - `if (total === 0)` → `attended / 0` would produce `Infinity` or `NaN`.
   - *Note:* `attended === 0` **is valid** (`0 / 10 = 0.00%`).
7. **Check logical bound (`attended > total`):**
   - `if (attended > total)` → you cannot attend more classes than were actually held.
8. **Success return:**
   - `return { isValid: true, isEmpty: false, error: "", attended, total };`

### Edge Cases Covered
| Input (`attended`, `total`) | Result | Why |
| :--- | :--- | :--- |
| `("", "")` or `("80", "")` | `isValid: false, isEmpty: true` | User is still typing or hit Reset |
| `("abc", "10")` | `isValid: false` | `Number("abc")` is `NaN` |
| `("5.5", "10")` | `isValid: false` | Classes must be whole integers |
| `("-2", "10")` | `isValid: false` | Negative counts don't make sense |
| `("0", "0")` | `isValid: false` | Division by zero (`0 / 0 = NaN`) |
| `("0", "10")` | `isValid: true` | `0%` attendance is a valid state |
| `("12", "10")` | `isValid: false` | Attended cannot exceed total held |

---

## 2. `calculateAttendance(attended, total)`

### Formula 1: Current Percentage
$$\text{percentage} = \left(\frac{\text{attended}}{\text{total}}\right) \times 100$$

### Formula 2: Safe Zone (`percentage >= 75%`) — How many can I bunk?
If you bunk $x$ upcoming classes, `attended` stays the same and `total` increases by $x$:
$$\frac{\text{attended}}{\text{total} + x} \ge \frac{3}{4}$$
$$4 \cdot \text{attended} \ge 3(\text{total} + x) \implies x \le \frac{4 \cdot \text{attended} - 3 \cdot \text{total}}{3}$$
- We use **`Math.floor(...)`** because you can't bunk a fraction of a class—rounding up would drop you below 75%!

### Formula 3: Danger Zone (`percentage < 75%`) — How many must I attend?
If you attend $y$ upcoming classes in a row, **both** `attended` and `total` increase by $y$:
$$\frac{\text{attended} + y}{\text{total} + y} \ge \frac{3}{4}$$
$$4(\text{attended} + y) \ge 3(\text{total} + y) \implies y \ge 3 \cdot \text{total} - 4 \cdot \text{attended}$$
- We use **`Math.ceil(...)`** so you always attend enough whole classes to reach at least 75%.

### Status Branches
- `percentage > 75` → `status: "safe"`, returns `{ percentage, status, classesToBunk }`
- `percentage === 75` → `status: "warning"`, returns `{ percentage, status, classesToBunk: 0 }`
- `percentage < 75` → `status: "danger"`, returns `{ percentage, status, classesToAttend }`

---

## Where You Got Stuck & Lessons Learned
1. **Missing `function` keyword:** Writing `validateAttendance(...)` without `function` outside a class causes a `SyntaxError`.
2. **Checking `if (NaN)` / `if (negative)`:** `NaN` is falsy and `negative` isn't a built-in check—you must convert strings with `Number(...)` first, then use `Number.isNaN(x)` and `x < 0`.
3. **Forgetting `return { ... }`:** A function without `return` gives `undefined` to `app.js`, causing `Cannot read properties of undefined`. Also, every branch (`safe`, `warning`, `danger`) must return `percentage` so `data.percentage.toFixed(2)` works in all 3 cases.
4. **Treating `attended === 0` as invalid:** `0 / 10` is a valid `0%` attendance; only `total === 0` is invalid.
5. **The `5 / 100 → 280` "Aha!" Moment:** Why did `5` attended out of `100` held say *"Attend 280 more classes"*?
   - Because `100` is **classes held so far** (you already missed 95). Each future class you attend adds `+1` to **both** numerator and denominator:
     $$\frac{5 + 280}{100 + 280} = \frac{285}{380} = 75.00\%$$
   - If you attended 279, `284 / 379 = 74.93%` (still below 75%!).

---

## Quick Interview Q&A
- **Q: Why keep `math.js` separate from `app.js`?**  
  *A: Separation of concerns. Pure logic with zero DOM dependencies can be reused in both the quick calculator and subject cards, and tested independently.*
- **Q: Why `Math.floor` for bunks and `Math.ceil` for recovery?**  
  *A: `Math.floor` prevents overestimating bunks (which would drop below 75%), while `Math.ceil` guarantees reaching at least 75%.*

