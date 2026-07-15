const STORAGE_KEY = "focus-board-tasks";

const form = document.querySelector("#taskForm");
const input = document.querySelector("#taskInput");
const list = document.querySelector("#taskList");
const emptyState = document.querySelector("#emptyState");
const totalCount = document.querySelector("#totalCount");
const openCount = document.querySelector("#openCount");
const doneCount = document.querySelector("#doneCount");
const clearDoneButton = document.querySelector("#clearDone");
const filterButtons = document.querySelectorAll(".filter-button");
const weekday = document.querySelector("#weekday");
const dateLabel = document.querySelector("#dateLabel");

let tasks = loadTasks();
let activeFilter = "all";

function loadTasks() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function formatDate(value) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric"
  }).format(value);
}

function setToday() {
  const now = new Date();
  weekday.textContent = new Intl.DateTimeFormat("en", { weekday: "long" }).format(now);
  dateLabel.textContent = formatDate(now);
}

function getVisibleTasks() {
  if (activeFilter === "open") {
    return tasks.filter((task) => !task.done);
  }

  if (activeFilter === "done") {
    return tasks.filter((task) => task.done);
  }

  return tasks;
}

function updateSummary() {
  const done = tasks.filter((task) => task.done).length;
  const open = tasks.length - done;

  totalCount.textContent = tasks.length;
  openCount.textContent = open;
  doneCount.textContent = done;
  clearDoneButton.disabled = done === 0;
}

function renderTasks() {
  const visibleTasks = getVisibleTasks();
  list.innerHTML = "";
  emptyState.hidden = visibleTasks.length > 0;

  visibleTasks.forEach((task) => {
    const item = document.createElement("li");
    item.className = `task-item${task.done ? " done" : ""}`;
    item.dataset.id = task.id;

    const checkButton = document.createElement("button");
    checkButton.className = "check-button";
    checkButton.type = "button";
    checkButton.ariaLabel = task.done ? "Mark as open" : "Mark as done";
    checkButton.textContent = "✓";

    const content = document.createElement("div");
    const title = document.createElement("span");
    title.className = "task-title";
    title.textContent = task.title;

    const meta = document.createElement("span");
    meta.className = "task-meta";
    meta.textContent = `Added ${formatDate(new Date(task.createdAt))}`;

    content.append(title, meta);

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.ariaLabel = "Delete task";
    deleteButton.textContent = "×";

    item.append(checkButton, content, deleteButton);
    list.append(item);
  });

  updateSummary();
}

function addTask(title) {
  tasks.unshift({
    id: crypto.randomUUID(),
    title,
    done: false,
    createdAt: new Date().toISOString()
  });
  saveTasks();
  renderTasks();
}

function toggleTask(id) {
  tasks = tasks.map((task) => task.id === id ? { ...task, done: !task.done } : task);
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  renderTasks();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = input.value.trim();

  if (!title) {
    return;
  }

  addTask(title);
  input.value = "";
  input.focus();
});

list.addEventListener("click", (event) => {
  const item = event.target.closest(".task-item");

  if (!item) {
    return;
  }

  if (event.target.closest(".check-button")) {
    toggleTask(item.dataset.id);
  }

  if (event.target.closest(".delete-button")) {
    deleteTask(item.dataset.id);
  }
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;

    filterButtons.forEach((filterButton) => {
      const isActive = filterButton === button;
      filterButton.classList.toggle("active", isActive);
      filterButton.setAttribute("aria-selected", String(isActive));
    });

    renderTasks();
  });
});

clearDoneButton.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.done);
  saveTasks();
  renderTasks();
});

setToday();
renderTasks();
