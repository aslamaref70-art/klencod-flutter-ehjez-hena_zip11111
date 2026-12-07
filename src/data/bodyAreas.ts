import type { ComponentProps } from 'react';
import type { MaterialCommunityIcons } from '@expo/vector-icons';

export type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

export type SpecialtyId =
  | 'neuro'
  | 'neurosurg'
  | 'ophth'
  | 'ent'
  | 'dent'
  | 'cardio'
  | 'vascular'
  | 'pulm'
  | 'gastro'
  | 'surgery'
  | 'uro'
  | 'nephro'
  | 'ortho'
  | 'rheum'
  | 'physio'
  | 'derm'
  | 'gyn'
  | 'peds'
  | 'endo'
  | 'psych'
  | 'internal';

export const SPECIALTIES: Record<SpecialtyId, string> = {
  neuro: 'أمراض الأعصاب',
  neurosurg: 'جراحة الدماغ والأعصاب',
  ophth: 'طب وجراحة العيون',
  ent: 'أنف وأذن وحنجرة',
  dent: 'طب الأسنان',
  cardio: 'أمراض القلب',
  vascular: 'الأوعية الدموية',
  pulm: 'الأمراض الصدرية',
  gastro: 'الجهاز الهضمي والكبد',
  surgery: 'الجراحة العامة',
  uro: 'المسالك البولية',
  nephro: 'أمراض الكلى',
  ortho: 'العظام والكسور',
  rheum: 'الروماتيزم والمفاصل',
  physio: 'العلاج الطبيعي',
  derm: 'الجلدية والتجميل',
  gyn: 'النسائية والتوليد',
  peds: 'طب الأطفال',
  endo: 'السكري والغدد الصماء',
  psych: 'الطب النفسي',
  internal: 'الباطنية',
};

export type Condition = { id: string; name: string; specialty: SpecialtyId };

export type BodyArea = {
  id: string;
  name: string;
  icon: IconName;
  tint: string;
  soft: string;
  conditions: Condition[];
};

type Raw = [string, SpecialtyId];

const make = (
  id: string,
  name: string,
  icon: IconName,
  tint: string,
  soft: string,
  list: Raw[],
): BodyArea => ({
  id,
  name,
  icon,
  tint,
  soft,
  conditions: list.map(([n, s], i) => ({ id: `${id}-${i + 1}`, name: n, specialty: s })),
});

