/**
 * Generates assets/sounds/chime.wav — the native reward chime.
 *
 * A short C5–E5–G5–C6 arpeggio (same notes the web build synthesizes in
 * src/features/rewards/sound.web.ts) so device and web feedback match. Pure
 * 16-bit PCM WAV so there's no binary blob to trust in the repo — regenerate
 * any time with: `node scripts/gen-chime.js`.
 */
const fs = require('fs');
const path = require('path');

const SAMPLE_RATE = 44100;
const DURATION = 0.75; // seconds
const N = Math.floor(SAMPLE_RATE * DURATION);

// freq (Hz) + start offset (s); each note decays exponentially.
const NOTES = [
  { f: 523.25, t: 0.0 }, // C5
  { f: 659.25, t: 0.08 }, // E5
  { f: 783.99, t: 0.16 }, // G5
  { f: 1046.5, t: 0.24 }, // C6
];

const samples = new Float32Array(N);
for (let i = 0; i < N; i++) {
  const t = i / SAMPLE_RATE;
  let s = 0;
  for (const n of NOTES) {
    if (t >= n.t) {
      const dt = t - n.t;
      s += Math.sin(2 * Math.PI * n.f * dt) * Math.exp(-dt * 6); // decay envelope
    }
  }
  samples[i] = s;
}

// Short fade-out tail to avoid an end click.
const fade = 0.05;
for (let i = 0; i < N; i++) {
  const t = i / SAMPLE_RATE;
  if (t > DURATION - fade) samples[i] *= Math.max(0, (DURATION - t) / fade);
}

// Normalize to ~0.9 peak.
let peak = 0;
for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(samples[i]));
const gain = peak > 0 ? 0.9 / peak : 1;

const buf = Buffer.alloc(44 + N * 2);
buf.write('RIFF', 0);
buf.writeUInt32LE(36 + N * 2, 4);
buf.write('WAVE', 8);
buf.write('fmt ', 12);
buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20); // PCM
buf.writeUInt16LE(1, 22); // mono
buf.writeUInt32LE(SAMPLE_RATE, 24);
buf.writeUInt32LE(SAMPLE_RATE * 2, 28); // byte rate
buf.writeUInt16LE(2, 32); // block align
buf.writeUInt16LE(16, 34); // bits per sample
buf.write('data', 36);
buf.writeUInt32LE(N * 2, 40);
for (let i = 0; i < N; i++) {
  const v = Math.max(-1, Math.min(1, samples[i] * gain));
  buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
}

const out = path.join(__dirname, '..', 'assets', 'sounds', 'chime.wav');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, buf);
console.log(`wrote ${out} (${buf.length} bytes)`);
