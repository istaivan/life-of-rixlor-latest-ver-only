/* SFXManager.js — Life of Rixlor v0.8.7
 *
 * Procedural sound effects using Web Audio API. No MP3 assets required.
 * Each effect is generated on-the-fly so the asset footprint stays tiny
 * (the OST mp3s already dominate the download size).
 *
 * Volume defaults:
 *   - SFX bus at 0.35 by default (well below the 0.45 music baseline so
 *     effects sit under the music rather than competing with it)
 *   - User can mute with `N` key (paired with M for music shuffle)
 *
 * Effect vocabulary (kept small to match the contemplative pace):
 *   - click        : UI confirm tap (E to end turn, menu navigation)
 *   - clash        : combat melee impact (squad attacks another squad)
 *   - break        : squad's morale breaks / HP hits zero
 *   - footstep     : squad moves on the battle grid
 *   - whetstone    : a name engraves on the Whetstone in Firenight
 *   - flame        : Fire doctrine attack bonus triggers
 *   - water        : Water doctrine attack bonus triggers
 *   - dream        : Takālu dream transition
 *   - victory      : battle won
 *   - defeat       : battle lost
 *
 * Compatibility: WebAudio is available everywhere modern Phaser runs. If
 * AudioContext init fails (very old browsers), all sfx calls become no-ops.
 */
(function (global) {
  'use strict';

  class SFXManager {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.muted = false;
      this.volume = 0.35;
      this._initFailed = false;
    }

    _ensureCtx() {
      if (this.ctx || this._initFailed) return;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) { this._initFailed = true; return; }
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.volume;
        this.master.connect(this.ctx.destination);
      } catch (e) {
        console.warn('SFX: AudioContext init failed:', e);
        this._initFailed = true;
      }
    }

    setMuted(m) {
      this.muted = !!m;
      if (this.master) this.master.gain.value = this.muted ? 0 : this.volume;
    }

    toggleMuted() {
      this.setMuted(!this.muted);
      return this.muted;
    }

    setVolume(v) {
      this.volume = Math.max(0, Math.min(1, v));
      if (this.master && !this.muted) this.master.gain.value = this.volume;
    }

    /* ─── Low-level primitive: single oscillator with ADSR-ish envelope ── */
    _tone(opts) {
      this._ensureCtx();
      if (!this.ctx || this.muted) return;
      // Resume context if browser autoplay policy paused it
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = opts.type || 'sine';
      osc.frequency.setValueAtTime(opts.freq || 440, now);
      if (opts.sweepTo) {
        osc.frequency.exponentialRampToValueAtTime(
          Math.max(1, opts.sweepTo),
          now + (opts.dur || 0.1));
      }
      const peak = opts.peak == null ? 0.5 : opts.peak;
      const dur = opts.dur || 0.1;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peak, now + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain).connect(this.master);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    /* ─── Low-level primitive: short noise burst ─────────────────────── */
    _noise(opts) {
      this._ensureCtx();
      if (!this.ctx || this.muted) return;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      const now = this.ctx.currentTime;
      const dur = opts.dur || 0.08;
      const buf = this.ctx.createBuffer(1, Math.max(1, dur * this.ctx.sampleRate),
                                        this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filt = this.ctx.createBiquadFilter();
      filt.type = opts.filter || 'bandpass';
      filt.frequency.value = opts.freq || 1200;
      filt.Q.value = opts.q || 1;
      const gain = this.ctx.createGain();
      const peak = opts.peak == null ? 0.35 : opts.peak;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peak, now + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(filt).connect(gain).connect(this.master);
      src.start(now);
      src.stop(now + dur + 0.02);
    }

    /* ─── Named effects (the public API the scenes call) ─────────────── */
    click() {
      this._tone({ type: 'square', freq: 880, sweepTo: 660, dur: 0.06, peak: 0.18 });
    }

    clash() {
      // Two simultaneous noise bursts + a metallic ring
      this._noise({ freq: 2400, q: 2, dur: 0.06, peak: 0.32 });
      this._noise({ freq: 600, q: 1.2, dur: 0.10, peak: 0.20 });
      this._tone({ type: 'triangle', freq: 1100, sweepTo: 380, dur: 0.18, peak: 0.22 });
    }

    break_() {
      // Falling minor third, low and ominous
      this._tone({ type: 'sawtooth', freq: 220, sweepTo: 70, dur: 0.5, peak: 0.28 });
      this._noise({ freq: 350, q: 0.8, dur: 0.4, peak: 0.10 });
    }

    footstep() {
      // Soft thump
      this._noise({ filter: 'lowpass', freq: 200, q: 0.7, dur: 0.05, peak: 0.10 });
    }

    whetstone() {
      // Stone-on-stone scrape: filtered noise + slow descending tone
      this._noise({ filter: 'bandpass', freq: 1800, q: 4, dur: 0.45, peak: 0.16 });
      this._tone({ type: 'triangle', freq: 200, sweepTo: 140, dur: 0.45, peak: 0.10 });
    }

    flame() {
      // Hot crackle + bright upward chirp
      this._noise({ filter: 'highpass', freq: 2000, q: 0.5, dur: 0.25, peak: 0.14 });
      this._tone({ type: 'triangle', freq: 660, sweepTo: 1320, dur: 0.18, peak: 0.18 });
    }

    water() {
      // Low burbling tone with descending sweep
      this._tone({ type: 'sine', freq: 440, sweepTo: 220, dur: 0.4, peak: 0.18 });
      this._tone({ type: 'sine', freq: 660, sweepTo: 330, dur: 0.4, peak: 0.12 });
    }

    dream() {
      // Ethereal chord — three sines slightly detuned
      this._tone({ type: 'sine', freq: 523.25, dur: 0.9, peak: 0.10 });
      this._tone({ type: 'sine', freq: 659.25, dur: 0.9, peak: 0.10 });
      this._tone({ type: 'sine', freq: 783.99, dur: 0.9, peak: 0.10 });
    }

    victory() {
      // Major triad arpeggio ascending
      const root = 261.63; // C4
      this._tone({ type: 'triangle', freq: root,        dur: 0.18, peak: 0.20 });
      setTimeout(() => this._tone({ type: 'triangle', freq: root * 1.25,  dur: 0.18, peak: 0.20 }), 140);
      setTimeout(() => this._tone({ type: 'triangle', freq: root * 1.5,   dur: 0.18, peak: 0.20 }), 280);
      setTimeout(() => this._tone({ type: 'triangle', freq: root * 2,     dur: 0.45, peak: 0.24 }), 420);
    }

    defeat() {
      // Falling minor — slow and sombre
      this._tone({ type: 'sawtooth', freq: 220, dur: 0.4,  peak: 0.20 });
      setTimeout(() => this._tone({ type: 'sawtooth', freq: 196, dur: 0.4,  peak: 0.20 }), 360);
      setTimeout(() => this._tone({ type: 'sawtooth', freq: 175, dur: 0.7,  peak: 0.22 }), 720);
    }
  }

  global.SFX = new SFXManager();
})(window);
