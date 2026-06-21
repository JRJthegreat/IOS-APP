/** Short unique id for reward events (mirrors the habits store id scheme). */
export const newRewardId = (): string =>
  `${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
