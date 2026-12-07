/**
 * app.js — DOM Manipulation, Event Handling & UI Rendering
 *
 * Suggested steps to write yourself:
 * 1. Select DOM elements (#total-classes, #attended-classes, #result-card, etc.)
 * 2. Listen to "input" events on #total-classes and #attended-classes for instant updates
 * 3. Listen to "click" on #reset-btn
 * 4. (Level-Up) Handle #subject-form submit, render #subjects-list safely,
 *    and use Event Delegation on #subjects-list for +1 Attend / +1 Bunk / Delete.
 */

let totalclasses = document.querySelector("#total-classes");
let errormessage = document.querySelector("#error-message");
let resultcard = document.querySelector("#result-card");
let progresstrackbar = document.querySelector("#progress-bar-fill");
let statusbadge = document.querySelector("#status-badge");
let percentagevalue = document.querySelector("#percentage-value");
let actionmessage = document.querySelector("#action-message")

totalclasses.addEventListener("input", function () {

    updateUI();
})
let attendedclasses = document.querySelector("#attended-classes");

attendedclasses.addEventListener("input", function () {
    updateUI();

})


let resetBtn = document.querySelector("#reset-btn");


resetBtn.addEventListener("click", function () {
    totalclasses.value = "";
    attendedclasses.value = "";

    updateUI();

})

function updateUI() {

    const check = validateAttendance(attendedclasses.value, totalclasses.value);

    if (!check.isValid) {
        if (check.isEmpty) {
            errormessage.classList.add("hidden");
            statusbadge.textContent = "Waiting for Input";
            actionmessage.textContent = "Enter your total and attended classes above to see where you stand.";

        }
        else {

            errormessage.textContent = check.error;
            errormessage.classList.remove("hidden");

        }

        resultcard.dataset.status = "neutral";
        percentagevalue.textContent = "0.00%";
        progresstrackbar.style.width = "0%";
        return;
    }
    errormessage.classList.add("hidden");

    const data = calculateAttendance(check.attended, check.total);

    resultcard.dataset.status = data.status;
    // statusbadge.textContent = data.badge;
    percentagevalue.textContent = data.percentage.toFixed(2) + "%";
    // actionmessage.textContent = data.action;
    progresstrackbar.style.width = data.percentage + "%";


    if (data.status === "safe") {
        statusbadge.textContent = "Safe Zone";
        actionmessage.textContent = `You can safely bunk ${data.classesToBunk} more classes.`
    }
    else if (data.status === "warning") {
        statusbadge.textContent = "Warning Zone";
        actionmessage.textContent = `You are at exactly 75%. Dont skip the next class!`;
    }
    else {
        statusbadge.textContent = "Danger";
        actionmessage.textContent = `Attend ${data.classesToAttend} more classes to get back on track!`

    }
}


// --- Level-Up: Multi-Subject Tracker ---
let subjectForm = document.querySelector("#subject-form");
let subjectName = document.querySelector("#subject-name");
let subjectTotal = document.querySelector("#subject-total");
let subjectAttended = document.querySelector("#subject-attended");
let subjectError = document.querySelector("#subject-error");
let emptySubjects = document.querySelector("#empty-subjects");
let subjectsList = document.querySelector("#subjects-list");
let overallPercentage = document.querySelector("#overall-percentage");
let overallCounts = document.querySelector("#overall-counts");

let subjects = loadSubjects();
renderSubjects();

subjectForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const name = subjectName.value.trim();
    const check = validateAttendance(subjectAttended.value, subjectTotal.value);

    if (name === "") {
        subjectError.textContent = "Please enter a subject name.";
        subjectError.classList.remove("hidden");
        return;
    }

    if (!check.isValid) {
        subjectError.textContent = check.isEmpty
            ? "Please enter both total and attended classes."
            : check.error;
        subjectError.classList.remove("hidden");
        return;
    }

    subjectError.classList.add("hidden");

    subjects.push({
        id: Date.now(),
        name: name,
        total: check.total,
        attended: check.attended
    });

    saveSubjects(subjects);
    subjectForm.reset();
    renderSubjects();
});

subjectsList.addEventListener("click", function (e) {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;

    const id = Number(btn.dataset.id);
    const action = btn.dataset.action;

    if (action === "delete") {
        subjects = subjects.filter((sub) => sub.id !== id);
    } else {
        const subject = subjects.find((sub) => sub.id === id);
        if (!subject) return;

        if (action === "attend") {
            subject.attended += 1;
            subject.total += 1;
        } else if (action === "bunk") {
            subject.total += 1;
        }
    }

    saveSubjects(subjects);
    renderSubjects();
});

function renderSubjects() {
    subjectsList.innerHTML = "";
    emptySubjects.classList.toggle("hidden", subjects.length > 0);

    let totalAll = 0;
    let attendedAll = 0;

    subjects.forEach((sub) => {
        totalAll += sub.total;
        attendedAll += sub.attended;

        const data = calculateAttendance(sub.attended, sub.total);

        const li = document.createElement("li");
        li.className = "subject-card";

        const info = document.createElement("div");

        const title = document.createElement("p");
        title.className = "subject-name";
        title.textContent = sub.name; // safe against XSS

        const meta = document.createElement("p");
        meta.className = "subject-meta";
        const advice =
            data.status === "danger"
                ? `Attend ${data.classesToAttend} in a row`
                : `Can bunk ${data.classesToBunk}`;
        meta.textContent = `${sub.attended}/${sub.total} (${data.percentage.toFixed(2)}%) • ${advice}`;

        info.appendChild(title);
        info.appendChild(meta);

        const actions = document.createElement("div");
        actions.className = "subject-actions";

        actions.appendChild(createActionButton(sub.id, "attend", "+1 Attend", "subject-btn"));
        actions.appendChild(createActionButton(sub.id, "bunk", "+1 Bunk", "subject-btn"));
        actions.appendChild(createActionButton(sub.id, "delete", "Delete", "subject-btn-danger"));

        li.appendChild(info);
        li.appendChild(actions);
        subjectsList.appendChild(li);
    });

    const overall = totalAll === 0 ? 0 : (attendedAll / totalAll) * 100;
    overallPercentage.textContent = `${overall.toFixed(2)}%`;
    overallCounts.textContent = `(${attendedAll} / ${totalAll})`;
}

function createActionButton(id, action, label, className) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = className;
    btn.textContent = label;
    btn.dataset.id = id;
    btn.dataset.action = action;
    return btn;
}