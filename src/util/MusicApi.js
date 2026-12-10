function normalizeText(text) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// True when every word in `query` appears as a whole word in `text`.
// `query` must already be normalised.
function containsAllWords(text, query) {
  const textWords = normalizeText(text).split(' ');
  const queryWords = query.split(' ').filter(Boolean);
  return (
    queryWords.length > 0 &&
    queryWords.every((word) => textWords.includes(word))
  );
}

function toTrack(track) {
  return {
    id: track.trackId.toString(),
    name: track.trackName,
    artist: track.artistName,
    album: track.collectionName,
    uri: track.trackViewUrl,
    previewUrl: track.previewUrl,
  };
}

async function search(term) {
  const searchTerm = term.trim();

  if (!searchTerm) {
    return [];
  }

  // Support searches in the format: Artist - Song Title
  const separatorIndex = searchTerm.indexOf(' - ');

  let artistQuery = '';
  let titleQuery = searchTerm;

  if (separatorIndex !== -1) {
    artistQuery = searchTerm.slice(0, separatorIndex).trim();
    titleQuery = searchTerm.slice(separatorIndex + 3).trim();
  }

  const normalizedTitle = normalizeText(titleQuery);
  const normalizedArtist = normalizeText(artistQuery);

  const response = await fetch(
    `https://itunes.apple.com/search?term=${encodeURIComponent(titleQuery)}&entity=song&limit=50`
  );

  const data = await response.json();

  // The title matches when all of its words appear in the track name,
  // so "(Single Version)" or "- Remastered" suffixes don't matter.
  const titleMatches = data.results.filter((track) =>
    containsAllWords(track.trackName, normalizedTitle)
  );

  // No artist given and no title matched: the text may be an artist name.
  if (titleMatches.length === 0 && !normalizedArtist) {
    return data.results
      .filter((track) => containsAllWords(track.artistName, normalizedTitle))
      .map(toTrack);
  }

  const tracks = titleMatches.map(toTrack);

  if (!normalizedArtist) {
    return tracks;
  }

  // Prefer the requested artist when an exact artist match exists.
  const artistMatches = tracks.filter(
    (track) => normalizeText(track.artist) === normalizedArtist
  );

  // If the artist was misspelled, keep the matching song title results.
  return artistMatches.length > 0 ? artistMatches : tracks;
}

const MusicApi = {
  search,
};

export default MusicApi;