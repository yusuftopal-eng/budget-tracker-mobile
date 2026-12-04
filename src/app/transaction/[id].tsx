import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Switch, TextInput, View } from 'react-native';

import { Button, Chip, T } from '@/components/ui';
import { MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { isValidIsoDate, toIsoDate, today } from '@/domain/dates';
import { parseMoney, toInputValue } from '@/domain/money';
import type { TxType } from '@/domain/types';
import { useTheme } from '@/hooks/use-theme';
import { confirm } from '@/lib/confirm';
import { useBudget } from '@/store/budget-store';

/** Back to the previous screen, or home when the form was opened directly (deep link, page reload on web). */
function close() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

function yesterday() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return toIsoDate(d);
}

export default function TransactionScreen() {
  const c = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const existing = useBudget((s) => s.transactions.find((t) => t.id === id));
  const categories = useBudget((s) => s.categories);
  const { addTransaction, updateTransaction, deleteTransaction, addRecurring } = useBudget.getState();
  const isNew = id === 'new' || !existing;

  const [type, setType] = useState<TxType>(existing?.type ?? 'expense');
  const [amount, setAmount] = useState(existing ? toInputValue(existing.amount) : '');
  const [categoryId, setCategoryId] = useState(existing?.categoryId ?? '');
  const [date, setDate] = useState(existing?.date ?? today());
  const [note, setNote] = useState(existing?.note ?? '');
  const [repeat, setRepeat] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const options = useMemo(() => categories.filter((x) => x.type === type), [categories, type]);
  const parsed = parseMoney(amount);
  const errors = {
    amount: parsed === null ? 'Geçerli bir tutar girin (ör. 1.250,50).' : null,
    category: options.some((x) => x.id === categoryId) ? null : 'Bir kategori seçin.',
    date: isValidIsoDate(date) ? null : 'Tarih YYYY-AA-GG biçiminde olmalı.',
  };
  const valid = !errors.amount && !errors.category && !errors.date;

  const save = () => {
    setSubmitted(true);
    if (!valid || parsed === null) return;
    const input = { type, amount: parsed, categoryId, date, note: note.trim() };
    if (isNew) {
      if (repeat) {
        // The rule records this month as generated, because this transaction is that month's occurrence.
        const rule = addRecurring({ ...input, dayOfMonth: Number(date.slice(8, 10)) }, date.slice(0, 7));
        useBudget.setState((s) => ({
          recurring: s.recurring.map((r) => (r.id === rule.id ? { ...r, lastGenerated: date.slice(0, 7) } : r)),
        }));
        addTransaction({ ...input, recurringId: rule.id });
      } else {
        addTransaction(input);
      }
    } else {
      updateTransaction(existing.id, { ...input, recurringId: existing.recurringId });
    }
    close();
  };

  const remove = async () => {
    if (existing && (await confirm('İşlem silinsin mi?', 'Bu işlem geri alınamaz.', 'Sil'))) {
      deleteTransaction(existing.id);
      close();
    }
  };

  const inputStyle = [styles.input, { color: c.text, borderColor: c.border, backgroundColor: c.card }];

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: c.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen options={{ title: isNew ? 'Yeni işlem' : 'İşlemi düzenle' }} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={[styles.segment, { backgroundColor: c.card, borderColor: c.border }]}>
          {(['expense', 'income'] as const).map((t) => (
            <View key={t} style={{ flex: 1 }}>
              <Button
                label={t === 'expense' ? 'Gider' : 'Gelir'}
                kind={type === t ? 'primary' : 'secondary'}
                onPress={() => {
                  setType(t);
                  setCategoryId('');
                }}
              />
            </View>
          ))}
        </View>

        <View style={styles.field}>
          <T variant="caption" tone="secondary">
            Tutar (₺)
          </T>
          <TextInput
            value={amount}
            onChangeText={setAmount}
            placeholder="0,00"
            placeholderTextColor={c.textSecondary}
            keyboardType="decimal-pad"
            accessibilityLabel="Tutar"
            autoFocus={isNew}
            style={[...inputStyle, styles.amount, { color: type === 'income' ? c.income : c.text }]}
          />
          {submitted && errors.amount ? (
            <T tone="expense" variant="small">
              {errors.amount}
            </T>
          ) : null}
        </View>

        <View style={styles.field}>
          <T variant="caption" tone="secondary">
            Kategori
          </T>
          <View style={styles.wrap}>
            {options.map((cat) => (
              <Chip
                key={cat.id}
                label={cat.name}
                selected={categoryId === cat.id}
                onPress={() => setCategoryId(cat.id)}
              />
            ))}
          </View>
          {submitted && errors.category ? (
            <T tone="expense" variant="small">
              {errors.category}
            </T>
          ) : null}
        </View>

        <View style={styles.field}>
          <T variant="caption" tone="secondary">
            Tarih
          </T>
          <View style={styles.wrap}>
            <Chip label="Bugün" selected={date === today()} onPress={() => setDate(today())} icon="calendar-outline" />
            <Chip label="Dün" selected={date === yesterday()} onPress={() => setDate(yesterday())} />
            <TextInput
              value={date}
              onChangeText={setDate}
              placeholder="YYYY-AA-GG"
              placeholderTextColor={c.textSecondary}
              accessibilityLabel="Tarih"
              style={[...inputStyle, { flex: 1, minWidth: 130 }]}
            />
          </View>
          {submitted && errors.date ? (
            <T tone="expense" variant="small">
              {errors.date}
            </T>
          ) : null}
        </View>

        <View style={styles.field}>
          <T variant="caption" tone="secondary">
            Not
          </T>
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Ör. Haftalık market"
            placeholderTextColor={c.textSecondary}
            maxLength={80}
            accessibilityLabel="Not"
            style={inputStyle}
          />
        </View>

        {isNew && (
          <View style={[styles.repeat, { borderColor: c.border, backgroundColor: c.card }]}>
            <View style={{ flex: 1 }}>
              <T style={{ fontWeight: '600' }}>Her ay tekrarla</T>
              <T variant="small" tone="secondary">
                Her ayın {Number(date.slice(8, 10)) || '…'}. günü otomatik eklenir.
              </T>
            </View>
            <Switch value={repeat} onValueChange={setRepeat} accessibilityLabel="Her ay tekrarla" />
          </View>
        )}

        <Button label={isNew ? 'Kaydet' : 'Değişiklikleri kaydet'} icon="checkmark" onPress={save} />
        {!isNew && <Button label="İşlemi sil" icon="trash-outline" kind="danger" onPress={remove} />}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center', padding: Spacing.lg, gap: Spacing.xl },
  segment: { flexDirection: 'row', gap: Spacing.sm, padding: 4, borderRadius: Radius.md, borderWidth: 1 },
  field: { gap: Spacing.sm },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, alignItems: 'center' },
  input: { borderWidth: 1, borderRadius: Radius.md, paddingHorizontal: Spacing.md, paddingVertical: 11, fontSize: 15 },
  amount: { fontSize: 32, fontWeight: '700', paddingVertical: 14 },
  repeat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
});
