import { View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';

import { useTheme } from '@/hooks/use-theme';

export interface Slice {
  value: number;
  color: string;
}

/** Donut chart drawn with stroke-dasharray segments; small gaps separate the slices. */
export function DonutChart({ slices, size = 150, stroke = 20 }: { slices: Slice[]; size?: number; stroke?: number }) {
  const c = useTheme();
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const total = slices.reduce((s, x) => s + x.value, 0);
  const gap = slices.length > 1 ? 3 : 0;
  let offset = 0;
  return (
    <View accessibilityRole="image" accessibilityLabel="Kategori dağılımı grafiği">
      <Svg width={size} height={size}>
        <G rotation={-90} origin={`${size / 2}, ${size / 2}`}>
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={c.border} strokeWidth={stroke} fill="none" />
          {total > 0 &&
            slices.map((s, i) => {
              const length = (s.value / total) * circumference;
              const dash = Math.max(length - gap, 0.5);
              const el = (
                <Circle
                  key={i}
                  cx={size / 2}
                  cy={size / 2}
                  r={r}
                  stroke={s.color}
                  strokeWidth={stroke}
                  fill="none"
                  strokeDasharray={`${dash} ${circumference - dash}`}
                  strokeDashoffset={-offset}
                />
              );
              offset += length;
              return el;
            })}
        </G>
      </Svg>
    </View>
  );
}
