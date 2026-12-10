import { describe, it, expect } from 'vitest';
import getSearchMessage from './searchMessage';

describe('getSearchMessage', () => {
  it('shows nothing before any search has run', () => {
    const message = getSearchMessage({
      searchTerm: '',
      resultCount: 0,
      failed: false,
    });
    expect(message).toBe('');
  });

  it('shows nothing when there are results', () => {
    const message = getSearchMessage({
      searchTerm: 'Billie Jean',
      resultCount: 3,
      failed: false,
    });
    expect(message).toBe('');
  });

  it('says no songs were found and repeats the search term', () => {
    const message = getSearchMessage({
      searchTerm: 'Billie Jeen',
      resultCount: 0,
      failed: false,
    });
    expect(message).toMatch(/no songs found/i);
    expect(message).toContain('Billie Jeen');
  });

  it('blames the connection, not the search, when the request failed', () => {
    const message = getSearchMessage({
      searchTerm: 'Billie Jean',
      resultCount: 0,
      failed: true,
    });
    expect(message).toMatch(/connection/i);
    expect(message).not.toMatch(/no songs found/i);
  });
});