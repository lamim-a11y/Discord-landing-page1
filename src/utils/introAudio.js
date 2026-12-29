/**
 * Tiny Web Audio synth used exclusively by the intro animation.
 * All sounds are generated at runtime – no audio files are required.
 */

const NOTE = {
  c5: 523.25,
  d5: 587.33,
  e5: 659.25,
  g5: 783.99,
  a5: 880.0,
  b5: 987.77,
  e6: 1318.51,
};

export function createIntroAudio(initialMuted = false) {
  let ctx = null;
  let master = null;
  let noiseBuffer = null;
  let muted = initialMuted;
  let disposed = false;
  const activeNodes = new Set();

  const AudioCtx =
    typeof window !== 'undefined' ? window.AudioContext || window.webkitAudioContext : undefined;

  function ensureContext() {
    if (disposed || !AudioCtx) return null;
    if (!ctx) {
      try {
        ctx = new AudioCtx();
        master = ctx.createGain();
        master.gain.value = muted ? 0 : 0.7;
        master.connect(ctx.destination);

        // 1s of white noise shared by whooshes and clicks.
        const length = Math.floor(ctx.sampleRate * 1.0);
        noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
      } catch {
        ctx = null;
        master = null;
        return null;
      }
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function track(node) {
    activeNodes.add(node);
    node.addEventListener?.('ended', () => activeNodes.delete(node));
  }

  function setMuted(value) {
    muted = Boolean(value);
    if (master && ctx) {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setTargetAtTime(muted ? 0 : 0.7, now, 0.03);
    }
  }

  function tone({ type = 'sine', from, to, start = 0, duration = 0.25, gain = 0.3, curve = 'exp' }) {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    const t0 = c.currentTime + start;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, from), t0);
    if (to != null && to !== from) {
      if (curve === 'exp') {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t0 + duration);
      } else {
        osc.frequency.linearRampToValueAtTime(Math.max(20, to), t0 + duration);
      }
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t0 + Math.min(0.012, duration * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(g).connect(master);
    osc.start(t0);
    osc.stop(t0 + duration + 0.03);
    track(osc);
  }

  function noise({
    start = 0,
    duration = 0.3,
    gain = 0.2,
    type = 'bandpass',
    from = 800,
    to = 2400,
    q = 1.1,
    curve = 'exp',
  }) {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    const t0 = c.currentTime + start;
    const src = c.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;
    const filter = c.createBiquadFilter();
    filter.type = type;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(Math.max(30, from), t0);
    if (to !== from) {
      if (curve === 'exp') filter.frequency.exponentialRampToValueAtTime(Math.max(30, to), t0 + duration);
      else filter.frequency.linearRampToValueAtTime(Math.max(30, to), t0 + duration);
    }
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t0 + duration * 0.32);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    src.connect(filter).connect(g).connect(master);
    src.start(t0);
    src.stop(t0 + duration + 0.05);
    track(src);
  }

  const api = {
    unlock() {
      ensureContext();
    },
    setMuted,
    isMuted: () => muted,

    /** Bright, rounded pop; each icon gets a rising pitch. */
    pop(index = 0) {
      const notes = [NOTE.c5, NOTE.d5, NOTE.e5, NOTE.g5, NOTE.a5, NOTE.b5, NOTE.e6];
      const base = notes[index % notes.length];
      tone({ type: 'triangle', from: base * 0.62, to: base * 1.32, duration: 0.2, gain: 0.32 });
      tone({ type: 'sine', from: base * 1.5, to: base * 2.05, duration: 0.12, gain: 0.14 });
      noise({ duration: 0.045, gain: 0.08, from: 2400, to: 900, q: 0.8 });
    },

    /** Air pressure sweep used when icons are pulled together. */
    whoosh(direction = 'up', duration = 0.55) {
      const up = direction === 'up';
      noise({
        duration,
        gain: up ? 0.34 : 0.24,
        from: up ? 280 : 2600,
        to: up ? 2600 : 240,
        q: 1.3,
        type: 'bandpass',
      });
      noise({
        duration: duration * 0.9,
        gain: 0.14,
        from: up ? 90 : 320,
        to: up ? 320 : 80,
        q: 0.8,
        type: 'lowpass',
      });
    },

    /** Low collision impact with a soft rubbery body. */
    thump(strength = 1) {
      tone({ type: 'sine', from: 172 * strength, to: 43, duration: 0.34, gain: 0.72 * strength });
      tone({ type: 'triangle', from: 310, to: 70, duration: 0.12, gain: 0.2 * strength });
      noise({ duration: 0.09, gain: 0.26 * strength, from: 520, to: 160, q: 0.7, type: 'lowpass' });
    },

    /** Squishy stretch right after a collision. */
    squish() {
      tone({ type: 'sine', from: 240, to: 420, duration: 0.16, gain: 0.12, curve: 'lin' });
      noise({ duration: 0.2, gain: 0.12, from: 700, to: 320, q: 2.2 });
    },

    /** Soft two-note chime for the final app icon reveal. */
    ding() {
      const start = 0;
      tone({ type: 'triangle', from: NOTE.e5, duration: 1.15, gain: 0.24, start });
      tone({ type: 'sine', from: NOTE.b5, duration: 1.05, gain: 0.16, start: start + 0.055 });
      tone({ type: 'sine', from: NOTE.e6, duration: 0.95, gain: 0.11, start: start + 0.11 });
      noise({ duration: 0.5, gain: 0.04, from: 3600, to: 6200, q: 0.9 });
    },

    /** Delicate shimmer for the wordmark. */
    sparkle() {
      tone({ type: 'sine', from: 1560, to: 2340, duration: 0.3, gain: 0.08, start: 0 });
      tone({ type: 'sine', from: 1975, to: 2960, duration: 0.34, gain: 0.06, start: 0.07 });
    },

    stopAll() {
      activeNodes.forEach((node) => {
        try {
          node.stop();
        } catch {
          /* already stopped */
        }
      });
      activeNodes.clear();
      if (master && ctx) {
        try {
          master.gain.cancelScheduledValues(ctx.currentTime);
          master.gain.setTargetAtTime(0, ctx.currentTime, 0.02);
        } catch {
          /* noop */
        }
      }
    },

    dispose() {
      api.stopAll();
      disposed = true;
      if (ctx) {
        const c = ctx;
        ctx = null;
        setTimeout(() => {
          c.close().catch(() => {});
        }, 120);
      }
    },
  };

  return api;
}
