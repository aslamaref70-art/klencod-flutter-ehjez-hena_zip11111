import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DoctorCard } from '../../components/DoctorCard';
import { Card, EmptyState, SectionTitle } from '../../components/ui';
import { BODY_AREAS, searchConditions } from '../../data/bodyAreas';
import { useApp } from '../../store/AppStore';
import { colors, radius, shadow } from '../../theme';

export default function Home() {
  const insets = useSafeAreaInsets();
  const { doctors } = useApp();
  const [q, setQ] = useState('');
  const query = q.trim();

  const hits = useMemo(() => searchConditions(query), [query]);
  const doctorHits = useMemo(
    () => (query ? doctors.filter((d) => d.active && (d.name.includes(query) || d.city.includes(query))).slice(0, 8) : []),
    [doctors, query],
  );
  const top = useMemo(
    () => [...doctors].filter((d) => d.active).sort((a, b) => b.rating - a.rating || b.reviews - a.reviews).slice(0, 4),
    [doctors],
  );

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 16, paddingBottom: 28, gap: 18 }}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.hero}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={styles.brand}>احجز هنا</Text>
          <Text style={styles.sub}>احجز موعدك مع الدكتور من البيت، وروح بالوقت المحدد بدون انتظار</Text>
        </View>
        <View style={styles.heroIcon}>
          <MaterialCommunityIcons name="calendar-heart" size={34} color="#fff" />
        </View>
      </View>

      <View style={styles.searchBox}>
        <Ionicons name="search" size={20} color={colors.muted} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="ابحث عن مرض أو عضو أو اسم طبيب"
          placeholderTextColor="#9AA9A6"
          style={styles.searchInput}
          returnKeyType="search"
        />
        {q ? (
          <Pressable onPress={() => setQ('')} hitSlop={10}>
            <Ionicons name="close-circle" size={20} color={colors.muted} />
          </Pressable>
        ) : null}
      </View>

      {query ? (
        <View style={{ gap: 14 }}>
          {hits.length === 0 && doctorHits.length === 0 ? (
            <EmptyState icon="magnify" title="ما لقينا نتيجة" hint="جرّب كلمة ثانية، أو اختر العضو من القائمة" />
          ) : null}

          {hits.length > 0 ? (
            <View style={{ gap: 8 }}>
              <SectionTitle>الأمراض والحالات</SectionTitle>
              {hits.map(({ condition, area }) => (
                <Pressable
                  key={condition.id}
                  onPress={() => router.push({ pathname: '/condition/[id]', params: { id: condition.id } })}
                >
                  <Card style={styles.hitRow}>
                    <View style={[styles.hitIcon, { backgroundColor: area.soft }]}>
                      <MaterialCommunityIcons name={area.icon} size={22} color={area.tint} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.hitTitle}>{condition.name}</Text>
                      <Text style={styles.hitSub}>{area.name}</Text>
                    </View>
                    <Ionicons name="chevron-back" size={18} color={colors.muted} />
                  </Card>
                </Pressable>
              ))}
            </View>
          ) : null}

          {doctorHits.length > 0 ? (
            <View style={{ gap: 8 }}>
              <SectionTitle>الأطباء</SectionTitle>
              {doctorHits.map((d) => (
                <DoctorCard key={d.id} doctor={d} />
              ))}
            </View>
          ) : null}
        </View>
      ) : (
        <>
          <View>
            <SectionTitle>اختر العضو أو القسم</SectionTitle>
            <View style={styles.grid}>
              {BODY_AREAS.map((a) => (
                <Pressable
                  key={a.id}
                  style={styles.gridItem}
                  onPress={() => router.push({ pathname: '/area/[id]', params: { id: a.id } })}
                >
                  <View style={[styles.areaCard]}>
                    <View style={[styles.areaIcon, { backgroundColor: a.soft }]}>
                      <MaterialCommunityIcons name={a.icon} size={30} color={a.tint} />
                    </View>
                    <Text style={styles.areaName} numberOfLines={2}>
                      {a.name}
                    </Text>
                    <Text style={styles.areaCount}>{a.conditions.length} حالة</Text>
                  </View>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={{ gap: 8 }}>
            <SectionTitle>الأعلى تقييماً</SectionTitle>
            {top.map((d) => (
              <DoctorCard key={d.id} doctor={d} />
            ))}
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    padding: 18,
  },
  brand: { fontSize: 26, fontWeight: '900', color: '#fff' },
  sub: { fontSize: 13, lineHeight: 20, color: '#E6F7F4' },
  heroIcon: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: { flex: 1, paddingVertical: 14, fontSize: 15, color: colors.text },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 },
  gridItem: { width: '50%', padding: 6 },
  areaCard: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    alignItems: 'center',
    gap: 8,
    minHeight: 148,
    justifyContent: 'center',
    ...shadow,
  },
  areaIcon: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  areaName: { fontSize: 14, fontWeight: '800', color: colors.text, textAlign: 'center' },
  areaCount: { fontSize: 12, color: colors.muted },
  hitRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  hitIcon: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  hitTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  hitSub: { fontSize: 12, color: colors.muted, marginTop: 2 },
});
