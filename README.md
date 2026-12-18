# Jammming

A React-based music discovery and playlist management application. Search for music, preview tracks, build custom playlists, and save them locally — all within a single-screen interface.

**Live Demo:** https://butiza-hub.github.io/Jammming/

**Repository:** https://github.com/Butiza-hub/Jammming

![Jammming landing screen, before any search](docs/jammming2.png)

![Adding a track to the current playlist or to a saved playlist](public/jammming.png)

## Overview

Jammming allows users to search for songs, listen to audio previews, create custom playlists, and manage multiple saved playlists.

Originally developed as part of the Codecademy Full-Stack Engineer Career Path, the application has been extended beyond the original course requirements with additional playlist management features, a redesigned interface, and local data persistence.

The project originally used the Spotify Web API but was adapted to use the iTunes Search API after encountering Spotify API access restrictions during development.

## Features

- **Music search:** Search for songs by title, artist, or both using the iTunes Search API. The words can be in any order, with or without a hyphen, so `Michael Jackson - Billie Jean` and `billie jean michael jackson` find the same song. Small spelling slips are tolerated, and tracks whose artist matches what you typed are listed first.
- **Search feedback:** A "Searching for…" message shows while a request is running. If nothing matches, or the connection fails, the app says so and suggests what to try.
- **Audio previews:** Listen to available track previews directly in the application. Only one preview plays at a time, and a preview that fails to load returns to the play button.
- **Playlist creation:** Build a custom playlist by adding tracks from search results.
- **Duplicate prevention:** Prevent the same track from being added more than once to a playlist.
- **Multiple playlist destinations:** Add tracks to the current playlist or choose an existing saved playlist.
- **Track management:** Remove tracks from the playlist currently being built or from saved playlists.
- **Playlist renaming:** Rename a playlist using an editable input field.
- **Local playlist storage:** Save playlists in the browser using `localStorage`, allowing them to persist across page refreshes and browser restarts. The playlist you are still building also survives a page reload.
- **Saved playlist management:** View saved playlists, see their track counts, expand them to view tracks, and delete playlists with a confirmation prompt.
- **Search result refresh:** Clear the current search results without reloading the application. This also cancels a search that is still loading.
- **Single-screen interface:** View search results, the current playlist, and saved playlists together without requiring page navigation.

## Technologies Used

| Technology | Purpose |
|---|---|
| React | Component-based interface and application state management |
| JavaScript (ES6+) | Application logic and functionality |
| Vite | Development server and production build tool |
| iTunes Search API | Retrieving music search results and preview URLs |
| HTML Audio API | Playing track previews |
| localStorage | Persisting saved playlists in the browser |
| CSS | Custom application styling and responsive interface |
| Vitest and React Testing Library | Automated tests |
| Git & GitHub | Version control and source code hosting |
| GitHub Pages | Application deployment |

## Technical Highlights

### Component-based architecture

The application is organised into reusable React components, separating responsibilities such as searching, displaying tracks, managing playlists, and handling confirmation dialogs.

### State management

React's `useState`, `useEffect`, and `useRef` hooks manage application state, browser interactions, and audio playback.

### Music API integration

The iTunes Search API provides music search results without requiring user authentication. The application transforms the returned data into a consistent track structure used throughout the interface.

### Search matching

The application sends everything the user typed to the iTunes Search API, then filters the results itself. A track counts as a match when every word typed appears in its title or artist. Words of five letters or more may contain a small spelling slip, so `micheal` still matches `michael`, while shorter words must match exactly. Tracks whose artist matches are ranked first.

### Keeping search responses in order

A slow search can finish after a newer one. Each search takes a number, and a response is only applied if it still belongs to the newest search. Refresh uses the same mechanism to cancel a search that is still loading.

### Audio preview management

A shared browser `Audio` object manages track previews. This ensures that starting a new preview pauses the previously playing track. If a preview cannot play, the button returns to its idle state.

### Persistent playlist data

Saved playlists, and the playlist currently being built, are stored in the browser's `localStorage`. This provides persistence between sessions without requiring a backend server or user account. Stored data is checked when the application loads, so corrupted data falls back to defaults instead of crashing the page.

## Notable Development Decisions

### Migrating from Spotify to iTunes

The original implementation used Spotify authentication and Web API endpoints. During development, Spotify API access restrictions prevented the application's search and playlist functionality from working with the available developer account.

Rather than leaving these features incomplete, the music search functionality was migrated to the iTunes Search API, which does not require authentication.

### Implementing local playlist storage

The original project was designed around saving playlists to a Spotify account. Following the API migration, that functionality was replaced with local playlist persistence using `localStorage`.

This allowed playlist creation, saving, and management to remain fully functional without relying on Spotify account integration.

## Getting Started

To run the project locally:

1. Clone the repository:

   ```bash
   git clone https://github.com/Butiza-hub/Jammming.git
   ```

2. Open the project directory:

   ```bash
   cd Jammming
   ```

3. Install the dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL displayed in the terminal.

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the Vite development server |
| `npm run build` | Creates an optimised production build |
| `npm run preview` | Previews the production build locally |
| `npm run lint` | Runs ESLint to check code quality |
| `npx vitest run` | Runs the automated tests once |
| `npm run deploy` | Deploys the production build to GitHub Pages |

## Testing

The application has undergone manual browser testing throughout development.

Core functionality was tested individually and then checked together in a final end-to-end pass. Browser Developer Tools were also used to inspect application behaviour and verify saved playlist data.

See [TESTING.md](./TESTING.md) for the manual test cases, results, and development debugging log.

The project also has automated tests written with Vitest and React Testing Library. They cover search matching, the searching, no-results and offline messages, search responses that arrive out of order, keeping the unsaved playlist across reloads, and preview playback. Run them with `npx vitest run`.

## Known Limitations

- If the connection drops while a preview is playing, the browser may wait instead of reporting an error, so the button stays on pause.
- The play, add and remove buttons use symbols without text labels, so screen readers announce them poorly.
- Saved playlists cannot be opened with the keyboard alone.
- iTunes returns up to 50 results per search, and the application can only show what it receives.

## Future Improvements

- Restore Spotify account integration if API access becomes practical.
- Add drag-and-drop playlist reordering.
- Show album art and track length in the results.
- Introduce a persistent audio player with playback progress controls.
- Allow users to export or share saved playlists.
- Add additional search filters, such as release year and genre.

## Project Background

This project began as a Codecademy React learning exercise and developed into a more extensive application through independent improvements and problem-solving.

It demonstrates practical experience with React components, hooks, API integration, asynchronous JavaScript, browser audio, local data persistence, and Git-based development workflows.