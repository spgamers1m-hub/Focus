
/* =====================================
   FOCUS — PERSONAL STUDY PLANNER
   APP.JS — PART 1
===================================== */

const FOCUS = {
  version: "1.0.0",
  storageKey: "focus_study_planner",

  data: {
    tasks: [],
    subjects: [
      "Bangla 1st Paper",
      "Bangla 2nd Paper",
      "English 1st Paper",
      "English 2nd Paper",
      "Mathematics",
      "ICT",
      "Accounting",
      "Finance & Banking",
      "Business Entrepreneurship",
      "Science",
      "Religion",
      "Bangladesh & Global Studies"
    ],
    notes: "",
    completedDates: [],
    customCategories: [],
    settings: {
      theme: "dark",
      dailyGoal: 4,
      sound: true
    }
  }
};

// pristine defaults (used when restoring a backup)
const FOCUS_DEFAULTS = JSON.parse(JSON.stringify(FOCUS.data));

// LOAD SAVED DATA
function loadFocusData() {
  try {
    const saved = localStorage.getItem(FOCUS.storageKey);

    if (saved) {
      const parsed = JSON.parse(saved);

      FOCUS.data = {
        ...FOCUS.data,
        ...parsed,
        settings: {
          ...FOCUS.data.settings,
          ...(parsed.settings || {})
        }
      };
    }
  } catch (error) {
    console.error("FOCUS data loading error:", error);
  }
}

// SAVE DATA
function saveFocusData() {
  try {
    localStorage.setItem(
      FOCUS.storageKey,
      JSON.stringify(FOCUS.data)
    );
  } catch (error) {
    console.error("FOCUS save error:", error);
  }
}

// HELPER
function getElement(id) {
  return document.getElementById(id);
}

function getToday() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function showMessage(message) {
  alert(message);
}

// DAILY QUOTES
const focusQuotes = [
  "Small progress every day leads to big results.",
  "Dream big. Start small. Act now.",
  "Consistency creates success.",
  "Your future depends on what you do today.",
  "One task at a time. One step at a time.",
  "Never stop learning.",
  "Discipline is the bridge between goals and success."
];

function updateDailyQuote() {
  const quote = getElement("dailyQuote");

  if (!quote) return;

  const today = new Date().getDate();
  quote.textContent =
    focusQuotes[today % focusQuotes.length];
}

// INITIALIZE
loadFocusData();
saveFocusData();
updateDailyQuote();

console.log("FOCUS Part 1 loaded successfully.");


// =====================================
// FOCUS APP.JS — PART 2
// TASK MANAGEMENT — GREEN / RED
// =====================================

let editingTaskId = null;

// ADD TASK
function addFocusTask(title, subject, date, time) {
  if (!title.trim()) {
    showMessage("Please enter a task name.");
    return;
  }

  const task = {
    id: Date.now().toString(),
    title: title.trim(),
    subject: subject || "General",
    date: date || getToday(),
    time: time || "",
    completed: false,
    createdAt: new Date().toISOString()
  };

  FOCUS.data.tasks.push(task);
  refreshFocusUI();
}

// COMPLETE / UNDO
function toggleFocusTask(id) {
  const task = FOCUS.data.tasks.find(t => t.id === id);
  if (!task) return;

  task.completed = !task.completed;

  refreshFocusUI();
}

// DELETE TASK
function deleteFocusTask(id) {
  if (!confirm("Delete this task?")) return;

  FOCUS.data.tasks = FOCUS.data.tasks.filter(
    task => task.id !== id
  );

  refreshFocusUI();
}

// EDIT TASK
function editFocusTask(id) {
  const task = FOCUS.data.tasks.find(t => t.id === id);
  if (!task) return;

  editingTaskId = id;

  getElement("taskTitle").value = task.title;
  getElement("taskSubject").value = task.subject;
  getElement("taskDate").value = task.date;
  getElement("taskTime").value = task.time;

  const modal = getElement("taskModal");
  if (modal) modal.hidden = false;
}

// SAVE TASK FORM
function saveFocusTaskForm() {
  const title = getElement("taskTitle").value;
  const subject = getElement("taskSubject").value;
  const date = getElement("taskDate").value;
  const time = getElement("taskTime").value;

  if (!title.trim()) {
    showMessage("Enter a task name.");
    return;
  }

  if (editingTaskId) {
    const task = FOCUS.data.tasks.find(
      t => t.id === editingTaskId
    );

    if (task) {
      task.title = title.trim();
      task.subject = subject || "General";
      task.date = date || getToday();
      task.time = time || "";
    }

    editingTaskId = null;
  } else {
    addFocusTask(title, subject, date, time);
  }

  refreshFocusUI();

  getElement("taskForm")?.reset();

  const modal = getElement("taskModal");
  if (modal) modal.hidden = true;
}

