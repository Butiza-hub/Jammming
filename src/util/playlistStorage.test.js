// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  loadCurrentPlaylist,
  saveCurrentPlaylist,
  loadSavedPlaylists,
} from './playlistStorage';

const sampleTrack = {
  id: '1',
  name: 'Thriller',
  artist: 'Michael Jackson',
  album: 'Thriller',
  uri: 'uri:1',
  previewUrl: null,
};

const defaults = { name: 'New Playlist', tracks: [] };

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('loadCurrentPlaylist', () => {
  it('returns the default playlist when nothing is stored', () => {
    expect(loadCurrentPlaylist()).toEqual(defaults);
  });

  it('returns what saveCurrentPlaylist stored', () => {
    saveCurrentPlaylist({ name: 'Road trip', tracks: [sampleTrack] });

    expect(loadCurrentPlaylist()).toEqual({
      name: 'Road trip',
      tracks: [sampleTrack],
    });
  });

  it('uses the default name when the stored name is empty', () => {
    localStorage.setItem(
      'currentPlaylist',
      JSON.stringify({ name: '', tracks: [sampleTrack] })
    );

    expect(loadCurrentPlaylist()).toEqual({
      name: 'New Playlist',
      tracks: [sampleTrack],
    });
  });

  it('uses the default name when the stored name is only spaces', () => {
    localStorage.setItem(
      'currentPlaylist',
      JSON.stringify({ name: '   ', tracks: [sampleTrack] })
    );

    expect(loadCurrentPlaylist()).toEqual({
      name: 'New Playlist',
      tracks: [sampleTrack],
    });
  });

  it('returns the default playlist when the stored JSON is corrupted', () => {
    localStorage.setItem('currentPlaylist', '{not json');

    expect(loadCurrentPlaylist()).toEqual(defaults);
  });

  it('returns the default playlist when the stored shape is wrong', () => {
    localStorage.setItem(
      'currentPlaylist',
      JSON.stringify({ name: 5, tracks: 'oops' })
    );
    expect(loadCurrentPlaylist()).toEqual(defaults);

    localStorage.setItem(
      'currentPlaylist',
      JSON.stringify({ name: 'Road trip', tracks: [null] })
    );
    expect(loadCurrentPlaylist()).toEqual(defaults);
  });
});

describe('saveCurrentPlaylist', () => {
  it('does not throw when storage refuses the write', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota exceeded');
    });

    expect(() =>
      saveCurrentPlaylist({ name: 'Road trip', tracks: [] })
    ).not.toThrow();
  });
});

describe('loadSavedPlaylists', () => {
  it('returns an empty list when nothing is stored', () => {
    expect(loadSavedPlaylists()).toEqual([]);
  });

  it('returns an empty list when the stored JSON is corrupted', () => {
    localStorage.setItem('savedPlaylists', '{oops');

    expect(loadSavedPlaylists()).toEqual([]);
  });

  it('returns the stored playlists', () => {
    const stored = [
      { name: 'Mix', tracks: [sampleTrack], savedAt: '2026-12-18T00:00:00.000Z' },
    ];
    localStorage.setItem('savedPlaylists', JSON.stringify(stored));

    expect(loadSavedPlaylists()).toEqual(stored);
  });
});