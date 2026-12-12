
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
  setFocusModalTitle("Edit Study Task");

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

  container.classList.add("tasks-ready");

  if (!tasks.length) {
    container.innerHTML =
      '<p class="page-subtitle">No tasks yet. Add your first study task!</p>';
    return;
  }

  container.innerHTML = tasks.map(focusTaskCard).join("");
}

// ONE TASK CARD (Home + Schedule)
function focusTaskCard(task) {
  return `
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
  `;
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

  const goal = getElement("goalPercent");
  const donut = getElement("progressDonut");
  if (goal) goal.textContent = percent + "%";
  if (donut) {
    donut.style.strokeDashoffset = String(301.59 * (1 - percent / 100));
    donut.style.opacity = percent ? "1" : "0"; // no stray dot at 0%
  }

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
  let todayButton = getElement("focusCalendarToday");
  if (!todayButton && title.parentElement) {
    todayButton = document.createElement("button");
    todayButton.id = "focusCalendarToday";
    todayButton.type = "button";
    todayButton.className = "btn";
    todayButton.textContent = "Today";
    title.insertAdjacentElement("afterend", todayButton);
    todayButton.addEventListener("click", () => {
      calendarDate = new Date();
      selectedStudyDate = getToday();
      renderFocusCalendar();
      renderSelectedDateTasks();
    });
  }

  const firstDay = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  let html = weekdays.map(day =>
    `<div class="calendar-day-label">${day}</div>`
  ).join("");

  for (let i = 0; i < firstDay; i++) {
    html += `<div class="calendar-empty"></div>`;
  }

  const today0 = getToday();

  for (let day = 1; day <= totalDays; day++) {
    const date = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

    const dayTasks = FOCUS.data.tasks.filter(task => task.date === date);
    const doneCount = dayTasks.filter(task => task.completed).length;

    // mark: done = all finished, part = some finished, miss = past day with none finished, plan = upcoming
    let mark = "";
    if (dayTasks.length) {
      if (doneCount === dayTasks.length) mark = "done";
      else if (doneCount > 0) mark = "part";
      else if (date < today0) mark = "miss";
      else mark = "plan";
    }

    const selected = selectedStudyDate === date;
    const today = today0 === date;

    html += `
      <button
        type="button"
        class="calendar-date ${selected ? "selected" : ""} ${today ? "today" : ""} ${mark ? "mark-" + mark : ""}"
        onclick="selectFocusDate('${date}')"
        aria-label="${date}${dayTasks.length ? `, ${doneCount} of ${dayTasks.length} done` : ""}"
      >
        <span class="calendar-num">${day}</span>
        ${mark === "done" ? '<i class="fa-solid fa-check calendar-check"></i>' : mark ? '<span class="calendar-dot"></span>' : ""}
      </button>
    `;
  }

  grid.innerHTML = html;
  renderFocusCalendarGrowth(year, month);
}

