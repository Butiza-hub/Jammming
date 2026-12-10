import { useState } from 'react';
import './SearchBar.css';

function SearchBar({ onSearch }) {
  const [term, setTerm] = useState('');

  function handleTermChange(event) {
    setTerm(event.target.value);
  }

  function handleSubmit(event) {
    event.preventDefault();
    onSearch(term);
  }

  return (
    <form className="SearchBar" onSubmit={handleSubmit}>
      <input
        placeholder="Search by song or artist"
        aria-label="Search for a song or artist"
        value={term}
        onChange={handleTermChange}
        spellCheck={false}
      />
      <button className="SearchButton" type="submit">Search</button>
    </form>
  );
}

export default SearchBar;