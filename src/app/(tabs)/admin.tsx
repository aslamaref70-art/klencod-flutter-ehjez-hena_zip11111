import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card, Field, PrimaryButton, SectionTitle } from '../../components/ui';
import { SPECIALTIES } from '../../data/bodyAreas';
import type { Doctor } from '../../data/types';
import { useApp } from '../../store/AppStore';
import { colors, radius } from '../../theme';
import { STATUS_COLOR, STATUS_LABEL } from '../../theme/status';
import { CURRENCY_LABEL, dateLabel, money, time12, type Currency } from '../../utils/format';

export default function Admin() {
  const insets = useSafeAreaInsets();
  const { settings } = useApp();
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState('');

  const top = { paddingTop: insets.top + 12, paddingHorizontal: 16, paddingBottom: 32, gap: 16 };

  if (!unlocked) {
    return (
      <ScrollView style={{ flex: 1 }} contentContainerStyle={top} keyboardShouldPersistTaps="handled">
        <View style={{ alignItems: 'center', gap: 10, marginTop: 40 }}>
          <View
            style={{
              width: 80,
              height: 80,
              borderRadius: 40,
              backgroundColor: colors.primarySoft,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="lock-closed" size={36} color={colors.primary} />
          </View>
          <Text style={{ fontSize: 22, fontWeight: '900', color: colors.text }}>لوحة تحكم المطوّر</Text>
          <Text style={{ fontSize: 13, color: colors.muted, textAlign: 'center' }}>
            أدخل رمز الدخول لإدارة الأطباء والكشفيات والأرباح
          </Text>
        </View>
        <Field
          label="رمز الدخول"
          value={pin}
          onChangeText={setPin}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="••••"
        />
        <PrimaryButton
          title="دخول"
          icon="log-in-outline"
          onPress={() => {
            if (pin === settings.adminPin) {
              setUnlocked(true);
              setPin('');
            } else {
              Alert.alert('رمز خاطئ', 'تأكد من الرمز وحاول مرة ثانية');
            }
          }}
        />
      </ScrollView>
    );
  }

  return <Dashboard contentStyle={top} onLock={() => setUnlocked(false)} />;
}

type Totals = { count: number; deposits: number; doctorDue: number; commission: number };

function Dashboard({ contentStyle, onLock }: { contentStyle: object; onLock: () => void }) {
  const { doctors, bookings, settings, updateSettings, setBookingStatus, resetAll } = useApp();
  const [search, setSearch] = useState('');

  const totals = useMemo(() => {
    const t: Partial<Record<Currency, Totals>> = {};
    for (const b of bookings) {
      if (b.status === 'cancelled') continue;
      const cur = (t[b.currency] ??= { count: 0, deposits: 0, doctorDue: 0, commission: 0 });
      cur.count += 1;
      cur.deposits += b.deposit;
      cur.doctorDue += b.doctorDue;
      cur.commission += b.commission;
    }
    return t;
  }, [bookings]);

  const activeBookings = bookings.filter((b) => b.status !== 'cancelled').length;
  const filtered = useMemo(() => {
    const s = search.trim();
    return s ? doctors.filter((d) => d.name.includes(s) || d.city.includes(s)) : doctors;
  }, [doctors, search]);

  // إعدادات
  const [deposit, setDeposit] = useState(String(settings.depositPercent));
  const [commission, setCommission] = useState(String(settings.commissionPercent));
  const [account, setAccount] = useState(settings.payoutAccount);
  const [newPin, setNewPin] = useState('');

  const saveSettings = () => {
    const dp = Number(deposit);
    const cp = Number(commission);
    if (!Number.isFinite(dp) || dp < 0 || dp > 100 || !Number.isFinite(cp) || cp < 0 || cp > 100) {
      Alert.alert('قيمة غير صحيحة', 'النسب لازم تكون بين 0 و 100');
      return;
    }
    if (newPin && newPin.length < 4) {
      Alert.alert('رمز قصير', 'رمز الدخول لازم يكون 4 خانات على الأقل');
      return;
    }
    updateSettings({
      depositPercent: dp,
      commissionPercent: cp,
      payoutAccount: account.trim(),
      ...(newPin ? { adminPin: newPin } : {}),
    });
    setNewPin('');
    Alert.alert('تم الحفظ', 'انحفظت الإعدادات');
  };

  const currencies = Object.keys(totals) as Currency[];

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={contentStyle} keyboardShouldPersistTaps="handled">
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ fontSize: 24, fontWeight: '900', color: colors.text }}>لوحة التحكم</Text>
        <PrimaryButton title="قفل" tone="soft" icon="lock-closed-outline" onPress={onLock} style={{ minHeight: 40, paddingVertical: 8 }} />
      </View>

      {settings.adminPin === 'AslAm2009#' ? (
        <View style={{ backgroundColor: colors.warnSoft, borderRadius: radius.sm, padding: 12, flexDirection: 'row', gap: 8 }}>
          <Ionicons name="warning-outline" size={18} color={colors.warn} />
          <Text style={{ flex: 1, fontSize: 13, color: colors.warn, lineHeight: 19 }}>
            رمز الدخول ما زال الافتراضي. يفضّل تغييره من الإعدادات بالأسفل.
          </Text>
        </View>
      ) : null}

      <View>
        <SectionTitle>الأرباح والمبالغ</SectionTitle>
        <Card style={{ gap: 12 }}>
          <Text style={{ fontSize: 13, color: colors.muted }}>عدد الحجوزات الفعّالة: {activeBookings}</Text>
          {currencies.length === 0 ? (
            <Text style={{ fontSize: 14, color: colors.muted }}>ما كو حجوزات لحد الآن</Text>
          ) : (
            currencies.map((c) => {
              const t = totals[c]!;
              return (
                <View key={c} style={{ gap: 6, paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.border }}>
                  <Text style={{ fontSize: 13, fontWeight: '800', color: colors.primaryDark }}>
                    بعملة {CURRENCY_LABEL[c]} ({t.count} حجز)
                  </Text>
                  <Stat k="المحصّل عبر التطبيق (عندك)" v={money(t.deposits, c)} />
                  <Stat k="مستحق للأطباء (تحوّله لهم)" v={money(t.doctorDue, c)} />
                  <Stat k="صافي ربحك" v={money(t.deposits - t.doctorDue, c)} strong />
                </View>
              );
            })
          )}
        </Card>
      </View>

      <View>
        <SectionTitle
          action={
            <PrimaryButton
              title="إضافة طبيب"
              icon="add"
              tone="soft"
              onPress={() => router.push('/add-doctor')}
              style={{ minHeight: 40, paddingVertical: 8 }}
            />
          }
        >
          الأطباء والكشفيات
        </SectionTitle>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="بحث بالاسم أو المدينة"
          placeholderTextColor="#9AA9A6"
          style={{
            backgroundColor: colors.card,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: radius.sm,
            paddingHorizontal: 14,
            paddingVertical: 10,
            fontSize: 15,
            color: colors.text,
            marginBottom: 10,
          }}
        />
        <View style={{ gap: 8 }}>
          {filtered.map((d) => (
            <DoctorRow key={d.id} doctor={d} />
          ))}
        </View>
      </View>

      <View style={{ gap: 10 }}>
        <SectionTitle>آخر الحجوزات</SectionTitle>
        {bookings.length === 0 ? (
          <Text style={{ fontSize: 14, color: colors.muted }}>لا توجد حجوزات</Text>
        ) : (
          bookings.slice(0, 15).map((b) => {
            const st = STATUS_COLOR[b.status];
            return (
              <Card key={b.id} style={{ gap: 6 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={{ fontSize: 15, fontWeight: '800', color: colors.text, flex: 1 }}>{b.patientName}</Text>
                  <View style={{ backgroundColor: st.bg, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 3 }}>
                    <Text style={{ fontSize: 12, fontWeight: '800', color: st.fg }}>{STATUS_LABEL[b.status]}</Text>
                  </View>
                </View>
                <Text style={{ fontSize: 13, color: colors.muted }}>
                  {b.doctorName} - {SPECIALTIES[b.specialty]}
                </Text>
                <Text style={{ fontSize: 13, color: colors.text }}>
                  {dateLabel(b.date)} - {time12(b.time)} | {b.phone}
                </Text>
                <Text style={{ fontSize: 13, color: colors.muted }}>
                  دفع {money(b.deposit, b.currency)} | الكود {b.code}
                </Text>
                {b.status === 'confirmed' ? (
                  <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
                    <PrimaryButton
                      title="تمت الزيارة"
                      tone="soft"
                      style={{ flex: 1, minHeight: 40, paddingVertical: 8 }}
                      onPress={() => setBookingStatus(b.id, 'completed')}
                    />
                    <PrimaryButton
                      title="إلغاء"
                      tone="danger"
                      style={{ flex: 1, minHeight: 40, paddingVertical: 8 }}
                      onPress={() => setBookingStatus(b.id, 'cancelled')}
                    />
                  </View>
                ) : null}
              </Card>
            );
          })
        )}
      </View>

      <View style={{ gap: 12 }}>
        <SectionTitle>الإعدادات</SectionTitle>
        <Field label="نسبة المبلغ الذي يدفعه المريض عند الحجز (%)" value={deposit} onChangeText={setDeposit} keyboardType="number-pad" />
        <Field label="نسبة التطبيق من الكشفية (%)" value={commission} onChangeText={setCommission} keyboardType="number-pad" />
        <Field
          label="حسابك لاستلام المبالغ (زين كاش / كي كارد / FIB)"
          value={account}
          onChangeText={setAccount}
          placeholder="رقم المحفظة أو الحساب"
        />
        <Field
          label="تغيير رمز الدخول (اتركه فارغاً بدون تغيير)"
          value={newPin}
          onChangeText={setNewPin}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
        />
        <PrimaryButton title="حفظ الإعدادات" icon="save-outline" onPress={saveSettings} />
        <PrimaryButton
          title="إعادة ضبط البيانات التجريبية"
          tone="danger"
          onPress={() =>
            Alert.alert('إعادة الضبط', 'راح تنمسح كل الحجوزات وتنرجع القائمة والإعدادات للافتراضي. متأكد؟', [
              { text: 'لا', style: 'cancel' },
              { text: 'نعم', style: 'destructive', onPress: resetAll },
            ])
          }
        />
      </View>
    </ScrollView>
  );
}

function Stat({ k, v, strong }: { k: string; v: string; strong?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
      <Text style={{ fontSize: 13, color: colors.muted, flexShrink: 1 }}>{k}</Text>
      <Text style={{ fontSize: strong ? 16 : 14, fontWeight: strong ? '900' : '700', color: strong ? colors.success : colors.text }}>
        {v}
      </Text>
    </View>
  );
}

function DoctorRow({ doctor }: { doctor: Doctor }) {
  const { updateDoctor, removeDoctor } = useApp();
  const [fee, setFee] = useState(String(doctor.fee));
  useEffect(() => setFee(String(doctor.fee)), [doctor.fee]);

  const commit = () => {
    const n = Number(fee.replace(/[^\d.]/g, ''));
    if (!Number.isFinite(n) || n <= 0) {
      setFee(String(doctor.fee));
      return;
    }
    if (n !== doctor.fee) updateDoctor(doctor.id, { fee: n });
  };

  return (
    <Card style={{ gap: 8, padding: 12, opacity: doctor.active ? 1 : 0.6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 14, fontWeight: '800', color: colors.text }}>{doctor.name}</Text>
          <Text style={{ fontSize: 12, color: colors.muted }}>
            {SPECIALTIES[doctor.specialty]} - {doctor.city}
          </Text>
        </View>
        <Switch
          value={doctor.active}
          onValueChange={(v) => updateDoctor(doctor.id, { active: v })}
          trackColor={{ true: colors.primary, false: '#CBD6D3' }}
          thumbColor="#fff"
        />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Text style={{ fontSize: 13, color: colors.muted }}>الكشفية:</Text>
        <TextInput
          value={fee}
          onChangeText={setFee}
          onEndEditing={commit}
          onBlur={commit}
          keyboardType="number-pad"
          style={{
            flex: 1,
            backgroundColor: colors.bg,
            borderRadius: radius.sm,
            borderWidth: 1,
            borderColor: colors.border,
            paddingHorizontal: 12,
            paddingVertical: 8,
            fontSize: 15,
            fontWeight: '700',
            color: colors.text,
          }}
        />
        <Text style={{ fontSize: 13, fontWeight: '700', color: colors.primaryDark }}>{CURRENCY_LABEL[doctor.currency]}</Text>
        <Ionicons
          name="trash-outline"
          size={20}
          color={colors.danger}
          onPress={() =>
            Alert.alert('حذف الطبيب', `حذف ${doctor.name} من القائمة؟`, [
              { text: 'لا', style: 'cancel' },
              { text: 'حذف', style: 'destructive', onPress: () => removeDoctor(doctor.id) },
            ])
          }
        />
      </View>
    </Card>
  );
}
