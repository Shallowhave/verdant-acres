/* Verdant Acres — sounds.
   Tiny WebAudio bleeps made with oscillators: no audio files, no
   network. The context is created on the first user gesture, so
   browsers never autoplay anything. */

const VerdantAudio = {
  ctx: null,
  enabled: true,

  ensureContext: function () {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },

  /* One short tone. freq in Hz, seconds long, sine/triangle/square. */
  tone: function (freq, seconds, type, volume, when) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const start = ctx.currentTime + (when || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume || 0.12, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.05);
  },

  /* Named game sounds, each a little melody of tones. */
  play: function (name) {
    if (!this.enabled) return;
    if (name === 'plant') { this.tone(520, 0.09, 'triangle', 0.12); this.tone(660, 0.1, 'triangle', 0.1, 0.07); }
    else if (name === 'till') { this.tone(180, 0.08, 'square', 0.06); this.tone(140, 0.08, 'square', 0.05, 0.06); }
    else if (name === 'water') { this.tone(880, 0.12, 'sine', 0.08); this.tone(660, 0.14, 'sine', 0.08, 0.09); this.tone(520, 0.16, 'sine', 0.07, 0.18); }
    else if (name === 'harvest') { this.tone(523, 0.1, 'triangle', 0.12); this.tone(659, 0.1, 'triangle', 0.12, 0.08); this.tone(784, 0.16, 'triangle', 0.12, 0.16); }
    else if (name === 'coin') { this.tone(988, 0.09, 'sine', 0.1); this.tone(1319, 0.18, 'sine', 0.1, 0.08); }
    else if (name === 'buy') { this.tone(740, 0.08, 'triangle', 0.1); this.tone(988, 0.12, 'triangle', 0.1, 0.07); }
    else if (name === 'error') { this.tone(160, 0.16, 'square', 0.05); }
    else if (name === 'click') { this.tone(600, 0.05, 'sine', 0.06); }
    else if (name === 'day') { this.tone(392, 0.12, 'triangle', 0.1); this.tone(523, 0.12, 'triangle', 0.1, 0.1); this.tone(659, 0.2, 'triangle', 0.1, 0.2); }
    else if (name === 'season') { this.tone(523, 0.14, 'triangle', 0.1); this.tone(587, 0.14, 'triangle', 0.1, 0.12); this.tone(659, 0.14, 'triangle', 0.1, 0.24); this.tone(784, 0.24, 'triangle', 0.1, 0.36); }
  },

  toggle: function () {
    this.enabled = !this.enabled;
    return this.enabled;
  }
};
