import type { SpecialtyId } from './bodyAreas';
import type { Currency } from '../utils/format';

export type Shift = { days: number[]; from: string; to: string };

export type Doctor = {
  id: string;
  name: string;
  specialty: SpecialtyId;
  country: string;
  city: string;
  clinic: string;
  years: number;
  rating: number;
  reviews: number;
  fee: number; // الكشفية الكاملة (يحددها المطوّر من لوحة الإدارة)
  currency: Currency;
  shift: Shift;
  active: boolean;
  about: string;
};

export type BookingStatus = 'confirmed' | 'completed' | 'cancelled';

export type Booking = {
  id: string;
  code: string;
  doctorId: string;
  doctorName: string;
  specialty: SpecialtyId;
  city: string;
  country: string;
  patientName: string;
  phone: string;
  note: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  fee: number;
  currency: Currency;
  deposit: number; // يُدفع عبر التطبيق ويصل لحساب المطوّر
  remaining: number; // يُدفع في العيادة
  commission: number; // حصة التطبيق من الكشفية
  doctorDue: number; // المبلغ الذي يحوّله المطوّر للطبيب
  method: PaymentMethodId;
  paymentRef: string;
  status: BookingStatus;
  createdAt: number;
};

export type Settings = {
  depositPercent: number; // نسبة الكشفية التي يدفعها المريض عند الحجز
  commissionPercent: number; // نسبة التطبيق من الكشفية
  payoutAccount: string; // حساب المطوّر لاستلام المبالغ
  adminPin: string;
};

export type PaymentMethodId = 'zaincash' | 'fib' | 'qi' | 'card';

export const PAYMENT_METHODS: { id: PaymentMethodId; label: string; hint: string }[] = [
  { id: 'zaincash', label: 'زين كاش', hint: 'محفظة إلكترونية' },
  { id: 'fib', label: 'المصرف العراقي الأول (FIB)', hint: 'تطبيق FIB' },
  { id: 'qi', label: 'كي كارد (Qi Card)', hint: 'بطاقة محلية' },
  { id: 'card', label: 'فيزا / ماستر كارد', hint: 'بطاقة دولية' },
];
