/**
 * math.js — Pure Attendance Validation & 75% Calculation Logic
 * (No DOM code here!)
 *
 * Suggested functions to write yourself:
 * 1. validateAttendance(attendedRaw, totalRaw)
 *    - Handle empty inputs, NaN, non-integers, negatives, total === 0, and attended > total.
 *    - Return { isValid, isEmpty, error, attended, total }
 
 * 2. calculateAttendance(attended, total)
 *    - Calculate percentage = (attended / total) * 100
 *    - Determine status: "safe" | "warning" (exactly 75%) | "danger"
 *    - If >= 75%: classesToBunk = Math.floor((4 * attended - 3 * total) / 3)
 *    - If < 75%:  classesToAttend = Math.ceil(3 * total - 4 * attended)
 *    - Return { percentage, status, classesToBunk, classesToAttend }
 */

function validateAttendance(attendedRaw, totalRaw) {
    if (attendedRaw === "" || totalRaw === "") {
        return { isValid: false, isEmpty: true, error: "" };
    }

    const attended = Number(attendedRaw);
    const total = Number(totalRaw);

    if (Number.isNaN(attended) || Number.isNaN(total)) {
        return { isValid: false, isEmpty: false, error: "Please enter valid numbers." };
    }

    if (!Number.isInteger(attended) || !Number.isInteger(total)) {
        return { isValid: false, isEmpty: false, error: "Classes must be whole numbers." };
    }

    if (attended < 0 || total < 0) {
        return { isValid: false, isEmpty: false, error: "Classes cannot be negative." };
    }

    if (total === 0) {
        return { isValid: false, isEmpty: false, error: "Total classes must be greater than 0." };
    }

    if (attended > total) {
        return { isValid: false, isEmpty: false, error: "Attended classes cannot exceed total classes." };
    }

    return { isValid: true, isEmpty: false, error: "", attended, total };
}


function calculateAttendance(attended, total) {
    percentage = (attended / total) * 100;

    let status = "";
    if (percentage > 75) {
        return {
            percentage: percentage,
            status: "safe",
            classesToBunk: Math.floor((4 * attended - 3 * total) / 3)
        }

    }
    else if (percentage === 75) {

        return {
            percentage: percentage,
            status: "warning",
            warning: "You are exactly at 75%",
            classesToBunk: 0
        }
    }
    else {

        return {
            percentage: percentage,
            status: "danger",
            classesToAttend: Math.ceil((3 * total - 4 * attended))
        }
    }
}