// RENDER TASKS
function renderFocusTasks() {
  const container = getElement("taskList");
  if (!container) return;

  const today = getToday();

  const tasks = FOCUS.data.tasks
    .filter(task => task.date === today)
    .sort((a, b) => (a.time || "").localeCompare(b.time || ""));

  if (!tasks.length) {
    container.innerHTML =
      '<p class="page-subtitle">No tasks yet. Add your first study task!</p>';
    return;
  }

  container.classList.add("tasks-ready");
  container.innerHTML = tasks.map(task => `
    <div
      class="glass task-item ${task.completed ? "completed task-completed" : "task-pending"}"
      style="
        padding:14px;
        border-radius:15px;
        display:flex;
        align-items:center;
        gap:12px;
        border:1px solid ${task.completed ? "#22c55e" : "#ef4444"};
        background:${task.completed ? "rgba(34,197,94,.15)" : "rgba(239,68,68,.12)"};
        transition:background .3s ease,border .3s ease;
      "
    >

      <input
        type="checkbox"
        ${task.completed ? "checked" : ""}
        aria-label="Complete task"
        onchange="toggleFocusTask('${task.id}')"
        style="width:20px;height:20px;accent-color:#22c55e;cursor:pointer"
      >

      <div style="flex:1;min-width:0">

        <strong style="
          display:block;
          color:${task.completed ? "#22c55e" : "#ef4444"};
          ${task.completed ? "text-decoration:line-through;opacity:.8" : ""}
        ">
          ${escapeFocusText(task.title)}
        </strong>

        <p class="page-subtitle">
          ${escapeFocusText(task.subject)}
          ${task.time ? " • " + escapeFocusText(task.time) : ""}
        </p>

        <small style="
          color:${task.completed ? "#22c55e" : "#ef4444"};
          font-weight:600;
        ">
          ${task.completed ? "✓ COMPLETED" : "● PENDING"}
        </small>

      </div>

      <button class="icon-btn"
        onclick="editFocusTask('${task.id}')"
        aria-label="Edit task">
        <i class="fa-solid fa-pen"></i>
      </button>

      <button class="icon-btn"
        onclick="deleteFocusTask('${task.id}')"
        aria-label="Delete task">
        <i class="fa-solid fa-trash"></i>
      </button>

    </div>
  `).join("");
}

// SAFE TEXT
function escapeFocusText(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// DAILY PROGRESS
function updateFocusProgress() {
  const todayTasks = FOCUS.data.tasks.filter(
    task => task.date === getToday()
  );

  const completed = todayTasks.filter(
    task => task.completed
  ).length;

  const percent = todayTasks.length
    ? Math.round((completed / todayTasks.length) * 100)
    : 0;

  const text = getElement("dailyProgressText");
  const bar = getElement("dailyProgressBar");
  const completedCount = getElement("completedCount");
  const progressPercent = getElement("progressPercent");

  if (text) text.textContent = percent + "%";
  if (bar) bar.style.width = percent + "%";
  if (completedCount) completedCount.textContent = completed;
  if (progressPercent) progressPercent.textContent = percent + "%";
}

// REFRESH EVERYTHING AFTER A TASK CHANGE
function refreshFocusUI() {
  saveFocusData();
  renderFocusTasks();
  renderFocusSubjects();
  renderFocusReports();
  renderFocusCalendar();
  renderSelectedDateTasks();
  updateFocusDashboard();
  renderFocusBackup();
}

// INITIAL RENDER
renderFocusTasks();
updateFocusProgress();

console.log("FOCUS Part 2 loaded successfully.");

// =====================================
// FOCUS APP.JS — PART 3
// CALENDAR & PAGE NAVIGATION
// =====================================

let calendarDate = new Date();
let selectedStudyDate = getToday();
let currentFocusPage = "homePage";
let pageHistory = [];

// ALL PAGES
const focusPages = [
  "homePage",
  "schedulePage",
  "subjectsPage",
  "focusPage",
  "reportsPage",
  "notesPage",
  "namazPage",
  "backupPage",
  "achievementsPage"
];

// PAGE NAVIGATION
function openFocusPage(pageId) {
  if (pageId === "settingsPage") createFocusSettingsPage();
  if (!focusPages.includes(pageId) || !getElement(pageId)) return;

  if (currentFocusPage !== pageId) {
    pageHistory.push(currentFocusPage);
  }

  showFocusPage(pageId);
}

// SHOW PAGE
function showFocusPage(pageId) {
  focusPages.forEach(id => {
    const page = getElement(id);
    if (!page) return;

    page.hidden = id !== pageId;
    page.classList.toggle("active", id === pageId);
  });

  document.querySelectorAll(".nav-item").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.page === pageId
    );
  });

  currentFocusPage = pageId;

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

// BACK BUTTON
function goFocusBack() {
  const previousPage = pageHistory.pop();

  if (previousPage && focusPages.includes(previousPage)) {
    showFocusPage(previousPage);
  } else {
    showFocusPage("homePage");
  }
}

