import { useState, useRef, useEffect } from 'react';
import SearchBar from '../SearchBar/SearchBar';
import SearchResults from '../SearchResults/SearchResults';
import Playlist from '../Playlist/Playlist';
import SavedPlaylists from '../SavedPlaylists/SavedPlaylists';
import ConfirmDialog from '../ConfirmDialog/ConfirmDialog';
import RotateOverlay from '../RotateOverlay/RotateOverlay';
import './App.css';
import MusicApi from '../../util/MusicApi';
import getSearchMessage from '../../util/searchMessage';
import createLatestGuard from '../../util/latestGuard';
import {
  loadCurrentPlaylist,
  saveCurrentPlaylist,
  loadSavedPlaylists,
} from '../../util/playlistStorage';

function App() {
  const [searchResults, setSearchResults] = useState([]);
  const [lastSearchTerm, setLastSearchTerm] = useState('');
  const [searchFailed, setSearchFailed] = useState(false);
  const [searchingFor, setSearchingFor] = useState(null);
  const searchGuard = useRef(createLatestGuard());

  const [initialPlaylist] = useState(loadCurrentPlaylist);
  const [playlistName, setPlaylistName] = useState(initialPlaylist.name);
  const [playlistTracks, setPlaylistTracks] = useState(initialPlaylist.tracks);

  const [savedPlaylists, setSavedPlaylists] = useState(loadSavedPlaylists);

  const [playingTrackId, setPlayingTrackId] = useState(null);
  const audioRef = useRef(new Audio());

  const [pendingAction, setPendingAction] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const playlistOptions = [
    { key: 'current', label: playlistName },
    ...savedPlaylists.map((playlist, index) => ({ key: index, label: playlist.name })),
  ];

  const searchMessage = getSearchMessage({
    searchTerm: lastSearchTerm,
    resultCount: searchResults.length,
    failed: searchFailed,
    searchingFor,
  });

  function addTrackToPlaylist(track, destination) {
    if (destination === 'current') {
      setPlaylistTracks((prev) => {
        const alreadyAdded = prev.some((t) => t.id === track.id);
        if (alreadyAdded) return prev;
        return [...prev, track];
      });
      return;
    }

    setSavedPlaylists((prev) => {
      const updated = prev.map((playlist, index) => {
        if (index !== destination) return playlist;
        const alreadyAdded = playlist.tracks.some((t) => t.id === track.id);
        if (alreadyAdded) return playlist;
        return { ...playlist, tracks: [...playlist.tracks, track] };
      });
      localStorage.setItem('savedPlaylists', JSON.stringify(updated));
      return updated;
    });
  }

  function removeTrack(track) {
    setPlaylistTracks(playlistTracks.filter((t) => t.id !== track.id));
  }

  function updatePlaylistName(name) {
    setPlaylistName(name);
  }

  function savePlaylist() {
    const newPlaylist = {
      name: playlistName,
      tracks: playlistTracks,
      savedAt: new Date().toISOString(),
    };
    const updated = [...savedPlaylists, newPlaylist];
    setSavedPlaylists(updated);
    localStorage.setItem('savedPlaylists', JSON.stringify(updated));

    setPlaylistName('New Playlist');
    setPlaylistTracks([]);
  }

  function requestDeleteSavedPlaylist(index) {
    setPendingAction({ type: 'deletePlaylist', index });
  }

  function requestRemoveTrackFromSavedPlaylist(playlistIndex, track) {
    setPendingAction({ type: 'removeTrack', playlistIndex, trackId: track.id });
  }

  function confirmPendingAction() {
    if (pendingAction.type === 'deletePlaylist') {
      const updated = savedPlaylists.filter((_, i) => i !== pendingAction.index);
      setSavedPlaylists(updated);
      localStorage.setItem('savedPlaylists', JSON.stringify(updated));
    } else if (pendingAction.type === 'removeTrack') {
      const updated = savedPlaylists.map((playlist, i) => {
        if (i !== pendingAction.playlistIndex) return playlist;
        return {
          ...playlist,
          tracks: playlist.tracks.filter((t) => t.id !== pendingAction.trackId),
        };
      });
      setSavedPlaylists(updated);
      localStorage.setItem('savedPlaylists', JSON.stringify(updated));
    }
    setPendingAction(null);
  }

  function cancelPendingAction() {
    setPendingAction(null);
  }

  function search(term) {
    const trimmedTerm = term.trim();
    const isLatest = searchGuard.current();
    setSearchFailed(false);
    setSearchingFor(trimmedTerm);
    MusicApi.search(term)
      .then((results) => {
        if (!isLatest()) return;
        setSearchResults(results);
        setLastSearchTerm(trimmedTerm);
        setSearchingFor(null);
      })
      .catch(() => {
        if (!isLatest()) return;
        setSearchResults([]);
        setLastSearchTerm('');
        setSearchFailed(true);
        setSearchingFor(null);
      });
  }

  function refreshResults() {
    // Taking a new search number marks any search still loading as stale,
    // so its results are ignored when they arrive.
    searchGuard.current();
    setSearchResults([]);
    setLastSearchTerm('');
    setSearchFailed(false);
    setSearchingFor(null);
  }

  function togglePreview(track) {
    if (!track.previewUrl) return;

    if (playingTrackId === track.id) {
      audioRef.current.pause();
      setPlayingTrackId(null);
      return;
    }

    audioRef.current.pause();
    audioRef.current.src = track.previewUrl;
    const attempt = audioRef.current.play();
    setPlayingTrackId(track.id);
    audioRef.current.onended = () => setPlayingTrackId(null);

    // If the preview can't play, stop showing it as playing. When the user
    // switches tracks, the browser cancels the old track's play() with an
    // error, so only reset if this track is still the one marked as playing.
    attempt?.catch(() => {
      setPlayingTrackId((current) => (current === track.id ? null : current));
    });
  }

  function enterFullscreen() {
    const el = document.documentElement;
    if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    } else if (el.webkitRequestFullscreen) {
      el.webkitRequestFullscreen();
    }
  }

  useEffect(() => {
    saveCurrentPlaylist({ name: playlistName, tracks: playlistTracks });
  }, [playlistName, playlistTracks]);

  useEffect(() => {
    function handleFullscreenChange() {
      setIsFullscreen(Boolean(document.fullscreenElement || document.webkitFullscreenElement));
    }
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
    };
  }, []);

  useEffect(() => {
    function checkOrientationAndExit() {
      const isPortrait = window.matchMedia('(orientation: portrait)').matches;
      const inFullscreen = document.fullscreenElement || document.webkitFullscreenElement;
      if (isPortrait && inFullscreen) {
        if (document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        } else if (document.webkitExitFullscreen) {
          document.webkitExitFullscreen();
        }
      }
    }

    function handleOrientationChange() {
      // Give the browser a moment to finish updating layout/orientation
      // before we check it — matchMedia can briefly report stale values
      // right when 'orientationchange'/'resize' fires.
      setTimeout(checkOrientationAndExit, 100);
    }

    // Prefer the modern Screen Orientation API where available
    const hasScreenOrientation = window.screen && window.screen.orientation;
    if (hasScreenOrientation) {
      window.screen.orientation.addEventListener('change', handleOrientationChange);
    } else {
      window.addEventListener('orientationchange', handleOrientationChange);
    }

    // Fallback net: some browsers only reliably fire 'resize' on rotation
    window.addEventListener('resize', handleOrientationChange);

    return () => {
      if (hasScreenOrientation) {
        window.screen.orientation.removeEventListener('change', handleOrientationChange);
      } else {
        window.removeEventListener('orientationchange', handleOrientationChange);
      }
      window.removeEventListener('resize', handleOrientationChange);
    };
  }, []);

  return (
    <div className="App">
      <RotateOverlay />

      <div className="App-content">
        {!isFullscreen && (
          <button className="FullscreenButton" onClick={enterFullscreen}>
            ⛶ Fullscreen
          </button>
        )}
        <h1>Ja<span className="highlight">mmm</span>ing</h1>
        <SearchBar onSearch={search} />
        <div className="App-columns">
          <SearchResults
            searchResults={searchResults}
            message={searchMessage}
            onRefresh={refreshResults}
            onPlay={togglePreview}
            playingTrackId={playingTrackId}
            playlistOptions={playlistOptions}
            onAddToPlaylist={addTrackToPlaylist}
          />
          <Playlist
            playlistName={playlistName}
            playlistTracks={playlistTracks}
            onRemove={removeTrack}
            onNameChange={updatePlaylistName}
            onSave={savePlaylist}
            onPlay={togglePreview}
            playingTrackId={playingTrackId}
          />
          <SavedPlaylists
            savedPlaylists={savedPlaylists}
            onRequestDeletePlaylist={requestDeleteSavedPlaylist}
            onRequestRemoveTrack={requestRemoveTrackFromSavedPlaylist}
            onPlay={togglePreview}
            playingTrackId={playingTrackId}
          />
        </div>
      </div>

      {pendingAction && (
        <ConfirmDialog
          message={
            pendingAction.type === 'deletePlaylist'
              ? 'Are you sure you want to delete this playlist?'
              : 'Are you sure you want to delete this song?'
          }
          onConfirm={confirmPendingAction}
          onCancel={cancelPendingAction}
        />
      )}
    </div>
  );
}

export default App;