export const BODY_AREAS: BodyArea[] = [
  make('head', 'الرأس والأعصاب', 'brain', '#7A6FD0', '#ECEAFA', [
    ['صداع وصداع نصفي (شقيقة)', 'neuro'],
    ['دوخة ودوار', 'neuro'],
    ['صرع ونوبات تشنج', 'neuro'],
    ['جلطة دماغية وسكتة', 'neuro'],
    ['رعاش ومرض باركنسون', 'neuro'],
    ['نسيان وضعف الذاكرة', 'neuro'],
    ['خدر وتنميل وتهيج الأعصاب', 'neuro'],
    ['أورام وإصابات الدماغ', 'neurosurg'],
  ]),
  make('eyes', 'العيون', 'eye-outline', '#3A8FD6', '#E4F0FB', [
    ['ضعف النظر وتصحيح البصر', 'ophth'],
    ['الماء الأبيض (إعتام العدسة)', 'ophth'],
    ['الماء الأزرق (الجلوكوما)', 'ophth'],
    ['التهاب واحمرار العين', 'ophth'],
    ['جفاف العين', 'ophth'],
    ['حَول العين عند الأطفال', 'ophth'],
    ['أمراض الشبكية ومضاعفات السكري', 'ophth'],
  ]),
  make('ent', 'الأذن والأنف والحنجرة', 'ear-hearing', '#D98A3D', '#FBEFE0', [
    ['التهاب اللوزتين', 'ent'],
    ['التهاب الأذن الوسطى', 'ent'],
    ['ضعف السمع وطنين الأذن', 'ent'],
    ['حساسية الأنف والجيوب الأنفية', 'ent'],
    ['انحراف الحاجز الأنفي', 'ent'],
    ['بحة الصوت وأمراض الحنجرة', 'ent'],
    ['الشخير وانقطاع النفس أثناء النوم', 'ent'],
  ]),
  make('teeth', 'الفم والأسنان', 'tooth-outline', '#2A9D8F', '#E2F2EF', [
    ['ألم وتسوس الأسنان', 'dent'],
    ['حشوات وعلاج العصب', 'dent'],
    ['تقويم الأسنان', 'dent'],
    ['زراعة وتركيب الأسنان', 'dent'],
    ['أمراض اللثة', 'dent'],
    ['تجميل وتبييض الأسنان', 'dent'],
    ['خلع ضرس العقل', 'dent'],
  ]),
  make('heart', 'القلب والأوعية', 'heart-pulse', '#D4566B', '#FBE7EB', [
    ['ارتفاع ضغط الدم', 'cardio'],
    ['ألم الصدر والذبحة الصدرية', 'cardio'],
    ['خفقان واضطراب نبضات القلب', 'cardio'],
    ['فشل القلب', 'cardio'],
    ['فحص القلب (إيكو وجهد)', 'cardio'],
    ['دوالي الساقين', 'vascular'],
    ['انسداد وتضيق الشرايين', 'vascular'],
  ]),
  make('chest', 'الصدر والرئتان', 'lungs', '#4C9FB5', '#E3F1F5', [
    ['الربو وضيق النفس', 'pulm'],
    ['سعال مزمن', 'pulm'],
    ['التهاب رئوي وقصبات', 'pulm'],
    ['انسداد الرئة المزمن (COPD)', 'pulm'],
    ['انقطاع النفس أثناء النوم', 'pulm'],
    ['حساسية الصدر', 'pulm'],
  ]),
  make('stomach', 'المعدة والبطن', 'stomach', '#C78B3B', '#FAEEDB', [
    ['حرقة المعدة والارتجاع', 'gastro'],
    ['قرحة المعدة', 'gastro'],
    ['القولون العصبي', 'gastro'],
    ['إسهال أو إمساك مزمن', 'gastro'],
    ['أمراض الكبد والكبد الدهني', 'gastro'],
    ['حصى المرارة', 'surgery'],
    ['الزائدة الدودية', 'surgery'],
    ['الفتق', 'surgery'],
    ['البواسير والشرخ الشرجي', 'surgery'],
  ]),
  make('kidney', 'الكلى والمسالك البولية', 'water-outline', '#3F86C9', '#E3EEF9', [
    ['حصى الكلى والحالب', 'uro'],
    ['التهاب المسالك البولية', 'uro'],
    ['تضخم البروستات', 'uro'],
    ['سلس البول', 'uro'],
    ['العقم عند الرجال', 'uro'],
    ['فشل الكلى وغسيل الكلى', 'nephro'],
    ['بروتين أو دم في الإدرار', 'nephro'],
  ]),
  make('bones', 'العظام والمفاصل', 'bone', '#8A7A63', '#F1ECE4', [
    ['آلام الركبة وخشونة المفاصل', 'ortho'],
    ['كسور وإصابات الملاعب', 'ortho'],
    ['هشاشة العظام', 'ortho'],
    ['آلام الكتف', 'ortho'],
    ['التهاب المفاصل والروماتيزم', 'rheum'],
    ['النقرس', 'rheum'],
    ['تأهيل بعد الكسور والعمليات', 'physio'],
  ]),
  make('spine', 'الظهر والرقبة', 'human-handsdown', '#6C8D4F', '#EAF1E3', [
    ['ألم أسفل الظهر', 'ortho'],
    ['الانزلاق الغضروفي', 'neurosurg'],
    ['عرق النسا', 'neurosurg'],
    ['آلام الرقبة وتيبس الأكتاف', 'physio'],
    ['انحناء العمود الفقري', 'ortho'],
  ]),
  make('skin', 'الجلد والشعر', 'hand-wave-outline', '#C9709A', '#F8E8F0', [
    ['حب الشباب', 'derm'],
    ['الأكزيما والحساسية الجلدية', 'derm'],
    ['الصدفية', 'derm'],
    ['تساقط الشعر والصلع', 'derm'],
    ['الفطريات الجلدية', 'derm'],
    ['البهاق والتصبغات', 'derm'],
    ['الثآليل والأورام الجلدية', 'derm'],
    ['تجميل بالليزر والبوتوكس', 'derm'],
  ]),
  make('women', 'صحة المرأة', 'human-female', '#C25F8E', '#F9E6EF', [
    ['متابعة الحمل والولادة', 'gyn'],
    ['تأخر الحمل والعقم', 'gyn'],
    ['اضطرابات الدورة الشهرية', 'gyn'],
    ['الكيسات والأورام الليفية', 'gyn'],
    ['سن اليأس', 'gyn'],
    ['تنظيم الأسرة', 'gyn'],
  ]),
  make('kids', 'الأطفال', 'baby-face-outline', '#E0954A', '#FCEFDF', [
    ['متابعة النمو والتطعيمات', 'peds'],
    ['حرارة وسعال عند الأطفال', 'peds'],
    ['إسهال وتقيؤ الأطفال', 'peds'],
    ['حساسية وربو الأطفال', 'peds'],
    ['تأخر الكلام أو المشي', 'peds'],
    ['مغص الرضّع', 'peds'],
  ]),
  make('endo', 'السكري والغدد', 'diabetes', '#4D8FC0', '#E5EFF8', [
    ['السكري', 'endo'],
    ['الغدة الدرقية', 'endo'],
    ['السمنة وزيادة الوزن', 'endo'],
    ['اضطرابات الهرمونات', 'endo'],
    ['نقص فيتامين د والأملاح', 'endo'],
  ]),
  make('mental', 'الصحة النفسية', 'meditation', '#7F8CC9', '#EBEEF9', [
    ['القلق والتوتر', 'psych'],
    ['الاكتئاب', 'psych'],
    ['الأرق واضطرابات النوم', 'psych'],
    ['الوسواس القهري', 'psych'],
    ['مشاكل سلوك الأطفال والتوحد', 'psych'],
    ['علاج الإدمان', 'psych'],
  ]),
  make('general', 'الباطنية والفحص العام', 'stethoscope', '#2F8F83', '#E0F2EF', [
    ['فحص عام وتحاليل', 'internal'],
    ['حمى وإعياء مستمر', 'internal'],
    ['ارتفاع الكوليسترول', 'internal'],
    ['فقر الدم (الأنيميا)', 'internal'],
    ['استشارة طبية عامة', 'internal'],
  ]),
];

