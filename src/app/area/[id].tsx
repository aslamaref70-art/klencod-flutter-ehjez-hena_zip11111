import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Card, EmptyState } from '../../components/ui';
import { findArea, SPECIALTIES } from '../../data/bodyAreas';
import { colors } from '../../theme';

export default function AreaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const area = findArea(String(id));

  if (!area) {
    return <EmptyState icon="alert-circle-outline" title="القسم غير موجود" />;
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 32 }}>
      <Stack.Screen options={{ title: area.name }} />

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 6 }}>
        <View
          style={{
            width: 56,
            height: 56,
            borderRadius: 28,
            backgroundColor: area.soft,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <MaterialCommunityIcons name={area.icon} size={30} color={area.tint} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 20, fontWeight: '900', color: colors.text }}>{area.name}</Text>
          <Text style={{ fontSize: 13, color: colors.muted, marginTop: 2 }}>اختر المرض أو الشكوى الأقرب لحالتك</Text>
        </View>
      </View>

      <Pressable onPress={() => router.push({ pathname: '/condition/[id]', params: { id: `all-${area.id}` } })}>
        <Card
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            backgroundColor: colors.primarySoft,
            borderColor: colors.primarySoft,
          }}
        >
          <Ionicons name="medkit-outline" size={24} color={colors.primaryDark} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 15, fontWeight: '800', color: colors.primaryDark }}>
              ما أعرف التشخيص؟
            </Text>
            <Text style={{ fontSize: 12, color: colors.primaryDark, marginTop: 2 }}>اعرض كل أطباء هذا القسم</Text>
          </View>
          <Ionicons name="chevron-back" size={18} color={colors.primaryDark} />
        </Card>
      </Pressable>

      {area.conditions.map((c) => (
        <Pressable key={c.id} onPress={() => router.push({ pathname: '/condition/[id]', params: { id: c.id } })}>
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ width: 8, height: 36, borderRadius: 4, backgroundColor: area.tint }} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 15, fontWeight: '700', color: colors.text }}>{c.name}</Text>
              <Text style={{ fontSize: 12, color: colors.muted, marginTop: 3 }}>{SPECIALTIES[c.specialty]}</Text>
            </View>
            <Ionicons name="chevron-back" size={18} color={colors.muted} />
          </Card>
        </Pressable>
      ))}
    </ScrollView>
  );
}
