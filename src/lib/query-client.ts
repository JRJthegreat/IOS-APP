import NetInfo from '@react-native-community/netinfo';
import { onlineManager, QueryClient } from '@tanstack/react-query';

// React Native has no `navigator.onLine`; drive React Query's online state from
// NetInfo so queries/mutations pause and resume correctly offline.
onlineManager.setEventListener((setOnline) => {
  return NetInfo.addEventListener((state) => {
    setOnline(Boolean(state.isConnected));
  });
});

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 30_000,
      // Focus refetch is wired via focusManager + AppState in app/_layout.tsx.
      refetchOnWindowFocus: true,
    },
  },
});
