/* assets/js/app.js
   Student Daily Planner (Static / GitHub Pages)
   Uses localStorage (no PHP, no database)
*/

const KEYS = {
  users: "sdp_users",
  currentUser: "sdp_current_user",
};

const PAGES = {
  login: "login",
  register: "register",
  dashboard: "dashboard",
  notes: "notes",
  routine: "routine",
  teachers: "teachers",
  tasks: "tasks",
};

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

function safeJsonParse(v, fallback) {
  try {
    return JSON.parse(v);
  } catch {
    return fallback;
  }
}

function getUsers() {
  return safeJsonParse(localStorage.getItem(KEYS.users), []);
}

function setUsers(users) {
  localStorage.setItem(KEYS.users, JSON.stringify(users));
}

function getCurrentUser() {
  return safeJsonParse(localStorage.getItem(KEYS.currentUser), null);
}

function setCurrentUser(user) {
  localStorage.setItem(KEYS.currentUser, JSON.stringify(user));
}

function clearCurrentUser() {
  localStorage.removeItem(KEYS.currentUser);
}

function dataKey(type, userId) {
  return `sdp_${type}_${userId}`;
}

function getUserData(type, userId) {
  return safeJsonParse(localStorage.getItem(dataKey(type, userId)), []);
}

function setUserData(type, userId, arr) {
  localStorage.setItem(dataKey(type, userId), JSON.stringify(arr));
}

async function sha256(str) {
  if (!window.crypto?.subtle) return str; // fallback
  const data = new TextEncoder().encode(str);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, "0")).join("");
}

function getQueryParam(name) {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get(name);
}

function setMessage(html, type = "error") {
  const msgBox = document.getElementById("messageBox");
  if (!msgBox) return;
  const cls = type === "success" ? "alert alert-success" : "alert alert-error";
  msgBox.innerHTML = `<div class="${cls}">${html}</div>`;
}

function showMessagesFromQuery() {
  const error = getQueryParam("error");
  const success = getQueryParam("success");
  if (error) setMessage(decodeURIComponent(error), "error");
  if (success) setMessage(decodeURIComponent(success), "success");
}

function redirect(url) {
  window.location.href = url;
}

function requireAuthOrRedirect() {
  const user = getCurrentUser();
  if (!user?.id) {
    redirect(`index.html?error=${encodeURIComponent("Please login first.")}`);
    return null;
  }
  return user;
}

/* UI helpers */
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
  el.textContent = `${h}:${m}:${s}`;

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
  html += `<div>${monthName} ${year}</div>`;
  html += "<table>";
  html += "<thead><tr>";
  const weekdays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
  weekdays.forEach(d => (html += `<th>${d}</th>`));
  html += "</tr></thead><tbody><tr>";

  for (let i = 0; i < firstDay; i++) html += "<td></td>";

  let dayOfWeek = firstDay;
  for (let day = 1; day <= daysInMonth; day++) {
    if (dayOfWeek === 7) {
      html += "</tr><tr>";
      dayOfWeek = 0;
    }
    const isToday = day === now.getDate();
    html += `<td${isToday ? " class='today'" : ""}>${day}</td>`;
    dayOfWeek++;
  }

  html += "</tr></tbody></table>";
  container.innerHTML = html;
}

/* AUTH */
async function handleRegister(e) {
  e.preventDefault();

  const name = (document.getElementById("regName")?.value || "").trim();
  const email = (document.getElementById("regEmail")?.value || "").trim().toLowerCase();
  const classDept = (document.getElementById("regClass")?.value || "").trim();
  const phone = (document.getElementById("regPhone")?.value || "").trim();
  const password = document.getElementById("regPassword")?.value || "";
  const confirm = document.getElementById("regConfirmPassword")?.value || "";

  if (!name || !email || !password || !confirm) {
    setMessage("Please fill required fields.");
    return;
  }
  if (password !== confirm) {
    setMessage("Passwords do not match.");
    return;
  }

  const users = getUsers();
  if (users.some(u => u.email === email)) {
    setMessage("Email already registered.");
    return;
  }

  const passHash = await sha256(password);
  const user = {
    id: uid(),
    name,
    email,
    classDept,
    phone,
    passHash,
    createdAt: new Date().toISOString(),
  };

  users.push(user);
  setUsers(users);

  redirect(`index.html?success=${encodeURIComponent("Registration successful. Please login.")}`);
}

