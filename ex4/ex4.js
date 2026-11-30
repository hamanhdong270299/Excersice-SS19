(() => {
  const STORAGE_KEY = 'ex4-todos';
  const form = document.getElementById('todo-form');
  const input = document.getElementById('todo-input');
  const list = document.getElementById('todo-list');
  const count = document.getElementById('task-count');
  const clearButton = document.getElementById('clear-button');

  function loadTodos() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(saved) ? saved.filter(item => item && typeof item.text === 'string').map(item => ({
        id: String(item.id || `${Date.now()}-${Math.random()}`),
        text: item.text,
        completed: Boolean(item.completed)
      })) : [];
    } catch {
      return [];
    }
  }

  let todos = loadTodos();

  function saveTodos() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch (error) {
      console.error('Unable to save todos to local storage.', error);
    }
  }

  function makeIcon() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.innerHTML = '<path d="M6 7h12l-.9 14H6.9L6 7zm2-4h8l1 2h4v2H3V5h4l1-2z"/>';
    return svg;
  }

  function startEditing(todo, textElement) {
    const editor = document.createElement('input');
    editor.className = 'edit-input';
    editor.type = 'text';
    editor.maxLength = 200;
    editor.value = todo.text;
    textElement.replaceChildren(editor);
    editor.focus();
    editor.select();

    let finished = false;
    const finish = (save) => {
      if (finished) return;
      finished = true;
      const nextText = editor.value.trim();
      if (save && nextText) {
        todo.text = nextText;
        saveTodos();
      }
      render();
    };
    editor.addEventListener('keydown', event => {
      if (event.key === 'Enter') { event.preventDefault(); finish(true); }
      if (event.key === 'Escape') finish(false);
    });
    editor.addEventListener('blur', () => finish(true));
  }

  function render() {
    list.replaceChildren();
    todos.forEach(todo => {
      const row = document.createElement('li');
      row.className = 'todo-item';

      const text = document.createElement('span');
      text.className = `todo-text${todo.completed ? ' is-completed' : ''}`;
      text.textContent = todo.text;
      text.tabIndex = 0;
      text.title = 'Click to mark complete; double-click to edit';
      text.addEventListener('click', () => {
        todo.completed = !todo.completed;
        saveTodos();
        render();
      });
      text.addEventListener('dblclick', event => {
        event.stopPropagation();
        startEditing(todo, text);
      });
      text.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          todo.completed = !todo.completed;
          saveTodos();
          render();
        }
        if (event.key === 'F2') startEditing(todo, text);
      });

      const remove = document.createElement('button');
      remove.className = 'delete-button';
      remove.type = 'button';
      remove.title = `Delete ${todo.text}`;
      remove.append(makeIcon());
      remove.addEventListener('click', () => {
        todos = todos.filter(item => item.id !== todo.id);
        saveTodos();
        render();
      });

      row.append(text, remove);
      list.append(row);
    });

    const pending = todos.filter(todo => !todo.completed).length;
    count.textContent = `You have ${pending} pending ${pending === 1 ? 'task' : 'tasks'}`;
    clearButton.disabled = todos.length === 0;
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) { input.focus(); return; }
    todos.push({ id: `${Date.now()}-${Math.random().toString(16).slice(2)}`, text, completed: false });
    saveTodos();
    render();
    input.value = '';
    input.focus();
  });

  clearButton.addEventListener('click', () => {
    if (!todos.length) return;
    todos = [];
    saveTodos();
    render();
  });

  render();
})();
