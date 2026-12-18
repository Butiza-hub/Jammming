# Jammming — Testing & Debugging Log

This document records the testing process for Jammming, including test cases, results, and notable issues encountered and resolved during development.

## Testing Approach

The project is tested in two ways. Features were checked manually in the browser throughout development, and automated tests now cover the search logic, messages, playlist storage and preview playback.

Browser Developer Tools were used to inspect application behaviour, identify errors, and verify data stored in `localStorage`.

Individual features were tested during implementation, followed by a final end-to-end check of the main application workflow.

**Manual testing:** Browser testing, including network throttling in Chrome DevTools  
**Automated test framework:** Vitest and React Testing Library (52 tests, run with `npx vitest run`)

## Test Cases and Results

The following table records the original test cases and results.

| # | Test case | Expected result | Result |
|---|---|---|---|
| 1 | Search for tracks | Matching music results from the iTunes Search API appear. | ✅ Pass |
| 2 | Add a track | The selected track appears in the current playlist. | ✅ Pass |
| 3 | Duplicate prevention | Adding the same track again does not create a duplicate. | ✅ Pass |
| 4 | Remove a track | The selected track is removed from the current playlist. | ✅ Pass |
| 5 | Rename playlist | The playlist name updates as the user types. | ✅ Pass |
| 6 | Save playlist | The playlist is saved locally and the current playlist resets to its default state. | ✅ Pass |
| 7 | Persistence after refresh | Previously saved playlists remain available after refreshing the page. | ✅ Pass |

## Additional Tests to Verify

The following tests cover functionality added beyond the original course requirements. Their results should be updated after manual verification.

| # | Test case | Expected result | Result |
|---|---|---|---|
| 8 | Play a track preview | An available preview plays when the user selects Play. | ✅ Pass |
| 9 | Single-preview playback | Starting another preview pauses the previously playing track. | ✅ Pass |
| 10 | Add to an existing playlist | The selected track is added to the chosen saved playlist. | ✅ Pass |
| 11 | View saved playlists | Saved playlists display their names and track counts. | ✅ Pass |
| 12 | Expand a saved playlist | The tracks belonging to the selected playlist are displayed. | Pending |
| 13 | Remove a saved track | The selected track is removed from the saved playlist after confirmation. | Pending |
| 14 | Delete a saved playlist | The selected playlist is deleted after confirmation. | Pending |
| 15 | Cancel a deletion | Selecting No in the confirmation dialog leaves the playlist or track unchanged. | Pending |
| 16 | Refresh search results | The current search results are cleared without reloading the application. | Pending |

## Later Improvements Verified

These tests cover the search, messaging and persistence work added after the first version. Each one was checked in the browser, and most also have automated tests.

| # | Test case | Expected result | Result |
|---|---|---|---|
| 17 | Search with words in any order | `billie jean michael jackson`, `billie jean - michael jackson` and `micheal jackson billie jean` all find the song, with the real artist listed first. | ✅ Pass |
| 18 | Search with misspellings | `bilie jean micheal jacksn` finds the song when iTunes returns it. A search with no match shows "No songs found". | ✅ Pass |
| 19 | Searching message | "Searching for…" appears while a slow search runs and is replaced by the results. | ✅ Pass (tested with a slow custom network profile) |
| 20 | Refresh during a search | Clicking Refresh while a search is loading clears the message and the late results do not appear. | ✅ Pass (tested with a slow custom network profile) |
| 21 | Unsaved playlist after reload | The playlist name and tracks survive a page reload. After saving, the playlist panel is back to its default state. | ✅ Pass |
| 22 | Blank name after reload | Clicking into the name box and reloading without typing brings back "New Playlist", not an empty name. | ✅ Pass |
| 23 | Failed preview | A preview that cannot play returns to the play button. | Automated test only |

## Automated Tests

The automated suite has 52 tests in 8 files. Run it with `npx vitest run`.

