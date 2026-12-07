import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar, Card, Chip, EmptyState, PrimaryButton, Rating, SectionTitle, SpecialtyTag } from '../../components/ui';
import { useApp } from '../../store/AppStore';
import { colors } from '../../theme';
import { DAYS_AR, isPastSlot, makeSlots, money, MONTHS_AR, nextDays, splitPayment, time12, toISO } from '../../utils/format';

export default function DoctorScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { getDoctor, bookedTimes, settings } = useApp();
  const doctor = getDoctor(String(id));
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);

  const days = useMemo(() => nextDays(14), []);

  if (!doctor || !doctor.active) {
    return <EmptyState icon="alert-circle-outline" title="الطبيب غير متاح حالياً" />;
  }

  const taken = date ? bookedTimes(doctor.id, date) : [];
  const slots = date ? makeSlots(doctor.shift.from, doctor.shift.to) : [];
  const { deposit, remaining } = splitPayment(doctor.fee, settings.depositPercent, doctor.currency);

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 130 }}>
        <Card style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
            <Avatar name={doctor.name} size={68} />
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={{ fontSize: 18, fontWeight: '900', color: colors.text }}>{doctor.name}</Text>
              <SpecialtyTag id={doctor.specialty} />
              <Rating value={doctor.rating} reviews={doctor.reviews} />
            </View>
          </View>
          <Text style={{ fontSize: 14, lineHeight: 22, color: colors.muted }}>{doctor.about}</Text>
          <View style={{ gap: 8 }}>
            <Row icon="location-outline" text={`${doctor.clinic} - ${doctor.city}، ${doctor.country}`} />
            <Row icon="ribbon-outline" text={`خبرة ${doctor.years} سنة`} />
            <Row
              icon="time-outline"
              text={`الدوام: ${time12(doctor.shift.from)} - ${time12(doctor.shift.to)}`}
            />
          </View>
        </Card>

        <Card style={{ gap: 10, backgroundColor: colors.primarySoft, borderColor: colors.primarySoft }}>
          <MoneyLine label="الكشفية" value={money(doctor.fee, doctor.currency)} bold />
          <MoneyLine label="تدفع الآن عبر التطبيق (تأكيد الحجز)" value={money(deposit, doctor.currency)} />
          <MoneyLine label="تدفع بالعيادة عند الوصول" value={money(remaining, doctor.currency)} />
        </Card>

        <View>
          <SectionTitle>اختر اليوم</SectionTitle>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {days.map((d) => {
              const iso = toISO(d);
              const works = doctor.shift.days.includes(d.getDay());
              return (
                <Chip
                  key={iso}
                  label={`${DAYS_AR[d.getDay()]} ${d.getDate()} ${MONTHS_AR[d.getMonth()]}`}
                  selected={date === iso}
                  disabled={!works}
                  onPress={() => {
                    setDate(iso);
                    setTime(null);
                  }}
                />
              );
            })}
          </ScrollView>
        </View>

        {date ? (
          <View>
            <SectionTitle>اختر الوقت</SectionTitle>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {slots.map((t) => {
                const busy = taken.includes(t) || isPastSlot(date, t);
                return (
                  <Chip key={t} label={time12(t)} selected={time === t} disabled={busy} onPress={() => setTime(t)} />
                );
              })}
            </View>
          </View>
        ) : null}
      </ScrollView>

      <View
        style={{
          position: 'absolute',
          bottom: 0,
          start: 0,
          end: 0,
          backgroundColor: colors.card,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          padding: 14,
          paddingBottom: Math.max(insets.bottom, 14),
        }}
      >
        <PrimaryButton
          title={date && time ? 'متابعة الحجز' : 'اختر اليوم والوقت'}
          disabled={!date || !time}
          icon="calendar"
          onPress={() =>
            router.push({ pathname: '/book', params: { doctorId: doctor.id, date: date!, time: time! } })
          }
        />
      </View>
    </View>
  );
}

function Row({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Ionicons name={icon} size={17} color={colors.primary} />
      <Text style={{ flex: 1, fontSize: 14, color: colors.text }}>{text}</Text>
    </View>
  );
}

function MoneyLine({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
      <Text style={{ fontSize: bold ? 16 : 14, fontWeight: bold ? '800' : '600', color: colors.primaryDark }}>
        {label}
      </Text>
      <Text style={{ fontSize: bold ? 17 : 14, fontWeight: '800', color: colors.primaryDark }}>{value}</Text>
    </View>
  );
}
