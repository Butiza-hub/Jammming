// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import MusicApi from '../../util/MusicApi';

vi.mock('../../util/MusicApi', () => ({
  default: { search: vi.fn() },
}));

const track = (id, name) => ({
  id,
  name,
  artist: 'Some Artist',
  album: 'Some Album',
  uri: `uri:${id}`,
  previewUrl: `https://example.com/${id}.m4a`,
});

beforeEach(() => {
  localStorage.clear();
  MusicApi.search.mockReset();
  // jsdom has no matchMedia, and App's rotation handling may call it.
  window.matchMedia = vi.fn().mockReturnValue({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
  });
  // jsdom cannot play audio, so we control what play() does in each test.
  vi.spyOn(window.HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

async function searchFor(user, tracks) {
  MusicApi.search.mockResolvedValue(tracks);
  render(<App />);
  await user.type(screen.getByRole('textbox', { name: /search/i }), 'Thriller{Enter}');
  await screen.findAllByRole('button', { name: '▶' });
}

describe('App preview playback', () => {
  it('shows the play button again when a preview cannot be played', async () => {
    const user = userEvent.setup();
    vi.spyOn(window.HTMLMediaElement.prototype, 'play').mockImplementation(() =>
      Promise.reject(new Error('The media could not be loaded'))
    );
    await searchFor(user, [track('1', 'Thriller')]);

    await user.click(screen.getByRole('button', { name: '▶' }));
    await act(async () => {});

    expect(screen.queryByRole('button', { name: '⏸' })).toBeNull();
    expect(screen.queryByRole('button', { name: '▶' })).not.toBeNull();
  });

  it('shows the pause button while a preview plays', async () => {
    const user = userEvent.setup();
    vi.spyOn(window.HTMLMediaElement.prototype, 'play').mockImplementation(() =>
      Promise.resolve()
    );
    await searchFor(user, [track('1', 'Thriller')]);

    await user.click(screen.getByRole('button', { name: '▶' }));
    await act(async () => {});

    expect(screen.queryByRole('button', { name: '⏸' })).not.toBeNull();
  });

  it('keeps the new track playing when the previous track is cancelled', async () => {
    const user = userEvent.setup();
    let cancelFirst;
    const firstPlay = new Promise((_, reject) => {
      cancelFirst = reject;
    });
    vi.spyOn(window.HTMLMediaElement.prototype, 'play')
      .mockImplementationOnce(() => firstPlay)
      .mockImplementationOnce(() => Promise.resolve());
    await searchFor(user, [track('1', 'Thriller'), track('2', 'Beat It')]);

    // Start the first track, then switch to the second while it is loading.
    await user.click(screen.getAllByRole('button', { name: '▶' })[0]);
    await user.click(screen.getAllByRole('button', { name: '▶' })[0]);

    // The browser cancels the first track's play() when the second starts.
    await act(async () => {
      cancelFirst(Object.assign(new Error('interrupted'), { name: 'AbortError' }));
    });

    expect(screen.getAllByRole('button', { name: '⏸' })).toHaveLength(1);
    expect(screen.getAllByRole('button', { name: '▶' })).toHaveLength(1);
  });
});