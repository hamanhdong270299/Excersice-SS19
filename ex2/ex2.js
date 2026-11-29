const STORAGE_KEY = 'tasks';
const initialTasks = [
  { id: 1, content: 'Learn Javascript Session 01', dueDate: '2023-04-17', status: 'Pending', assignedTo: 'Anh Bách' },
  { id: 2, content: 'Learn Javascript Session 2', dueDate: '2023-04-17', status: 'Pending', assignedTo: 'Lâm' },
  { id: 3, content: 'Learn CSS Session 1', dueDate: '2023-04-17', status: 'Pending', assignedTo: 'Hiếu Ci ớt ớt' },
];

const form = document.querySelector('#task-form');
const contentInput = document.querySelector('#content');
const dueDateInput = document.querySelector('#due-date');
const statusInput = document.querySelector('#status');
const assignedToInput = document.querySelector('#assigned-to');
const taskList = document.querySelector('#task-list');
const emptyState = document.querySelector('#empty-state');
const formMessage = document.querySelector('#form-message');
const submitButton = document.querySelector('#submit-button');
const cancelEditButton = document.querySelector('#cancel-edit');

function loadTasks() {
  const storedTasks = localStorage.getItem(STORAGE_KEY);
  if (storedTasks === null) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initialTasks));
    return [...initialTasks];
  }

  try {
    const parsedTasks = JSON.parse(storedTasks);
    return Array.isArray(parsedTasks) ? parsedTasks : [...initialTasks];
  } catch {
    return [...initialTasks];
  }
}

let tasks = loadTasks();
let editingTaskId = null;

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function addCell(row, value) {
  const cell = document.createElement('td');
  cell.textContent = value;
  row.append(cell);
}

function addActionButton(row, action, label, taskId) {
  const cell = document.createElement('td');
  cell.className = 'action-cell';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'row-action';
  button.dataset.action = action;
  button.dataset.id = String(taskId);
  button.textContent = label;
  cell.append(button);
  row.append(cell);
}

function renderTasks() {
  taskList.replaceChildren();
  emptyState.hidden = tasks.length > 0;

  tasks.forEach((task, index) => {
    const row = document.createElement('tr');
    addCell(row, String(index + 1));
    addCell(row, task.content);
    addCell(row, task.dueDate);
    addCell(row, task.status);
    addCell(row, task.assignedTo);
    addActionButton(row, 'edit', 'Sửa', task.id);
    addActionButton(row, 'delete', 'Xóa', task.id);
    taskList.append(row);
  });
}

function resetForm() {
  form.reset();
  editingTaskId = null;
  submitButton.textContent = 'Submit';
  cancelEditButton.hidden = true;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  formMessage.textContent = '';

  const taskData = {
    content: contentInput.value.trim(),
    dueDate: dueDateInput.value,
    status: statusInput.value,
    assignedTo: assignedToInput.value.trim(),
  };

  if (editingTaskId !== null) {
    tasks = tasks.map((task) => task.id === editingTaskId ? { ...task, ...taskData } : task);
    formMessage.textContent = 'Task updated.';
  } else {
    const nextId = tasks.reduce((maxId, task) => Math.max(maxId, Number(task.id) || 0), 0) + 1;
    tasks.push({ id: nextId, ...taskData });
    formMessage.textContent = 'Task added.';
  }

  saveTasks();
  renderTasks();
  resetForm();
});

taskList.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const taskId = Number(button.dataset.id);
  const task = tasks.find((item) => item.id === taskId);
  if (!task) return;

  if (button.dataset.action === 'edit') {
    editingTaskId = task.id;
    contentInput.value = task.content;
    dueDateInput.value = task.dueDate;
    statusInput.value = task.status;
    assignedToInput.value = task.assignedTo;
    submitButton.textContent = 'Update';
    cancelEditButton.hidden = false;
    formMessage.textContent = '';
    contentInput.focus();
    return;
  }

  tasks = tasks.filter((item) => item.id !== taskId);
  saveTasks();
  renderTasks();
  if (editingTaskId === taskId) resetForm();
  formMessage.textContent = 'Task deleted.';
});

cancelEditButton.addEventListener('click', () => {
  resetForm();
  formMessage.textContent = '';
});

renderTasks();
