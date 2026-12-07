import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import type { Doctor } from '../data/types';
import { colors } from '../theme';
import { money } from '../utils/format';
import { Avatar, Card, Rating, SpecialtyTag } from './ui';

export function DoctorCard({ doctor }: { doctor: Doctor }) {
  return (
    <Pressable onPress={() => router.push({ pathname: '/doctor/[id]', params: { id: doctor.id } })}>
      <Card style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        <Avatar name={doctor.name} />
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={{ fontSize: 16, fontWeight: '800', color: colors.text }}>{doctor.name}</Text>
          <SpecialtyTag id={doctor.specialty} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Ionicons name="location-outline" size={14} color={colors.muted} />
            <Text style={{ fontSize: 13, color: colors.muted }}>
              {doctor.city} - {doctor.country}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Rating value={doctor.rating} reviews={doctor.reviews} />
            <Text style={{ fontSize: 14, fontWeight: '800', color: colors.primaryDark }}>
              {money(doctor.fee, doctor.currency)}
            </Text>
          </View>
        </View>
        <Ionicons name="chevron-back" size={20} color={colors.muted} />
      </Card>
    </Pressable>
  );
}
