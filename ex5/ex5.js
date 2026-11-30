(() => {
  const STORAGE_KEY = 'ex5-bookmarks';
  const list = document.getElementById('bookmark-list');
  const backdrop = document.getElementById('modal-backdrop');
  const form = document.getElementById('bookmark-form');
  const nameInput = document.getElementById('website-name');
  const urlInput = document.getElementById('website-url');

  const starterBookmarks = [
    { id: 'google', name: 'Google - Search Engine', url: 'https://www.google.com/' },
    { id: 'youtube', name: 'YouTube - Video Sharing', url: 'https://www.youtube.com/' }
  ];

  function readBookmarks() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === null) return starterBookmarks;
      const data = JSON.parse(stored);
      if (!Array.isArray(data)) return [];
      return data.filter(item => item && typeof item.name === 'string' && typeof item.url === 'string')
        .map(item => ({ id: String(item.id || `${Date.now()}-${Math.random()}`), name: item.name, url: item.url }));
    } catch {
      return [];
    }
  }

  let bookmarks = readBookmarks();

  function saveBookmarks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
    } catch (error) {
      console.error('Could not save bookmarks to Local Storage.', error);
    }
  }

  function faviconFor(url) {
    try {
      const host = new URL(url).hostname;
      return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=32`;
    } catch {
      return '';
    }
  }

  function render() {
    list.replaceChildren();

    bookmarks.forEach(bookmark => {
      const card = document.createElement('div');
      card.className = 'bookmark-card';
      const link = document.createElement('a');
      link.className = 'bookmark-link';
      link.href = bookmark.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.title = `Open ${bookmark.name}`;

      const favicon = document.createElement('img');
      favicon.className = 'bookmark-favicon';
      favicon.src = faviconFor(bookmark.url);
      favicon.alt = '';
      favicon.addEventListener('error', () => {
        const letter = document.createElement('span');
        letter.className = 'bookmark-letter';
        letter.textContent = bookmark.name.charAt(0).toUpperCase();
        favicon.replaceWith(letter);
      }, { once: true });

      const title = document.createElement('span');
      title.textContent = bookmark.name;

      const remove = document.createElement('button');
      remove.className = 'delete-bookmark';
      remove.type = 'button';
      remove.textContent = '×';
      remove.title = `Delete ${bookmark.name}`;
      remove.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        bookmarks = bookmarks.filter(item => item.id !== bookmark.id);
        saveBookmarks();
        render();
      });

      link.append(favicon, title);
      card.append(link, remove);
      list.append(card);
    });
  }

  function openModal() {
    backdrop.classList.remove('is-hidden');
    nameInput.focus();
  }

  function closeModal() {
    backdrop.classList.add('is-hidden');
  }

  document.getElementById('open-modal').addEventListener('click', openModal);
  document.getElementById('close-modal').addEventListener('click', closeModal);
  backdrop.addEventListener('click', event => {
    if (event.target === backdrop) closeModal();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeModal();
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    const name = nameInput.value.trim();
    const rawUrl = urlInput.value.trim();
    if (!name || !rawUrl) return;

    let parsedUrl;
    try {
      parsedUrl = new URL(rawUrl);
    } catch {
      urlInput.setCustomValidity('Enter a valid website URL.');
      urlInput.reportValidity();
      return;
    }
    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      urlInput.setCustomValidity('Website URL must start with http:// or https://.');
      urlInput.reportValidity();
      return;
    }

    bookmarks.push({ id: `${Date.now()}-${Math.random().toString(16).slice(2)}`, name, url: parsedUrl.href });
    saveBookmarks();
    render();
    form.reset();
    closeModal();
  });
  urlInput.addEventListener('input', () => urlInput.setCustomValidity(''));

  render();
})();