// NAVIGATION BUTTONS
document.querySelectorAll(".nav-item").forEach(button => {
  button.addEventListener("click", () => {
    openFocusPage(button.dataset.page);
  });
});

// CALENDAR RENDER
function renderFocusCalendar() {
  const grid = getElement("calendarGrid");
  const title = getElement("calendarTitle");

  if (!grid || !title) return;

  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();

  title.textContent = calendarDate.toLocaleDateString(
    "en-US",
    { month: "long", year: "numeric" }
  );

  const firstDay = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  let html = weekdays.map(day =>
    `<div class="calendar-day-label">${day}</div>`
  ).join("");

  for (let i = 0; i < firstDay; i++) {
    html += `<div class="calendar-empty"></div>`;
  }

  for (let day = 1; day <= totalDays; day++) {
    const date = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

    const hasTasks = FOCUS.data.tasks.some(
      task => task.date === date
    );

    const selected = selectedStudyDate === date;
    const today = getToday() === date;

    html += `
      <button
        type="button"
        class="calendar-date ${selected ? "selected" : ""} ${today ? "today" : ""}"
        onclick="selectFocusDate('${date}')"
      >
        ${day}
        ${hasTasks ? '<span class="calendar-dot"></span>' : ""}
      </button>
    `;
  }

  grid.innerHTML = html;
}

// SELECT DATE
function selectFocusDate(date) {
  selectedStudyDate = date;
  renderFocusCalendar();
  renderSelectedDateTasks();
}

// MONTH NAVIGATION
function changeFocusMonth(amount) {
  calendarDate.setDate(1);
  calendarDate.setMonth(calendarDate.getMonth() + amount);
  renderFocusCalendar();
}

// SELECTED DATE TASKS
function renderSelectedDateTasks() {
  const container = getElement("scheduleContent");
  if (!container) return;

  const tasks = FOCUS.data.tasks.filter(
    task => task.date === selectedStudyDate
  );

  const heading = new Date(
    selectedStudyDate + "T00:00:00"
  ).toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  container.innerHTML = `
    <h3>${heading}</h3>
    <div style="display:grid;gap:12px;margin-top:15px">
      ${
        tasks.length
          ? tasks.map(task => `
            <div class="glass" style="padding:13px;border-radius:14px">
              <strong>${escapeFocusText(task.title)}</strong>
              <p class="page-subtitle">
                ${escapeFocusText(task.subject)}
                ${task.time ? " • " + escapeFocusText(task.time) : ""}
              </p>
              <p>${task.completed ? "Completed" : "Pending"}</p>
            </div>
          `).join("")
          : '<p class="page-subtitle">No tasks on this date.</p>'
      }
    </div>
  `;
}

// CALENDAR BUTTONS
getElement("prevMonth")?.addEventListener("click", () => {
  changeFocusMonth(-1);
});

getElement("nextMonth")?.addEventListener("click", () => {
  changeFocusMonth(1);
});

// INITIALIZE
renderFocusCalendar();
renderSelectedDateTasks();

console.log("FOCUS Part 3 loaded successfully.");

// =====================================
// FOCUS APP.JS — PART 4
// SUBJECTS, REPORTS, NOTES & TIMER
// =====================================

// SUBJECTS
function renderFocusSubjects() {
  const container = getElement("subjectsContent");

  const subjectSelect = getElement("taskSubject");

  if (subjectSelect) {
    subjectSelect.innerHTML =
      '<option value="">Select subject</option>' +
      FOCUS.data.subjects.map(subject =>
        `<option value="${escapeFocusText(subject)}">${escapeFocusText(subject)}</option>`
      ).join("");
  }

  if (!container) return;

  container.innerHTML = FOCUS.data.subjects.map(subject => {
    const tasks = FOCUS.data.tasks.filter(
      task => task.subject === subject
    );

    const completed = tasks.filter(
      task => task.completed
    ).length;

    const percent = tasks.length
      ? Math.round(completed / tasks.length * 100)
      : 0;

    return `
      <div class="glass" style="padding:15px;border-radius:15px;margin-bottom:12px">
        <div style="display:flex;justify-content:space-between;gap:10px">
          <strong>${escapeFocusText(subject)}</strong>
          <span>${percent}%</span>
        </div>
        <div class="progress-track" style="margin-top:12px">
          <div class="progress-fill" style="width:${percent}%"></div>
        </div>
        <p class="page-subtitle" style="margin-top:8px">
          ${completed} of ${tasks.length} tasks completed
        </p>
      </div>
    `;
  }).join("");

  const count = getElement("subjectCount");
  if (count) count.textContent = FOCUS.data.subjects.length;
}

// ANIMATED LAST-7-DAYS PROGRESS GRAPH
function getFocusLastSevenDays() {
  const days = [];
  const today = new Date();
  for (let offset = 6; offset >= 0; offset--) {
    const date = new Date(today);
    date.setDate(today.getDate() - offset);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    const tasks = FOCUS.data.tasks.filter(task => task.date === key);
    days.push({
      label: date.toLocaleDateString("en-US", { weekday: "short" }),
      done: tasks.filter(task => task.completed).length,
      total: tasks.length
    });
  }
  return days;
}

