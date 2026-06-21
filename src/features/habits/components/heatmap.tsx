import { useMemo } from 'react';
import { View } from 'react-native';

import { lastNDays } from '../date';

/**
 * GitHub-style completion heatmap for the trailing `weeks` weeks. Pure Views
 * (no SVG / chart lib) so it stays light and works in Expo Go and on web.
 */
export function Heatmap({
  completedDates,
  color,
  weeks = 10,
}: {
  completedDates: string[];
  color: string;
  weeks?: number;
}) {
  const completed = useMemo(() => new Set(completedDates), [completedDates]);
  const rows = useMemo(() => {
    const days = lastNDays(weeks * 7);
    const chunked: (typeof days)[] = [];
    for (let i = 0; i < days.length; i += 7) chunked.push(days.slice(i, i + 7));
    return chunked;
  }, [weeks]);

  return (
    <View className="gap-1">
      {rows.map((row, ri) => (
        <View key={ri} className="flex-row gap-1">
          {row.map((d) => {
            const isDone = completed.has(d.key);
            return (
              <View
                key={d.key}
                className="h-4 w-4 rounded-[3px]"
                style={{
                  backgroundColor: isDone ? color : '#9CA3AF22',
                  borderWidth: d.isToday ? 1.5 : 0,
                  borderColor: color,
                }}
              />
            );
          })}
        </View>
      ))}
    </View>
  );
}
