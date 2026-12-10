// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SearchBar from './SearchBar';

afterEach(() => {
  cleanup();
});

describe('SearchBar', () => {
  it('searches when the Search button is clicked', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    render(<SearchBar onSearch={onSearch} />);

    await user.type(screen.getByRole('textbox'), 'billie jean');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith('billie jean');
  });

  it('searches when Enter is pressed in the input', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    render(<SearchBar onSearch={onSearch} />);

    await user.type(screen.getByRole('textbox'), 'billie jean{Enter}');

    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith('billie jean');
  });

  it('gives the input an accessible name that mentions search', () => {
    render(<SearchBar onSearch={vi.fn()} />);

    expect(screen.getByRole('textbox', { name: /search/i })).toBeTruthy();
  });

  it('keeps browser spellcheck off', () => {
    render(<SearchBar onSearch={vi.fn()} />);

    expect(screen.getByRole('textbox').getAttribute('spellcheck')).toBe(
      'false'
    );
  });
});