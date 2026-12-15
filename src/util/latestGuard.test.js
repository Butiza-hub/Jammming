import { describe, it, expect } from 'vitest';
import createLatestGuard from './latestGuard';

describe('createLatestGuard', () => {
  it('treats a single call as current', () => {
    const start = createLatestGuard();
    const isCurrent = start();

    expect(isCurrent()).toBe(true);
  });

  it('marks an earlier call as stale once a newer one starts', () => {
    const start = createLatestGuard();
    const first = start();
    const second = start();

    expect(first()).toBe(false);
    expect(second()).toBe(true);
  });

  it('keeps only the newest of several calls current', () => {
    const start = createLatestGuard();
    const first = start();
    const second = start();
    const third = start();

    expect([first(), second(), third()]).toEqual([false, false, true]);
  });

  it('keeps separate guards independent', () => {
    const startA = createLatestGuard();
    const startB = createLatestGuard();
    const a = startA();
    startB();

    expect(a()).toBe(true);
  });
});