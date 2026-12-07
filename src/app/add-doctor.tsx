import { router } from 'expo-router';
import React, { useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { Chip, Field, PrimaryButton } from '../components/ui';
import { SPECIALTIES, type SpecialtyId } from '../data/bodyAreas';
import { DEFAULT_SHIFT } from '../data/doctors';
import { useApp } from '../store/AppStore';
import { colors } from '../theme';
import { CURRENCIES, CURRENCY_LABEL, type Currency } from '../utils/format';

export default function AddDoctor() {
  const { addDoctor } = useApp();
  const [name, setName] = useState('');
  const [specialty, setSpecialty] = useState<SpecialtyId>('internal');
  const [country, setCountry] = useState('العراق');
  const [city, setCity] = useState('');
  const [clinic, setClinic] = useState('');
  const [years, setYears] = useState('');
  const [fee, setFee] = useState('');
  const [currency, setCurrency] = useState<Currency>('IQD');
  const [from, setFrom] = useState(DEFAULT_SHIFT.from);
  const [to, setTo] = useState(DEFAULT_SHIFT.to);

  const timeOk = (s: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(s);

  const save = () => {
    const feeN = Number(fee);
    if (name.trim().length < 5 || !city.trim() || !country.trim() || !Number.isFinite(feeN) || feeN <= 0) {
      Alert.alert('بيانات ناقصة', 'اكتب الاسم والبلد والمدينة والكشفية');
      return;
    }
    if (!timeOk(from) || !timeOk(to) || from >= to) {
      Alert.alert('وقت غير صحيح', 'اكتب الدوام بصيغة 16:00 وأن تكون بداية الدوام قبل نهايته');
      return;
    }
    const yearsN = Number(years) || 0;
    addDoctor({
      name: name.trim().startsWith('د.') ? name.trim() : `د. ${name.trim()}`,
      specialty,
      country: country.trim(),
      city: city.trim(),
      clinic: clinic.trim() || `عيادة ${city.trim()}`,
      years: yearsN,
      rating: 4.5,
      reviews: 0,
      fee: feeN,
      currency,
      shift: { ...DEFAULT_SHIFT, from, to },
      active: true,
      about: `اختصاصي ${SPECIALTIES[specialty]}${yearsN ? ` بخبرة ${yearsN} سنة` : ''}، يستقبل المرضى في ${city.trim()}.`,
    });
    Alert.alert('تمت الإضافة', 'صار الطبيب ظاهر للمرضى', [{ text: 'تمام', onPress: () => router.back() }]);
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
      <Field label="اسم الطبيب" value={name} onChangeText={setName} placeholder="الاسم الثلاثي" />

      <View style={{ gap: 8 }}>
        <Text style={{ fontSize: 13, fontWeight: '700', color: colors.muted }}>الاختصاص</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {(Object.keys(SPECIALTIES) as SpecialtyId[]).map((s) => (
            <Chip key={s} label={SPECIALTIES[s]} selected={specialty === s} onPress={() => setSpecialty(s)} />
          ))}
        </View>
      </View>

      <Field label="البلد" value={country} onChangeText={setCountry} />
      <Field label="المدينة" value={city} onChangeText={setCity} placeholder="مثلاً: بغداد" />
      <Field label="اسم العيادة أو العنوان" value={clinic} onChangeText={setClinic} />
      <Field label="سنوات الخبرة" value={years} onChangeText={setYears} keyboardType="number-pad" />

      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Field label="بداية الدوام" value={from} onChangeText={setFrom} placeholder="16:00" style={{ flex: 1 }} />
        <Field label="نهاية الدوام" value={to} onChangeText={setTo} placeholder="20:00" style={{ flex: 1 }} />
      </View>

      <Field label="الكشفية" value={fee} onChangeText={setFee} keyboardType="number-pad" />
      <View style={{ gap: 8 }}>
        <Text style={{ fontSize: 13, fontWeight: '700', color: colors.muted }}>العملة</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {CURRENCIES.map((c) => (
            <Chip key={c} label={CURRENCY_LABEL[c]} selected={currency === c} onPress={() => setCurrency(c)} />
          ))}
        </View>
      </View>

      <PrimaryButton title="حفظ الطبيب" icon="checkmark" onPress={save} />
    </ScrollView>
  );
}
