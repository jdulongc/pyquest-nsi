// Effets sonores doux style jeu rétro synthétisés avec Web Audio API (aucun fichier externe).

export class SoundEffects {
  constructor(isEnabledFn) {
    this.isEnabledFn = isEnabledFn;
    this.ctx = null;
  }

  _ensureCtx() {
    if (!this.isEnabledFn()) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _tone(freq, duration = 0.09, type = 'triangle', gainVal = 0.08, delay = 0) {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  click() {
    this._tone(520, 0.045, 'triangle', 0.05);
  }

  error() {
    this._tone(220, 0.12, 'sawtooth', 0.05, 0);
    this._tone(180, 0.16, 'sawtooth', 0.045, 0.08);
  }

  victory() {
    this._tone(523.25, 0.11, 'triangle', 0.08, 0);
    this._tone(659.25, 0.11, 'triangle', 0.08, 0.09);
    this._tone(783.99, 0.12, 'triangle', 0.085, 0.18);
    this._tone(1046.5, 0.24, 'triangle', 0.09, 0.28);
  }
}
