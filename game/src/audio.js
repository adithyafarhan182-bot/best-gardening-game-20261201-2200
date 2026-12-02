// Sunroot Hollow — tiny synth sounds, no audio files.
// One job: make a pleasant blip for every garden action, or stay silent.

let audioCtx = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function ctx() {
  if (!audioCtx) {
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return audioCtx;
}

function tone(freq, at, dur, type = 'sine', vol = 0.12) {
  const ac = ctx();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, ac.currentTime + at);
  gain.gain.linearRampToValueAtTime(vol, ac.currentTime + at + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + at + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.05);
}

function noiseBurst(at, dur, vol = 0.06) {
  const ac = ctx();
  if (!ac || muted) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const gain = ac.createGain();
  gain.gain.value = vol;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 1800;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ac.destination);
  src.start(ac.currentTime + at);
}

export const sfx = {
  plant() { tone(420, 0, 0.12, 'triangle', 0.1); tone(300, 0.05, 0.14, 'sine', 0.08); },
  till() { noiseBurst(0, 0.12, 0.07); tone(180, 0, 0.1, 'triangle', 0.06); },
  water() { noiseBurst(0, 0.3, 0.09); tone(620, 0.1, 0.1, 'sine', 0.04); tone(780, 0.18, 0.1, 'sine', 0.04); },
  harvest() { tone(523, 0, 0.12, 'sine', 0.1); tone(659, 0.08, 0.12, 'sine', 0.1); tone(784, 0.16, 0.2, 'sine', 0.1); },
  coin() { tone(988, 0, 0.1, 'sine', 0.09); tone(1319, 0.07, 0.18, 'sine', 0.09); },
  error() { tone(160, 0, 0.16, 'square', 0.05); },
  day() { tone(392, 0, 0.14, 'sine', 0.09); tone(523, 0.12, 0.14, 'sine', 0.09); tone(659, 0.24, 0.22, 'sine', 0.09); },
  weed() { noiseBurst(0, 0.1, 0.06); tone(240, 0.05, 0.1, 'triangle', 0.07); },
  win() {
    [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.2, 'sine', 0.1));
  },
};
