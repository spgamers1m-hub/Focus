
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
  saveFocusData();
  renderFocusTasks();
  updateFocusProgress();
  renderFocusSubjects();
  renderFocusReports();
  renderFocusCalendar();
  renderSelectedDateTasks();
  calculateFocusStreak();
}

// COMPLETE / UNDO
function toggleFocusTask(id) {
  const task = FOCUS.data.tasks.find(t => t.id === id);
  if (!task) return;

  task.completed = !task.completed;

  saveFocusData();
  renderFocusTasks();
  updateFocusProgress();
  renderFocusSubjects();
  renderFocusReports();
  renderFocusCalendar();
  renderSelectedDateTasks();
  calculateFocusStreak();
}

// DELETE TASK
function deleteFocusTask(id) {
  if (!confirm("Delete this task?")) return;

  FOCUS.data.tasks = FOCUS.data.tasks.filter(
    task => task.id !== id
  );

  saveFocusData();
  renderFocusTasks();
  updateFocusProgress();
  renderFocusSubjects();
  renderFocusReports();
  renderFocusCalendar();
  renderSelectedDateTasks();
  calculateFocusStreak();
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

  saveFocusData();
  renderFocusTasks();
  updateFocusProgress();
  renderFocusSubjects();
  renderFocusReports();
  renderFocusCalendar();
  renderSelectedDateTasks();
  calculateFocusStreak();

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
  if (!container) return;

  const subjectSelect = getElement("taskSubject");

  if (subjectSelect) {
    subjectSelect.innerHTML =
      '<option value="">Select subject</option>' +
      FOCUS.data.subjects.map(subject =>
        `<option value="${escapeFocusText(subject)}">${escapeFocusText(subject)}</option>`
      ).join("");
  }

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
          const height = day.total ? Math.max(7, day.done / max * 100) : 3;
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

// POMODORO TIMER
let focusTimerInterval = null;
let focusSeconds = 25 * 60;

function updateFocusTimerDisplay() {
  const display = getElement("timerDisplay");
  if (!display) return;

  const minutes = Math.floor(focusSeconds / 60);
  const seconds = focusSeconds % 60;

  display.textContent =
    `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function startFocusTimer() {
  if (focusTimerInterval) return;

  focusTimerInterval = setInterval(() => {
    if (focusSeconds > 0) {
      focusSeconds--;
      updateFocusTimerDisplay();
    } else {
      pauseFocusTimer();
      showMessage("Focus session complete! Take a break.");
    }
  }, 1000);
}

function pauseFocusTimer() {
  clearInterval(focusTimerInterval);
  focusTimerInterval = null;
}

function resetFocusTimer() {
  pauseFocusTimer();
  focusSeconds = 25 * 60;
  updateFocusTimerDisplay();
}

getElement("timerStart")?.addEventListener(
  "click", startFocusTimer
);

getElement("timerPause")?.addEventListener(
  "click", pauseFocusTimer
);

getElement("timerReset")?.addEventListener(
  "click", resetFocusTimer
);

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

// FOCUS TIMER INTERFACE
function createFocusTimerInterface() {
  const container = getElement("focusContent");
  if (!container || getElement("timerDisplay")) return;

  container.innerHTML = `
    <div class="glass glass-card" style="text-align:center;padding:25px">
      <p class="page-subtitle">POMODORO FOCUS SESSION</p>

      <h1 id="timerDisplay"
        style="font-size:55px;margin:25px 0">
        25:00
      </h1>

      <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap">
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

  updateFocusTimerDisplay();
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

  getElement("settingsThemeBtn")?.addEventListener(
    "click",
    toggleFocusTheme
  );
}

// FINAL INITIALIZATION
function initializeFocusApp() {
  createFocusSettingsPage();
  addFocusBackButtons();
  createFocusTimerInterface();

  applyFocusTheme();

  renderFocusTasks();
  renderFocusCalendar();
  renderSelectedDateTasks();
  renderFocusSubjects();
  renderFocusReports();
  loadFocusNotes();

  updateFocusDashboard();
  updateDailyQuote();
}

initializeFocusApp();

console.log("FOCUS — All 5 JavaScript parts loaded.");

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
