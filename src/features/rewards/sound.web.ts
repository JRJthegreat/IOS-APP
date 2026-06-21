/**
 * Web reward chime — synthesized with the Web Audio API (no asset needed; the
 * completion tap is a user gesture, so the AudioContext is allowed to start).
 * The native counterpart (sound.ts) plays assets/sounds/chime.wav, which is
 * generated from these same notes by scripts/gen-chime.js.
 */
const SMALL = [659.25, 987.77]; // E5, B5
const BIG = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6

export function playChime(intensity: number): void {
  const AudioCtx =
    (globalThis as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext })
      .AudioContext ??
    (globalThis as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = intensity >= 3 ? BIG : SMALL;

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t = now + i * 0.08;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.18, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.5);
    });

    setTimeout(() => {
      ctx.close?.().catch?.(() => {});
    }, 1200);
  } catch {
    // Audio is a nice-to-have; never let it break a completion.
  }
}
