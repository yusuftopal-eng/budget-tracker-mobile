import { Link } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { DonutChart } from '@/components/donut-chart';
import { AddButton } from '@/components/fab';
import { MonthSwitcher } from '@/components/month-switcher';
import { TransactionRow } from '@/components/transaction-row';
import { Card, CategoryIcon, EmptyState, ProgressBar, Screen, T } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { monthOf, today } from '@/domain/dates';
import { formatMoney } from '@/domain/money';
import { budgetStatuses, monthSummary } from '@/domain/summary';
import { useTheme } from '@/hooks/use-theme';
import { useBudget } from '@/store/budget-store';

export default function OverviewScreen() {
  const c = useTheme();
  const currentMonth = monthOf(today());
  const [month, setMonth] = useState(currentMonth);
  const transactions = useBudget((s) => s.transactions);
  const categories = useBudget((s) => s.categories);
  const byId = useMemo(() => new Map(categories.map((x) => [x.id, x])), [categories]);
  const summary = useMemo(() => monthSummary(transactions, month), [transactions, month]);
  const budgets = useMemo(() => budgetStatuses(categories, summary).slice(0, 3), [categories, summary]);
  const recent = useMemo(
    () =>
      transactions
        .filter((t) => monthOf(t.date) === month)
        .sort((a, b) => (a.date < b.date ? 1 : -1))
        .slice(0, 5),
    [transactions, month],
  );

  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <T variant="title">Özet</T>
        <MonthSwitcher month={month} onChange={setMonth} max={currentMonth} />

        <Card>
          <T variant="caption" tone="secondary">
            Ay sonu bakiyesi
          </T>
          <T variant="title" tone={summary.balance < 0 ? 'expense' : 'default'} testID="balance">
            {formatMoney(summary.balance)}
          </T>
          <View style={styles.split}>
            <View style={styles.half}>
              <T variant="small" tone="secondary">
                Gelir
              </T>
              <T variant="amount" tone="income">
                +{formatMoney(summary.income)}
              </T>
            </View>
            <View style={styles.half}>
              <T variant="small" tone="secondary">
                Gider
              </T>
              <T variant="amount" tone="expense">
                −{formatMoney(summary.expense)}
              </T>
            </View>
          </View>
        </Card>

        <Card>
          <T variant="heading">Harcama dağılımı</T>
          {summary.expenseByCategory.length === 0 ? (
            <T tone="secondary">Bu ay henüz gider yok.</T>
          ) : (
            <View style={styles.chartRow}>
              <DonutChart
                slices={summary.expenseByCategory.map((x) => ({
                  value: x.total,
                  color: byId.get(x.categoryId)?.color ?? c.textSecondary,
                }))}
              />
              <View style={styles.legend}>
                {summary.expenseByCategory.slice(0, 6).map((x) => {
                  const cat = byId.get(x.categoryId);
                  return (
                    <View key={x.categoryId} style={styles.legendRow}>
                      <View style={[styles.dot, { backgroundColor: cat?.color ?? c.textSecondary }]} />
                      <T variant="small" style={{ flex: 1 }} numberOfLines={1}>
                        {cat?.name ?? 'Diğer'}
                      </T>
                      <T variant="small" tone="secondary">
                        %{Math.round(x.share * 100)}
                      </T>
                    </View>
                  );
                })}
              </View>
            </View>
          )}
        </Card>

        {budgets.length > 0 && (
          <Card>
            <View style={styles.headerRow}>
              <T variant="heading">Bütçeler</T>
              <Link href="/budgets">
                <T variant="small" tone="accent">
                  Tümü
                </T>
              </Link>
            </View>
            {budgets.map((b) => (
              <View key={b.category.id} style={{ gap: 6 }}>
                <View style={styles.legendRow}>
                  <CategoryIcon icon={b.category.icon} color={b.category.color} size={28} />
                  <T style={{ flex: 1 }}>{b.category.name}</T>
                  <T
                    variant="small"
                    tone={b.state === 'over' ? 'expense' : b.state === 'warning' ? 'warning' : 'secondary'}>
                    {formatMoney(b.spent)} / {formatMoney(b.limit)}
                  </T>
                </View>
                <ProgressBar
                  ratio={b.ratio}
                  color={b.state === 'over' ? c.expense : b.state === 'warning' ? c.warning : b.category.color}
                />
              </View>
            ))}
          </Card>
        )}

        <Card>
          <View style={styles.headerRow}>
            <T variant="heading">Son işlemler</T>
            <Link href="/transactions">
              <T variant="small" tone="accent">
                Tümü
              </T>
            </Link>
          </View>
          {recent.length === 0 ? (
            <EmptyState icon="receipt-outline" title="İşlem yok" hint="Sağ alttaki + ile ilk işleminizi ekleyin." />
          ) : (
            recent.map((t) => <TransactionRow key={t.id} tx={t} category={byId.get(t.categoryId)} />)
          )}
        </Card>
      </Screen>
      <AddButton />
    </View>
  );
}

const styles = StyleSheet.create({
  split: { flexDirection: 'row', gap: Spacing.lg },
  half: { flex: 1, gap: 2 },
  chartRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xl, flexWrap: 'wrap' },
  legend: { flex: 1, minWidth: 150, gap: Spacing.sm },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  dot: { width: 10, height: 10, borderRadius: 5 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