async function handleLogin(e) {
  e.preventDefault();

  const email = (document.getElementById("loginEmail")?.value || "").trim().toLowerCase();
  const password = document.getElementById("loginPassword")?.value || "";

  if (!email || !password) {
    setMessage("Please enter email and password.");
    return;
  }

  const users = getUsers();
  const user = users.find(u => u.email === email);
  if (!user) {
    setMessage("Invalid email or password.");
    return;
  }

  const passHash = await sha256(password);
  if (passHash !== user.passHash) {
    setMessage("Invalid email or password.");
    return;
  }

  setCurrentUser({ id: user.id, name: user.name, email: user.email });
  redirect("dashboard.html");
}

function handleLogout(e) {
  e.preventDefault();
  clearCurrentUser();
  redirect(`index.html?success=${encodeURIComponent("Logged out.")}`);
}

/* NOTES */
function renderNotes() {
  const user = requireAuthOrRedirect();
  if (!user) return;

  const container = document.getElementById("notesContainer");
  if (!container) return;

  const notes = getUserData("notes", user.id);

  if (notes.length === 0) {
    container.innerHTML = `<p>No notes yet. Start by creating one above.</p>`;
    return;
  }

  const html = `
    <div class="grid notes-grid">
      ${notes
        .slice()
        .sort((a, b) => (b.created_at || "").localeCompare(a.created_at || ""))
        .map(n => `
          <article class="card note-card">
            <h3>${escapeHtml(n.title || "Untitled")}</h3>
            <p>${nl2br(escapeHtml(n.content || ""))}</p>
            <small>${escapeHtml(n.created_at || "")}</small><br>
            <button class="btn small danger" data-action="delete-note" data-id="${n.id}">Delete</button>
          </article>
        `)
        .join("")}
    </div>
  `;
  container.innerHTML = html;
}

function handleAddNote(e) {
  e.preventDefault();
  const user = requireAuthOrRedirect();
  if (!user) return;

  const title = (document.getElementById("noteTitle")?.value || "").trim();
  const content = (document.getElementById("noteContent")?.value || "").trim();
  if (!title && !content) return;

  const notes = getUserData("notes", user.id);
  notes.push({
    id: uid(),
    title,
    content,
    created_at: new Date().toISOString(),
  });
  setUserData("notes", user.id, notes);

  document.getElementById("noteTitle").value = "";
  document.getElementById("noteContent").value = "";
  renderNotes();
}

function deleteNote(id) {
  const user = requireAuthOrRedirect();
  if (!user) return;

  const notes = getUserData("notes", user.id).filter(n => n.id !== id);
  setUserData("notes", user.id, notes);
  renderNotes();
}

/* TEACHERS */
function renderTeachers() {
  const user = requireAuthOrRedirect();
  if (!user) return;

  const container = document.getElementById("teachersContainer");
  if (!container) return;

  const teachers = getUserData("teachers", user.id);

  if (teachers.length === 0) {
    container.innerHTML = `<p>No teachers yet. Add one above.</p>`;
    return;
  }

  const html = `
    <div class="grid">
      ${teachers
        .slice()
        .sort((a, b) => (b.created_at || "").localeCompare(a.created_at || ""))
        .map(t => `
          <article class="card">
            <h3>${escapeHtml(t.name || "")}</h3>
            <p><strong>Course:</strong> ${escapeHtml(t.course || "-")}</p>
            <p><strong>Phone:</strong> ${escapeHtml(t.phone || "-")}</p>
            <small>${escapeHtml(t.created_at || "")}</small><br>
            <button class="btn small danger" data-action="delete-teacher" data-id="${t.id}">Delete</button>
          </article>
        `)
        .join("")}
    </div>
  `;
  container.innerHTML = html;
}