function renderFocusProgressGraph() {
  const host = getElement("progressGraph");
  if (!host) return;

  const days = getFocusLastSevenDays();
  const max = Math.max(1, ...days.map(day => day.total));
  host.innerHTML = `
    <div class="progress-graph" role="img" aria-label="Completed study tasks over the last seven days">
      <div class="graph-y-labels"><span>${max}</span><span>${Math.ceil(max / 2)}</span><span>0</span></div>
      <div class="graph-bars">
        ${days.map((day, index) => {
          const height = day.done ? Math.max(7, day.done / max * 100) : 0;
          const totalHeight = day.total ? Math.max(7, day.total / max * 100) : 3;
          return `
            <div class="graph-column" style="--bar-delay:${index * 70}ms">
              <div class="graph-bar-stack">
                <span class="graph-bar-total" style="height:${totalHeight}%"></span>
                <span class="graph-bar-done" style="height:${height}%"></span>
              </div>
              <small>${day.label}</small>
              <b>${day.done}/${day.total}</b>
            </div>`;
        }).join("")}
      </div>
    </div>
    <div class="graph-legend"><span><i class="legend-done"></i>Completed</span><span><i class="legend-total"></i>Total tasks</span></div>
  `;
}

// REPORTS
function renderFocusReports() {
  const container = getElement("reportsContent");
  if (!container) return;

  const completed = FOCUS.data.tasks.filter(
    task => task.completed
  );

  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - 6);
  weekStart.setHours(0, 0, 0, 0);

  const weekly = completed.filter(task => {
    const date = new Date(task.date + "T00:00:00");
    return date >= weekStart && date <= now;
  }).length;

  const month = completed.filter(task => {
    const date = new Date(task.date + "T00:00:00");
    return date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear();
  }).length;

  container.innerHTML = `
    <div class="stats-grid">
      <div class="glass stat-card">
        <p class="label">Total Completed</p>
        <h3 class="value">${completed.length}</h3>
      </div>
      <div class="glass stat-card">
        <p class="label">Last 7 Days</p>
        <h3 class="value">${weekly}</h3>
      </div>
      <div class="glass stat-card">
        <p class="label">This Month</p>
        <h3 class="value">${month}</h3>
      </div>
    </div>
    <section class="glass graph-card" style="margin-top:22px;padding:18px">
      <h3>Weekly Progress</h3>
      <p class="page-subtitle">Your completed tasks over the last 7 days.</p>
      <div id="progressGraph" style="margin-top:18px"></div>
    </section>
    <h3 style="margin-top:22px">Subject-wise Progress</h3>
    <div id="reportSubjectProgress" style="margin-top:12px">
      ${FOCUS.data.subjects.map(subject => {
        const tasks = FOCUS.data.tasks.filter(
          task => task.subject === subject
        );
        const done = tasks.filter(task => task.completed).length;
        const percent = tasks.length
          ? Math.round(done / tasks.length * 100)
          : 0;

        return `
          <p style="margin:12px 0 5px">
            ${escapeFocusText(subject)} — ${percent}%
          </p>
          <div class="progress-track">
            <div class="progress-fill" style="width:${percent}%"></div>
          </div>
        `;
      }).join("")}
    </div>
  `;
  renderFocusProgressGraph();
}

// NOTES
function loadFocusNotes() {
  const input = getElement("notesInput");
  if (input) input.value = FOCUS.data.notes || "";
}

function saveFocusNotes() {
  const input = getElement("notesInput");
  if (!input) return;

  FOCUS.data.notes = input.value;
  saveFocusData();
  showMessage("Your notes have been saved!");
}

getElement("saveNotesBtn")?.addEventListener(
  "click",
  saveFocusNotes
);


// CUSTOM STOPWATCH + COUNTDOWN

let focusTimerInterval = null;
let focusSeconds = 25 * 60;
let focusInitialSeconds = 25 * 60;
let focusTimerMode = "countdown";

function formatFocusTime(total) {
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;

  return [h, m, s]
    .map(v => String(v).padStart(2, "0"))
    .join(":");
}

function updateFocusTimerDisplay() {
  const display = getElement("timerDisplay");
  if (display) {
    display.textContent = formatFocusTime(focusSeconds);
  }
}

function startFocusTimer() {
  if (focusTimerInterval) return;

  if (focusTimerMode === "countdown" && focusSeconds <= 0) {
    focusSeconds = focusInitialSeconds;
    updateFocusTimerDisplay();
  }

  focusTimerInterval = setInterval(() => {
    if (focusTimerMode === "countdown") {
      focusSeconds--;
      updateFocusTimerDisplay();

      if (focusSeconds <= 0) {
        focusSeconds = 0;
        pauseFocusTimer();
        setTimeout(() => showMessage("Time is up! Great work."), 50);
      }
      return;
    }

    focusSeconds++;
    updateFocusTimerDisplay();
  }, 1000);
}

