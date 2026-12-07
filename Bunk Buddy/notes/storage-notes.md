# Revision Notes: `js/storage.js`

**Role:** Persistence layer — saves and loads the `subjects` array in the browser's `localStorage` so data survives page refreshes.

---

## 1. Key Constant
```js
const STORAGE_KEY = "bunk_buddy_subjects";
```
- Using a unique, descriptive key avoids colliding with other projects running on `localhost` / `127.0.0.1:5500`.

---

## 2. `loadSubjects()`

### Step-by-Step
1. `localStorage.getItem(STORAGE_KEY)` → returns a JSON string (e.g. `'[{"id":1,"name":"DSA","total":10,"attended":8}]'`) or `null` if nothing is saved yet.
2. `if (!raw) return [];` → first-time users get an empty array `[]`.
3. `const parsed = JSON.parse(raw);` → converts the JSON string back into a JavaScript array.
4. `return Array.isArray(parsed) ? parsed : [];` → guards against someone/something storing a non-array value under that key.
5. **Wrapped in `try / catch`:** If `raw` is corrupted/invalid JSON, `JSON.parse` would throw a `SyntaxError` and crash the entire app—`catch` safely falls back to `[]`.

---

## 3. `saveSubjects(subjects)`

### Step-by-Step
1. `JSON.stringify(subjects)` → `localStorage` can **only store strings**, not JS arrays or objects. `JSON.stringify` serializes the array into a string.
2. `localStorage.setItem(STORAGE_KEY, ...)` → writes it to browser storage.

---

## Edge Cases Covered
| Scenario | What Happens | Why It Doesn't Crash |
| :--- | :--- | :--- |
| First visit (nothing in `localStorage`) | `raw` is `null` | `if (!raw) return [];` |
| Corrupted JSON string in `localStorage` | `JSON.parse` throws | `try / catch` returns `[]` |
| Valid JSON that isn't an array (e.g. `{}`) | `Array.isArray(parsed)` is `false` | Ternary returns `[]` |

---

## Quick Interview Q&A
- **Q: Why do we need `JSON.stringify` and `JSON.parse` with `localStorage`?**  
  *A: `localStorage` is a key-value store that only accepts strings. `JSON.stringify` converts our array of subject objects to a string for saving, and `JSON.parse` converts it back to an array when loading.*
- **Q: Why wrap `JSON.parse` in `try/catch`?**  
  *A: If stored data is ever corrupted or manually edited to invalid JSON, `JSON.parse` throws an uncaught error that would break the page on load.*