function handleAddTeacher(e) {
  e.preventDefault();
  const user = requireAuthOrRedirect();
  if (!user) return;

  const name = (document.getElementById("teacherName")?.value || "").trim();
  const course = (document.getElementById("teacherCourse")?.value || "").trim();
  const phone = (document.getElementById("teacherPhone")?.value || "").trim();
  if (!name) return;

  const teachers = getUserData("teachers", user.id);
  teachers.push({
    id: uid(),
    name,
    course,
    phone,
    created_at: new Date().toISOString(),
  });
  setUserData("teachers", user.id, teachers);

  document.getElementById("teacherName").value = "";
  document.getElementById("teacherCourse").value = "";
  document.getElementById("teacherPhone").value = "";
  renderTeachers();
}

function deleteTeacher(id) {
  const user = requireAuthOrRedirect();
  if (!user) return;

  const teachers = getUserData("teachers", user.id).filter(t => t.id !== id);
  setUserData("teachers", user.id, teachers);
  renderTeachers();
}

/* ROUTINE */
function renderRoutine() {
  const user = requireAuthOrRedirect();
  if (!user) return;

  const container = document.getElementById("routineContainer");
  if (!container) return;

  const routine = getUserData("routine", user.id);

  if (routine.length === 0) {
    container.innerHTML = `<p>No routine yet. Add classes above.</p>`;
    return;
  }

  const order = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  const sorted = routine.slice().sort((a, b) => {
    const da = order.indexOf(a.day || "");
    const db = order.indexOf(b.day || "");
    if (da !== db) return da - db;
    return (a.time || "").localeCompare(b.time || "");
  });

  const html = `
    <div class="grid">
      ${sorted.map(r => `
        <article class="card">
          <h3>${escapeHtml(r.subject || "")}</h3>
          <p><strong>Day:</strong> ${escapeHtml(r.day || "")}</p>
          <p><strong>Teacher:</strong> ${escapeHtml(r.teacher || "-")}</p>
          <p><strong>Time:</strong> ${escapeHtml(r.time || "")}</p>
          <p><strong>Room:</strong> ${escapeHtml(r.room || "-")}</p>
          <button class="btn small danger" data-action="delete-routine" data-id="${r.id}">Delete</button>
        </article>
      `).join("")}
    </div>
  `;
  container.innerHTML = html;
}

function handleAddRoutine(e) {
  e.preventDefault();
  const user = requireAuthOrRedirect();
  if (!user) return;

  const day = (document.getElementById("routineDay")?.value || "").trim();
  const subject = (document.getElementById("routineSubject")?.value || "").trim();
  const teacher = (document.getElementById("routineTeacher")?.value || "").trim();
  const time = (document.getElementById("routineTime")?.value || "").trim();
  const room = (document.getElementById("routineRoom")?.value || "").trim();

  if (!day || !subject || !time) return;

  const routine = getUserData("routine", user.id);
  routine.push({
    id: uid(),
    day,
    subject,
    teacher,
    time,
    room,
    created_at: new Date().toISOString(),
  });
  setUserData("routine", user.id, routine);

  document.getElementById("routineDay").value = "";
  document.getElementById("routineSubject").value = "";
  document.getElementById("routineTeacher").value = "";
  document.getElementById("routineTime").value = "";
  document.getElementById("routineRoom").value = "";
  renderRoutine();
}

function deleteRoutine(id) {
  const user = requireAuthOrRedirect();
  if (!user) return;

  const routine = getUserData("routine", user.id).filter(r => r.id !== id);
  setUserData("routine", user.id, routine);
  renderRoutine();
}

/* TASKS */
function renderTasks() {
  const user = requireAuthOrRedirect();
  if (!user) return;

  const container = document.getElementById("tasksContainer");
  if (!container) return;

  const tasks = getUserData("tasks", user.id);

  if (tasks.length === 0) {
    container.innerHTML = `<p>No tasks yet. Add one above.</p>`;
    return;
  }

  const sorted = tasks.slice().sort((a, b) => {
    const ca = a.completed ? 1 : 0;
    const cb = b.completed ? 1 : 0;
    if (ca !== cb) return ca - cb;
    return (a.due_date || "").localeCompare(b.due_date || "");
  });

  const html = `
    <div class="grid">
      ${sorted.map(t => `
        <article class="card">
          <h3>${escapeHtml(t.title || "")}</h3>
          <p><strong>Due:</strong> ${escapeHtml(t.due_date || "-")}</p>
          <p><strong>Status:</strong> ${t.completed ? "Completed ✅" : "Pending ⏳"}</p>
          <div style="display:flex; gap:.5rem; flex-wrap:wrap;">
            <button class="btn small" data-action="toggle-task" data-id="${t.id}">
              ${t.completed ? "Mark Pending" : "Mark Done"}
            </button>
            <button class="btn small danger" data-action="delete-task" data-id="${t.id}">Delete</button>
          </div>
        </article>
      `).join("")}
    </div>
  `;
  container.innerHTML = html;
}