function pauseFocusTimer() {
  clearInterval(focusTimerInterval);
  focusTimerInterval = null;
}

function resetFocusTimer() {
  pauseFocusTimer();

  if (focusTimerMode === "countdown") {
    focusSeconds = focusInitialSeconds;
  } else {
    focusSeconds = 0;
  }

  updateFocusTimerDisplay();
}

function setFocusTimerMode(mode) {
  pauseFocusTimer();
  focusTimerMode = mode;

  focusInitialSeconds = 25 * 60;
  focusSeconds = mode === "countdown" ? focusInitialSeconds : 0;

  getElement("countdownMode")?.classList.toggle("btn-primary", mode === "countdown");
  getElement("stopwatchMode")?.classList.toggle("btn-primary", mode === "stopwatch");

  const custom = getElement("customTimerSettings");
  if (custom) {
    custom.style.display =
      mode === "countdown" ? "block" : "none";
  }

  updateFocusTimerDisplay();
}

function applyCustomFocusTime() {
  const h = Number(getElement("timerHours")?.value || 0);
  const m = Number(getElement("timerMinutes")?.value || 0);
  const s = Number(getElement("timerSeconds")?.value || 0);

  if (
    !Number.isInteger(h) || !Number.isInteger(m) ||
    !Number.isInteger(s) || h < 0 || h > 99 ||
    m < 0 || m > 59 || s < 0 || s > 59
  ) {
    showMessage("Please enter a valid time.");
    return;
  }

  const total = h * 3600 + m * 60 + s;

  if (total <= 0) {
    showMessage("Please set a time greater than zero.");
    return;
  }

  pauseFocusTimer();
  focusTimerMode = "countdown";
  focusInitialSeconds = total;
  focusSeconds = total;
  updateFocusTimerDisplay();
  showMessage("Custom timer is ready!");
}

function setFocusPreset(minutes) {
  pauseFocusTimer();
  focusTimerMode = "countdown";
  focusInitialSeconds = minutes * 60;
  focusSeconds = minutes * 60;

  const custom = getElement("customTimerSettings");
  if (custom) custom.style.display = "block";

  updateFocusTimerDisplay();
}

updateFocusTimerDisplay();


// INITIALIZE
renderFocusSubjects();
renderFocusReports();
loadFocusNotes();
updateFocusTimerDisplay();

console.log("FOCUS Part 4 loaded successfully.");

// =====================================
// FOCUS APP.JS — PART 5
// FINAL SETUP
// =====================================

// TASK MODAL
function openFocusTaskModal() {
  editingTaskId = null;

  const form = getElement("taskForm");
  if (form) form.reset();

  getElement("taskTitle").value = "";
  getElement("taskDate").value = getToday();
  getElement("taskTime").value = "";

  const modal = getElement("taskModal");
  if (modal) modal.hidden = false;
}

function closeFocusTaskModal() {
  const modal = getElement("taskModal");
  if (modal) modal.hidden = true;

  editingTaskId = null;
}

// TASK BUTTONS
getElement("addTaskBtn")?.addEventListener(
  "click",
  openFocusTaskModal
);

getElement("saveTaskBtn")?.addEventListener(
  "click",
  saveFocusTaskForm
);

getElement("closeTaskBtn")?.addEventListener(
  "click",
  closeFocusTaskModal
);

// THEME
function applyFocusTheme() {
  const theme = FOCUS.data.settings.theme || "dark";

  document.body.classList.toggle(
    "light-mode",
    theme === "light"
  );

  const button = getElement("themeToggle");

  if (button) {
    button.innerHTML = theme === "light"
      ? '<i class="fa-solid fa-sun"></i>'
      : '<i class="fa-solid fa-moon"></i>';
  }
}

function toggleFocusTheme() {
  FOCUS.data.settings.theme =
    FOCUS.data.settings.theme === "dark"
      ? "light"
      : "dark";

  saveFocusData();
  applyFocusTheme();
}

getElement("themeToggle")?.addEventListener(
  "click",
  toggleFocusTheme
);

// SETTINGS
getElement("settingsBtn")?.addEventListener("click", () => {
  createFocusSettingsPage();
  openFocusPage("settingsPage");
});

// BACK BUTTONS
function addFocusBackButtons() {
  focusPages.forEach(pageId => {
    if (pageId === "homePage") return;

    const page = getElement(pageId);
    if (!page || page.querySelector(".focus-back-btn")) return;

    const back = document.createElement("button");

    back.type = "button";
    back.className = "btn focus-back-btn";
    back.innerHTML =
      '<i class="fa-solid fa-arrow-left"></i> Back';

    back.style.marginBottom = "15px";

    back.addEventListener("click", goFocusBack);

    page.insertBefore(back, page.firstChild);
  });
}