export function findArea(id: string): BodyArea | undefined {
  return BODY_AREAS.find((a) => a.id === id);
}

export type ConditionContext = {
  title: string;
  areaName: string;
  specialties: SpecialtyId[];
};

// يدعم نوعين من المعرّفات: مرض محدد (head-1) أو كل أطباء القسم (all-head)
export function getConditionContext(id: string): ConditionContext | null {
  if (id.startsWith('all-')) {
    const area = findArea(id.slice(4));
    if (!area) return null;
    const specialties = Array.from(new Set(area.conditions.map((c) => c.specialty)));
    return { title: `أطباء ${area.name}`, areaName: area.name, specialties };
  }
  for (const area of BODY_AREAS) {
    const c = area.conditions.find((x) => x.id === id);
    if (c) return { title: c.name, areaName: area.name, specialties: [c.specialty] };
  }
  return null;
}

export type SearchHit = { condition: Condition; area: BodyArea };

export function searchConditions(q: string): SearchHit[] {
  const needle = q.trim();
  if (!needle) return [];
  const out: SearchHit[] = [];
  for (const area of BODY_AREAS) {
    for (const condition of area.conditions) {
      if (condition.name.includes(needle) || area.name.includes(needle)) {
        out.push({ condition, area });
      }
    }
  }
  return out.slice(0, 20);
}
