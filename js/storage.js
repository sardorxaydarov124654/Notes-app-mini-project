/**
 * storage.js
 * Handles reading and writing notes data to browser LocalStorage.
 */

const StorageService = (() => {
  const STORAGE_KEY = 'notely_notes_v1';

  /**
   * Retrieve all notes from LocalStorage.
   * @returns {Array<Object>}
   */
  function getNotes() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (error) {
      console.error('Failed to retrieve notes from LocalStorage:', error);
      return [];
    }
  }

  /**
   * Save the full notes array to LocalStorage.
   * @param {Array<Object>} notes
   */
  function saveNotes(notes) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    } catch (error) {
      console.error('Failed to save notes to LocalStorage:', error);
    }
  }

  return {
    getNotes,
    saveNotes
  };
})();