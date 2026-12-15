// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import MusicApi from '../../util/MusicApi';

vi.mock('../../util/MusicApi', () => ({
  default: { search: vi.fn() },
}));

// A promise we can settle by hand, to control when a "response" arrives.
function deferred() {
  let resolve;
  const promise = new Promise((res) => {
    resolve = res;
  });
  return { promise, resolve };
}

const track = (id, name) => ({
  id,
  name,
  artist: 'Some Artist',
  album: 'Some Album',
  uri: `uri:${id}`,
  previewUrl: null,
});

beforeEach(() => {
  MusicApi.search.mockReset();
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

describe('App search', () => {
  it('ignores a slow earlier search that finishes after a newer one', async () => {
    const user = userEvent.setup();
    const slow = deferred();
    const fast = deferred();
    MusicApi.search
      .mockReturnValueOnce(slow.promise)
      .mockReturnValueOnce(fast.promise);

    render(<App />);
    const box = screen.getByRole('textbox', { name: /search/i });

    await user.type(box, 'Thriller{Enter}');
    await user.clear(box);
    await user.type(box, 'Purple Rain{Enter}');

    await act(async () => {
      fast.resolve([track('2', 'Purple Rain')]);
    });
    await act(async () => {
      slow.resolve([track('1', 'Thriller')]);
    });

    expect(screen.queryByText(/Purple Rain/)).not.toBeNull();
    expect(screen.queryByText(/Thriller/)).toBeNull();
  });

  it('ignores results that arrive after Refresh was clicked', async () => {
    const user = userEvent.setup();
    const pending = deferred();
    MusicApi.search.mockReturnValueOnce(pending.promise);

    render(<App />);
    const box = screen.getByRole('textbox', { name: /search/i });

    await user.type(box, 'Thriller{Enter}');
    await user.click(screen.getByRole('button', { name: /refresh/i }));

    await act(async () => {
      pending.resolve([track('1', 'Thriller')]);
    });

    expect(screen.queryByText(/Thriller/)).toBeNull();
  });

  it('shows a searching message while a search is loading', async () => {
    const user = userEvent.setup();
    const pending = deferred();
    MusicApi.search.mockReturnValueOnce(pending.promise);

    render(<App />);
    await user.type(screen.getByRole('textbox', { name: /search/i }), 'Thriller{Enter}');

    expect(screen.queryByText('Searching for "Thriller"…')).not.toBeNull();
  });

  it('removes the searching message when results arrive', async () => {
    const user = userEvent.setup();
    const pending = deferred();
    MusicApi.search.mockReturnValueOnce(pending.promise);

    render(<App />);
    await user.type(screen.getByRole('textbox', { name: /search/i }), 'Thriller{Enter}');
    expect(screen.queryByText(/Searching for/)).not.toBeNull();

    await act(async () => {
      pending.resolve([track('1', 'Thriller')]);
    });

    expect(screen.queryByText(/Searching for/)).toBeNull();
  });

  it('keeps the newest search message when an older search finishes first', async () => {
    const user = userEvent.setup();
    const slow = deferred();
    const fast = deferred();
    MusicApi.search
      .mockReturnValueOnce(slow.promise)
      .mockReturnValueOnce(fast.promise);

    render(<App />);
    const box = screen.getByRole('textbox', { name: /search/i });
    await user.type(box, 'Thriller{Enter}');
    await user.clear(box);
    await user.type(box, 'Purple Rain{Enter}');

    await act(async () => {
      slow.resolve([track('1', 'Thriller')]);
    });
    expect(screen.queryByText('Searching for "Purple Rain"…')).not.toBeNull();

    await act(async () => {
      fast.resolve([track('2', 'Purple Rain')]);
    });
    expect(screen.queryByText(/Searching for/)).toBeNull();
  });

  it('removes the searching message when Refresh is clicked', async () => {
    const user = userEvent.setup();
    const pending = deferred();
    MusicApi.search.mockReturnValueOnce(pending.promise);

    render(<App />);
    await user.type(screen.getByRole('textbox', { name: /search/i }), 'Thriller{Enter}');
    expect(screen.queryByText(/Searching for/)).not.toBeNull();

    await user.click(screen.getByRole('button', { name: /refresh/i }));

    expect(screen.queryByText(/Searching for/)).toBeNull();
  });

  it('swaps the searching message for the offline message when the search fails', async () => {
    const user = userEvent.setup();
    let fail;
    const pending = new Promise((_, reject) => {
      fail = reject;
    });
    MusicApi.search.mockReturnValueOnce(pending);

    render(<App />);
    await user.type(screen.getByRole('textbox', { name: /search/i }), 'Thriller{Enter}');
    expect(screen.queryByText(/Searching for/)).not.toBeNull();

    await act(async () => {
      fail(new Error('offline'));
    });

    expect(screen.queryByText(/Searching for/)).toBeNull();
    expect(screen.queryByText(/Couldn't reach iTunes/)).not.toBeNull();
  });
});