export const DEFAULT_PLAYLIST_NAME = 'New Playlist';

const CURRENT_KEY = 'currentPlaylist';
const SAVED_KEY = 'savedPlaylists';

function defaultPlaylist() {
  return { name: DEFAULT_PLAYLIST_NAME, tracks: [] };
}

function isTrack(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    typeof value.id === 'string' &&
    typeof value.name === 'string'
  );
}

// Reads and parses a stored value. Returns null when nothing is stored,
// when storage is blocked, or when the JSON is corrupted.
function readJson(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? null : JSON.parse(raw);
  } catch {
    return null;
  }
}

export function loadCurrentPlaylist() {
  const stored = readJson(CURRENT_KEY);

  const isValid =
    stored !== null &&
    typeof stored === 'object' &&
    typeof stored.name === 'string' &&
    Array.isArray(stored.tracks) &&
    stored.tracks.every(isTrack);

  if (!isValid) {
    return defaultPlaylist();
  }

  // Clicking into the name box clears it, and a reload at that moment can
  // save an empty name. An empty name is treated as the default.
  const name = stored.name.trim() === '' ? DEFAULT_PLAYLIST_NAME : stored.name;

  return { name, tracks: stored.tracks };
}

export function saveCurrentPlaylist({ name, tracks }) {
  try {
    localStorage.setItem(CURRENT_KEY, JSON.stringify({ name, tracks }));
  } catch {
    // Storage can be full or blocked (for example in private browsing).
    // The playlist still works for this visit, it just won't survive a reload.
  }
}

export function loadSavedPlaylists() {
  const stored = readJson(SAVED_KEY);
  return Array.isArray(stored) ? stored : [];
}