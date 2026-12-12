// EMBERFALL — tiny WebAudio sound engine. No samples, no network.
// The context is created lazily and every call is safe before a user gesture.

let ctx = null;
let muted = false;

function audioContext() {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  if (!ctx) {
    try {
      ctx = new Ctor();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') {
    try {
      const resumed = ctx.resume();
      if (resumed && typeof resumed.catch === 'function') resumed.catch(() => {});
    } catch {
      /* autoplay policy — silently wait for the next gesture */
    }
  }
  return ctx;
}

function tone(freq, opts = {}) {
  const ac = audioContext();
  if (!ac || muted) return;
  const {
    type = 'sine',
    duration = 0.14,
    volume = 0.05,
    delay = 0,
    endFreq = null,
    attack = 0.008,
  } = opts;
  const start = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(30, freq), start);
  if (endFreq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), start + duration);
  }
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), start + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(start);
  osc.stop(start + duration + 0.03);
}

function noise(duration = 0.12, volume = 0.04, delay = 0, band = 900) {
  const ac = audioContext();
  if (!ac || muted) return;
  try {
    const frames = Math.max(1, Math.floor(ac.sampleRate * duration));
    const buffer = ac.createBuffer(1, frames, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frames; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
    }
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = band;
    filter.Q.value = 0.8;
    const gain = ac.createGain();
    gain.gain.value = volume;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start(ac.currentTime + delay);
  } catch {
    /* audio is decoration; never break the game */
  }
}

export function sfx(name) {
  if (muted) return;
  try {
    switch (name) {
      case 'click':
        tone(560, { type: 'triangle', duration: 0.055, volume: 0.032, endFreq: 720 });
        break;
      case 'card':
        tone(310, { type: 'triangle', duration: 0.13, volume: 0.045, endFreq: 760 });
        noise(0.07, 0.018, 0, 1600);
        break;
      case 'hit':
        noise(0.16, 0.055, 0, 720);
        tone(155, { type: 'sawtooth', duration: 0.18, volume: 0.055, endFreq: 62 });
        tone(308, { type: 'square', duration: 0.06, volume: 0.018, endFreq: 180 });
        break;
      case 'block':
        tone(240, { type: 'triangle', duration: 0.16, volume: 0.04, endFreq: 190 });
        tone(620, { type: 'sine', duration: 0.2, volume: 0.025, endFreq: 540 });
        break;
      case 'heal':
        [392, 523.25, 659.25].forEach((f, i) => {
          tone(f, { type: 'sine', duration: 0.26, volume: 0.036, delay: i * 0.075 });
        });
        break;
      case 'coin':
        [880, 1318.5].forEach((f, i) => {
          tone(f, { type: 'triangle', duration: 0.17, volume: 0.035, delay: i * 0.065 });
        });
        break;
      case 'hurt':
        tone(142, { type: 'sawtooth', duration: 0.28, volume: 0.055, endFreq: 58 });
        tone(214, { type: 'square', duration: 0.1, volume: 0.018, endFreq: 90 });
        break;
      case 'victory':
        [261.63, 329.63, 392, 523.25, 659.25].forEach((f, i) => {
          tone(f, { type: 'triangle', duration: 0.52, volume: 0.04, delay: i * 0.115 });
        });
        break;
      case 'defeat':
        [220, 174.61, 146.83, 110].forEach((f, i) => {
          tone(f, { type: 'sine', duration: 0.7, volume: 0.045, delay: i * 0.17, endFreq: f * 0.82 });
        });
        break;
      case 'turn':
        tone(392, { type: 'sine', duration: 0.4, volume: 0.028 });
        tone(587.33, { type: 'sine', duration: 0.55, volume: 0.022, delay: 0.06 });
        break;
      default:
        tone(420, { type: 'triangle', duration: 0.06, volume: 0.025 });
    }
  } catch {
    /* ignore audio failures */
  }
}

export function toggleMute() {
  muted = !muted;
  if (!muted) sfx('click');
  return muted;
}

export function isMuted() {
  return muted;
}
