import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Card, CategoryIcon, ProgressBar, Screen, T } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { monthLabel, monthOf, today } from '@/domain/dates';
import { formatMoney, parseMoney, toInputValue } from '@/domain/money';
import { monthSummary } from '@/domain/summary';
import type { Category } from '@/domain/types';
import { useTheme } from '@/hooks/use-theme';
import { useBudget } from '@/store/budget-store';

export default function BudgetsScreen() {
  const month = monthOf(today());
  const transactions = useBudget((s) => s.transactions);
  const categories = useBudget((s) => s.categories);
  const summary = useMemo(() => monthSummary(transactions, month), [transactions, month]);
  const spent = useMemo(() => new Map(summary.expenseByCategory.map((x) => [x.categoryId, x.total])), [summary]);
  const expenseCategories = categories.filter((x) => x.type === 'expense');
  const totalLimit = expenseCategories.reduce((s, x) => s + (x.budget ?? 0), 0);
  const totalSpentBudgeted = expenseCategories.reduce((s, x) => s + (x.budget ? (spent.get(x.id) ?? 0) : 0), 0);

  return (
    <Screen>
      <T variant="title">Bütçeler</T>
      <T tone="secondary">
        {monthLabel(month)} için kategori başına aylık limit belirleyin. Limitin %80’ine gelince uyarı, aşınca kırmızı
        gösterilir.
      </T>
      {totalLimit > 0 && (
        <Card>
          <T variant="caption" tone="secondary">
            Toplam bütçe
          </T>
          <T variant="heading">
            {formatMoney(totalSpentBudgeted)} / {formatMoney(totalLimit)}
          </T>
          <BudgetProgress spent={totalSpentBudgeted} limit={totalLimit} color="#2f5bea" />
        </Card>
      )}
      <Card>
        {expenseCategories.map((cat) => (
          <BudgetRow key={cat.id} category={cat} spent={spent.get(cat.id) ?? 0} />
        ))}
      </Card>
    </Screen>
  );
}

function BudgetProgress({ spent, limit, color }: { spent: number; limit: number; color: string }) {
  const c = useTheme();
  const ratio = spent / limit;
  return <ProgressBar ratio={ratio} color={ratio > 1 ? c.expense : ratio >= 0.8 ? c.warning : color} />;
}

function BudgetRow({ category, spent }: { category: Category; spent: number }) {
  const c = useTheme();
  const setBudget = useBudget((s) => s.setBudget);
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(category.budget ? toInputValue(category.budget) : '');

  const save = () => {
    const trimmed = value.trim();
    setBudget(category.id, trimmed ? parseMoney(trimmed) : null);
    setEditing(false);
  };

  return (
    <View style={styles.row}>
      <View style={styles.line}>
        <CategoryIcon icon={category.icon} color={category.color} size={32} />
        <View style={{ flex: 1 }}>
          <T style={{ fontWeight: '600' }}>{category.name}</T>
          <T variant="small" tone="secondary">
            {formatMoney(spent)} harcandı
            {category.budget
              ? spent > category.budget
                ? ` · ${formatMoney(spent - category.budget)} aşıldı`
                : ` · ${formatMoney(category.budget - spent)} kaldı`
              : ''}
          </T>
        </View>
        {editing ? (
          <TextInput
            autoFocus
            value={value}
            onChangeText={setValue}
            onSubmitEditing={save}
            onBlur={save}
            keyboardType="decimal-pad"
            placeholder="Limit yok"
            placeholderTextColor={c.textSecondary}
            accessibilityLabel={`${category.name} bütçesi`}
            style={[styles.input, { color: c.text, borderColor: c.accent, backgroundColor: c.background }]}
          />
        ) : (
          <Pressable
            onPress={() => setEditing(true)}
            accessibilityRole="button"
            accessibilityLabel={`${category.name} bütçesini düzenle`}>
            <T variant="amount" tone={category.budget ? 'default' : 'accent'}>
              {category.budget ? formatMoney(category.budget) : 'Limit ekle'}
            </T>
          </Pressable>
        )}
      </View>
      {category.budget ? <BudgetProgress spent={spent} limit={category.budget} color={category.color} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { gap: Spacing.sm, paddingVertical: Spacing.xs },
  line: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  input: {
    width: 110,
    borderWidth: 1,
    borderRadius: Radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 6,
    textAlign: 'right',
    fontSize: 15,
  },
});