// GROWTH SUMMARY under the calendar
function renderFocusCalendarGrowth(year, month) {
  const grid = getElement("calendarGrid");
  if (!grid) return;

  const prefix = (y, m) => `${y}-${String(m + 1).padStart(2, "0")}-`;
  const stats = (y, m) => {
    const tasks = FOCUS.data.tasks.filter(task => task.date && task.date.startsWith(prefix(y, m)));
    const done = tasks.filter(task => task.completed);
    return { total: tasks.length, done: done.length, days: new Set(done.map(task => task.date)).size };
  };

  const current = stats(year, month);
  const previous = month === 0 ? stats(year - 1, 11) : stats(year, month - 1);

  const rate = current.total ? Math.round(current.done / current.total * 100) : 0;
  const prevRate = previous.total ? Math.round(previous.done / previous.total * 100) : 0;
  const change = rate - prevRate;

  let growthText = "No data last month";
  let growthClass = "flat";
  if (previous.total) {
    if (change > 0) { growthText = `▲ ${change}% better than last month`; growthClass = "up"; }
    else if (change < 0) { growthText = `▼ ${Math.abs(change)}% lower than last month`; growthClass = "down"; }
    else { growthText = "Same as last month"; }
  }

  let box = getElement("focusCalendarGrowth");
  if (!box) {
    box = document.createElement("div");
    box.id = "focusCalendarGrowth";
    box.className = "calendar-growth";
    grid.insertAdjacentElement("afterend", box);
  }

  box.innerHTML = `
    <div class="calendar-legend">
      <span><i class="lg lg-done"></i>All done</span>
      <span><i class="lg lg-part"></i>Some done</span>
      <span><i class="lg lg-miss"></i>Missed</span>
      <span><i class="lg lg-plan"></i>Planned</span>
    </div>
    <div class="growth-stats">
      <div><b>${current.done}/${current.total}</b><small>Tasks done</small></div>
      <div><b>${rate}%</b><small>Completion</small></div>
      <div><b>${current.days}</b><small>Active days</small></div>
    </div>
    <div class="growth-trend ${growthClass}">${growthText}</div>
  `;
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
          ? tasks.map(focusTaskCard).join("")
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


// CUSTOM STOPWATCH + COUNTDOWN + LAP + REMINDERS
let focusTimerInterval = null;
let focusSeconds = 25 * 60;
let focusInitialSeconds = 25 * 60;
let focusTimerMode = "countdown";
let focusStopwatchElapsed = 0;
let focusStopwatchStartedAt = 0;
let focusLapCount = 0;
let focusReminderInterval = null;

function formatFocusTime(total) {
  total = Math.max(0, Math.floor(total));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return [h, m, s].map(v => String(v).padStart(2, "0")).join(":");
}

function updateFocusTimerDisplay() {
  const display = getElement("timerDisplay");
  if (display) display.textContent = formatFocusTime(focusSeconds);
}

// =====================================
// FOCUS — ANDROID APP NOTIFICATIONS (Capacitor)
// Inside the APK, reminders are handed to Android's own alarm system,
// so they arrive even when FOCUS is closed, offline, or after a restart.
// On the website this does nothing and the web notifications are used.
// =====================================
const FocusNative = (() => {
  const cap = window.Capacitor;
  const isNative = !!(cap && cap.isNativePlatform && cap.isNativePlatform());
  const LN = isNative && cap.Plugins ? cap.Plugins.LocalNotifications : null;

  const TASK_MAX = 700000;          // task ids: 1 – 700000
  const REMINDER_BASE = 800000;     // repeating reminders: 800000 – 800049
  const REMINDER_COUNT = 50;
  const TIMER_ID = 900001;
  let instantId = 900100;           // instant notifications: 900100 – 900199

  function taskId(task) {
    let h = 0;
    for (const ch of String(task.id)) h = (h * 31 + ch.charCodeAt(0)) | 0;
    return (Math.abs(h) % TASK_MAX) + 1;
  }

  async function hasPermission() {
    if (!LN) return false;
    try { return (await LN.checkPermissions()).display === "granted"; }
    catch (e) { return false; }
  }

  async function requestPermission() {
    if (!LN) return false;
    try {
      let result = await LN.checkPermissions();
      if (result.display !== "granted") result = await LN.requestPermissions();
      return result.display === "granted";
    } catch (e) {
      console.warn("FOCUS native permission:", e);
      return false;
    }
  }

  // ----- Four different ringtones -----
  // task time          -> task_alarm.wav
  // countdown timer    -> timer_alarm.wav
  // stopwatch          -> stopwatch_alarm.wav
  // repeating reminder -> schedule_alarm.wav
  // Android lets each notification channel carry its own sound.
  const CHANNELS = {
    task:      { id: "focus_task_v2",      name: "FOCUS Task Alarm",      sound: "task_alarm.wav",      description: "Rings at your scheduled task time" },
    timer:     { id: "focus_timer_v2",     name: "FOCUS Timer Alert",     sound: "timer_alarm.wav",     description: "Rings when the countdown timer ends" },
    stopwatch: { id: "focus_stopwatch_v2", name: "FOCUS Stopwatch Alert", sound: "stopwatch_alarm.wav", description: "Rings at each stopwatch milestone" },
    schedule:  { id: "focus_schedule_v2",  name: "FOCUS Schedule Alert",  sound: "schedule_alarm.wav",  description: "Rings for your repeating reminders" }
  };
  let channelReady = null;

  function alarmEnabled() {
    return localStorage.getItem("focus_alarm_sound") !== "0";
  }

  function ensureAlarmChannel() {
    if (!LN || !LN.createChannel) return Promise.resolve();
    if (!channelReady) {
      channelReady = (async () => {
        for (const oldId of ["focus_alarm_v1", "focus_task_v1", "focus_timer_v1"]) {
          try { await LN.deleteChannel({ id: oldId }); } catch (e) {}
        }
        for (const kind of Object.keys(CHANNELS)) {
          const c = CHANNELS[kind];
          try {
            await LN.createChannel({
              id: c.id, name: c.name, description: c.description,
              importance: 5, visibility: 1, sound: c.sound, vibration: true, lights: true
            });
          } catch (e) { console.warn("FOCUS channel:", e); }
        }
      })();
    }
    return channelReady;
  }

  function alarmFields(kind) {
    const c = CHANNELS[kind || "task"];
    return alarmEnabled() ? { channelId: c.id, sound: c.sound } : {};
  }

  async function cancelIds(ids) {
    if (LN && ids.length) await LN.cancel({ notifications: ids.map(id => ({ id })) });
  }

  // FOCUS logo in every notification (small white icon + colored app logo)
  const NOTIFICATION_ICONS = { smallIcon: "ic_stat_focus", largeIcon: "focus_large", iconColor: "#D93659" };

  async function schedule(list) {
    if (LN && list.length) {
      await LN.schedule({ notifications: list.map(item => ({ ...NOTIFICATION_ICONS, ...item })) });
    }
  }

  async function syncTasks() {
    if (!LN || !(await hasPermission())) return;
    try {
      const pending = await LN.getPending();
      await cancelIds(pending.notifications.map(n => n.id).filter(id => id >= 1 && id <= TASK_MAX));
      await ensureAlarmChannel();

      const now = Date.now();
      const list = FOCUS.data.tasks
        .filter(task => !task.completed && task.date && task.time)
        .map(task => ({ task, at: new Date(`${task.date}T${task.time}`) }))
        .filter(item => !Number.isNaN(item.at.getTime()) && item.at.getTime() > now + 2000)
        .slice(0, 200)
        .map(({ task, at }) => ({
          id: taskId(task),
          title: "Study time: " + task.title,
          body: `${task.subject || "General"} — scheduled for ${task.time}`,
          schedule: { at, allowWhileIdle: true },
          ...alarmFields("task")
        }));

      await schedule(list);
    } catch (e) {
      console.warn("FOCUS task alarms:", e);
    }
  }

  async function scheduleTimer(endAt) {
    if (!LN || !(await hasPermission())) return;
    try {
      await cancelIds([TIMER_ID]);
      await ensureAlarmChannel();
      await schedule([{
        id: TIMER_ID,
        title: "FOCUS timer finished",
        body: "Your study session is complete. Great work!",
        schedule: { at: new Date(endAt), allowWhileIdle: true },
        ...alarmFields("timer")
      }]);
    } catch (e) { console.warn("FOCUS timer alarm:", e); }
  }

  // Stopwatch: a bell every 25 minutes of focus (next 8 milestones)
  const STOPWATCH_BASE = 900010;
  const STOPWATCH_COUNT = 8;
  const STOPWATCH_STEP_MIN = 25;

  async function scheduleStopwatch(startedAt) {
    if (!LN || !(await hasPermission())) return;
    try {
      await ensureAlarmChannel();
      const now = Date.now();
      const list = [];
      for (let k = 1; k <= STOPWATCH_COUNT; k++) {
        const at = startedAt + k * STOPWATCH_STEP_MIN * 60000;
        if (at <= now + 2000) continue;
        list.push({
          id: STOPWATCH_BASE + k - 1,
          title: "Stopwatch: " + (k * STOPWATCH_STEP_MIN) + " minutes",
          body: "You have focused for " + (k * STOPWATCH_STEP_MIN) + " minutes. Keep going!",
          schedule: { at: new Date(at), allowWhileIdle: true },
          ...alarmFields("stopwatch")
        });
      }
      await cancelIds(Array.from({ length: STOPWATCH_COUNT }, (_, i) => STOPWATCH_BASE + i));
      await schedule(list);
    } catch (e) { console.warn("FOCUS stopwatch alarms:", e); }
  }

  async function cancelTimer() {
    try {
      await cancelIds([TIMER_ID, ...Array.from({ length: STOPWATCH_COUNT }, (_, i) => STOPWATCH_BASE + i)]);
    } catch (e) {}
  }

  async function cancelReminders() {
    const ids = [];
    for (let i = 0; i < REMINDER_COUNT; i++) ids.push(REMINDER_BASE + i);
    try { await cancelIds(ids); } catch (e) {}
  }

  // Schedules the next 50 reminders; opening the app tops them up again
  async function scheduleReminders(minutes, message) {
    if (!LN || !(await hasPermission())) return;
    await cancelReminders();
    await ensureAlarmChannel();
    const now = Date.now();
    const list = [];
    for (let i = 0; i < REMINDER_COUNT; i++) {
      list.push({
        id: REMINDER_BASE + i,
        title: "FOCUS reminder",
        body: message,
        schedule: { at: new Date(now + (i + 1) * minutes * 60000), allowWhileIdle: true },
        ...alarmFields("schedule")
      });
    }
    try { await schedule(list); } catch (e) { console.warn("FOCUS reminders:", e); }
  }

  async function notifyNow(title, body, ring) {
    if (!LN || !(await hasPermission())) return false;
    instantId = instantId >= 900199 ? 900100 : instantId + 1;
    try {
      if (ring) await ensureAlarmChannel();
      await schedule([{
        id: instantId, title, body,
        schedule: { at: new Date(Date.now() + 1000) },
        ...(ring ? alarmFields(CHANNELS[ring] ? ring : "task") : {})
      }]);
      return true;
    } catch (e) {
      console.warn("FOCUS instant notification:", e);
      return false;
    }
  }

  return {
    isNative, hasPermission, requestPermission, syncTasks, alarmEnabled,
    scheduleTimer, scheduleStopwatch, cancelTimer, scheduleReminders, cancelReminders, notifyNow
  };
})();

let focusServiceWorkerRegistration = null;

async function registerFocusServiceWorker() {
  if (FocusNative.isNative || !("serviceWorker" in navigator)) return null;

  try {
    focusServiceWorkerRegistration = await navigator.serviceWorker.register("./sw.js");
    await navigator.serviceWorker.ready;
    return focusServiceWorkerRegistration;
  } catch (error) {
    console.warn("FOCUS service worker registration failed:", error);
    return null;
  }
}

// Wait for the service worker, but never hang forever (old bug: if sw.js
// failed to install, serviceWorker.ready never resolved and no notification appeared)
function waitForFocusServiceWorker(ms = 3000) {
  if (!("serviceWorker" in navigator)) return Promise.resolve(null);
  return Promise.race([
    navigator.serviceWorker.ready,
    new Promise(resolve => setTimeout(() => resolve(null), ms))
  ]).catch(() => null);
}

async function notifyFocus(title, body, tag) {
  if (FocusNative.isNative) return FocusNative.notifyNow(title, body);
  if (!("Notification" in window) || Notification.permission !== "granted") return false;

  const options = {
    body,
    icon: "./icons/icon-192.png",
    badge: "./icons/icon-192.png",
    tag: tag || "focus-" + Date.now(),
    vibrate: [250, 120, 250],
    data: { url: "./index.html" }
  };

  try {
    const registration =
      (focusServiceWorkerRegistration && focusServiceWorkerRegistration.active)
        ? focusServiceWorkerRegistration
        : await waitForFocusServiceWorker();

    if (registration && registration.showNotification) {
      await registration.showNotification(title, options);
      return true;
    }
  } catch (error) {
    console.warn("FOCUS SW notification failed, trying fallback:", error);
  }

  // Desktop fallback (Android Chrome only allows notifications via the service worker)
  try {
    new Notification(title, { body, icon: options.icon, tag: options.tag });
    return true;
  } catch (error) {
    console.warn("FOCUS notification:", error);
    return false;
  }
}

async function testFocusNotification(kind) {
  const which = kind === "timer" ? "timer" : "task";
  const granted = await requestFocusNotificationPermission();
  if (!granted) return;
  const shown = FocusNative.isNative
    ? await FocusNative.notifyNow(
        which === "timer" ? "FOCUS timer test" : "FOCUS task alarm test",
        which === "timer" ? "This is how your timer / stopwatch will sound." : "This is how your task alarm will sound.",
        which
      )
    : await notifyFocus(
        "Notifications are working",
        "You will get alerts for timers, reminders and task times.",
        "focus-test"
      );
  if (!shown) showMessage("This browser could not show the notification. Try installing FOCUS or using Chrome.");
  updateFocusNotifyStatus();
}

function updateFocusNotifyStatus() {
  const el = getElement("focusNotifyStatus");
  if (!el) return;
  if (FocusNative.isNative) {
    FocusNative.hasPermission().then(ok => {
      el.textContent = ok
        ? "Notifications: on — they also arrive when FOCUS is closed."
        : "Notifications: off (allow them in Android Settings > Apps > FOCUS).";
    });
    return;
  }
  if (!("Notification" in window)) { el.textContent = "Notifications: not supported in this browser."; return; }
  const map = { granted: "on", denied: "blocked (allow them in browser/site settings)", default: "not enabled yet" };
  el.textContent = "Notifications: " + (map[Notification.permission] || Notification.permission);
}

async function requestFocusNotificationPermission() {
  if (FocusNative.isNative) {
    const ok = await FocusNative.requestPermission();
    if (ok) FocusNative.syncTasks();
    else showMessage("Notifications are off. Allow them for FOCUS in Android Settings > Apps > FOCUS > Notifications.");
    return ok;
  }
  if (!("Notification" in window)) {
    showMessage("This browser does not support notifications.");
    return false;
  }
  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") {
    showMessage("Notifications are blocked. Allow them in browser settings.");
    return false;
  }
  const permission = await Notification.requestPermission();
  showMessage(permission === "granted" ? "Notifications enabled!" : "Notification permission was not granted.");
  return permission === "granted";
}

