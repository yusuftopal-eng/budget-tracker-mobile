import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import { addMonths, monthLabel } from '@/domain/dates';
import type { MonthKey } from '@/domain/types';
import { useTheme } from '@/hooks/use-theme';

import { T } from './ui';

export function MonthSwitcher({
  month,
  onChange,
  max,
}: {
  month: MonthKey;
  onChange: (m: MonthKey) => void;
  max: MonthKey;
}) {
  const c = useTheme();
  const atMax = month >= max;
  return (
    <View style={styles.row}>
      <Pressable onPress={() => onChange(addMonths(month, -1))} hitSlop={12} accessibilityLabel="Önceki ay">
        <Ionicons name="chevron-back" size={22} color={c.text} />
      </Pressable>
      <T variant="heading" style={styles.label}>
        {monthLabel(month)}
      </T>
      <Pressable
        onPress={() => !atMax && onChange(addMonths(month, 1))}
        hitSlop={12}
        disabled={atMax}
        accessibilityLabel="Sonraki ay">
        <Ionicons name="chevron-forward" size={22} color={atMax ? c.border : c.text} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { flex: 1, textAlign: 'center' },
});
