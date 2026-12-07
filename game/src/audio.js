// All sound is synthesized with WebAudio: no audio files, no network, nothing to load.
// Every call is guarded, so a browser with no audio (or a headless one) simply stays quiet.
export function createAudio() {
  let context = null;

  function ensure() {
    if (context) return context;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
      if (context.state === 'suspended') void context.resume();
    } catch {
      context = null;
    }
    return context;
  }

  /** One oscillator note with a quick fade in and out. */
  function tone(freq, seconds, type, gainValue, slideTo) {
    const ctx = ensure();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const now = ctx.currentTime;
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + seconds);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainValue, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + seconds + 0.05);
    } catch {
      // A sound that fails must never break the game.
    }
  }

  /** A short burst of filtered noise, for pours and match strikes. */
  function noise(seconds, gainValue, filterFreq) {
    const ctx = ensure();
    if (!ctx) return;
    try {
      const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = filterFreq;
      const gain = ctx.createGain();
      gain.gain.value = gainValue;
      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start();
    } catch {
      // Silence is fine; the game goes on.
    }
  }

  return {
    /** Call from the first user gesture so the browser unlocks sound. */
    unlock() {
      ensure();
    },
    click() {
      tone(660, 0.06, 'sine', 0.08);
    },
    pour() {
      noise(0.5, 0.05, 1200);
    },
    strike() {
      noise(0.12, 0.12, 4000);
      tone(180, 0.1, 'sawtooth', 0.04);
    },
    creak() {
      tone(140, 0.7, 'sawtooth', 0.06, 70);
    },
    horn() {
      tone(196, 0.9, 'triangle', 0.15);
      tone(147, 0.9, 'triangle', 0.12);
    },
    chime() {
      tone(880, 0.4, 'sine', 0.08);
      tone(1318, 0.5, 'sine', 0.05);
    },
  };
}