// Used by the Start button: asks if needed, never blocks the timer with an alert
async function askFocusPermissionQuietly() {
  try {
    if (FocusNative.isNative) await FocusNative.requestPermission();
    else if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission(); // don't wait for the answer
    }
  } catch (error) {
    console.warn("FOCUS permission:", error);
  }
}

let focusEndAt = 0;

function startFocusTimer() {
  if (focusTimerInterval) return;

  if (focusTimerMode === "countdown") {
    if (focusSeconds <= 0) focusSeconds = focusInitialSeconds;
    focusEndAt = Date.now() + focusSeconds * 1000;
    if (FocusNative.isNative) FocusNative.scheduleTimer(focusEndAt);
  } else {
    focusStopwatchStartedAt = Date.now() - focusStopwatchElapsed * 1000;
    if (FocusNative.isNative) FocusNative.scheduleStopwatch(focusStopwatchStartedAt);
  }

  focusLastShownSecond = -1;
  focusTimerInterval = setInterval(tickFocusTimer, 250);
  tickFocusTimer();
}

let focusLastShownSecond = -1;

function tickFocusTimer() {
  if (focusTimerMode === "countdown") {
    focusSeconds = Math.max(0, Math.ceil((focusEndAt - Date.now()) / 1000));
    if (focusSeconds === 0) {
      finishFocusCountdown();
      return;
    }
  } else {
    focusStopwatchElapsed = Math.floor((Date.now() - focusStopwatchStartedAt) / 1000);
    focusSeconds = focusStopwatchElapsed;
  }
  if (focusSeconds === focusLastShownSecond) return;
  focusLastShownSecond = focusSeconds;
  updateFocusTimerDisplay();
}

function finishFocusCountdown() {
  clearInterval(focusTimerInterval);
  focusTimerInterval = null;
  focusEndAt = 0;
  focusSeconds = 0;
  updateFocusTimerDisplay();

  // In the Android app the alarm was already scheduled when the timer started
  if (!FocusNative.isNative) {
    notifyFocus("FOCUS timer finished", "Your study session is complete. Great work!", "focus-timer");
  }
  if (navigator.vibrate) navigator.vibrate([300, 150, 300]);
  setTimeout(() => showMessage("Time is up! Great work."), 50);
}

// When the phone wakes up / you come back to the app, catch up immediately
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && focusTimerInterval) tickFocusTimer();
});

