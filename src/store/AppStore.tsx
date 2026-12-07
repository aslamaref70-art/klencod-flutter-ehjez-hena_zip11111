import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { SEED_DOCTORS } from '../data/doctors';
import type { Booking, BookingStatus, Doctor, PaymentMethodId, Settings } from '../data/types';
import { splitPayment } from '../utils/format';

// ملاحظة مهمة: التخزين هنا محلي على الجهاز (AsyncStorage) ليعمل التطبيق مباشرة.
// لتطبيق حقيقي متعدد المستخدمين استبدل هذه الطبقة بخادم (Firebase / Supabase)
// مع الحفاظ على نفس الدوال أدناه.
const KEY = 'ehjez-hena:v1';

const DEFAULT_SETTINGS: Settings = {
  depositPercent: 30,
  commissionPercent: 10,
  payoutAccount: '',
  adminPin: 'AslAm2009#',
};

type Persisted = { doctors: Doctor[]; bookings: Booking[]; settings: Settings };

export type NewBooking = {
  doctorId: string;
  patientName: string;
  phone: string;
  note: string;
  date: string;
  time: string;
  method: PaymentMethodId;
};

type Ctx = {
  ready: boolean;
  doctors: Doctor[];
  bookings: Booking[];
  settings: Settings;
  getDoctor: (id: string) => Doctor | undefined;
  updateDoctor: (id: string, patch: Partial<Doctor>) => void;
  addDoctor: (d: Omit<Doctor, 'id'>) => void;
  removeDoctor: (id: string) => void;
  bookedTimes: (doctorId: string, date: string) => string[];
  createBooking: (input: NewBooking) => Booking | null;
  setBookingStatus: (id: string, status: BookingStatus) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  resetAll: () => void;
};

const AppCtx = createContext<Ctx | null>(null);

function rand(n: number) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < n; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [doctors, setDoctors] = useState<Doctor[]>(SEED_DOCTORS);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const bookingsRef = useRef<Booking[]>([]);
  bookingsRef.current = bookings;

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(KEY);
        if (raw) {
          const data = JSON.parse(raw) as Partial<Persisted>;
          if (data.doctors?.length) setDoctors(data.doctors);
          if (data.bookings) setBookings(data.bookings);
          if (data.settings) setSettings({ ...DEFAULT_SETTINGS, ...data.settings });
        }
      } catch {
        // نتجاهل أخطاء القراءة ونبدأ ببيانات جديدة
      } finally {
        setReady(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!ready) return;
    const data: Persisted = { doctors, bookings, settings };
    AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() => {});
  }, [ready, doctors, bookings, settings]);

  const getDoctor = useCallback((id: string) => doctors.find((d) => d.id === id), [doctors]);

  const updateDoctor = useCallback((id: string, patch: Partial<Doctor>) => {
    setDoctors((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)));
  }, []);

  const addDoctor = useCallback((d: Omit<Doctor, 'id'>) => {
    setDoctors((prev) => [{ ...d, id: `d${Date.now().toString(36)}` }, ...prev]);
  }, []);

  const removeDoctor = useCallback((id: string) => {
    setDoctors((prev) => prev.filter((d) => d.id !== id));
  }, []);

  const bookedTimes = useCallback(
    (doctorId: string, date: string) =>
      bookings
        .filter((b) => b.doctorId === doctorId && b.date === date && b.status !== 'cancelled')
        .map((b) => b.time),
    [bookings],
  );

  const createBooking = useCallback(
    (input: NewBooking): Booking | null => {
      const doc = doctors.find((d) => d.id === input.doctorId);
      if (!doc || !doc.active) return null;
      const taken = bookingsRef.current.some(
        (b) =>
          b.doctorId === input.doctorId &&
          b.date === input.date &&
          b.time === input.time &&
          b.status !== 'cancelled',
      );
      if (taken) return null;

      const { deposit, remaining } = splitPayment(doc.fee, settings.depositPercent, doc.currency);
      const commission = Math.round((doc.fee * settings.commissionPercent) / 100);
      // الطبيب يستلم المتبقي في العيادة، والمطوّر يحوّل له ما يكمل حصته
      const doctorDue = Math.max(0, doc.fee - commission - remaining);

      const booking: Booking = {
        id: `b${Date.now().toString(36)}${rand(3)}`,
        code: `AH-${rand(5)}`,
        doctorId: doc.id,
        doctorName: doc.name,
        specialty: doc.specialty,
        city: doc.city,
        country: doc.country,
        patientName: input.patientName.trim(),
        phone: input.phone.trim(),
        note: input.note.trim(),
        date: input.date,
        time: input.time,
        fee: doc.fee,
        currency: doc.currency,
        deposit,
        remaining,
        commission,
        doctorDue,
        method: input.method,
        paymentRef: `TEST-${rand(8)}`,
        status: 'confirmed',
        createdAt: Date.now(),
      };
      setBookings((prev) => [booking, ...prev]);
      return booking;
    },
    [doctors, settings.depositPercent, settings.commissionPercent],
  );

  const setBookingStatus = useCallback((id: string, status: BookingStatus) => {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetAll = useCallback(() => {
    setDoctors(SEED_DOCTORS);
    setBookings([]);
    setSettings(DEFAULT_SETTINGS);
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      ready,
      doctors,
      bookings,
      settings,
      getDoctor,
      updateDoctor,
      addDoctor,
      removeDoctor,
      bookedTimes,
      createBooking,
      setBookingStatus,
      updateSettings,
      resetAll,
    }),
    [
      ready,
      doctors,
      bookings,
      settings,
      getDoctor,
      updateDoctor,
      addDoctor,
      removeDoctor,
      bookedTimes,
      createBooking,
      setBookingStatus,
      updateSettings,
      resetAll,
    ],
  );

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export function useApp(): Ctx {
  const ctx = useContext(AppCtx);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
