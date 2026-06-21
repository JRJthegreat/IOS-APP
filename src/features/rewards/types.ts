/** A single dopamine moment to play in the RewardOverlay. */
export type RewardKind = 'complete' | 'tier' | 'badge' | 'challenge' | 'program';

export interface SharePayload {
  headline: string;
  sub: string;
  emoji: string;
  color: string;
}

export interface RewardEvent {
  id: string;
  kind: RewardKind;
  title: string;
  subtitle?: string;
  emoji: string;
  /** accent hex */
  color: string;
  /** streak count to pop with a 🔥, if relevant */
  streak?: number;
  /** label for the progress bar, e.g. "5 days to 🥈 Silver" */
  progressLabel?: string;
  /** 0..1 fill for the progress bar */
  progress?: number;
  /** 1 (light, auto-dismiss) … 4 (jackpot). Scales confetti + haptics + sound. */
  intensity: number;
  /** big moments (tier/badge/challenge) block and offer a Share button */
  shareable?: SharePayload;
}