function pauseFocusTimer() {
  if (focusTimerInterval) {
    if (focusTimerMode === "stopwatch") {
      focusStopwatchElapsed = Math.floor((Date.now() - focusStopwatchStartedAt) / 1000);
      focusSeconds = focusStopwatchElapsed;
    } else if (focusEndAt) {
      focusSeconds = Math.max(0, Math.ceil((focusEndAt - Date.now()) / 1000));
    }
  }
  clearInterval(focusTimerInterval);
  focusTimerInterval = null;
  focusEndAt = 0;
  if (FocusNative.isNative) FocusNative.cancelTimer();
  updateFocusTimerDisplay();
}

function resetFocusTimer() {
  pauseFocusTimer();
  focusStopwatchElapsed = 0;
  focusLapCount = 0;
  focusSeconds = focusTimerMode === "countdown" ? focusInitialSeconds : 0;
  const laps = getElement("focusLapList");
  if (laps) laps.innerHTML = "";
  updateFocusTimerDisplay();
}

function setFocusTimerMode(mode) {
  pauseFocusTimer();
  focusTimerMode = mode;
  focusStopwatchElapsed = 0;
  focusLapCount = 0;
  const laps = getElement("focusLapList");
  if (laps) laps.innerHTML = "";
  focusInitialSeconds = 25 * 60;
  focusSeconds = mode === "countdown" ? focusInitialSeconds : 0;
  getElement("countdownMode")?.classList.toggle("btn-primary", mode === "countdown");
  getElement("stopwatchMode")?.classList.toggle("btn-primary", mode === "stopwatch");
  const custom = getElement("customTimerSettings");
  if (custom) custom.style.display = mode === "countdown" ? "block" : "none";
  const lapBtn = getElement("timerLap");
  if (lapBtn) lapBtn.style.display = mode === "stopwatch" ? "inline-flex" : "none";
  updateFocusTimerDisplay();
}

function applyCustomFocusTime() {
  const h = Number(getElement("timerHours")?.value || 0);
  const m = Number(getElement("timerMinutes")?.value || 0);
  const s = Number(getElement("timerSeconds")?.value || 0);
  if (![h, m, s].every(Number.isInteger) || h < 0 || h > 99 || m < 0 || m > 59 || s < 0 || s > 59) {
    showMessage("Please enter a valid time."); return;
  }
  const total = h * 3600 + m * 60 + s;
  if (total <= 0) { showMessage("Please set a time greater than zero."); return; }
  pauseFocusTimer();
  focusTimerMode = "countdown";
  focusInitialSeconds = total;
  focusSeconds = total;
  getElement("countdownMode")?.classList.add("btn-primary");
  getElement("stopwatchMode")?.classList.remove("btn-primary");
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
  const h = getElement("timerHours"), m = getElement("timerMinutes"), s = getElement("timerSeconds");
  if (h) h.value = 0;
  if (m) m.value = minutes;
  if (s) s.value = 0;
  updateFocusTimerDisplay();
}

function addFocusLap() {
  if (focusTimerMode !== "stopwatch") return;
  focusLapCount++;
  const list = getElement("focusLapList");
  if (!list) return;
  const item = document.createElement("div");
  item.className = "focus-lap-item";
  item.textContent = `Lap ${focusLapCount} — ${formatFocusTime(focusSeconds)}`;
  list.prepend(item);
}

function startFocusReminders() {
  const enabled = getElement("focusReminderEnabled")?.checked;
  const minutes = Number(getElement("focusReminderMinutes")?.value || 30);
  const message = (getElement("focusReminderMessage")?.value || "Time to check your study plan.").trim();
  if (!enabled) {
    clearInterval(focusReminderInterval);
    focusReminderInterval = null;
    localStorage.setItem("focus_reminders", JSON.stringify({ enabled: false }));
    if (FocusNative.isNative) FocusNative.cancelReminders();
    showMessage("Scheduled reminders are off.");
    return;
  }
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440) {
    showMessage("Choose a reminder interval from 1 to 1440 minutes."); return;
  }
  requestFocusNotificationPermission().then(granted => {
    if (!granted) return;
    clearInterval(focusReminderInterval);
    const settings = { enabled: true, minutes, message };
    localStorage.setItem("focus_reminders", JSON.stringify(settings));
    if (FocusNative.isNative) {
      FocusNative.scheduleReminders(minutes, message);
      showMessage(`Reminder set every ${minutes} minutes, even when FOCUS is closed.`);
      return;
    }
    focusReminderInterval = setInterval(() => notifyFocus("FOCUS reminder", message), minutes * 60 * 1000);
    showMessage(`Reminder set every ${minutes} minutes while FOCUS is open.`);
  });
}

function restoreFocusReminders() {
  try {
    const settings = JSON.parse(localStorage.getItem("focus_reminders") || "{}");
    if (FocusNative.isNative) {
      if (settings.enabled && settings.minutes) {
        const checkbox = getElement("focusReminderEnabled");
        const interval = getElement("focusReminderMinutes");
        const msg = getElement("focusReminderMessage");
        if (checkbox) checkbox.checked = true;
        if (interval) interval.value = settings.minutes;
        if (msg) msg.value = settings.message || "";
        FocusNative.scheduleReminders(settings.minutes, settings.message || "Time to check your study plan.");
      }
      return;
    }
    if (settings.enabled && settings.minutes && "Notification" in window && Notification.permission === "granted") {
      const checkbox = getElement("focusReminderEnabled");
      const interval = getElement("focusReminderMinutes");
      const msg = getElement("focusReminderMessage");
      if (checkbox) checkbox.checked = true;
      if (interval) interval.value = settings.minutes;
      if (msg) msg.value = settings.message || "";
      clearInterval(focusReminderInterval);
      focusReminderInterval = setInterval(() => notifyFocus("FOCUS reminder", settings.message || "Time to check your study plan."), settings.minutes * 60000);
    }
  } catch (e) { console.warn("Could not restore reminders", e); }
}

updateFocusTimerDisplay();

// TASK TIME NOTIFICATIONS
// Fires once when a task's date + time arrives (while FOCUS is open or in the background)
function checkFocusTaskReminders() {
  if (FocusNative.isNative) return; // the Android app uses real alarms instead
  if (!("Notification" in window) || Notification.permission !== "granted") return;

  let sent = {};
  try { sent = JSON.parse(localStorage.getItem("focus_task_notified") || "{}"); } catch (e) { sent = {}; }

  const now = Date.now();
  let changed = false;

  FOCUS.data.tasks.forEach(task => {
    if (task.completed || !task.date || !task.time) return;
    const due = new Date(`${task.date}T${task.time}`).getTime();
    if (Number.isNaN(due)) return;

    const key = `${task.id}@${task.date}T${task.time}`;
    if (sent[key]) return;

    // notify at the due time, or up to 1 hour late if the phone was asleep
    if (now >= due && now - due < 60 * 60 * 1000) {
      notifyFocus(
        "Study time: " + task.title,
        `${task.subject || "General"} — scheduled for ${task.time}`,
        "task-" + task.id
      );
      sent[key] = now;
      changed = true;
    }
  });

  // forget entries older than 3 days
  Object.keys(sent).forEach(k => {
    if (now - sent[k] > 3 * 24 * 60 * 60 * 1000) { delete sent[k]; changed = true; }
  });

  if (changed) localStorage.setItem("focus_task_notified", JSON.stringify(sent));
}

