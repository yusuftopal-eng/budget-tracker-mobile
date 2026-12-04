import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Button, Card, CategoryIcon, EmptyState, Screen, T } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { today } from '@/domain/dates';
import { toCsv } from '@/domain/csv';
import { formatMoney } from '@/domain/money';
import { useTheme } from '@/hooks/use-theme';
import { confirm } from '@/lib/confirm';
import { shareTextFile } from '@/lib/share-file';
import { useBudget } from '@/store/budget-store';

export default function SettingsScreen() {
  const c = useTheme();
  const { recurring, categories, transactions, setRecurringActive, deleteRecurring, loadDemoData, reset } = useBudget();
  const byId = useMemo(() => new Map(categories.map((x) => [x.id, x])), [categories]);
  const [message, setMessage] = useState<string | null>(null);

  const exportCsv = async () => {
    try {
      await shareTextFile(`butce-${today()}.csv`, toCsv(transactions, categories), 'text/csv');
      setMessage(`${transactions.length} işlem dışa aktarıldı.`);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Dışa aktarma başarısız.');
    }
  };

  return (
    <Screen>
      <T variant="title">Ayarlar</T>

      <Card>
        <T variant="heading">Tekrarlayan işlemler</T>
        <T variant="small" tone="secondary">
          Kira, maaş, abonelik gibi işlemler her ay belirtilen günde otomatik eklenir. Uygulama kapalıyken geçen aylar
          da açılışta tamamlanır.
        </T>
        {recurring.length === 0 ? (
          <EmptyState
            icon="repeat-outline"
            title="Tekrarlayan işlem yok"
            hint="İşlem eklerken “Her ay tekrarla”yı açın."
          />
        ) : (
          recurring.map((r) => {
            const cat = byId.get(r.categoryId);
            return (
              <View key={r.id} style={styles.row}>
                <CategoryIcon icon={cat?.icon ?? 'help-outline'} color={cat?.color ?? c.textSecondary} size={32} />
                <View style={{ flex: 1 }}>
                  <T style={{ fontWeight: '600' }} numberOfLines={1}>
                    {r.note || cat?.name}
                  </T>
                  <T variant="small" tone="secondary">
                    Her ayın {r.dayOfMonth}. günü · {r.type === 'income' ? '+' : '−'}
                    {formatMoney(r.amount)}
                  </T>
                </View>
                <Switch
                  value={r.active}
                  onValueChange={(v) => setRecurringActive(r.id, v)}
                  accessibilityLabel={`${r.note || cat?.name} etkin`}
                />
                <Pressable
                  hitSlop={10}
                  accessibilityLabel="Tekrarlayan işlemi sil"
                  onPress={async () => {
                    if (await confirm('Silinsin mi?', 'Daha önce eklenen işlemler kalır.', 'Sil'))
                      deleteRecurring(r.id);
                  }}>
                  <Ionicons name="trash-outline" size={20} color={c.expense} />
                </Pressable>
              </View>
            );
          })
        )}
      </Card>

      <Card>
        <T variant="heading">Veriler</T>
        <T variant="small" tone="secondary">
          Tüm veriler yalnızca bu cihazda saklanır. CSV dosyası Türkçe Excel’de doğrudan açılır.
        </T>
        <Button
          label="CSV olarak dışa aktar"
          icon="download-outline"
          kind="secondary"
          onPress={exportCsv}
          disabled={!transactions.length}
        />
        <Button
          label="Örnek verileri yükle"
          icon="flask-outline"
          kind="secondary"
          onPress={async () => {
            if (
              !transactions.length ||
              (await confirm('Örnek veriler', 'Mevcut verilerin yerine örnek veriler yüklenecek.', 'Yükle'))
            ) {
              loadDemoData();
              setMessage('Örnek veriler yüklendi.');
            }
          }}
        />
        <Button
          label="Tüm verileri sil"
          icon="trash-outline"
          kind="danger"
          onPress={async () => {
            if (await confirm('Tüm veriler silinsin mi?', 'Bu işlem geri alınamaz.', 'Sil')) {
              reset();
              setMessage('Veriler silindi.');
            }
          }}
        />
        {message ? (
          <T variant="small" tone="secondary" accessibilityLiveRegion="polite">
            {message}
          </T>
        ) : null}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingVertical: Spacing.xs },
});
