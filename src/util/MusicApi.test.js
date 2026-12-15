import { describe, it, expect, vi, afterEach } from 'vitest';
import MusicApi from './MusicApi';

const track = (id, trackName, artistName) => ({
  trackId: id,
  trackName,
  artistName,
  collectionName: 'Some Album',
  trackViewUrl: `https://music.apple.com/track/${id}`,
  previewUrl: `https://audio.example.com/${id}.m4a`,
});

function mockItunes(results) {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({ json: async () => ({ results }) })
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('MusicApi.search', () => {
  it('finds a song when iTunes adds a version suffix to the title', async () => {
    mockItunes([track(1, 'Billie Jean (Single Version)', 'Michael Jackson')]);
    const results = await MusicApi.search('Billie Jean');
    expect(results.map((t) => t.name)).toEqual([
      'Billie Jean (Single Version)',
    ]);
  });

  it('finds songs by an artist-only search', async () => {
    mockItunes([
      track(1, 'Thriller', 'Michael Jackson'),
      track(2, 'Beat It', 'Michael Jackson'),
    ]);
    const results = await MusicApi.search('Michael Jackson');
    expect(results.map((t) => t.name)).toEqual(['Thriller', 'Beat It']);
  });

  it('still shows the track when the artist is misspelled', async () => {
    mockItunes([track(1, 'Billie Jean', 'Michael Jackson')]);
    const results = await MusicApi.search('Micheal Jackson - Billie Jean');
    expect(results).toHaveLength(1);
    expect(results[0].artist).toBe('Michael Jackson');
  });

  it('puts the requested artist first', async () => {
    mockItunes([
      track(1, 'Billie Jean', 'Some Cover Band'),
      track(2, 'Billie Jean', 'Michael Jackson'),
    ]);
    const results = await MusicApi.search('Michael Jackson - Billie Jean');
    expect(results[0].artist).toBe('Michael Jackson');
  });

  it('never returns unrelated songs', async () => {
    mockItunes([
      track(1, 'Billie Jean', 'Michael Jackson'),
      track(2, 'The Jean Genie', 'David Bowie'),
    ]);
    const results = await MusicApi.search('Billie Jean');
    expect(results.map((t) => t.name)).toEqual(['Billie Jean']);
  });

  it('returns an empty list when nothing matches', async () => {
    mockItunes([track(1, 'Billie Jean', 'Michael Jackson')]);
    const results = await MusicApi.search('qqqzzz');
    expect(results).toEqual([]);
  });

  it('ignores capitalisation, extra spaces and punctuation', async () => {
    mockItunes([track(1, 'Billie Jean', 'Michael Jackson')]);
    const results = await MusicApi.search('  BILLIE   jean!! ');
    expect(results).toHaveLength(1);
  });
});

  it('finds the song when the typed order is title then artist, with a hyphen', async () => {
    mockItunes([track(1, 'Billie Jean', 'Michael Jackson')]);
    const results = await MusicApi.search('billie jean - michael jackson');
    expect(results.map((t) => t.artist)).toEqual(['Michael Jackson']);
  });

  it('ranks the real artist above a karaoke track with the artist in the title', async () => {
    mockItunes([
      track(1, 'Billie Jean (Originally Performed by Michael Jackson)', 'Karaoke Stars'),
      track(2, 'Billie Jean', 'Michael Jackson'),
    ]);
    const results = await MusicApi.search('billie jean michael jackson');
    expect(results[0].artist).toBe('Michael Jackson');
  });

  it('finds the song when only the artist is misspelled and there is no hyphen', async () => {
    mockItunes([track(1, 'Billie Jean', 'Michael Jackson')]);
    const results = await MusicApi.search('billie jean micheal jackson');
    expect(results).toHaveLength(1);
  });

  it('finds the song when both the artist and the title are misspelled', async () => {
    mockItunes([track(1, 'Billie Jean', 'Michael Jackson')]);
    const results = await MusicApi.search('Micheal Jacksn - Bilie Jean');
    expect(results).toHaveLength(1);
  });

  it('sends everything the user typed to iTunes, not just the title', async () => {
    mockItunes([]);
    await MusicApi.search('Micheal Jackson - Billie Jean');
    const url = fetch.mock.calls[0][0];
    expect(url).toContain('term=Micheal%20Jackson%20Billie%20Jean');
  });