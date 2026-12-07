import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card, EmptyState, Field, PrimaryButton, SectionTitle } from '../components/ui';
import { SPECIALTIES } from '../data/bodyAreas';
import { PAYMENT_METHODS, type Booking, type PaymentMethodId } from '../data/types';
import { useApp } from '../store/AppStore';
import { colors, radius } from '../theme';
import { dateLabel, money, splitPayment, time12 } from '../utils/format';

export default function BookScreen() {
  const { doctorId, date, time } = useLocalSearchParams<{ doctorId: string; date: string; time: string }>();
  const insets = useSafeAreaInsets();
  const { getDoctor, settings, createBooking } = useApp();
  const doctor = getDoctor(String(doctorId));

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [method, setMethod] = useState<PaymentMethodId>('zaincash');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Booking | null>(null);

  if (!doctor) return <EmptyState icon="alert-circle-outline" title="الطبيب غير موجود" />;

  const { deposit, remaining } = splitPayment(doctor.fee, settings.depositPercent, doctor.currency);

  if (done) {
    return (
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16, alignItems: 'center', paddingBottom: 40 }}>
        <View
          style={{
            width: 96,
            height: 96,
            borderRadius: 48,
            backgroundColor: colors.successSoft,
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: 20,
          }}
        >
          <Ionicons name="checkmark-circle" size={64} color={colors.success} />
        </View>
        <Text style={{ fontSize: 22, fontWeight: '900', color: colors.text }}>تم تأكيد حجزك</Text>
        <Text style={{ fontSize: 14, color: colors.muted, textAlign: 'center' }}>
          اعرض رقم الحجز للسكرتير عند وصولك للعيادة
        </Text>

        <Card style={{ width: '100%', gap: 12 }}>
          <View style={{ alignItems: 'center', gap: 4 }}>
            <Text style={{ fontSize: 12, color: colors.muted }}>رقم الحجز</Text>
            <Text style={{ fontSize: 28, fontWeight: '900', color: colors.primaryDark, letterSpacing: 2 }}>
              {done.code}
            </Text>
          </View>
          <Line k="الطبيب" v={done.doctorName} />
          <Line k="الموعد" v={`${dateLabel(done.date)} - ${time12(done.time)}`} />
          <Line k="المريض" v={done.patientName} />
          <Line k="دفعت الآن" v={money(done.deposit, done.currency)} />
          <Line k="تدفع بالعيادة" v={money(done.remaining, done.currency)} />
        </Card>

        <PrimaryButton
          title="مواعيدي"
          icon="calendar"
          style={{ width: '100%' }}
          onPress={() => router.replace('/appointments')}
        />
        <PrimaryButton title="الرئيسية" tone="soft" style={{ width: '100%' }} onPress={() => router.replace('/')} />
      </ScrollView>
    );
  }

  const validName = name.trim().length >= 3;
  const validPhone = phone.replace(/\D/g, '').length >= 9;

  const confirm = () => {
    if (!validName || !validPhone) {
      Alert.alert('بيانات ناقصة', 'اكتب اسم المريض ورقم هاتف صحيح');
      return;
    }
    setBusy(true);
    // محاكاة الدفع: استبدل هذا الجزء بربط بوابة دفع حقيقية (زين كاش / FIB / Qi)
    setTimeout(() => {
      const b = createBooking({
        doctorId: doctor.id,
        patientName: name,
        phone,
        note,
        date: String(date),
        time: String(time),
        method,
      });
      setBusy(false);
      if (!b) {
        Alert.alert('الموعد غير متاح', 'هذا الوقت انحجز قبل لحظات، اختر وقتاً ثانياً');
        router.back();
        return;
      }
      setDone(b);
    }, 1200);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 130 }}
        keyboardShouldPersistTaps="handled"
      >
        <Card style={{ gap: 6 }}>
          <Text style={{ fontSize: 16, fontWeight: '800', color: colors.text }}>{doctor.name}</Text>
          <Text style={{ fontSize: 13, color: colors.muted }}>
            {SPECIALTIES[doctor.specialty]} - {doctor.city}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 }}>
            <Ionicons name="calendar-outline" size={18} color={colors.primary} />
            <Text style={{ fontSize: 15, fontWeight: '700', color: colors.primaryDark }}>
              {dateLabel(String(date))} - {time12(String(time))}
            </Text>
          </View>
        </Card>

        <View style={{ gap: 12 }}>
          <SectionTitle>بيانات المريض</SectionTitle>
          <Field label="اسم المريض" value={name} onChangeText={setName} placeholder="الاسم الثلاثي" />
          <Field
            label="رقم الهاتف"
            value={phone}
            onChangeText={setPhone}
            placeholder="07XXXXXXXXX"
            keyboardType="phone-pad"
          />
          <Field
            label="ملاحظات للطبيب (اختياري)"
            value={note}
            onChangeText={setNote}
            placeholder="مثلاً: عندي ألم من أسبوع"
            multiline
          />
        </View>

        <View style={{ gap: 10 }}>
          <SectionTitle>طريقة الدفع</SectionTitle>
          {PAYMENT_METHODS.map((m) => {
            const on = method === m.id;
            return (
              <Pressable key={m.id} onPress={() => setMethod(m.id)}>
                <Card
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 12,
                    borderColor: on ? colors.primary : colors.border,
                    borderWidth: on ? 2 : 1,
                  }}
                >
                  <Ionicons
                    name={on ? 'radio-button-on' : 'radio-button-off'}
                    size={22}
                    color={on ? colors.primary : colors.muted}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 15, fontWeight: '700', color: colors.text }}>{m.label}</Text>
                    <Text style={{ fontSize: 12, color: colors.muted }}>{m.hint}</Text>
                  </View>
                </Card>
              </Pressable>
            );
          })}
          <View
            style={{
              backgroundColor: colors.warnSoft,
              borderRadius: radius.sm,
              padding: 10,
              flexDirection: 'row',
              gap: 8,
              alignItems: 'center',
            }}
          >
            <Ionicons name="information-circle-outline" size={18} color={colors.warn} />
            <Text style={{ flex: 1, fontSize: 12, color: colors.warn, lineHeight: 18 }}>
              الدفع حالياً تجريبي ولا يُسحب أي مبلغ فعلي. يتفعّل الدفع الحقيقي بعد ربط بوابة الدفع.
            </Text>
          </View>
        </View>

        <Card style={{ gap: 10 }}>
          <SectionTitle>ملخص المبلغ</SectionTitle>
          <Line k="الكشفية" v={money(doctor.fee, doctor.currency)} />
          <Line k="تدفع الآن" v={money(deposit, doctor.currency)} strong />
          <Line k="تدفع بالعيادة" v={money(remaining, doctor.currency)} />
        </Card>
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
          title={`ادفع ${money(deposit, doctor.currency)} وأكّد الحجز`}
          icon="lock-closed"
          loading={busy}
          onPress={confirm}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

function Line({ k, v, strong }: { k: string; v: string; strong?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
      <Text style={{ fontSize: 14, color: colors.muted }}>{k}</Text>
      <Text
        style={{
          flexShrink: 1,
          fontSize: strong ? 17 : 14,
          fontWeight: strong ? '900' : '700',
          color: strong ? colors.primaryDark : colors.text,
        }}
      >
        {v}
      </Text>
    </View>
  );
}
