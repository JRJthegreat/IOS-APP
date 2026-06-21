import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';

import { sendOtp, verifyOtp } from '../api';

type Step = 'email' | 'code';

/**
 * Required-login gate. Step 1: enter email → emailed a 6-digit code. Step 2:
 * enter the code → `onAuthStateChange` (in SessionProvider) lands the session
 * and the gate swaps to the app. New users are created on first code.
 */
export function SignInScreen() {
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submitEmail = async () => {
    const trimmed = email.trim();
    if (!trimmed.includes('@')) {
      setError('Enter a valid email.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await sendOtp(trimmed);
      setStep('code');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not send the code.');
    } finally {
      setBusy(false);
    }
  };

  const submitCode = async () => {
    if (code.trim().length < 6) {
      setError('Enter the 6-digit code.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await verifyOtp(email, code);
      // Success: SessionProvider's listener takes over from here.
    } catch (e) {
      setError(e instanceof Error ? e.message : 'That code did not work.');
      setBusy(false);
    }
  };

  return (
    <View
      className="flex-1 justify-center bg-white px-7 dark:bg-black"
      style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}>
      <Text className="text-5xl">🌱</Text>
      <Text className="mt-4 text-3xl font-extrabold text-black dark:text-white">
        {step === 'email' ? 'Sign in' : 'Check your email'}
      </Text>
      <Text className="mt-1 text-base text-neutral-500">
        {step === 'email'
          ? "We'll email you a 6-digit code — no password."
          : `Enter the code we sent to ${email}.`}
      </Text>

      {step === 'email' ? (
        <TextInput
          value={email}
          onChangeText={setEmail}
          onSubmitEditing={submitEmail}
          placeholder="you@example.com"
          placeholderTextColor="#9CA3AF"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="go"
          editable={!busy}
          className="mt-6 h-12 rounded-2xl bg-neutral-100 px-4 text-base text-black dark:bg-neutral-900 dark:text-white"
        />
      ) : (
        <TextInput
          value={code}
          onChangeText={(t) => setCode(t.replace(/[^0-9]/g, '').slice(0, 6))}
          onSubmitEditing={submitCode}
          placeholder="123456"
          placeholderTextColor="#9CA3AF"
          keyboardType="number-pad"
          autoComplete="one-time-code"
          textContentType="oneTimeCode"
          returnKeyType="go"
          autoFocus
          editable={!busy}
          className="mt-6 h-12 rounded-2xl bg-neutral-100 px-4 text-2xl tracking-[8px] text-black dark:bg-neutral-900 dark:text-white"
        />
      )}

      {error ? <Text className="mt-3 text-sm text-red-500">{error}</Text> : null}

      <Button
        title={step === 'email' ? 'Send code' : 'Verify & continue'}
        onPress={step === 'email' ? submitEmail : submitCode}
        loading={busy}
        className="mt-6"
      />

      {step === 'code' ? (
        <Pressable
          onPress={() => {
            setStep('email');
            setCode('');
            setError(null);
          }}
          disabled={busy}
          className="mt-4 items-center active:opacity-60">
          <Text className="text-sm font-semibold text-brand">Use a different email</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
