/**
 * notes.js
 * Core business logic: CRUD operations, pinning, search, filtering, and sorting.
 */

const NotesManager = (() => {
  let notes = StorageService.getNotes();

  /**
   * Generate a unique ID for each note.
   */
  function generateId() {
    return 'note_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
  }

  function getAll() {
    return [...notes];
  }

  function getById(id) {
    return notes.find((note) => note.id === id) || null;
  }

  /**
   * Create a new note and persist it.
   */
  function create(data) {
    const now = Date.now();
    const newNote = {
      id: generateId(),
      title: data.title.trim(),
      content: data.content.trim(),
      category: data.category || 'Personal',
      isPinned: false,
      createdAt: now,
      updatedAt: now
    };

    notes.unshift(newNote);
    StorageService.saveNotes(notes);
    return newNote;
  }

  /**
   * Update an existing note by ID.
   */
  function update(id, updatedData) {
    const index = notes.findIndex((note) => note.id === id);
    if (index === -1) return null;

    notes[index] = {
      ...notes[index],
      title: updatedData.title.trim(),
      content: updatedData.content.trim(),
      category: updatedData.category || notes[index].category,
      updatedAt: Date.now()
    };

    StorageService.saveNotes(notes);
    return notes[index];
  }

  /**
   * Delete a note by ID.
   */
  function remove(id) {
    notes = notes.filter((note) => note.id !== id);
    StorageService.saveNotes(notes);
  }

  /**
   * Toggle pinned status of a note.
   */
  function togglePin(id) {
    const note = notes.find((n) => n.id === id);
    if (note) {
      note.isPinned = !note.isPinned;
      StorageService.saveNotes(notes);
    }
    return note;
  }

  /**
   * Get overall stats for the dashboard.
   */
  function getStats() {
    const total = notes.length;
    const pinned = notes.filter((n) => n.isPinned).length;
    return { total, pinned };
  }

  /**
   * Query notes with search, category filtering, pin filtering, and sorting.
   */
  function query({ search = '', category = 'all', filter = 'all', sortBy = 'date-desc' } = {}) {
    const term = search.trim().toLowerCase();

    let result = notes.filter((note) => {
      const matchesSearch = !term || note.title.toLowerCase().includes(term) || note.content.toLowerCase().includes(term);
      const matchesCategory = category === 'all' || note.category === category;
      
      let matchesFilter = true;
      if (filter === 'pinned') {
        matchesFilter = note.isPinned;
      }

      return matchesSearch && matchesCategory && matchesFilter;
    });

    result.sort((a, b) => {
      switch (sortBy) {
        case 'date-asc':
          return a.createdAt - b.createdAt;
        case 'updated-desc':
          return b.updatedAt - a.updatedAt;
        case 'title-asc':
          return a.title.localeCompare(b.title);
        case 'date-desc':
        default:
          return b.createdAt - a.createdAt;
      }
    });

    // Keep pinned notes at the top for convenience
    result.sort((a, b) => (b.isPinned === a.isPinned ? 0 : b.isPinned ? 1 : -1));

    return result;
  }

  return {
    getAll,
    getById,
    create,
    update,
    remove,
    togglePin,
    getStats,
    query
  };
})();