function normalizeText(text) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// How many typing slips a word may have and still count as a match.
// Short words must be exact, because one slip turns "jean" into "bean".
function allowedTypos(word) {
  if (word.length <= 4) return 0;
  if (word.length <= 7) return 1;
  return 2;
}

// Edit distance where swapping two neighbouring letters counts as one slip,
// so "micheal" is one slip away from "michael".
function editDistance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

// True when `queryWord` is in `textWords`, allowing small typing slips.
function matchesWord(queryWord, textWords) {
  const allowed = allowedTypos(queryWord);
  return textWords.some(
    (word) =>
      word === queryWord ||
      (allowed > 0 && editDistance(queryWord, word) <= allowed)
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
  const queryWords = normalizeText(searchTerm).split(' ').filter(Boolean);

  if (queryWords.length === 0) {
    return [];
  }

  // Send everything the user typed. "Artist - Title" becomes plain words,
  // so iTunes sees both parts and can correct spelling itself.
  const iTunesTerm = searchTerm.replace(/\s+-\s+/g, ' ');

  const response = await fetch(
    `https://itunes.apple.com/search?term=${encodeURIComponent(iTunesTerm)}&entity=song&limit=50`
  );

  const data = await response.json();

  return data.results
    .map((track) => {
      const artistWords = normalizeText(track.artistName).split(' ');
      const allWords = [...normalizeText(track.trackName).split(' '), ...artistWords];

      return {
        track,
        // Every typed word must appear in the title or the artist.
        matches: queryWords.every((word) => matchesWord(word, allWords)),
        // How many typed words the artist covers, used to rank real artists first.
        artistHits: queryWords.filter((word) => matchesWord(word, artistWords)).length,
      };
    })
    .filter((item) => item.matches)
    .sort((a, b) => b.artistHits - a.artistHits)
    .map((item) => toTrack(item.track));
}

const MusicApi = {
  search,
};

export default MusicApi;