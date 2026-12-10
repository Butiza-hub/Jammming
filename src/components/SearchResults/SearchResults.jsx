import Tracklist from '../Tracklist/Tracklist';
import './SearchResults.css';

function SearchResults({ searchResults, message, onRefresh, onPlay, playingTrackId, playlistOptions, onAddToPlaylist }) {
  return (
    <div className="SearchResults">
      <div className="Panel-header">
        <h2>Results</h2>
        <button className="RefreshButton" onClick={onRefresh}>⟳ Refresh</button>
      </div>
      {message && (
        <p className="SearchResults-message" role="status">
          {message}
        </p>
      )}
      <Tracklist
        tracks={searchResults}
        onPlay={onPlay}
        playingTrackId={playingTrackId}
        playlistOptions={playlistOptions}
        onAddToPlaylist={onAddToPlaylist}
      />
    </div>
  );
}

export default SearchResults;