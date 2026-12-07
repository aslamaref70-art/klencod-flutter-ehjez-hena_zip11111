import { Stack, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { DoctorCard } from '../../components/DoctorCard';
import { Chip, EmptyState } from '../../components/ui';
import { getConditionContext } from '../../data/bodyAreas';
import { useApp } from '../../store/AppStore';
import { colors } from '../../theme';

type Where = 'all' | 'iraq' | 'abroad';
type Sort = 'rating' | 'price';

export default function ConditionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const ctx = getConditionContext(String(id));
  const { doctors } = useApp();
  const [where, setWhere] = useState<Where>('all');
  const [sort, setSort] = useState<Sort>('rating');

  const list = useMemo(() => {
    if (!ctx) return [];
    let out = doctors.filter((d) => d.active && ctx.specialties.includes(d.specialty));
    if (where === 'iraq') out = out.filter((d) => d.country === 'العراق');
    if (where === 'abroad') out = out.filter((d) => d.country !== 'العراق');
    return [...out].sort((a, b) =>
      sort === 'rating' ? b.rating - a.rating || b.reviews - a.reviews : a.fee - b.fee,
    );
  }, [doctors, ctx, where, sort]);

  if (!ctx) return <EmptyState icon="alert-circle-outline" title="الحالة غير موجودة" />;

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 32 }}>
      <Stack.Screen options={{ title: ctx.areaName }} />

      <View style={{ gap: 4 }}>
        <Text style={{ fontSize: 20, fontWeight: '900', color: colors.text }}>{ctx.title}</Text>
        <Text style={{ fontSize: 13, color: colors.muted }}>{list.length} طبيب متاح للحجز</Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        <Chip label="كل الأطباء" selected={where === 'all'} onPress={() => setWhere('all')} />
        <Chip label="داخل العراق" selected={where === 'iraq'} onPress={() => setWhere('iraq')} />
        <Chip label="خارج العراق" selected={where === 'abroad'} onPress={() => setWhere('abroad')} />
        <View style={{ width: 1, backgroundColor: colors.border, marginHorizontal: 2 }} />
        <Chip label="الأعلى تقييماً" selected={sort === 'rating'} onPress={() => setSort('rating')} />
        <Chip label="الأقل سعراً" selected={sort === 'price'} onPress={() => setSort('price')} />
      </ScrollView>

      {list.length === 0 ? (
        <EmptyState icon="doctor" title="ما كو أطباء بهذا الفلتر" hint="غيّر الفلتر أو اختر «كل الأطباء»" />
      ) : (
        <View style={{ gap: 10 }}>
          {list.map((d) => (
            <DoctorCard key={d.id} doctor={d} />
          ))}
        </View>
      )}
    </ScrollView>
  );
}
