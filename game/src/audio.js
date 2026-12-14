// LANTERNFALL sound: soft WebAudio plucks and water noises, generated in
// code. No audio files, nothing loaded. Silent until the first input.

let ctx = null;

export function unlockAudio() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
  } catch { /* no audio in this browser: the river stays quiet */ }
}

function tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export function playEvent(event) {
  if (!ctx) return;
  if (event === 'splash') tone(320, 0.22, 'sine', 0.05, 140);
  else if (event === 'bite') { tone(880, 0.1, 'triangle', 0.09); tone(1174, 0.14, 'triangle', 0.07); }
  else if (event === 'hooked') tone(523, 0.16, 'triangle', 0.09, 784);
  else if (event === 'escaped') tone(392, 0.3, 'sine', 0.06, 196);
  else if (event === 'caught') {
    [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.32, 'triangle', 0.09), i * 95));
  } else if (event === 'coin') tone(1568, 0.12, 'square', 0.03);
}