setInterval(checkFocusTaskReminders, 20000);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) checkFocusTaskReminders();
});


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
function setFocusModalTitle(text) {
  const heading = document.querySelector("#taskModal h2");
  if (heading) heading.textContent = text;
}

function openFocusTaskModal() {
  editingTaskId = null;

  const form = getElement("taskForm");
  if (form) form.reset();

  setFocusModalTitle("Add Study Task");
  getElement("taskTitle").value = "";
  getElement("taskSubject").value = "";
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

getElement("saveTaskBtn")?.addEventListener("click", () => {
  const hasTime = !!getElement("taskTime")?.value && !!getElement("taskTitle")?.value.trim();
  saveFocusTaskForm();
  if (hasTime && (FocusNative.isNative || ("Notification" in window && Notification.permission === "default"))) {
    requestFocusNotificationPermission().then(checkFocusTaskReminders);
  } else {
    checkFocusTaskReminders();
  }
});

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
  return streak;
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

      <div style="margin-top:14px">
        <button class="btn btn-primary" id="settingsNotifyBtn">
          <i class="fa-solid fa-bell"></i>
          Enable &amp; test task alarm
        </button>
        <button class="btn" id="settingsTimerTestBtn" style="margin-top:8px">
          <i class="fa-solid fa-stopwatch"></i>
          Test timer / stopwatch sound
        </button>
        <p class="page-subtitle" id="focusNotifyStatus" style="margin-top:8px"></p>
        <button class="btn" id="settingsAlarmBtn" style="margin-top:8px"></button>
        <p class="page-subtitle" style="margin-top:8px">Alarm sound rings at your task time and when the timer ends (Android app).</p>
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

  getElement("settingsNotifyBtn")?.addEventListener("click", () => testFocusNotification("task"));
  getElement("settingsTimerTestBtn")?.addEventListener("click", () => testFocusNotification("timer"));

  const alarmBtn = getElement("settingsAlarmBtn");
  if (alarmBtn) {
    const paintAlarmBtn = () => {
      const on = localStorage.getItem("focus_alarm_sound") !== "0";
      alarmBtn.innerHTML = `<i class="fa-solid ${on ? "fa-bell" : "fa-bell-slash"}"></i> Alarm sound: ${on ? "ON" : "OFF"}`;
    };
    paintAlarmBtn();
    alarmBtn.addEventListener("click", () => {
      const on = localStorage.getItem("focus_alarm_sound") !== "0";
      localStorage.setItem("focus_alarm_sound", on ? "0" : "1");
      paintAlarmBtn();
      if (FocusNative.isNative) FocusNative.syncTasks();
    });
  }
  updateFocusNotifyStatus();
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
        justify-content:center">

        <button class="btn btn-primary" id="countdownMode"
          style="flex:1;padding-left:10px;padding-right:10px">
          Countdown
        </button>

        <button class="btn" id="stopwatchMode"
          style="flex:1;padding-left:10px;padding-right:10px">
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
          justify-content:center">

          <button class="btn" data-preset="25" style="flex:1;padding-left:8px;padding-right:8px">25 Min</button>
          <button class="btn" data-preset="45" style="flex:1;padding-left:8px;padding-right:8px">45 Min</button>
          <button class="btn" data-preset="60" style="flex:1;padding-left:8px;padding-right:8px">60 Min</button>
        </div>
      </div>

      <button class="btn" id="timerLap" style="display:none;margin-top:14px">
        Record Lap
      </button>
      <div id="focusLapList" style="margin-top:12px;text-align:left"></div>

      <div class="glass" style="margin-top:22px;padding:16px;text-align:left">
        <h3>Time-to-time reminders</h3>
        <label style="display:flex;gap:8px;align-items:center;margin:10px 0">
          <input type="checkbox" id="focusReminderEnabled"> Enable reminders
        </label>
        <label>Repeat every (minutes)</label>
        <input class="input" id="focusReminderMinutes" type="number" min="1" max="1440" value="30">
        <label style="display:block;margin-top:10px">Reminder message</label>
        <input class="input" id="focusReminderMessage" type="text" maxlength="120" value="Time to check your study plan.">
        <button class="btn btn-primary" id="saveFocusReminders" style="margin-top:12px">Save Reminder Settings</button>
        <button class="btn" id="focusTestNotify" style="margin-top:12px;margin-left:6px"><i class="fa-solid fa-bell"></i> Test notification</button>
        <p class="page-subtitle" style="margin-top:10px">In the FOCUS Android app, alerts arrive even when the app is closed. On the website, they need FOCUS open or in the background.</p>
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
    "click", async () => { await askFocusPermissionQuietly(); startFocusTimer(); }
  );
  getElement("timerLap")?.addEventListener("click", addFocusLap);
  getElement("saveFocusReminders")?.addEventListener("click", startFocusReminders);
  getElement("focusTestNotify")?.addEventListener("click", () => testFocusNotification("timer"));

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
  restoreFocusReminders();
}


// =====================================
// FINAL INITIALIZATION
// =====================================
applyFocusTheme();
registerFocusServiceWorker();
createFocusTimerInterface();
addFocusBackButtons();
updateFocusDashboard();
checkFocusTaskReminders();

(function initFocusCardReveal() {
  const pending = () => document.querySelectorAll(".glass:not([data-focus-observed])");

  if (!("IntersectionObserver" in window)) {
    document.querySelectorAll(".glass").forEach(card => card.classList.add("focus-in-view"));
    return;
  }

  // Zoom IN when a card enters the screen, zoom OUT when it leaves (both directions)
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      entry.target.classList.toggle("focus-in-view", entry.isIntersecting);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

  const observeAll = () => pending().forEach(card => {
    card.dataset.focusObserved = "1";
    observer.observe(card);
  });

  observeAll();

  // Only react when real elements are added (not on every timer text change)
  let queued = false;
  new MutationObserver(mutations => {
    if (queued) return;
    const addedElement = mutations.some(m => Array.from(m.addedNodes).some(n => n.nodeType === 1));
    if (!addedElement) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; observeAll(); });
  }).observe(document.body, { childList: true, subtree: true });
})();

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
// ANDROID APP: keep alarms in sync with your tasks
// =====================================
if (FocusNative.isNative) {
  const originalRefreshFocusUI = refreshFocusUI;
  refreshFocusUI = function (...args) {
    const result = originalRefreshFocusUI.apply(this, args);
    FocusNative.syncTasks();
    return result;
  };

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) FocusNative.syncTasks();
  });

  // Ask once on first launch (Android 13+ needs this)
  setTimeout(async () => {
    if (await FocusNative.hasPermission()) {
      FocusNative.syncTasks();
    } else if (!localStorage.getItem("focus_native_asked")) {
      localStorage.setItem("focus_native_asked", "1");
      requestFocusNotificationPermission();
    }
  }, 2500);
}

