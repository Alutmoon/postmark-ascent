// Synthesised sound: paper, stamps, wind and bells, all from oscillators.
// No audio files, no network. Muted state persists between visits.

let ctx = null;
let muted = false;
try { muted = localStorage.getItem('postmark-muted') === '1'; } catch { /* private mode */ }

export function isMuted() { return muted; }
export function toggleMute() {
  muted = !muted;
  try { localStorage.setItem('postmark-muted', muted ? '1' : '0'); } catch { /* ignore */ }
  return muted;
}

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, gain = 0.1, filterFreq = 1800, delay = 0) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, 0.06, 'triangle', 0.05); },
  draw() { noiseBurst(0.09, 0.05, 2600); },
  playCard() { noiseBurst(0.12, 0.09, 1400); tone(392, 0.1, 'triangle', 0.06); },
  stamp() { tone(140, 0.16, 'sine', 0.22, 60); noiseBurst(0.08, 0.12, 700); },
  slash() { noiseBurst(0.14, 0.12, 3200); },
  block() { tone(240, 0.14, 'square', 0.05, 180); },
  hurt() { tone(200, 0.22, 'sawtooth', 0.08, 90); },
  foeDown() { tone(520, 0.3, 'triangle', 0.1, 130); noiseBurst(0.25, 0.08, 900); },
  coin() { tone(1320, 0.09, 'sine', 0.07); tone(1760, 0.14, 'sine', 0.07, null, 0.07); },
  heal() { tone(523, 0.18, 'sine', 0.07); tone(659, 0.18, 'sine', 0.07, null, 0.1); tone(784, 0.26, 'sine', 0.07, null, 0.2); },
  bell() { tone(880, 0.5, 'sine', 0.1); tone(1318, 0.4, 'sine', 0.05, null, 0.02); },
  thunder() { noiseBurst(0.5, 0.16, 240); tone(70, 0.5, 'sine', 0.14, 45); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.32, 'triangle', 0.09, null, i * 0.13)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.36, 'triangle', 0.09, null, i * 0.16)); },
  turn() { tone(440, 0.08, 'triangle', 0.05); },
};