// STREAK
function calculateFocusStreak() {
  const completedDates = [
    ...new Set(
      FOCUS.data.tasks
        .filter(task => task.completed)
        .map(task => task.date)
    )
  ].sort().reverse();

  let streak = 0;
  const date = new Date();

  if (!completedDates.includes(getToday())) {
    date.setDate(date.getDate() - 1);
  }

  while (true) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    const key = `${year}-${month}-${day}`;

    if (!completedDates.includes(key)) break;

    streak++;
    date.setDate(date.getDate() - 1);
  }

  const display = getElement("streakCount");
  if (display) display.textContent = streak;
}

// DASHBOARD
function updateFocusDashboard() {
  const subjectCount = getElement("subjectCount");

  if (subjectCount) {
    subjectCount.textContent = FOCUS.data.subjects.length;
  }

  updateFocusProgress();
  calculateFocusStreak();

  const date = getElement("todayDate");

  if (date) {
    date.textContent = new Date().toLocaleDateString(
      "en-US",
      {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
      }
    );
  }
}

// SETTINGS PAGE
function createFocusSettingsPage() {
  if (getElement("settingsPage")) return;

  const page = document.createElement("section");

  page.id = "settingsPage";
  page.hidden = true;

  page.innerHTML = `
    <div class="glass glass-panel">
      <h2 class="page-title">Settings</h2>
      <p class="page-subtitle">Personalize your FOCUS planner.</p>

      <div style="margin-top:20px">
        <button class="btn" id="settingsThemeBtn">
          <i class="fa-solid fa-circle-half-stroke"></i>
          Change Theme
        </button>
      </div>

      <p class="page-subtitle" style="margin-top:15px">
        Your study data is stored locally on this device.
      </p>
    </div>
  `;

  const nav = document.querySelector(".bottom-nav");

  if (nav) {
    nav.parentNode.insertBefore(page, nav);
  } else {
    document.querySelector(".container").appendChild(page);
  }

  focusPages.push("settingsPage");
  addFocusBackButtons();

  getElement("settingsThemeBtn")?.addEventListener(
    "click",
    toggleFocusTheme
  );
}

// TIMER INTERFACE
function createFocusTimerInterface() {
  const container = getElement("focusContent");
  if (!container || getElement("timerDisplay")) return;

  container.innerHTML = `
    <div class="glass glass-card"
      style="text-align:center;padding:24px">

      <p class="page-subtitle">YOUR PERSONAL TIMER</p>

      <h1 id="timerDisplay"
        style="font-size:clamp(38px,10vw,58px);
        margin:25px 0;font-variant-numeric:tabular-nums">
        00:25:00
      </h1>

      <div style="display:flex;gap:10px;
        justify-content:center;flex-wrap:wrap">

        <button class="btn btn-primary" id="countdownMode">
          Countdown
        </button>

        <button class="btn" id="stopwatchMode">
          Stopwatch
        </button>
      </div>

      <div id="customTimerSettings" style="margin-top:22px">

        <p class="page-subtitle">SET YOUR OWN TIME</p>

        <div style="display:flex;gap:8px;
          justify-content:center;margin:15px 0">

          <input id="timerHours" type="number"
            min="0" max="99" value="0"
            placeholder="HH" class="input"
            style="width:75px;text-align:center">

          <input id="timerMinutes" type="number"
            min="0" max="59" value="25"
            placeholder="MM" class="input"
            style="width:75px;text-align:center">

          <input id="timerSeconds" type="number"
            min="0" max="59" value="0"
            placeholder="SS" class="input"
            style="width:75px;text-align:center">
        </div>

        <button class="btn btn-primary"
          id="applyCustomTimer">
          Set Custom Time
        </button>

        <p class="page-subtitle" style="margin-top:18px">
          QUICK PRESETS
        </p>

        <div style="display:flex;gap:8px;
          justify-content:center;flex-wrap:wrap">

          <button class="btn" data-preset="25">25 Min</button>
          <button class="btn" data-preset="45">45 Min</button>
          <button class="btn" data-preset="60">60 Min</button>
        </div>
      </div>

      <div style="display:flex;gap:10px;
        justify-content:center;flex-wrap:wrap;margin-top:25px">

        <button class="btn btn-primary" id="timerStart">
          <i class="fa-solid fa-play"></i> Start
        </button>

        <button class="btn" id="timerPause">
          <i class="fa-solid fa-pause"></i> Pause
        </button>

        <button class="btn" id="timerReset">
          <i class="fa-solid fa-rotate-left"></i> Reset
        </button>
      </div>
    </div>
  `;

  getElement("timerStart")?.addEventListener(
    "click", startFocusTimer
  );

  getElement("timerPause")?.addEventListener(
    "click", pauseFocusTimer
  );

  getElement("timerReset")?.addEventListener(
    "click", resetFocusTimer
  );

  getElement("applyCustomTimer")?.addEventListener(
    "click", applyCustomFocusTime
  );

  getElement("countdownMode")?.addEventListener(
    "click", () => setFocusTimerMode("countdown")
  );

  getElement("stopwatchMode")?.addEventListener(
    "click", () => setFocusTimerMode("stopwatch")
  );

  container.querySelectorAll("[data-preset]").forEach(btn => {
    btn.addEventListener("click", () => {
      const minutes = Number(btn.dataset.preset);
      setFocusPreset(minutes);
    });
  });

  updateFocusTimerDisplay();
}