// =====================================
// TOUCH RIPPLE (from the other app.js version)
// =====================================
document.addEventListener("pointerdown", event => {
  const target = event.target.closest("button, .calendar-date");
  if (!target || (target.closest(".bottom-nav") && event.pointerType === "mouse")) return;

  const rect = target.getBoundingClientRect();
  const ripple = document.createElement("span");
  ripple.className = "focus-touch-ripple";
  ripple.style.left = `${event.clientX - rect.left}px`;
  ripple.style.top = `${event.clientY - rect.top}px`;
  target.appendChild(ripple);
  setTimeout(() => ripple.remove(), 650);
}, { passive: true });

/* ===== FOCUS — TIMER ON/OFF EFFECT ===== */
(function () {
  function syncFocusTimerFx() {
    const display = document.getElementById("timerDisplay");
    const card = display && display.closest(".glass-card");
    if (!card) return;
    const stopwatch = focusTimerMode === "stopwatch";
    let state = "paused";
    if (focusTimerInterval) state = "running";
    else if (stopwatch ? focusStopwatchElapsed === 0 : focusSeconds === focusInitialSeconds) state = "ready";
    else if (!stopwatch && focusSeconds === 0) state = "done";
    if (card.dataset.fx !== state) card.dataset.fx = state;
  }
  document.addEventListener("click", () => setTimeout(syncFocusTimerFx, 50));
  setInterval(syncFocusTimerFx, 500);
  syncFocusTimerFx();
})();


// ===============================================
// NAMAZ SCHEDULE — 5 WAQT TIMES + DAILY TICK MARKS
// ===============================================
(function initNamazSchedule() {
  const NAMAZ_KEY = "focus_namaz_v1";
  const prayers = [
    { id: "fajr",    name: "Fajr",    bn: "ফজর",    note: "Before sunrise",       time: "05:15" },
    { id: "dhuhr",   name: "Dhuhr",   bn: "যোহর",   note: "After midday",         time: "12:00" },
    { id: "asr",     name: "Asr",     bn: "আসর",    note: "Afternoon",            time: "15:30" },
    { id: "maghrib", name: "Maghrib", bn: "মাগরিব", note: "Right after sunset",   time: "17:20" },
    { id: "isha",    name: "Isha",    bn: "এশা",    note: "Night",                time: "18:40" }
  ];

  let state = { times: {}, done: {} };
  try {
    const saved = JSON.parse(localStorage.getItem(NAMAZ_KEY) || "{}") || {};
    state.times = saved.times || {};
    state.done = saved.done || {};
  } catch (error) {
    console.warn("Namaz data could not be loaded:", error);
  }

  function save() {
    try { localStorage.setItem(NAMAZ_KEY, JSON.stringify(state)); }
    catch (error) { console.error("Namaz save failed:", error); }
  }

  function keyFor(date) {
    return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
  }

  function timeOf(p) { return state.times[p.id] || p.time; }

  function fmt12(value) {
    const [h, m] = (value || "00:00").split(":").map(Number);
    return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
  }

  function countDone(key) {
    const day = state.done[key] || {};
    return prayers.filter(p => day[p.id]).length;
  }

  function fullDayStreak() {
    let streak = 0;
    const d = new Date();
    if (countDone(keyFor(d)) < prayers.length) d.setDate(d.getDate() - 1); // today may still be in progress
    while (countDone(keyFor(d)) === prayers.length) {
      streak++;
      d.setDate(d.getDate() - 1);
    }
    return streak;
  }

  function nextPrayerId() {
    const now = new Date();
    const mins = now.getHours() * 60 + now.getMinutes();
    const today = state.done[keyFor(now)] || {};
    const next = prayers.find(p => {
      const [h, m] = timeOf(p).split(":").map(Number);
      return !today[p.id] && h * 60 + m >= mins;
    });
    return next ? next.id : null;
  }

  function render() {
    const host = document.getElementById("namazContent");
    if (!host) return;

    const now = new Date();
    const today = keyFor(now);
    const day = state.done[today] || {};
    const doneCount = countDone(today);
    const percent = Math.round(doneCount / prayers.length * 100);
    const nextId = nextPrayerId();

    const rows = prayers.map(p => {
      const done = Boolean(day[p.id]);
      return `
        <div class="gym-exercise namaz-row ${done ? "is-done" : ""}">
          <input type="checkbox" ${done ? "checked" : ""} data-namaz-check="${p.id}" aria-label="Mark ${p.name} as prayed">
          <span class="gym-exercise-copy">
            <strong>${p.name} <span class="namaz-bn">${p.bn}</span>
              ${!done && p.id === nextId ? '<span class="namaz-next">NEXT</span>' : ""}</strong>
            <small>${fmt12(timeOf(p))} • ${p.note}</small>
          </span>
          <input type="time" class="namaz-time" value="${timeOf(p)}" data-namaz-time="${p.id}" aria-label="${p.name} time">
          <span class="gym-check-mark">${done ? "✓" : ""}</span>
        </div>`;
    }).join("");

    const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    let history = "";
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = keyFor(d);
      const dd = state.done[key] || {};
      const n = countDone(key);
      history += `
        <div class="namaz-day ${n === prayers.length ? "is-full" : ""} ${i === 0 ? "is-today" : ""}">
          <b>${i === 0 ? "Today" : weekdays[d.getDay()]}</b>
          <div class="namaz-dots">
            ${prayers.map(p => `<button type="button" class="namaz-dot ${dd[p.id] ? "on" : ""}" data-namaz-day="${key}" data-namaz-prayer="${p.id}" title="${p.name}" aria-label="${p.name} on ${key}"></button>`).join("")}
          </div>
          <small>${n}/${prayers.length}</small>
        </div>`;
    }

    const weekTotal = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - i); return countDone(keyFor(d));
    }).reduce((a, b) => a + b, 0);

    host.innerHTML = `
      <div class="gym-summary">
        <div><strong>${doneCount}/${prayers.length}</strong><small>Prayed today</small></div>
        <div><strong>${percent}%</strong><small>Today's marks</small></div>
        <div><strong>${fullDayStreak()}</strong><small>Full-day streak</small></div>
      </div>
      <div class="progress-track gym-progress"><div class="progress-fill" style="width:${percent}%"></div></div>

      <h3 style="margin-top:24px">Today's Prayers</h3>
      <p class="page-subtitle" style="margin-top:6px">${now.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })} • Tick each prayer after you pray. Tap a time to change it.</p>
      <div class="gym-routine-list" style="margin-top:14px">${rows}</div>

      <h3 style="margin-top:26px">Last 7 Days</h3>
      <p class="page-subtitle" style="margin-top:6px">${weekTotal} / ${prayers.length * 7} prayers marked this week. Tap a dot to fix a missed day.</p>
      <div class="namaz-legend">${prayers.map(p => `<span>${p.name[0]} = ${p.name}</span>`).join("")}</div>
      <div class="namaz-history">${history}</div>

      <button class="btn" id="namazResetTimes" style="margin-top:18px">Reset times to default</button>
      <p class="gym-note">Default times are approximate for Dhaka in winter. Adjust them to your local mosque timetable.</p>
    `;

    host.querySelectorAll("[data-namaz-check]").forEach(box => box.addEventListener("change", () => {
      if (!state.done[today]) state.done[today] = {};
      state.done[today][box.dataset.namazCheck] = box.checked;
      save();
      render();
    }));

    host.querySelectorAll("[data-namaz-time]").forEach(input => input.addEventListener("change", () => {
      if (input.value) state.times[input.dataset.namazTime] = input.value;
      save();
      render();
    }));

    host.querySelectorAll("[data-namaz-day]").forEach(dot => dot.addEventListener("click", () => {
      const k = dot.dataset.namazDay, id = dot.dataset.namazPrayer;
      if (!state.done[k]) state.done[k] = {};
      state.done[k][id] = !state.done[k][id];
      save();
      render();
    }));

    document.getElementById("namazResetTimes")?.addEventListener("click", () => {
      state.times = {};
      save();
      render();
    });
  }

  render();
  document.addEventListener("visibilitychange", () => { if (!document.hidden) render(); });
  document.querySelectorAll('[data-page="namazPage"]').forEach(b => b.addEventListener("click", render));
  const originalOpen = window.openFocusPage;
  window.openFocusPage = function (pageId) {
    const result = originalOpen.apply(this, arguments);
    if (pageId === "namazPage") render();
    return result;
  };
  console.log("FOCUS Namaz Schedule ready.");
})();


