import type { BookingStatus } from '../data/types';
import { colors } from './index';

export const STATUS_LABEL: Record<BookingStatus, string> = {
  confirmed: 'مؤكد',
  completed: 'تمت الزيارة',
  cancelled: 'ملغي',
};

export const STATUS_COLOR: Record<BookingStatus, { fg: string; bg: string }> = {
  confirmed: { fg: colors.success, bg: colors.successSoft },
  completed: { fg: colors.primaryDark, bg: colors.primarySoft },
  cancelled: { fg: colors.danger, bg: colors.dangerSoft },
};
