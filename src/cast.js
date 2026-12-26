import { PL } from './content/pl.js';
import { PEOPLE } from './content/people.js';

// Who is who in the hotel (docs/PROLOG-BIURO.md, "Role w hotelu"). Scenes and radio messages speak of roles (baza, piwnica, pietro); which
// person that is depends on whom the player called in the prologue: flags with_ewa, with_magda, with_tomek, with_zbyszek (three of them).
// Without three (the prologue skipped, an older cassette) it is Ewa, Magda and Tomek. From the scene "split" on the flag cellar says who is down in the
// cellar and the other two share the rest (docs/AKT-1.md ch. 4); before it, and on older cassettes, everybody has their usual place.
//   who speaks: a role = whoever has it; a person = something only they would say: when they are not there, the line is left out
//   a text: one string for everybody, or { tomek: '…', zbyszek: '…' }, each in their own words
export const TEAM = 3;
const OWNERS = Object.keys(PEOPLE).filter((id) => PEOPLE[id].role);
export const ROLES = OWNERS.map((id) => PEOPLE[id].role);

export const team = (flags) => Object.keys(PEOPLE).filter((id) => flags[`with_${id}`]);
// Who shares the work when somebody has gone down to the cellar: the base first, in this order; the other one gets floor 1
const BASE_FIRST = ['ewa', 'zbyszek', 'magda', 'tomek'];
export function cast(flags) { // role → person
  const t = team(flags), full = t.length === TEAM, spare = t.find((id) => !PEOPLE[id].role);
  const all = full ? t : OWNERS;
  if (all.includes(flags.cellar)) { const [baza, pietro] = BASE_FIRST.filter((id) => all.includes(id) && id !== flags.cellar); return { baza, piwnica: flags.cellar, pietro }; } // the player has divided the work (scene split)
  return Object.fromEntries(OWNERS.map((id) => [PEOPLE[id].role, !full || t.includes(id) ? id : spare]));
}
// …and who is still there: whoever has vanished (flags gone_piwnica, gone_pietro, gone_baza) says nothing and stands nowhere
export const present = (flags) => Object.entries(cast(flags)).filter(([role]) => !flags['gone_' + role]).map(([, id]) => id);
export const lost = (flags, who) => Object.entries(cast(flags)).some(([role, id]) => id === who && flags['gone_' + role]); // nobody hears from them again
// One line for this crew: { who, text, id } or null when nobody here would say it. id = the name of its recording: another one when
// somebody else than the usual person of the role speaks
export function lineFor(flags, name, text, id) {
  const crew = cast(flags), who = crew[name] || name;
  if (PEOPLE[who] && !present(flags).includes(who)) return null;
  const words = typeof text === 'object' ? text[who] : text;
  return words ? { who, text: words, id: crew[name] && PEOPLE[who].role !== name ? `${id}_${who}` : id } : null;
}
// Whoever is called by name in a line has it recorded once for each name: ladder_x-tomek, ladder_x-zbyszek
export const calling = (id, text, flags) => id + [...new Set([...(text || '').matchAll(/\{(baza|piwnica|pietro)\b/g)].map((m) => '-' + cast(flags)[m[1]]))].join('');
// Names in tasks and hints: {pietro} → Tomek, {pietro kogo} → Tomka, {pietro kim} → z Tomkiem (the forms: PL.crew); {pietro his|her} → the first word for a man, the second for a woman
export const named = (text, flags) => text?.replace(/\{(\w+)(?: ([^}]+))?\}/g, (_, role, form = 'kto') => { const p = PL.crew[cast(flags)[role]]; return form.includes('|') ? form.split('|')[p.she ? 1 : 0] : p[form]; });