// ===============================================
// CARD BY CARD ZOOM — play the pop-in whenever a page opens
// ===============================================
(function initZoomCards() {
  function play(pageId) {
    const page = document.getElementById(pageId);
    if (!page) return;
    page.classList.remove("zc-play");
    void page.offsetWidth; // restart the animation
    page.classList.add("zc-play");
    clearTimeout(page._zcTimer);
    page._zcTimer = setTimeout(() => page.classList.remove("zc-play"), 1400);
  }

  const originalShow = window.showFocusPage;
  window.showFocusPage = function (pageId) {
    const result = originalShow.apply(this, arguments);
    play(pageId);
    return result;
  };

  play("homePage");
})();


// ===============================================
// ALL-IN-ONE GRAPH — Study + Namaz (last 7 days, % done)
// ===============================================
(function initAllGraph() {
  const SERIES = [
    { id: "study", name: "Study", color: "#d93659", dash: "" },
    { id: "namaz", name: "Namaz", color: "#67c995", dash: "" }
  ];

  function readJSON(key) {
    try { return JSON.parse(localStorage.getItem(key) || "{}") || {}; } catch (e) { return {}; }
  }
  function keyFor(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function collect() {
    const namaz = (readJSON("focus_namaz_v1").done) || {};
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = keyFor(d);

      const tasks = (FOCUS.data.tasks || []).filter(t => t.date === key);
      const study = tasks.length ? Math.round(tasks.filter(t => t.completed).length / tasks.length * 100) : null;

      const nDone = Object.values(namaz[key] || {}).filter(Boolean).length;
      const namazPct = Math.round(nDone / 5 * 100);

      days.push({ label: i === 0 ? "Today" : d.toLocaleDateString("en-US", { weekday: "short" }), study, namaz: namazPct });
    }
    return days;
  }

  function buildChart(days) {
    const W = 320, H = 170, L = 28, R = 10, T = 12, B = 28;
    const pw = W - L - R, ph = H - T - B;
    const x = i => L + (pw * i) / (days.length - 1);
    const y = v => T + ph - (ph * v) / 100;

    const grid = [0, 50, 100].map(v =>
      `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="currentColor" stroke-opacity=".14"/>` +
      `<text x="${L - 6}" y="${y(v) + 3}" text-anchor="end" font-size="9" fill="currentColor" fill-opacity=".6">${v}%</text>`
    ).join("");

    const xl = days.map((d, i) =>
      `<text x="${x(i)}" y="${H - 9}" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity=".6">${d.label}</text>`
    ).join("");

    const lines = SERIES.map((s, si) => {
      let path = "", pen = false;
      days.forEach((d, i) => {
        const v = d[s.id];
        if (v === null) { pen = false; return; }
        path += `${pen ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)} `;
        pen = true;
      });
      const dots = days.map((d, i) => d[s.id] === null ? "" :
        `<circle class="allg-dot" cx="${x(i).toFixed(1)}" cy="${y(d[s.id]).toFixed(1)}" r="3.4" fill="${s.color}" style="animation-delay:${si * 120 + i * 60}ms"><title>${s.name} • ${d.label}: ${d[s.id]}%</title></circle>`
      ).join("");
      return `<path class="allg-line" d="${path}" fill="none" stroke="${s.color}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" ${s.dash ? `stroke-dasharray="${s.dash}"` : ""}/>${dots}`;
    }).join("");

    return `<svg viewBox="0 0 ${W} ${H}" class="allg-svg" role="img" aria-label="Study and Namaz completion over the last 7 days">${grid}${xl}${lines}</svg>`;
  }

  function avg(days, id) {
    const vals = days.map(d => d[id]).filter(v => v !== null);
    return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : null;
  }

  function render() {
    const reports = document.getElementById("reportsContent");
    if (!reports) return;
    let card = document.getElementById("allGraphCard");
    if (!card) {
      card = document.createElement("section");
      card.id = "allGraphCard";
      card.className = "glass graph-card";
      card.style.cssText = "margin-bottom:22px;padding:18px";
      reports.prepend(card);
    }
    const days = collect();
    card.innerHTML = `
      <h3>📈 My Progress — All in One</h3>
      <p class="page-subtitle">Study and Namaz completed (%) over the last 7 days.</p>
      <div class="allg-wrap">${buildChart(days)}</div>
      <div class="allg-legend">
        ${SERIES.map(s => {
          const a = avg(days, s.id);
          return `<div class="allg-tile"><span class="allg-key" style="background:${s.color}"></span><small>${s.name}</small><strong>${a === null ? "—" : a + "%"}</strong><em>7-day avg</em></div>`;
        }).join("")}
      </div>
      <p class="gym-note" style="margin-top:12px">Study = tasks done ÷ tasks planned that day (days with no tasks are skipped). Namaz = prayers ticked out of 5.</p>`;
  }

  // keep it on top whenever Reports is rebuilt, and refresh when the page opens
  const origReports = window.renderFocusReports;
  window.renderFocusReports = function () {
    const r = origReports.apply(this, arguments);
    render();
    return r;
  };
  const origShow = window.showFocusPage;
  window.showFocusPage = function (pageId) {
    const r = origShow.apply(this, arguments);
    if (pageId === "reportsPage") render();
    return r;
  };
  document.addEventListener("visibilitychange", () => { if (!document.hidden) render(); });
  render();
})();


