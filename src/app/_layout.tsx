// Tailwind/NativeWind entry — must be imported in the root-most component.
import '@/global.css';

import { focusManager, QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useColorScheme as useNativeWindColorScheme } from 'nativewind';
import { useEffect } from 'react';
import { AppState, Platform, useColorScheme, type AppStateStatus } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import { AuthGate } from '@/features/auth/components/auth-gate';
import { SessionProvider } from '@/features/auth/session';
import { HabitSync } from '@/features/habits/components/habit-sync';
import { RewardOverlay } from '@/features/rewards/components/reward-overlay';
import { ShareHost } from '@/features/share/share-host';
import { queryClient } from '@/lib/query-client';

function onAppStateChange(status: AppStateStatus) {
  // React Query handles focus on web itself; only wire native platforms.
  if (Platform.OS !== 'web') {
    focusManager.setFocused(status === 'active');
  }
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const { setColorScheme } = useNativeWindColorScheme();

  // Follow the OS theme (class-based dark mode — see tailwind.config.js).
  useEffect(() => {
    setColorScheme('system');
  }, [setColorScheme]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', onAppStateChange);
    return () => sub.remove();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
          <SessionProvider>
            <AnimatedSplashOverlay />
            {/* Required login: AuthGate shows the sign-in screen when signed out,
                the app when signed in, and falls through to local mode with no
                backend configured. */}
            <AuthGate>
              {/* Headless: pulls habits on sign-in, pushes changes to Supabase. */}
              <HabitSync />
              <AppTabs />
              {/* Mounted once, above the tabs: plays celebrations and renders the
                  share card for any "Share" action anywhere in the app. */}
              <RewardOverlay />
              <ShareHost />
            </AuthGate>
          </SessionProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
