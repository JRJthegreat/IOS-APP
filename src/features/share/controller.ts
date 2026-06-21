import { create } from 'zustand';

import type { SharePayload } from '@/features/rewards/types';

/**
 * Decouples "ask to share X" from the machinery that renders a card and calls
 * the OS share sheet. Anywhere can call `requestShare(payload)`; the <ShareHost>
 * mounted in the root layout picks it up, captures a branded card, and shares.
 * If no host is mounted, it's a harmless no-op.
 */
interface ShareControllerState {
  pending: SharePayload | null;
  requestShare: (payload: SharePayload) => void;
  clear: () => void;
}

export const useShareController = create<ShareControllerState>((set) => ({
  pending: null,
  requestShare: (payload) => set({ pending: payload }),
  clear: () => set({ pending: null }),
}));