function handleAddTask(e) {
  e.preventDefault();
  const user = requireAuthOrRedirect();
  if (!user) return;

  const title = (document.getElementById("taskTitle")?.value || "").trim();
  const due_date = (document.getElementById("taskDue")?.value || "").trim();
  if (!title) return;

  const tasks = getUserData("tasks", user.id);
  tasks.push({
    id: uid(),
    title,
    due_date,
    completed: false,
    created_at: new Date().toISOString(),
  });
  setUserData("tasks", user.id, tasks);

  document.getElementById("taskTitle").value = "";
  document.getElementById("taskDue").value = "";
  renderTasks();
}

function toggleTask(id) {
  const user = requireAuthOrRedirect();
  if (!user) return;

  const tasks = getUserData("tasks", user.id);
  const t = tasks.find(x => x.id === id);
  if (!t) return;
  t.completed = !t.completed;
  setUserData("tasks", user.id, tasks);
  renderTasks();
}

function deleteTask(id) {
  const user = requireAuthOrRedirect();
  if (!user) return;

  const tasks = getUserData("tasks", user.id).filter(t => t.id !== id);
  setUserData("tasks", user.id, tasks);
  renderTasks();
}

/* HTML escape */
function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function nl2br(str) {
  return String(str).replace(/\n/g, "<br>");
}

/* INIT */
function initPage() {
  const page = document.body.getAttribute("data-page");

  if (page === PAGES.login || page === PAGES.register) {
    showMessagesFromQuery();
  }

  if (page !== PAGES.login && page !== PAGES.register) {
    const user = requireAuthOrRedirect();
    if (!user) return;

    const logoutLink = document.getElementById("logoutLink");
    if (logoutLink) logoutLink.addEventListener("click", handleLogout);

    if (page === PAGES.dashboard) {
      const w = document.getElementById("welcomeTitle");
      if (w && user.name) w.textContent = `Welcome, ${user.name} 👋`;
      updateClock();
      setInterval(updateClock, 1000);
      buildMiniCalendar();
    }

    if (page === PAGES.notes) renderNotes();
    if (page === PAGES.teachers) renderTeachers();
    if (page === PAGES.routine) renderRoutine();
    if (page === PAGES.tasks) renderTasks();

    document.addEventListener("click", (ev) => {
      const btn = ev.target?.closest?.("button[data-action]");
      if (!btn) return;
      const action = btn.getAttribute("data-action");
      const id = btn.getAttribute("data-id");
      if (!id) return;

      if (action === "delete-note") {
        if (confirm("Delete this note?")) deleteNote(id);
      }
      if (action === "delete-teacher") {
        if (confirm("Delete this teacher?")) deleteTeacher(id);
      }
      if (action === "delete-routine") {
        if (confirm("Delete this routine item?")) deleteRoutine(id);
      }
      if (action === "delete-task") {
        if (confirm("Delete this task?")) deleteTask(id);
      }
      if (action === "toggle-task") {
        toggleTask(id);
      }
    });
  }

  const loginForm = document.getElementById("loginForm");
  if (loginForm) loginForm.addEventListener("submit", handleLogin);

  const registerForm = document.getElementById("registerForm");
  if (registerForm) registerForm.addEventListener("submit", handleRegister);

  const noteForm = document.getElementById("noteForm");
  if (noteForm) noteForm.addEventListener("submit", handleAddNote);

  const teacherForm = document.getElementById("teacherForm");
  if (teacherForm) teacherForm.addEventListener("submit", handleAddTeacher);

  const routineForm = document.getElementById("routineForm");
  if (routineForm) routineForm.addEventListener("submit", handleAddRoutine);

  const taskForm = document.getElementById("taskForm");
  if (taskForm) taskForm.addEventListener("submit", handleAddTask);
}

document.addEventListener("DOMContentLoaded", initPage);
