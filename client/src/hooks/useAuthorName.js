import { useState } from 'react';

const STORAGE_KEY = 'incident-desk:author';

// Reading or writing localStorage throws when the browser blocks site data.
// The name is only a convenience, so the page carries on without it.
function readStoredName() {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

function storeName(name) {
  try {
    localStorage.setItem(STORAGE_KEY, name);
  } catch {
    // Nothing to do: the name still works until the page is closed.
  }
}

/** Remembers the user's name in this browser, so they type it only once. */
export function useAuthorName() {
  const [author, setAuthor] = useState(readStoredName);

  const saveAuthor = (name) => {
    setAuthor(name);
    storeName(name);
  };

  return [author, saveAuthor];
}
