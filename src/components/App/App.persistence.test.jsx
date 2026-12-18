// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

vi.mock('../../util/MusicApi', () => ({
  default: { search: vi.fn() },
}));

const track = (id, name) => ({
  id,
  name,
  artist: 'Some Artist',
  album: 'Some Album',
  uri: `uri:${id}`,
  previewUrl: null,
});

// The playlist name is probably an input, but fall back to plain text.
function findName(name) {
  return screen.queryByDisplayValue(name) ?? screen.queryByText(name);
}

beforeEach(() => {
  localStorage.clear();
  // jsdom has no matchMedia, and App's rotation handling may call it.
  window.matchMedia = vi.fn().mockReturnValue({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
  });
});

afterEach(() => {
  cleanup();
});

describe('App playlist persistence', () => {
  it('restores an unsaved playlist after a reload', () => {
    localStorage.setItem(
      'currentPlaylist',
      JSON.stringify({ name: 'Road trip', tracks: [track('1', 'Thriller')] })
    );

    render(<App />);

    expect(findName('Road trip')).not.toBeNull();
    expect(screen.queryByText(/Thriller/)).not.toBeNull();
  });

  it('starts with the defaults when stored data is corrupted', () => {
    localStorage.setItem('currentPlaylist', '{not json');
    localStorage.setItem('savedPlaylists', '{oops');

    render(<App />);

    expect(findName('New Playlist')).not.toBeNull();
  });

  it('writes playlist changes to storage as they happen', async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      'currentPlaylist',
      JSON.stringify({ name: 'Road trip', tracks: [track('1', 'Thriller')] })
    );

    render(<App />);
    await user.type(screen.getByDisplayValue('Road trip'), ' 2');

    const stored = JSON.parse(localStorage.getItem('currentPlaylist'));
    expect(stored.name).toBe('Road trip 2');
    expect(stored.tracks).toHaveLength(1);
  });

  it('clears the stored unsaved playlist when it is saved', async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      'currentPlaylist',
      JSON.stringify({ name: 'Road trip', tracks: [track('1', 'Thriller')] })
    );

    render(<App />);
    await user.click(screen.getByRole('button', { name: /save playlist/i }));

    expect(JSON.parse(localStorage.getItem('currentPlaylist'))).toEqual({
      name: 'New Playlist',
      tracks: [],
    });
    const saved = JSON.parse(localStorage.getItem('savedPlaylists'));
    expect(saved).toHaveLength(1);
    expect(saved[0].name).toBe('Road trip');
  });
});