import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card, EmptyState, PrimaryButton } from '../../components/ui';
import { SPECIALTIES } from '../../data/bodyAreas';
import { useApp } from '../../store/AppStore';
import { colors, radius } from '../../theme';
import { STATUS_COLOR, STATUS_LABEL } from '../../theme/status';
import { dateLabel, money, time12 } from '../../utils/format';

export default function Appointments() {
  const insets = useSafeAreaInsets();
  const { bookings, setBookingStatus } = useApp();

  const sorted = [...bookings].sort((a, b) =>
    a.status === 'cancelled' && b.status !== 'cancelled'
      ? 1
      : b.status === 'cancelled' && a.status !== 'cancelled'
        ? -1
        : `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`),
  );

  const cancel = (id: string) => {
    Alert.alert('إلغاء الحجز', 'متأكد تريد تلغي الموعد؟ إرجاع المبلغ المدفوع يتم حسب سياسة التطبيق.', [
      { text: 'لا', style: 'cancel' },
      { text: 'نعم، إلغاء', style: 'destructive', onPress: () => setBookingStatus(id, 'cancelled') },
    ]);
  };

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 16, paddingBottom: 28, gap: 12 }}
    >
      <Text style={{ fontSize: 24, fontWeight: '900', color: colors.text }}>مواعيدي</Text>

      {sorted.length === 0 ? (
        <EmptyState icon="calendar-blank-outline" title="ما عندك مواعيد" hint="احجز مع طبيب من الصفحة الرئيسية" />
      ) : (
        sorted.map((b) => {
          const st = STATUS_COLOR[b.status];
          return (
            <Card key={b.id} style={{ gap: 10 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 16, fontWeight: '800', color: colors.text, flex: 1 }}>{b.doctorName}</Text>
                <View style={{ backgroundColor: st.bg, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 3 }}>
                  <Text style={{ fontSize: 12, fontWeight: '800', color: st.fg }}>{STATUS_LABEL[b.status]}</Text>
                </View>
              </View>
              <Text style={{ fontSize: 13, color: colors.muted }}>
                {SPECIALTIES[b.specialty]} - {b.city}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Ionicons name="calendar-outline" size={17} color={colors.primary} />
                <Text style={{ fontSize: 14, fontWeight: '700', color: colors.primaryDark }}>
                  {dateLabel(b.date)} - {time12(b.time)}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 13, color: colors.muted }}>رقم الحجز: {b.code}</Text>
                <Text style={{ fontSize: 13, color: colors.muted }}>
                  بالعيادة: {money(b.remaining, b.currency)}
                </Text>
              </View>
              {b.status === 'confirmed' ? (
                <PrimaryButton title="إلغاء الحجز" tone="danger" onPress={() => cancel(b.id)} style={{ minHeight: 42, paddingVertical: 10 }} />
              ) : null}
            </Card>
          );
        })
      )}
    </ScrollView>
  );
}
