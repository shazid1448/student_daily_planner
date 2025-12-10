function togglePassword(inputId, btn) {
    const input = document.getElementById(inputId);
    if (!input) return;
    if (input.type === "password") {
        input.type = "text";
        if (btn) btn.textContent = "Hide";
    } else {
        input.type = "password";
        if (btn) btn.textContent = "Show";
    }
}

function updateClock() {
    const el = document.getElementById("digitalClock");
    const dateEl = document.getElementById("currentDate");
    if (!el || !dateEl) return;

    const now = new Date();
    let h = now.getHours();
    let m = now.getMinutes();
    let s = now.getSeconds();
    h = h < 10 ? "0" + h : h;
    m = m < 10 ? "0" + m : m;
    s = s < 10 ? "0" + s : s;
    el.textContent = h + ":" + m + ":" + s;

    const options = { weekday: "long", year: "numeric", month: "long", day: "numeric" };
    dateEl.textContent = now.toLocaleDateString(undefined, options);
}

function buildMiniCalendar() {
    const container = document.getElementById("miniCalendar");
    if (!container) return;

    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const monthName = now.toLocaleString(undefined, { month: "long" });

    let html = "";
    html += "<div>" + monthName + " " + year + "</div>";
    html += "<table>";
    html += "<thead><tr>";
    const weekdays = ["Su","Mo","Tu","We","Th","Fr","Sa"];
    weekdays.forEach(d => { html += "<th>" + d + "</th>"; });
    html += "</tr></thead><tbody><tr>";

    for (let i = 0; i < firstDay; i++) {
        html += "<td></td>";
    }

    let dayOfWeek = firstDay;
    for (let day = 1; day <= daysInMonth; day++) {
        if (dayOfWeek === 7) {
            html += "</tr><tr>";
            dayOfWeek = 0;
        }
        const isToday = day === now.getDate();
        html += "<td" + (isToday ? " class='today'" : "") + ">" + day + "</td>";
        dayOfWeek++;
    }

    html += "</tr></tbody></table>";
    container.innerHTML = html;
}

function getQueryParam(name) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(name);
}

function showMessagesFromQuery() {
    const msgBox = document.getElementById("messageBox");
    if (!msgBox) return;
    const error = getQueryParam("error");
    const success = getQueryParam("success");
    if (error) {
        msgBox.innerHTML = '<div class="alert alert-error">' + decodeURIComponent(error) + '</div>';
    } else if (success) {
        msgBox.innerHTML = '<div class="alert alert-success">' + decodeURIComponent(success) + '</div>';
    }
}

function checkAuthAndInit() {
    const page = document.body.getAttribute("data-page");
    if (page === "login" || page === "register") {
        showMessagesFromQuery();
        return;
    }

    fetch("../php/auth_check.php")
        .then(res => res.json())
        .then(data => {
            if (!data.logged_in) {
                window.location.href = "index.html?error=" + encodeURIComponent("Please login first.");
                return;
            }
            if (page === "dashboard") {
                if (data.name) {
                    const w = document.getElementById("welcomeTitle");
                    if (w) w.textContent = "Welcome, " + data.name + " 👋";
                }
                updateClock();
                setInterval(updateClock, 1000);
                buildMiniCalendar();
            } else if (page === "notes") {
                loadNotes();
            } else if (page === "teachers") {
                loadTeachers();
            } else if (page === "routine") {
                loadRoutine();
            } else if (page === "tasks") {
                loadTasks();
            }
        })
        .catch(() => {
            window.location.href = "index.html?error=" + encodeURIComponent("Session error. Please login again.");
        });

    if (page === "dashboard") {
        updateClock();
        setInterval(updateClock, 1000);
        buildMiniCalendar();
    }
}

function loadNotes() {
    const container = document.getElementById("notesContainer");
    if (!container) return;
    fetch("../php/get_notes.php")
        .then(res => res.text())
        .then(html => { container.innerHTML = html; });
}

function loadTeachers() {
    const container = document.getElementById("teachersContainer");
    if (!container) return;
    fetch("../php/get_teachers.php")
        .then(res => res.text())
        .then(html => { container.innerHTML = html; });
}

function loadRoutine() {
    const container = document.getElementById("routineContainer");
    if (!container) return;
    fetch("../php/get_routine.php")
        .then(res => res.text())
        .then(html => { container.innerHTML = html; });
}

function loadTasks() {
    const container = document.getElementById("tasksContainer");
    if (!container) return;
    fetch("../php/get_tasks.php")
        .then(res => res.text())
        .then(html => { container.innerHTML = html; });
}

document.addEventListener("DOMContentLoaded", checkAuthAndInit);
