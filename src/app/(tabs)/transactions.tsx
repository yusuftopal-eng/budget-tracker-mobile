import Ionicons from '@expo/vector-icons/Ionicons';
import { useMemo, useState } from 'react';
import { SectionList, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AddButton } from '@/components/fab';
import { TransactionRow } from '@/components/transaction-row';
import { Chip, EmptyState, T } from '@/components/ui';
import { MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { dayLabel } from '@/domain/dates';
import { formatMoney } from '@/domain/money';
import { filterTransactions, groupByDay } from '@/domain/summary';
import { useTheme } from '@/hooks/use-theme';
import { useBudget } from '@/store/budget-store';

type TypeFilter = 'all' | 'expense' | 'income';

export default function TransactionsScreen() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [type, setType] = useState<TypeFilter>('all');
  const transactions = useBudget((s) => s.transactions);
  const categories = useBudget((s) => s.categories);
  const byId = useMemo(() => new Map(categories.map((x) => [x.id, x])), [categories]);
  const sections = useMemo(
    () => groupByDay(filterTransactions(transactions, categories, { query, type })),
    [transactions, categories, query, type],
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.background, paddingTop: insets.top }}>
      <View style={styles.header}>
        <T variant="title">İşlemler</T>
        <View style={[styles.search, { backgroundColor: c.card, borderColor: c.border }]}>
          <Ionicons name="search" size={18} color={c.textSecondary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Not veya kategori ara"
            placeholderTextColor={c.textSecondary}
            style={[styles.input, { color: c.text }]}
            accessibilityLabel="İşlem ara"
          />
        </View>
        <View style={styles.chips}>
          <Chip label="Tümü" selected={type === 'all'} onPress={() => setType('all')} />
          <Chip label="Giderler" selected={type === 'expense'} onPress={() => setType('expense')} icon="arrow-up" />
          <Chip label="Gelirler" selected={type === 'income'} onPress={() => setType('income')} icon="arrow-down" />
        </View>
      </View>
      <SectionList
        sections={sections}
        keyExtractor={(t) => t.id}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={styles.list}
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <T variant="caption" tone="secondary">
              {dayLabel(section.date)}
            </T>
            <T variant="small" tone={section.net >= 0 ? 'income' : 'secondary'}>
              {section.net >= 0 ? '+' : '−'}
              {formatMoney(Math.abs(section.net))}
            </T>
          </View>
        )}
        renderItem={({ item }) => <TransactionRow tx={item} category={byId.get(item.categoryId)} />}
        ListEmptyComponent={
          <EmptyState
            icon="receipt-outline"
            title={query || type !== 'all' ? 'Sonuç yok' : 'Henüz işlem yok'}
            hint={query || type !== 'all' ? 'Aramayı veya filtreyi değiştirin.' : 'İlk işleminizi + ile ekleyin.'}
          />
        }
      />
      <AddButton />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center', padding: Spacing.lg, gap: Spacing.md },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
  },
  input: { flex: 1, paddingVertical: 11, fontSize: 15 },
  chips: { flexDirection: 'row', gap: Spacing.sm },
  list: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.lg,
    paddingBottom: 120,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.lg,
    marginBottom: Spacing.xs,
  },
});
