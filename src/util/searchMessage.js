function getSearchMessage({ searchTerm, resultCount, failed }) {
  if (failed) {
    return "Couldn't reach iTunes. Check your internet connection and try again.";
  }

  if (!searchTerm || resultCount > 0) {
    return '';
  }

  return `No songs found for "${searchTerm}". Check the spelling, or try just the song title.`;
}

export default getSearchMessage;