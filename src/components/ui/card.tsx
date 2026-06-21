import { View, type ViewProps } from 'react-native';

import { cn } from '@/lib/cn';

export interface CardProps extends ViewProps {
  className?: string;
}

export function Card({ className, ...rest }: CardProps) {
  return (
    <View
      className={cn('rounded-2xl bg-neutral-100 p-4 dark:bg-neutral-900', className)}
      {...rest}
    />
  );
}
