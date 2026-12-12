// Synthesized gamelan: saron keys, kempul gongs and soft drum hits, all
// WebAudio, no files. Sound starts on the first user gesture.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

// Pelog-ish scale, bright metallic partials like a saron key.
const SCALE = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3, 587.3, 659.3];

function tone(freq, { type = 'sine', gain = 0.16, decay = 0.7, delay = 0 } = {}) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  for (const [mult, level] of [[1, 1], [2.76, 0.35], [5.4, 0.12]]) {
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq * mult;
    amp.gain.setValueAtTime(gain * level, t0);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + decay);
    osc.connect(amp).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + decay + 0.05);
  }
}

function noiseBurst({ gain = 0.12, decay = 0.16, freq = 900 } = {}) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime;
  const buffer = ac.createBuffer(1, ac.sampleRate * decay, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  card() { tone(SCALE[3 + Math.floor(Math.random() * 3)], { gain: 0.1, decay: 0.45 }); },
  hit(big = false) {
    noiseBurst({ gain: big ? 0.22 : 0.13, freq: big ? 500 : 950 });
    tone(big ? 98 : 147, { gain: 0.16, decay: 0.4 });
  },
  block() { tone(SCALE[1], { gain: 0.1, decay: 0.5 }); noiseBurst({ gain: 0.05, freq: 2400 }); },
  hurt() { tone(110, { type: 'triangle', gain: 0.2, decay: 0.5 }); noiseBurst({ gain: 0.14, freq: 420 }); },
  gold() { tone(SCALE[6], { gain: 0.09, decay: 0.5 }); tone(SCALE[7], { gain: 0.09, decay: 0.6, delay: 0.07 }); },
  heal() { tone(SCALE[2], { gain: 0.1, decay: 0.8 }); tone(SCALE[4], { gain: 0.1, decay: 0.9, delay: 0.1 }); },
  gong() { tone(87.3, { gain: 0.3, decay: 2.6 }); tone(130.8, { gain: 0.14, decay: 2.0 }); },
  win() { [0, 2, 4, 6, 7].forEach((n, i) => tone(SCALE[n], { gain: 0.13, decay: 1.1, delay: i * 0.14 })); },
  lose() { [4, 3, 2, 0].forEach((n, i) => tone(SCALE[n] / 2, { gain: 0.15, decay: 1.2, delay: i * 0.22 })); },
  click() { tone(SCALE[5], { gain: 0.05, decay: 0.25 }); },
};