// =====================================
// FOCUS — BACKUP & RESTORE
// =====================================

function renderFocusBackup() {
  const container = getElement("backupContent");
  if (!container) return;

  const taskCount = FOCUS.data.tasks.length;
  const last = FOCUS.data.settings.lastBackup;
  const lastText = last
    ? new Date(last).toLocaleString("en-US", {
        day: "numeric", month: "short", year: "numeric",
        hour: "numeric", minute: "2-digit"
      })
    : "Never";

  const canShareFile = typeof navigator.canShare === "function" &&
    typeof File === "function" &&
    navigator.canShare({ files: [new File(["{}"], "x.json", { type: "application/json" })] });

  container.innerHTML = `
    <p class="page-subtitle">
      ${taskCount} task${taskCount === 1 ? "" : "s"} saved on this device.<br>
      Last backup: <strong>${escapeFocusText(lastText)}</strong>
    </p>

    <div style="display:grid;gap:12px;margin-top:18px">
      <button class="btn btn-primary" id="exportBackupBtn" type="button">
        <i class="fa-solid fa-download"></i> Export backup
      </button>

      ${canShareFile ? `
        <button class="btn" id="shareBackupBtn" type="button">
          <i class="fa-solid fa-share-nodes"></i> Share / save to Files
        </button>` : ""}

      <button class="btn" id="importBackupBtn" type="button">
        <i class="fa-solid fa-upload"></i> Import backup
      </button>

      <input id="importBackupInput" type="file"
        accept="application/json,.json" hidden>
    </div>

    <p class="page-subtitle" style="margin-top:16px">
      Importing replaces everything currently in the app.
      Tip: export a backup before clearing browser data or changing phones.
    </p>
  `;

  getElement("exportBackupBtn")?.addEventListener("click", exportFocusBackup);
  getElement("shareBackupBtn")?.addEventListener("click", shareFocusBackup);

  const input = getElement("importBackupInput");
  getElement("importBackupBtn")?.addEventListener("click", () => input?.click());
  input?.addEventListener("change", () => {
    const file = input.files && input.files[0];
    if (file) importFocusBackup(file);
    input.value = "";
  });
}

function buildFocusBackupFile() {
  FOCUS.data.settings.lastBackup = new Date().toISOString();
  saveFocusData();

  const payload = {
    app: "FOCUS",
    version: FOCUS.version,
    exportedAt: new Date().toISOString(),
    data: FOCUS.data
  };

  const name = `focus-backup-${getToday()}.json`;
  const json = JSON.stringify(payload, null, 2);
  return { name, json };
}

function exportFocusBackup() {
  const { name, json } = buildFocusBackupFile();
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 2000);

  renderFocusBackup();
  showMessage("Backup exported!");
}

async function shareFocusBackup() {
  const { name, json } = buildFocusBackupFile();
  const file = new File([json], name, { type: "application/json" });

  try {
    await navigator.share({ files: [file], title: "FOCUS backup" });
    renderFocusBackup();
  } catch (error) {
    // user closed the share sheet — nothing to do
    if (error && error.name !== "AbortError") {
      console.error("Share failed:", error);
      showMessage("Could not share the backup. Try Export instead.");
    }
  }
}

function sanitizeFocusBackup(raw) {
  const source = raw && typeof raw === "object" && raw.data && typeof raw.data === "object"
    ? raw.data
    : raw;

  if (!source || typeof source !== "object" || !Array.isArray(source.tasks)) {
    return null;
  }

  const tasks = source.tasks
    .filter(t => t && typeof t === "object" && t.title !== undefined && t.id !== undefined)
    .map(t => ({
      id: String(t.id),
      title: String(t.title),
      subject: t.subject ? String(t.subject) : "General",
      date: /^\d{4}-\d{2}-\d{2}$/.test(String(t.date)) ? String(t.date) : getToday(),
      time: t.time ? String(t.time) : "",
      completed: Boolean(t.completed),
      createdAt: t.createdAt ? String(t.createdAt) : new Date().toISOString()
    }));

  const subjects = Array.isArray(source.subjects) && source.subjects.length
    ? source.subjects.map(String)
    : FOCUS_DEFAULTS.subjects.slice();

  return {
    ...FOCUS_DEFAULTS,
    tasks,
    subjects,
    notes: typeof source.notes === "string" ? source.notes : "",
    completedDates: Array.isArray(source.completedDates) ? source.completedDates : [],
    customCategories: Array.isArray(source.customCategories) ? source.customCategories : [],
    settings: {
      ...FOCUS_DEFAULTS.settings,
      ...(source.settings && typeof source.settings === "object" ? source.settings : {})
    }
  };
}

