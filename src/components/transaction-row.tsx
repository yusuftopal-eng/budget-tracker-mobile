import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { formatMoney } from '@/domain/money';
import type { Category, Transaction } from '@/domain/types';
import { useTheme } from '@/hooks/use-theme';

import { CategoryIcon, T } from './ui';

export function TransactionRow({ tx, category }: { tx: Transaction; category?: Category }) {
  const c = useTheme();
  const sign = tx.type === 'income' ? '+' : '−';
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/transaction/[id]', params: { id: tx.id } })}
      style={({ pressed }) => [styles.row, { opacity: pressed ? 0.6 : 1 }]}
      accessibilityRole="button">
      <CategoryIcon icon={category?.icon ?? 'help-outline'} color={category?.color ?? c.textSecondary} />
      <View style={styles.text}>
        <T numberOfLines={1} style={{ fontWeight: '600' }}>
          {tx.note || category?.name || 'İşlem'}
        </T>
        <T variant="small" tone="secondary" numberOfLines={1}>
          {category?.name ?? 'Silinmiş kategori'}
          {tx.recurringId ? ' · tekrarlayan' : ''}
        </T>
      </View>
      <T variant="amount" tone={tx.type === 'income' ? 'income' : 'default'}>
        {sign}
        {formatMoney(tx.amount)}
      </T>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingVertical: Spacing.sm },
  text: { flex: 1, minWidth: 0 },
});
