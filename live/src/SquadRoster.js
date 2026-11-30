/* SquadRoster.js — Life of Rixlor v1.1
 *
 * Feature #15 (four-of-eight squad choice) + #14 (party UI roles), per
 * docs/09. The player commands a war-line, not a lone hero; at the Choosing
 * Room they pick FOUR of the EIGHT orcish squad archetypes, and those four
 * become the friendly squads (F1-F4) in every subsequent battle, carrying
 * their stats and their per-class quirks.
 *
 * F1 is always Rixlor himself (the Hewer-line commander); the player picks
 * the other three from the remaining seven. (Rixlor is locked in so the
 * cross-genre hero projection still has a home squad.)
 *
 * Pure data + helpers, Phaser-free, so it can be smoke-tested in Node.
 * Names are the v0.8.9 orcish archetypes — NOT Wizardry classes.
 */

(function (global) {
  'use strict';

  // role: 'line' (front, blocks) | 'skirmish' (fast, can reach back row) |
  //       'support' (buffs/heals-adjacent) | 'command' (morale aura).
  // quirk: a short tag the BattleScene can act on.
  const ARCHETYPES = {
    hewer:       { id: 'hewer',       name: 'Hewer',         role: 'line',
                   hp: 40, atk: 12, def: 6, morale: 100, type: 'infantry',
                   quirk: 'cleave', blurb: 'Heavy choppers. Open the wound; let the line pour in.' },
    spearsworn:  { id: 'spearsworn',  name: 'Spear-Sworn',   role: 'line',
                   hp: 36, atk: 9,  def: 8, morale: 100, type: 'infantry',
                   quirk: 'brace', blurb: 'A wall of points. They do not move, and so nothing moves them.' },
    skirmisher:  { id: 'skirmisher',  name: 'Skirmisher',    role: 'skirmish',
                   hp: 26, atk: 10, def: 3, morale: 95,  type: 'skirmisher',
                   quirk: 'reach', blurb: 'Quick feet. They strike the rank behind the rank.' },
    augur:       { id: 'augur',       name: 'Augur',         role: 'support',
                   hp: 24, atk: 6,  def: 4, morale: 90,  type: 'skirmisher',
                   quirk: 'foresee', blurb: 'Reads the field. Grants +TP each turn for thy tactics.' },
    drumbearer:  { id: 'drumbearer',  name: 'Drum-Bearer',   role: 'command',
                   hp: 28, atk: 7,  def: 5, morale: 110, type: 'infantry',
                   quirk: 'aura', blurb: 'Keeps the beat of the advance. Lifts the morale of the whole line.' },
    quartermaster:{id: 'quartermaster',name:'Quartermaster', role: 'support',
                   hp: 30, atk: 7,  def: 6, morale: 100, type: 'infantry',
                   quirk: 'mend', blurb: 'Carries the bandages and the spare hafts. Knits a nearby squad each turn.' },
    quiethand:   { id: 'quiethand',   name: 'Quiet-Hand',    role: 'skirmish',
                   hp: 22, atk: 13, def: 2, morale: 90,  type: 'skirmisher',
                   quirk: 'assassin', blurb: 'The knife in the dark. Heavy first strike; fragile after.' },
    bannerwarden:{ id: 'bannerwarden',name: 'Banner-Warden', role: 'command',
                   hp: 34, atk: 8,  def: 7, morale: 115, type: 'infantry',
                   quirk: 'hold', blurb: 'Bears the colors. While it stands, the line will not break.' }
  };

  // The order they appear in selection UIs.
  const ORDER = ['hewer','spearsworn','skirmisher','augur',
                 'drumbearer','quartermaster','quiethand','bannerwarden'];

  // Rixlor's own squad is always present as F1, an enhanced Hewer-line.
  function rixlorSquad() {
    return { id: 'F1', archetype: 'hewer', name: 'Rixlor',
             role: 'line', type: 'infantry',
             hp: 44, atk: 13, def: 7, morale: 100, quirk: 'cleave', isRixlor: true };
  }

  // Build the friendly squad list (F1..F4) from a chosen-three array of
  // archetype ids. Positions are filled by the BattleScene; this returns the
  // stat templates. Falls back to a sensible default trio if none chosen.
  function buildParty(chosenThree, fallen) {
    const dead = fallen || [];
    const picks = (chosenThree && chosenThree.length)
      ? chosenThree.slice(0, 3).filter(id => dead.indexOf(id) < 0)
      : ['spearsworn', 'skirmisher', 'drumbearer'].filter(id => dead.indexOf(id) < 0);
    const party = [rixlorSquad()];
    picks.forEach((id, i) => {
      const a = ARCHETYPES[id];
      if (!a) return;
      party.push({
        id: 'F' + (i + 2), archetype: a.id, name: a.name,
        role: a.role, type: a.type,
        hp: a.hp, atk: a.atk, def: a.def, morale: a.morale, quirk: a.quirk
      });
    });
    return party;
  }

  function archetype(id) { return ARCHETYPES[id] || null; }

  global.SquadRoster = { ARCHETYPES, ORDER, rixlorSquad, buildParty, archetype };
})(window);
