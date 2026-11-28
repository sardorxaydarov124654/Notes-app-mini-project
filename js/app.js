/**
 * app.js
 * UI Controller: Handles DOM rendering, view switching, form validation, and event listeners.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Navigation & View Elements
  const navLinks = document.querySelectorAll('.nav-link');
  const categoryFilterBtns = document.querySelectorAll('.category-filter-btn');
  const views = document.querySelectorAll('.view');
  const sidebar = document.getElementById('sidebar');
  const sidebarOverlay = document.getElementById('sidebar-overlay');
  const menuToggle = document.getElementById('menu-toggle');
  const closeSidebar = document.getElementById('close-sidebar');

  // Dashboard Stats
  const statTotal = document.getElementById('stat-total');
  const statPinned = document.getElementById('stat-pinned');
  const recentNotesGrid = document.getElementById('recent-notes-grid');

  // Notes List Elements
  const notesViewTitle = document.getElementById('notes-view-title');
  const notesViewSubtitle = document.getElementById('notes-view-subtitle');
  const searchInput = document.getElementById('search-input');
  const sortBySelect = document.getElementById('sort-by');
  const notesGrid = document.getElementById('notes-grid');

  // Editor Form Elements
  const noteForm = document.getElementById('note-form');
  const editorHeading = document.getElementById('editor-heading');
  const noteIdInput = document.getElementById('note-id');
  const noteTitleInput = document.getElementById('note-title');
  const noteCategorySelect = document.getElementById('note-category');
  const noteContentInput = document.getElementById('note-content');
  const cancelEditorBtn = document.getElementById('cancel-editor-btn');

  // State
  let currentFilter = 'all'; // 'all' or 'pinned'
  let currentCategory = 'all'; // 'all' or specific category name

  // ================= HELPERS =================
  function formatDate(timestamp) {
    return new Date(timestamp).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }

  function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // ================= NAVIGATION =================
  function switchView(viewName) {
    views.forEach((v) => v.classList.remove('active'));
    document.getElementById(`view-${viewName}`).classList.add('active');
    closeMobileMenu();

    if (viewName === 'dashboard') renderDashboard();
    if (viewName === 'notes') renderNotesList();
  }

  function openMobileMenu() {
    sidebar.classList.add('open');
    sidebarOverlay.classList.add('active');
  }

  function closeMobileMenu() {
    sidebar.classList.remove('open');
    sidebarOverlay.classList.remove('active');
  }

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.forEach((l) => l.classList.remove('active'));
      link.classList.add('active');

      currentFilter = link.dataset.filter || 'all';
      currentCategory = 'all';
      updateCategoryButtonsUI();

      if (currentFilter === 'pinned') {
        notesViewTitle.textContent = 'Pinned Notes';
        notesViewSubtitle.textContent = 'Your important starred notes and reminders.';
      } else {
        notesViewTitle.textContent = 'All Notes';
        notesViewSubtitle.textContent = 'Manage, search, and organize your thoughts.';
      }

      switchView('notes');
    });
  });

  categoryFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentCategory = btn.dataset.category;
      currentFilter = 'all';
      
      navLinks.forEach((l) => l.classList.remove('active'));
      document.querySelector('[data-view="notes"][data-filter="all"]').classList.add('active');
      updateCategoryButtonsUI();

      notesViewTitle.textContent = currentCategory === 'all' ? 'All Notes' : `${currentCategory} Notes`;
      notesViewSubtitle.textContent = `Showing notes filed under ${currentCategory}.`;

      switchView('notes');
    });
  });

  function updateCategoryButtonsUI() {
    categoryFilterBtns.forEach((b) => {
      b.classList.toggle('active', b.dataset.category === currentCategory && currentFilter === 'all');
    });
  }

  menuToggle.addEventListener('click', openMobileMenu);
  closeSidebar.addEventListener('click', closeMobileMenu);
  sidebarOverlay.addEventListener('click', closeMobileMenu);

  document.getElementById('sidebar-new-note-btn').addEventListener('click', () => {
    resetEditor();
    switchView('editor');
  });

  document.getElementById('dash-new-note-btn').addEventListener('click', () => {
    resetEditor();
    switchView('editor');
  });

  document.querySelectorAll('[data-goto="editor"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      resetEditor();
      switchView('editor');
    });
  });

  document.querySelector('[data-action="go-to-all"]').addEventListener('click', () => {
    currentFilter = 'all';
    currentCategory = 'all';
    navLinks.forEach((l) => l.classList.remove('active'));
    document.querySelector('[data-view="notes"][data-filter="all"]').classList.add('active');
    updateCategoryButtonsUI();
    notesViewTitle.textContent = 'All Notes';
    notesViewSubtitle.textContent = 'Manage, search, and organize your thoughts.';
    switchView('notes');
  });

  // ================= RENDERING =================
  function createNoteCardHTML(note) {
    const pinSymbol = note.isPinned ? '★' : '☆';
    const pinClass = note.isPinned ? 'pinned' : '';

    return `
      <article class="note-card" data-id="${note.id}">
        <div>
          <div class="note-card-header">
            <h3 class="note-title">${escapeHTML(note.title)}</h3>
            <button class="pin-btn ${pinClass}" data-action="pin" data-id="${note.id}" title="Toggle Pin">
              ${pinSymbol}
            </button>
          </div>
          <span class="note-category-pill">${escapeHTML(note.category)}</span>
          <p class="note-preview">${escapeHTML(note.content)}</p>
        </div>
        <div class="note-card-footer">
          <span>${formatDate(note.updatedAt)}</span>
          <div class="note-actions">
            <button class="action-icon-btn" data-action="edit" data-id="${note.id}">Edit</button>
            <button class="action-icon-btn delete" data-action="delete" data-id="${note.id}">Delete</button>
          </div>
        </div>
      </article>
    `;
  }

  function renderDashboard() {
    const stats = NotesManager.getStats();
    statTotal.textContent = stats.total;
    statPinned.textContent = stats.pinned;

    const recentNotes = NotesManager.query({ sortBy: 'date-desc' }).slice(0, 4);
    if (recentNotes.length === 0) {
      recentNotesGrid.innerHTML = `<p class="empty-state">No notes found. Create your first note!</p>`;
    } else {
      recentNotesGrid.innerHTML = recentNotes.map(createNoteCardHTML).join('');
    }
  }

  function renderNotesList() {
    const results = NotesManager.query({
      search: searchInput.value,
      category: currentCategory,
      filter: currentFilter,
      sortBy: sortBySelect.value
    });

    if (results.length === 0) {
      notesGrid.innerHTML = `<p class="empty-state">No notes match your criteria.</p>`;
      return;
    }

    notesGrid.innerHTML = results.map(createNoteCardHTML).join('');
  }

  // ================= FORM & EDITOR =================
  function clearErrors() {
    document.querySelectorAll('.error-msg').forEach((el) => (el.textContent = ''));
  }

  function resetEditor() {
    noteForm.reset();
    clearErrors();
    noteIdInput.value = '';
    editorHeading.textContent = 'Create Note';
  }

  function startEditNote(id) {
    const note = NotesManager.getById(id);
    if (!note) return;

    clearErrors();
    noteIdInput.value = note.id;
    noteTitleInput.value = note.title;
    noteCategorySelect.value = note.category;
    noteContentInput.value = note.content;
    editorHeading.textContent = 'Edit Note';

    switchView('editor');
  }

  function validateForm() {
    clearErrors();
    let isValid = true;

    if (!noteTitleInput.value.trim()) {
      document.getElementById('error-title').textContent = 'Please enter a note title.';
      isValid = false;
    }

    if (!noteContentInput.value.trim()) {
      document.getElementById('error-content').textContent = 'Note content cannot be empty.';
      isValid = false;
    }

    return isValid;
  }

  noteForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const payload = {
      title: noteTitleInput.value,
      content: noteContentInput.value,
      category: noteCategorySelect.value
    };

    const existingId = noteIdInput.value;
    if (existingId) {
      NotesManager.update(existingId, payload);
    } else {
      NotesManager.create(payload);
    }

    resetEditor();
    switchView('dashboard');
  });

  cancelEditorBtn.addEventListener('click', () => {
    resetEditor();
    switchView('dashboard');
  });

  // Event Delegation for Note Cards (Edit, Delete, Pin)
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;

    const { action, id } = btn.dataset;
    if (action === 'edit') {
      startEditNote(id);
    } else if (action === 'delete') {
      if (confirm('Are you sure you want to delete this note?')) {
        NotesManager.remove(id);
        renderDashboard();
        if (document.getElementById('view-notes').classList.contains('active')) {
          renderNotesList();
        }
      }
    } else if (action === 'pin') {
      NotesManager.togglePin(id);
      renderDashboard();
      if (document.getElementById('view-notes').classList.contains('active')) {
        renderNotesList();
      }
    }
  });

  // Search & Sort Listeners
  searchInput.addEventListener('input', renderNotesList);
  sortBySelect.addEventListener('change', renderNotesList);

  // Initial App Load
  renderDashboard();
});