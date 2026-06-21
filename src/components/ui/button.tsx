import { ActivityIndicator, Pressable, Text, type PressableProps } from 'react-native';

import { cn } from '@/lib/cn';

type Variant = 'primary' | 'secondary' | 'ghost';

const container: Record<Variant, string> = {
  primary: 'bg-brand active:bg-brand-600',
  secondary: 'bg-neutral-200 dark:bg-neutral-800 active:opacity-80',
  ghost: 'bg-transparent active:opacity-60',
};

const label: Record<Variant, string> = {
  primary: 'text-white',
  secondary: 'text-black dark:text-white',
  ghost: 'text-brand',
};

export interface ButtonProps extends Omit<PressableProps, 'children'> {
  title: string;
  variant?: Variant;
  loading?: boolean;
  className?: string;
}

export function Button({ title, variant = 'primary', loading, disabled, className, ...rest }: ButtonProps) {
  const isDisabled = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={isDisabled}
      className={cn(
        'h-12 flex-row items-center justify-center rounded-2xl px-5',
        container[variant],
        isDisabled && 'opacity-50',
        className,
      )}
      {...rest}>
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? '#fff' : '#208AEF'} />
      ) : (
        <Text className={cn('text-base font-semibold', label[variant])}>{title}</Text>
      )}
    </Pressable>
  );
}