| File | Tests | What it covers |
|---|---|---|
| `MusicApi.test.js` | 12 | Search matching, word order, hyphens, spelling slips, ranking and unrelated results |
| `searchMessage.test.js` | 8 | The searching, no-results and offline messages |
| `latestGuard.test.js` | 4 | Telling the newest search from older ones |
| `playlistStorage.test.js` | 10 | Loading and saving playlists, corrupted data and empty names |
| `SearchBar.test.jsx` | 4 | Searching with the button and the Enter key |
| `App.test.jsx` | 7 | Out-of-order responses, Refresh cancelling a search, and the searching message |
| `App.persistence.test.jsx` | 4 | Restoring the unsaved playlist and recovering from corrupted data |
| `App.preview.test.jsx` | 3 | Preview playback, including a preview that fails to play |

The tests replace the iTunes API and the audio player with controlled fakes, so they run quickly and do not depend on the network.

## Bugs Found and Fixed During Development

The following issues were encountered during development and resolved before the current version.

### Duplicate Function Declaration

Two functions with the same `handleClick` name were declared in `Track.jsx`, interfering with the track click handler.

**Resolution:** Removed the duplicate function declaration.

### Missing Component Prop

The `Playlist` component was not receiving the `removeTrack` function from `App`.

**Resolution:** Passed the removal function through the `onRemove` prop.

### Spotify Authentication Flow

The original implementation used Spotify's Implicit Grant Flow, which was deprecated.

**Resolution:** Migrated to the Authorization Code with PKCE flow before encountering further Spotify API access restrictions.

### Local Development Server Address

The Vite development server initially bound to `localhost` rather than the `127.0.0.1` address required by the original Spotify redirect URI.

**Resolution:** Configured the Vite development server with `server: { host: true }`.

### Spotify Web API Access Restrictions

Spotify API requests returned a 403 error when the available developer account could not access the required endpoints.

**Resolution:** Migrated music search to the iTunes Search API, removing the need for Spotify authentication.

### Playlist Saving Without Spotify

After migrating away from Spotify, saving playlists to a Spotify account was no longer available.

**Resolution:** Implemented local playlist storage using `localStorage`, allowing users to save and manage playlists directly in the browser.

### Search Missed Songs and Hid Results

Searching only matched the title, so an artist typed first, a title with a suffix such as "(Single Version)", or a search with no hyphen could return nothing or the wrong tracks. Failed requests were not handled and gave no feedback.

**Resolution:** The full search text now goes to iTunes and the app matches every word against the title and artist together. Small spelling slips are tolerated and the real artist is ranked first. The app shows no-results, offline and "Searching for…" messages.

### Slow Search Overwrote a Newer One

A slow earlier search could finish after a newer one and replace its results, and a failed old request could wipe out good results.

**Resolution:** Each search takes a number, and a response is applied only if it belongs to the newest search. Refresh uses the same mechanism, so late results no longer reappear after the list is cleared.

### Unsaved Playlist Lost on Reload, and a Crash on Bad Data

The playlist being built disappeared when the page reloaded. Corrupted `localStorage` data would have thrown an error on load and blanked the page. A reload while the name box was empty also saved an empty name.

**Resolution:** The unsaved playlist is now stored and restored. Stored data is validated when the app loads and falls back to defaults if it is invalid. An empty stored name becomes "New Playlist".

### Preview Stuck on Pause After a Failure

A preview that could not play stayed marked as playing.

**Resolution:** A failed `play()` now returns the button to its idle state, without resetting a newer track that replaced it.

## Tools Used

- **Browser Developer Tools:** Inspecting errors, application behaviour, and stored data. Network throttling with a custom slow profile was used to test slow searches.
- **Manual browser testing:** Checking interactive features and user workflows.
- **JavaScript Console:** Inspecting `localStorage` using `JSON.parse(localStorage.getItem('savedPlaylists'))`.
- **Vitest and React Testing Library:** Automated unit and component tests.
- **ESLint:** Code-quality checks through `npm run lint`.
- **Git and GitHub:** Tracking development changes and reviewing commit history.

## Testing Limitations

The automated tests replace the iTunes API and the audio player, so they do not prove how the real services behave. Search results depend on what iTunes returns, and the heavily misspelled searches can only work when iTunes itself finds the song.

A preview whose network connection stalls partway is not covered. The browser may wait instead of reporting an error.

Rows 12 to 16 above are still waiting for a manual check. Accessibility testing with a screen reader has not been done. ESLint checks code quality but does not replace functional testing.