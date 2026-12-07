import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { I18nManager, Platform } from 'react-native';
import { AppProvider } from '../store/AppStore';
import { colors } from '../theme';

// التطبيق عربي بالكامل: نفعّل الاتجاه من اليمين لليسار.
// على الموبايل يظهر الاتجاه الكامل من أول تشغيل بعد إعادة فتح التطبيق مرة واحدة.
I18nManager.allowRTL(true);
if (!I18nManager.isRTL) {
  I18nManager.forceRTL(true);
}

export default function RootLayout() {
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.dir = 'rtl';
      document.documentElement.lang = 'ar';
    }
  }, []);

  return (
    <AppProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.bg },
          headerShadowVisible: false,
          headerTintColor: colors.primaryDark,
          headerTitleAlign: 'center',
          headerTitleStyle: { fontWeight: '800', color: colors.text },
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="area/[id]" options={{ title: 'اختر المرض' }} />
        <Stack.Screen name="condition/[id]" options={{ title: 'الأطباء' }} />
        <Stack.Screen name="doctor/[id]" options={{ title: 'تفاصيل الطبيب' }} />
        <Stack.Screen name="book" options={{ title: 'تأكيد الحجز' }} />
        <Stack.Screen name="add-doctor" options={{ title: 'إضافة طبيب' }} />
      </Stack>
    </AppProvider>
  );
}
