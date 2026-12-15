import { describe, it, expect } from 'vitest';
import { awardLeaders, canWrapYear, type WrappedPlayer } from './season-wrap';
import { validatePhotoFiles } from './match-photos';
const players: WrappedPlayer[] = ['A','B','C'].map((name,i) => ({ player_id:name,name,avatar_url:null,points:10-i,played:i===2?2:5,titles:1,longest_streak:i===2?1:3 }));
describe('annual wrap rules', () => {
  it('keeps all tied attendance stars', () => expect(awardLeaders(players,'played').map(p=>p.name)).toEqual(['A','B']));
  it('keeps all tied longest streak leaders', () => expect(awardLeaders(players,'longest_streak').map(p=>p.name)).toEqual(['A','B']));
  it('only allows a final match from its selected year', () => expect(canWrapYear(2027,'a',[{id:'a',session_date:'2026-12-14'}],[{session_id:'a'}])).toBe(false));
  it('requires recorded final match results', () => expect(canWrapYear(2026,'a',[{id:'a',session_date:'2026-12-14'}],[])).toBe(false));
  it('allows a recorded match in 2026', () => expect(canWrapYear(2026,'a',[{id:'a',session_date:'2026-12-14'}],[{session_id:'a'}])).toBe(true));
  it('allows a recorded match in later years', () => expect(canWrapYear(2027,'b',[{id:'b',session_date:'2027-12-20'}],[{session_id:'b'}])).toBe(true));
});
describe('multiple photos', () => {
  it('accepts a batch without replacing earlier images', () => expect(() => validatePhotoFiles([{type:'image/jpeg',size:100},{type:'image/png',size:200}])).not.toThrow());
  it('rejects an oversized photo', () => expect(() => validatePhotoFiles([{type:'image/jpeg',size:11*1024*1024}])).toThrow('10 MB'));
  it('rejects non-image files', () => expect(() => validatePhotoFiles([{type:'text/html',size:100}])).toThrow('JPG'));
});
