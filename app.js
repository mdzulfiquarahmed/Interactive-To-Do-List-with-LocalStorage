const STORAGE_KEY = "interncircle-todo-tasks-v1";
const STORAGE_MESSAGE = "Tasks are saved in this browser.";

const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");
const inputMessage = document.querySelector("#input-message");
const list = document.querySelector("#task-list");
const filters = document.querySelector("#filters");
const clearCompleted = document.querySelector("#clear-completed");
const remainingCount = document.querySelector("#remaining-count");
const completionCount = document.querySelector("#completion-count");
const progress = document.querySelector("#completion-progress");
const emptyState = document.querySelector("#empty-state");
const emptyTitle = document.querySelector("#empty-title");
const emptyDescription = document.querySelector("#empty-description");
const storageNote = document.querySelector("#storage-note");

let activeFilter = "all";
let tasks = load();

function showStorageMessage(message, isWarning = false) {
  storageNote.textContent = message;
  storageNote.dataset.state = isWarning ? "warning" : "ready";
}

function load() {
  let saved;
  try {
    saved = localStorage.getItem(STORAGE_KEY);
  } catch {
    showStorageMessage("Browser storage is unavailable. Changes last until you leave this page.", true);
    return [];
  }

  if (saved === null) return [];

  try {
    const records = JSON.parse(saved);
    if (!Array.isArray(records)) throw new Error("Tasks must be stored as an array.");

    const ids = new Set();
    const restored = [];
    for (const record of records) {
      if (!record || !Number.isSafeInteger(record.id) || record.id <= 0 || ids.has(record.id)) continue;
      if (typeof record.text !== "string" || !record.text.trim() || typeof record.done !== "boolean") continue;
      ids.add(record.id);
      restored.push({ id: record.id, text: record.text, done: record.done });
    }

    if (restored.length !== records.length) {
      showStorageMessage("Some saved entries could not be restored. Valid tasks are shown above.", true);
    }
    return restored;
  } catch {
    showStorageMessage("Saved tasks could not be read. You can start a new list.", true);
    return [];
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    showStorageMessage(STORAGE_MESSAGE);
  } catch {
    showStorageMessage("Tasks could not be saved. Changes last until you leave this page.", true);
  }
}

function nextTaskId() {
  let id = Date.now();
  while (tasks.some((task) => task.id === id)) id += 1;
  return id;
}

function createTaskRow(task) {
  const row = document.createElement("li");
  row.className = "task-row";
  row.dataset.id = String(task.id);

  const label = document.createElement("label");
  label.className = "task-label";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = task.done;
  checkbox.dataset.action = "toggle";

  const text = document.createElement("span");
  text.className = "task-text";
  text.textContent = task.text;
  label.append(checkbox, text);

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "delete-button";
  deleteButton.dataset.action = "delete";
  deleteButton.textContent = "Delete";
  deleteButton.setAttribute("aria-label", `Delete ${task.text}`);

  row.append(label, deleteButton);
  return row;
}

function render() {
  // Restore focus after replacing rows so keyboard users can keep working.
  const previousControl = document.activeElement;
  const previousRow = previousControl.closest("#task-list > li");
  const previousIndex = previousRow ? Array.from(list.children).indexOf(previousRow) : -1;
  const completed = tasks.filter((task) => task.done).length;
  const remaining = tasks.length - completed;
  remainingCount.textContent = `${remaining} ${remaining === 1 ? "task" : "tasks"} left`;
  completionCount.textContent = `${completed} of ${tasks.length} completed`;
  progress.max = Math.max(1, tasks.length);
  progress.value = completed;

  const visibleTasks = tasks.filter((task) => {
    if (activeFilter === "active") return !task.done;
    if (activeFilter === "done") return task.done;
    return true;
  });

  list.replaceChildren(...visibleTasks.map(createTaskRow));
  clearCompleted.disabled = completed === 0;
  const selectedFilter = filters.querySelector(`[data-filter="${activeFilter}"]`);
  filters.querySelectorAll("button").forEach((button) => {
    button.setAttribute("aria-pressed", String(button === selectedFilter));
  });

  emptyState.hidden = visibleTasks.length > 0;
  if (!emptyState.hidden) {
    const emptyCopy = {
      all: ["No tasks yet", "Add your first task using the field above."],
      active: ["No active tasks", "All your tasks are complete, or your list is empty."],
      done: ["No completed tasks", "Check a task to move it into Done."],
    };
    const [title, description] = emptyCopy[activeFilter];
    emptyTitle.textContent = title;
    emptyDescription.textContent = description;
  }

  if (previousRow) {
    const sameRow = list.querySelector(`[data-id="${previousRow.dataset.id}"]`);
    const neighbour = list.children[Math.min(previousIndex, list.children.length - 1)];
    const control = (sameRow || neighbour)?.querySelector(`[data-action="${previousControl.dataset.action}"]`);
    (control || selectedFilter).focus();
  }
}

function clearInputMessage() {
  input.removeAttribute("aria-invalid");
  inputMessage.hidden = true;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) {
    input.setAttribute("aria-invalid", "true");
    inputMessage.textContent = "Enter a task before adding it.";
    inputMessage.hidden = false;
    input.focus();
    return;
  }

  tasks.push({ id: nextTaskId(), text, done: false });
  // Show the added task even when the user was looking at completed tasks.
  if (activeFilter === "done") activeFilter = "active";
  input.value = "";
  clearInputMessage();
  save();
  render();
  input.focus();
});

input.addEventListener("input", clearInputMessage);

// One delegated click listener handles checkboxes and Delete buttons on every row.
list.addEventListener("click", (event) => {
  const control = event.target.closest("[data-action]");
  if (!control) return;
  const id = Number(control.closest("li").dataset.id);
  const taskIndex = tasks.findIndex((task) => task.id === id);
  if (taskIndex === -1) return;

  if (control.dataset.action === "toggle") tasks[taskIndex].done = control.checked;
  if (control.dataset.action === "delete") tasks.splice(taskIndex, 1);
  save();
  render();
});

filters.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-filter]");
  if (!button) return;
  activeFilter = button.dataset.filter;
  render();
});

clearCompleted.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.done);
  save();
  render();
  filters.querySelector(`[data-filter="${activeFilter}"]`).focus();
});

// Keep another open tab on the same URL in step with the latest saved list.
window.addEventListener("storage", (event) => {
  if (event.key !== STORAGE_KEY && event.key !== null) return;
  showStorageMessage(STORAGE_MESSAGE);
  tasks = load();
  render();
});

render();