function importFocusBackup(file) {
  const reader = new FileReader();

  reader.onerror = () => showMessage("Could not read that file.");

  reader.onload = () => {
    let parsed;

    try {
      parsed = JSON.parse(reader.result);
    } catch (error) {
      showMessage("This is not a valid backup file.");
      return;
    }

    const clean = sanitizeFocusBackup(parsed);

    if (!clean) {
      showMessage("This file is not a FOCUS backup.");
      return;
    }

    const ok = confirm(
      `Restore ${clean.tasks.length} task(s) from this backup?\n` +
      "Your current data on this device will be replaced."
    );

    if (!ok) return;

    FOCUS.data = clean;
    saveFocusData();

    applyFocusTheme();
    loadFocusNotes();
    refreshFocusUI();
    renderFocusBackup();

    showMessage("Backup restored successfully!");
  };

  reader.readAsText(file);
}

// =====================================
// FINAL INITIALIZATION
// =====================================
applyFocusTheme();
createFocusTimerInterface();
addFocusBackButtons();
renderFocusBackup();
updateFocusDashboard();

// =====================================
// FOCUS — SMART SCROLL ANIMATION
// =====================================

let focusLastScroll = 0;
let focusScrollTicking = false;

function focusHandleScroll() {
  const currentScroll = window.scrollY;

  if (currentScroll > 100 && currentScroll > focusLastScroll) {
    document.body.classList.add("focus-scrolled-down");
  } else {
    document.body.classList.remove("focus-scrolled-down");
  }

  focusLastScroll = currentScroll;
  focusScrollTicking = false;
}

window.addEventListener("scroll", () => {
  if (!focusScrollTicking) {
    window.requestAnimationFrame(focusHandleScroll);
    focusScrollTicking = true;
  }
}, { passive: true });

// RESET WHEN PAGE OPENS
window.addEventListener("load", () => {
  document.body.classList.remove("focus-scrolled-down");
});

console.log("FOCUS Smart Scroll Animation Ready");


// =====================================
// FOCUS — PREMIUM LAUNCH / TOUCH / SCROLL MOTION
// =====================================
(function initFocusMotion() {
  document.body.classList.add("focus-booting");

  const splash = document.createElement("div");
  splash.className = "focus-launch";
  splash.innerHTML = `
    <div class="launch-orb"><i class="fa-solid fa-bullseye"></i></div>
    <strong>FOCUS</strong>
    <span>YOUR STUDY SPACE</span>
    <div class="launch-line"><i></i></div>
  `;
  document.body.appendChild(splash);

  requestAnimationFrame(() => {
    setTimeout(() => {
      splash.classList.add("launch-out");
      document.body.classList.remove("focus-booting");
      setTimeout(() => splash.remove(), 650);
    }, 380);
  });

  // Touch ripple feedback for tappable controls and cards.
  document.addEventListener("pointerdown", event => {
    const target = event.target.closest("button, .calendar-date");
    if (!target || target.closest(".bottom-nav") && event.pointerType === "mouse") return;

    const rect = target.getBoundingClientRect();
    const ripple = document.createElement("span");
    ripple.className = "focus-touch-ripple";
    ripple.style.left = `${event.clientX - rect.left}px`;
    ripple.style.top = `${event.clientY - rect.top}px`;
    target.appendChild(ripple);
    setTimeout(() => ripple.remove(), 650);
  }, { passive: true });

  // Cards gently scale up as they enter view while scrolling down,
  // and scale back when they leave the viewport while scrolling up.
  const cardSelector = "main .glass, #schedulePage .glass, #subjectsPage .glass, #focusPage .glass, #reportsPage .glass, #notesPage .glass, #namazPage .glass, #backupPage .glass, #achievementsPage .glass";
  let revealObserver = null;
  const observedCards = new WeakSet();

  if ("IntersectionObserver" in window) {
    revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        entry.target.classList.toggle("focus-in-view", entry.isIntersecting);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -4% 0px" });
  }

  const revealCards = () => {
    document.querySelectorAll(cardSelector).forEach(card => {
      if (observedCards.has(card)) return;
      observedCards.add(card);
      if (revealObserver) revealObserver.observe(card);
      else card.classList.add("focus-in-view");
    });
  };

  revealCards();

  // Observe newly rendered task/report cards too.
  let revealQueued = false;
  const mutationObserver = new MutationObserver(() => {
    if (revealQueued) return;
    revealQueued = true;
    requestAnimationFrame(() => {
      revealQueued = false;
      revealCards();
    });
  });
  mutationObserver.observe(document.querySelector(".container") || document.body, {
    childList: true,
    subtree: true
  });
})();
