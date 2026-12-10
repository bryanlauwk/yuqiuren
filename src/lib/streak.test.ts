import { describe, expect, it } from 'vitest';
import { getStreakBonus } from './streak';

describe('getStreakBonus', () => {
  it('1st title gives +0', () => expect(getStreakBonus(1)).toBe(0));
  it('4 in a row gives +3', () => expect(getStreakBonus(4)).toBe(3));
  it('5 in a row gives +4', () => expect(getStreakBonus(5)).toBe(4));
  it('6 in a row gives +5 (no cap)', () => expect(getStreakBonus(6)).toBe(5));
});

import { getCurrentStreak } from './streak';
describe('getCurrentStreak', () => {
  const sessions = [{ id: 's3' }, { id: 's2' }, { id: 's1' }];
  const win = (s: string) => ({ session_id: s, player_id: 'p', result_type: 'champion' });
  it('counts consecutive latest titles', () => {
    expect(getCurrentStreak('p', sessions, [win('s3'), win('s2'), win('s1')])).toBe(3);
  });
  it('a missed session ends the streak', () => {
    expect(getCurrentStreak('p', sessions, [win('s3'), win('s1')])).toBe(1);
  });
  it('no title in the latest session means no streak', () => {
    expect(getCurrentStreak('p', sessions, [win('s2'), win('s1')])).toBe(0);
  });
});