// ===============================================
// BACKUP & RESTORE (page was empty)
// ===============================================
function buildFocusBackup() {
  const read = key => {
    try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; }
  };
  return JSON.stringify({
    app: "FOCUS",
    savedAt: new Date().toISOString(),
    data: FOCUS.data,
    namaz: read("focus_namaz_v1"),
    reminders: read("focus_reminders")
  });
}

function restoreFocusBackup(text) {
  let backup;
  try { backup = JSON.parse(text); } catch (e) { backup = null; }
  if (!backup || backup.app !== "FOCUS" || !backup.data || !Array.isArray(backup.data.tasks)) {
    showMessage("This is not a valid FOCUS backup.");
    return;
  }
  if (!confirm("Replace all current data with this backup?")) return;

  const data = backup.data;
  const match = (value, pattern) => (pattern.test(value || "") ? value : "");

  FOCUS.data.tasks = data.tasks
    .filter(task => task && typeof task.title === "string")
    .map((task, i) => ({
      id: String(task.id || "").replace(/[^\w-]/g, "") || `${Date.now()}-${i}`,
      title: task.title,
      subject: String(task.subject || "General"),
      date: match(task.date, /^\d{4}-\d{2}-\d{2}$/) || getToday(),
      time: match(task.time, /^\d{2}:\d{2}$/),
      completed: task.completed === true,
      createdAt: String(task.createdAt || "")
    }));
  if (Array.isArray(data.subjects)) FOCUS.data.subjects = data.subjects.map(String);
  FOCUS.data.notes = String(data.notes || "");
  if (data.settings) FOCUS.data.settings.theme = data.settings.theme === "light" ? "light" : "dark";
  saveFocusData();

  if (backup.namaz) {
    const times = {};
    Object.entries(backup.namaz.times || {}).forEach(([id, time]) => {
      if (/^\d{2}:\d{2}$/.test(time)) times[id] = time;
    });
    localStorage.setItem("focus_namaz_v1", JSON.stringify({ times, done: backup.namaz.done || {} }));
  }
  if (backup.reminders) localStorage.setItem("focus_reminders", JSON.stringify(backup.reminders));

  showMessage("Backup restored!");
  location.reload();
}

function createFocusBackupInterface() {
  const host = getElement("backupContent");
  if (!host) return;

  host.innerHTML = `
    <h3>Backup</h3>
    <p class="page-subtitle">Copy the backup text and keep it somewhere safe (Drive, Messenger, Notes).</p>
    <button type="button" class="btn btn-primary" id="backupCopyBtn" style="margin-top:12px">Copy Backup</button>
    <h3 style="margin-top:26px">Restore</h3>
    <p class="page-subtitle">Paste your backup text below, then tap Restore.</p>
    <textarea class="textarea" id="backupText" placeholder="Paste backup here..." style="margin-top:12px"></textarea>
    <button type="button" class="btn" id="backupRestoreBtn" style="margin-top:12px">Restore</button>
  `;

  getElement("backupCopyBtn").addEventListener("click", async () => {
    const text = buildFocusBackup();
    const box = getElement("backupText");
    try {
      await navigator.clipboard.writeText(text);
      showMessage("Backup copied! Paste it somewhere safe.");
    } catch (e) {
      box.value = text;
      box.select();
      const copied = document.execCommand("copy");
      showMessage(copied ? "Backup copied!" : "Select all the text in the box and copy it.");
    }
  });

  getElement("backupRestoreBtn").addEventListener("click", () => {
    restoreFocusBackup(getElement("backupText").value.trim());
  });
}

// ===============================================
// ACHIEVEMENTS (page was empty)
// ===============================================
function longestFocusStreak() {
  const days = [...new Set(FOCUS.data.tasks.filter(t => t.completed).map(t => t.date))].sort();
  let best = 0, run = 0, previous = null;
  days.forEach(day => {
    const value = Date.parse(day + "T00:00:00Z");
    run = previous !== null && value - previous === 86400000 ? run + 1 : 1;
    previous = value;
    best = Math.max(best, run);
  });
  return best;
}

function renderFocusAchievements() {
  const host = getElement("achievementsContent");
  if (!host) return;

  const done = FOCUS.data.tasks.filter(t => t.completed).length;
  const streak = longestFocusStreak();
  let namazDays = 0;
  try {
    const namaz = JSON.parse(localStorage.getItem("focus_namaz_v1") || "{}");
    namazDays = Object.values(namaz.done || {})
      .filter(day => Object.values(day).filter(Boolean).length === 5).length;
  } catch (e) {}

  const list = [
    ["First Step", "Complete 1 task", done, 1],
    ["Getting Serious", "Complete 10 tasks", done, 10],
    ["Hard Worker", "Complete 50 tasks", done, 50],
    ["Century", "Complete 100 tasks", done, 100],
    ["3 Day Streak", "Study 3 days in a row", streak, 3],
    ["One Week Strong", "Study 7 days in a row", streak, 7],
    ["Unstoppable", "Study 30 days in a row", streak, 30],
    ["Full Namaz Day", "Tick all 5 prayers in a day", namazDays, 1]
  ];

  host.innerHTML = list.map(([name, info, value, goal]) => `
    <div class="glass" style="padding:15px;border-radius:15px;margin-bottom:12px">
      <strong>${value >= goal ? "🏆" : "🔒"} ${name}</strong>
      <p class="page-subtitle">${info} — ${Math.min(value, goal)}/${goal}</p>
      <div class="progress-track" style="margin-top:10px">
        <div class="progress-fill" style="width:${Math.min(100, value / goal * 100)}%"></div>
      </div>
    </div>
  `).join("");
}

(function initExtraPages() {
  createFocusBackupInterface();
  renderFocusAchievements();

  const origShow = window.showFocusPage;
  window.showFocusPage = function (pageId) {
    const result = origShow.apply(this, arguments);
    if (pageId === "achievementsPage") renderFocusAchievements();
    return result;
  };
})();

// ===============================================
// NEW DAY: refresh if the app stays open past midnight
// ===============================================
(function initDayRollover() {
  let lastDay = getToday();
  function check() {
    const today = getToday();
    if (today === lastDay) return;
    if (selectedStudyDate === lastDay) {
      selectedStudyDate = today;
      calendarDate = new Date();
    }
    lastDay = today;
    updateDailyQuote();
    refreshFocusUI();
  }
  setInterval(check, 30000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });
})();

// ===============================================
// ANDROID BACK BUTTON (needs the @capacitor/app plugin)
// ===============================================
(function initAndroidBack() {
  const App = FocusNative.isNative && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
  if (!App) return;
  App.addListener("backButton", () => {
    const modal = getElement("taskModal");
    if (modal && !modal.hidden) closeFocusTaskModal();
    else if (currentFocusPage !== "homePage") goFocusBack();
    else App.exitApp();
  });
})();
