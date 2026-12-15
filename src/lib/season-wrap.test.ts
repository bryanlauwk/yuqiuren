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
import { seasonHighlights } from './season-wrap';
describe('season highlights', () => {
  const sessions = [{id:'a',session_date:'2026-01-05'},{id:'b',session_date:'2026-06-01'},{id:'c',session_date:'2026-12-14'},{id:'d',session_date:'2027-01-04'}];
  const r = (session_id:string, player_id:string, result_type:string, total_points:number) => ({session_id,player_id,result_type,total_points});
  const h = seasonHighlights(2026,'2026-12-14',sessions,[r('a','X','champion',5),r('a','Y','attendance',1),r('b','Y','runner_up',3),r('c','Y','champion',6),r('c','X','runner_up',3),r('d','Y','champion',99)]);
  it('picks the biggest second-half gain as dark horse', () => expect(h.darkHorse).toEqual({player_id:'Y',first:4,second:6,gain:2}));
  it('keeps tied finalists from champion and runner-up finishes', () => expect(h.finalists.map(f=>f.player_id).sort()).toEqual(['X','Y']));
  it('ignores matches after the final', () => expect(h.bestNight).toEqual({player_id:'Y',date:'2026-12-14',points:6}));
});
describe('dark horse', () => {
  it('skips the season champion', () => expect(seasonHighlights(2026,'2026-12-31',[{id:'a',session_date:'2026-01-01'},{id:'b',session_date:'2026-07-01'}],[{session_id:'b',player_id:'C',result_type:'champion',total_points:9},{session_id:'b',player_id:'D',result_type:'attendance',total_points:1}],'C').darkHorse?.player_id).toBe('D'));
});
