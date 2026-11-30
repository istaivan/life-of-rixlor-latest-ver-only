/* SaveSystem.js — Life of Rixlor v0.7
 *
 * Named-slot save/load with schema versioning + export/import.
 * Direct port-pattern from Flight of the Flightless v20.25.
 *
 * Storage: localStorage under key "rixlor:save:<slot>"
 * Index:   localStorage under key "rixlor:slot-index"
 * Hi-score: localStorage under key "rixlor:hiscore"
 */

(function (global) {
  'use strict';

  const SCHEMA_VERSION = 1;
  const SLOT_PREFIX = 'rixlor:save:';
  const SLOT_INDEX_KEY = 'rixlor:slot-index';
  const HISCORE_KEY = 'rixlor:hiscore';
  const MAX_HISCORES = 20;

  class SaveSystem {
    constructor() {}

    // ─── Slots ────────────────────────────────────────────────────────────
    listSlots() {
      try {
        const raw = localStorage.getItem(SLOT_INDEX_KEY);
        if (!raw) return [];
        return JSON.parse(raw);
      } catch (e) { return []; }
    }

    saveSlot(slotName, state) {
      const payload = {
        schema: SCHEMA_VERSION,
        savedAt: new Date().toISOString(),
        state
      };
      try {
        localStorage.setItem(SLOT_PREFIX + slotName, JSON.stringify(payload));
        const idx = this.listSlots();
        const existing = idx.find(s => s.name === slotName);
        if (existing) {
          existing.savedAt = payload.savedAt;
          existing.chapter = state.chapter || existing.chapter;
        } else {
          idx.push({ name: slotName, savedAt: payload.savedAt, chapter: state.chapter || '?' });
        }
        localStorage.setItem(SLOT_INDEX_KEY, JSON.stringify(idx));
        return true;
      } catch (e) {
        console.error('Save failed:', e);
        return false;
      }
    }

    loadSlot(slotName) {
      try {
        const raw = localStorage.getItem(SLOT_PREFIX + slotName);
        if (!raw) return null;
        const payload = JSON.parse(raw);
        return this._migrate(payload);
      } catch (e) { return null; }
    }

    deleteSlot(slotName) {
      try {
        localStorage.removeItem(SLOT_PREFIX + slotName);
        const idx = this.listSlots().filter(s => s.name !== slotName);
        localStorage.setItem(SLOT_INDEX_KEY, JSON.stringify(idx));
        return true;
      } catch (e) { return false; }
    }

    _migrate(payload) {
      // Schema migration framework. v1 is current; future versions will
      // upgrade older payloads here before returning.
      if (payload.schema === SCHEMA_VERSION) return payload.state;
      // Future: if (payload.schema === 1 && SCHEMA_VERSION === 2) {...}
      return payload.state;
    }

    // ─── Hi-scores ────────────────────────────────────────────────────────
    getHiScores() {
      try {
        const raw = localStorage.getItem(HISCORE_KEY);
        if (!raw) return this._defaultHiScores();
        const list = JSON.parse(raw);
        return list.slice(0, MAX_HISCORES);
      } catch (e) { return this._defaultHiScores(); }
    }

    addHiScore(entry) {
      // entry: { initials, score, chapter, kills, date }
      const list = this.getHiScores();
      list.push({
        initials: (entry.initials || 'AAA').toUpperCase().padEnd(3, ' ').slice(0, 3),
        score: entry.score | 0,
        chapter: entry.chapter || '?',
        kills: entry.kills | 0,
        date: entry.date || new Date().toISOString().slice(0, 10)
      });
      list.sort((a, b) => b.score - a.score);
      const trimmed = list.slice(0, MAX_HISCORES);
      try { localStorage.setItem(HISCORE_KEY, JSON.stringify(trimmed)); }
      catch (e) { console.error('Hi-score save failed:', e); }
      // Return the index of the new entry (or -1 if it didn't make the cut)
      const idx = trimmed.findIndex(
        e => e.initials === entry.initials && e.score === (entry.score | 0)
      );
      return idx;
    }

    qualifies(score) {
      const list = this.getHiScores();
      if (list.length < MAX_HISCORES) return true;
      return score > list[list.length - 1].score;
    }

    resetHiScores() {
      localStorage.removeItem(HISCORE_KEY);
    }

    _defaultHiScores() {
      // Seed table — characters from the lore so the splash feels populated
      // even on a fresh install. Per the RTCH precedent.
      return [
        { initials: 'BAR', score: 9999, chapter: 'Ash Court',  kills: 999, date: '????-??-??' },
        { initials: 'TKL', score: 7777, chapter: 'Open Garden', kills:   0, date: '????-??-??' },
        { initials: 'GHR', score: 5500, chapter: 'Lamp Below', kills: 240, date: '????-??-??' },
        { initials: 'IGA', score: 5200, chapter: 'Ash Court',  kills: 312, date: '????-??-??' },
        { initials: 'VND', score: 4800, chapter: 'Citadel',    kills: 188, date: '????-??-??' },
        { initials: 'SHD', score: 4400, chapter: 'Encampment', kills: 156, date: '????-??-??' },
        { initials: 'ALT', score: 4000, chapter: 'L.A.A.A.A.M.', kills:   0, date: '????-??-??' },
        { initials: 'UNI', score: 3800, chapter: 'Harbor Gate',kills: 142, date: '????-??-??' },
        { initials: 'MHT', score: 3300, chapter: 'Scriptorium',kills:   1, date: '????-??-??' },
        { initials: 'KRS', score: 3000, chapter: 'Laundry',    kills:   0, date: '????-??-??' },
        { initials: 'LOE', score: 2700, chapter: 'Garden',     kills:   0, date: '????-??-??' },
        { initials: 'HSK', score: 2500, chapter: 'Long Reading', kills:   0, date: '????-??-??' },
        { initials: 'BRZ', score: 2200, chapter: 'NW Tower',   kills:  98, date: '????-??-??' },
        { initials: 'OZO', score: 2000, chapter: 'SW Tower',   kills: 110, date: '????-??-??' },
        { initials: 'ARN', score: 1800, chapter: 'NE Tower',   kills:  72, date: '????-??-??' },
        { initials: 'CAR', score: 1500, chapter: 'Aisholm',    kills:   0, date: '????-??-??' },
        { initials: 'MNM', score: 1200, chapter: 'Walk-Route', kills:   0, date: '????-??-??' },
        { initials: 'AAA', score:  800, chapter: 'Mines L1',   kills:  12, date: '????-??-??' },
        { initials: 'AAA', score:  500, chapter: 'Mines L1',   kills:   8, date: '????-??-??' },
        { initials: 'AAA', score:  100, chapter: 'Mines L1',   kills:   2, date: '????-??-??' },
      ];
    }
  }

  global.SaveSystem = SaveSystem;
})(window);
