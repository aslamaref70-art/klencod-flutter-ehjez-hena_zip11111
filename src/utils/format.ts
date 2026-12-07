export type Currency = 'IQD' | 'USD' | 'JOD' | 'TRY' | 'EGP' | 'AED';

export const CURRENCIES: Currency[] = ['IQD', 'USD', 'JOD', 'TRY', 'EGP', 'AED'];

export const CURRENCY_LABEL: Record<Currency, string> = {
  IQD: 'د.ع',
  USD: '$',
  JOD: 'د.أ',
  TRY: 'ل.ت',
  EGP: 'ج.م',
  AED: 'د.إ',
};

export function fmtNumber(n: number): string {
  return Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function money(n: number, c: Currency): string {
  return `${fmtNumber(n)} ${CURRENCY_LABEL[c]}`;
}

// تقسيم الكشفية: مبلغ يُدفع الآن عبر التطبيق (الحجز) والباقي في العيادة
export function splitPayment(fee: number, depositPercent: number, currency: Currency) {
  const step = currency === 'IQD' ? 250 : 1;
  const raw = (fee * depositPercent) / 100;
  const deposit = Math.min(fee, Math.max(0, Math.round(raw / step) * step));
  return { deposit, remaining: fee - deposit };
}

export const DAYS_AR = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

export const MONTHS_AR = [
  'كانون الثاني',
  'شباط',
  'آذار',
  'نيسان',
  'أيار',
  'حزيران',
  'تموز',
  'آب',
  'أيلول',
  'تشرين الأول',
  'تشرين الثاني',
  'كانون الأول',
];

const pad = (n: number) => String(n).padStart(2, '0');

export function toISO(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function parseISO(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function nextDays(count: number): Date[] {
  const out: Date[] = [];
  const base = new Date();
  base.setHours(0, 0, 0, 0);
  for (let i = 0; i < count; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    out.push(d);
  }
  return out;
}

export function dateLabel(iso: string): string {
  const d = parseISO(iso);
  return `${DAYS_AR[d.getDay()]} ${d.getDate()} ${MONTHS_AR[d.getMonth()]}`;
}

export function makeSlots(from: string, to: string, stepMin = 30): string[] {
  const [fh, fm] = from.split(':').map(Number);
  const [th, tm] = to.split(':').map(Number);
  const end = th * 60 + tm;
  const out: string[] = [];
  for (let t = fh * 60 + fm; t < end; t += stepMin) {
    out.push(`${pad(Math.floor(t / 60))}:${pad(t % 60)}`);
  }
  return out;
}

export function time12(time: string): string {
  const [h, m] = time.split(':').map(Number);
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${pad(m)} ${h < 12 ? 'ص' : 'م'}`;
}

export function isPastSlot(dateISO: string, time: string): boolean {
  const [h, m] = time.split(':').map(Number);
  const d = parseISO(dateISO);
  d.setHours(h, m, 0, 0);
  return d.getTime() < Date.now() + 30 * 60 * 1000;
}
