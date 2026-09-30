import type { Answer } from './questions';

export type RiskLevel = 'low' | 'medium' | 'high';

export interface ScreeningReport {
  id: string;
  age: number;
  date: string;
  score: number;
  answers?: boolean[] | Answer[];
  manual?: boolean;
}

export const STANDARD_CATEGORIES = ['needs', 'emotions', 'activities', 'social'] as const;
export type Category = (typeof STANDARD_CATEGORIES)[number] | `custom-${string}`;

export interface CustomCategory {
  id: `custom-${string}`;
  label: string;
}

export interface AacCard {
  id: string;
  label: string;
  emoji: string;
  category: Category;
  custom?: boolean;
}

const REPORTS_KEY = 'rafiq.reports.v1';
const CARDS_KEY = 'rafiq.customCards.v1';
const CATEGORIES_KEY = 'rafiq.customCategories.v1';
const USAGE_KEY = 'rafiq.aacUsage.v1';
const STANDARD_CATEGORY_LABELS = ['احتياجات', 'مشاعر', 'أنشطة', 'اجتماعي'];

export class StorageError extends Error {}

export interface AacUsageEntry {
  id: string;
  label: string;
  count: number;
}

export interface AacUsage {
  totalClicks: number;
  cards: AacUsageEntry[];
}

function validateAacUsage(value: unknown): AacUsage {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new StorageError('بيانات استخدام لوحة التواصل غير صالحة.');
  const usage = value as Partial<AacUsage>;
  if (!Number.isSafeInteger(usage.totalClicks) || (usage.totalClicks ?? -1) < 0 || !Array.isArray(usage.cards)) {
    throw new StorageError('بيانات استخدام لوحة التواصل غير صالحة.');
  }
  const ids = new Set<string>();
  let sum = 0;
  for (const entry of usage.cards) {
    if (!entry || typeof entry !== 'object' ||
        typeof entry.id !== 'string' || !entry.id.trim() || entry.id.length > 200 ||
        typeof entry.label !== 'string' || !entry.label.trim() || entry.label.length > 100 ||
        !Number.isSafeInteger(entry.count) || entry.count < 1 || ids.has(entry.id)) {
      throw new StorageError('بيانات استخدام لوحة التواصل غير صالحة.');
    }
    ids.add(entry.id);
    sum += entry.count;
  }
  if (!Number.isSafeInteger(sum) || sum !== usage.totalClicks) throw new StorageError('بيانات استخدام لوحة التواصل غير صالحة.');
  return usage as AacUsage;
}

export function loadAacUsage(): AacUsage {
  return validateAacUsage(read<unknown>(USAGE_KEY, { totalClicks: 0, cards: [] }));
}

export function recordAacUsage(card: { id: string; label: string }): void {
  if (!card || typeof card.id !== 'string' || !card.id.trim() || card.id.length > 200 ||
      typeof card.label !== 'string' || !card.label.trim() || card.label.length > 100) {
    throw new StorageError('لا يمكن تسجيل استخدام بطاقة غير صالحة.');
  }
  const usage = loadAacUsage();
  const existing = usage.cards.find((entry) => entry.id === card.id);
  if (usage.totalClicks === Number.MAX_SAFE_INTEGER || existing?.count === Number.MAX_SAFE_INTEGER) {
    throw new StorageError('بلغ عدّاد الاستخدام الحد الأقصى، وتعذّر تسجيل النقرة.');
  }
  write(USAGE_KEY, {
    totalClicks: usage.totalClicks + 1,
    cards: existing
      ? usage.cards.map((entry) => entry.id === card.id ? { ...entry, label: card.label, count: entry.count + 1 } : entry)
      : [...usage.cards, { id: card.id, label: card.label, count: 1 }],
  });
}

function read<T>(key: string, fallback: T): T {
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(key);
  } catch {
    throw new StorageError('تعذّر الوصول إلى التخزين المحلي في هذا المتصفح. قد يكون وضع التصفح الخاص مفعّلاً أو التخزين معطّلاً.');
  }
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    throw new StorageError('البيانات المحفوظة تالفة ولا يمكن قراءتها.');
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    const quota = e instanceof DOMException && (e.name === 'QuotaExceededError' || e.code === 22);
    throw new StorageError(
      quota
        ? 'امتلأت مساحة التخزين في جهازكِ. احذفي بعض البيانات المحلية ثم حاولي مجدداً.'
        : 'تعذّر الحفظ في التخزين المحلي. تأكدي من أن المتصفح يسمح بحفظ البيانات.',
    );
  }
}

export const newId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export const loadReports = () => read<ScreeningReport[]>(REPORTS_KEY, []);
export function saveReport(r: ScreeningReport) {
  write(REPORTS_KEY, [r, ...loadReports()]);
}
export function deleteReport(id: string) {
  write(REPORTS_KEY, loadReports().filter((r) => r.id !== id));
}

const normalizedCategoryName = (name: string) =>
  name.trim().replace(/\s+/g, ' ').replace(/[\u0640\u064B-\u065F\u0670]/g, '').toLocaleLowerCase();

function validateCategories(value: unknown): CustomCategory[] {
  if (!Array.isArray(value)) throw new StorageError('بيانات الفئات المحفوظة غير صالحة.');
  const names = new Set(STANDARD_CATEGORY_LABELS.map(normalizedCategoryName));
  const ids = new Set<string>();
  for (const item of value) {
    if (
      !item || typeof item !== 'object' ||
      typeof item.id !== 'string' || !/^custom-[\w-]+$/.test(item.id) ||
      typeof item.label !== 'string' || !item.label.trim() ||
      item.label !== item.label.trim().replace(/\s+/g, ' ') ||
      Array.from(item.label).length > 30 ||
      names.has(normalizedCategoryName(item.label)) || ids.has(item.id)
    ) throw new StorageError('بيانات الفئات المحفوظة غير صالحة.');
    names.add(normalizedCategoryName(item.label));
    ids.add(item.id);
  }
  return value as CustomCategory[];
}

export function loadCustomCategories(): CustomCategory[] {
  return validateCategories(read<unknown>(CATEGORIES_KEY, []));
}

export function saveCustomCategory(name: string): CustomCategory {
  const label = name.trim().replace(/\s+/g, ' ');
  if (!label || Array.from(label).length > 30) {
    throw new StorageError('اكتبي اسم فئة من ١ إلى ٣٠ حرفاً.');
  }
  const existing = loadCustomCategories();
  if (STANDARD_CATEGORY_LABELS.some((standard) => normalizedCategoryName(standard) === normalizedCategoryName(label)) ||
      existing.some((category) => normalizedCategoryName(category.label) === normalizedCategoryName(label))) {
    throw new StorageError('هذه الفئة موجودة بالفعل.');
  }
  const category: CustomCategory = { id: `custom-${newId()}`, label };
  write(CATEGORIES_KEY, [...existing, category]);
  return category;
}

export function loadCustomCards(): AacCard[] {
  const cards = read<unknown>(CARDS_KEY, []);
  if (!Array.isArray(cards)) throw new StorageError('بيانات البطاقات المحفوظة غير صالحة.');
  const categories = new Set<string>([...STANDARD_CATEGORIES, ...loadCustomCategories().map((cat) => cat.id)]);
  if (cards.some((card) => !card || typeof card !== 'object' || typeof card.category !== 'string' || !categories.has(card.category))) {
    throw new StorageError('تحتوي البطاقات المحفوظة على فئة غير معروفة. لم يُحذف أي شيء.');
  }
  return cards as AacCard[];
}
export function saveCustomCards(cards: AacCard[]) {
  const categories = new Set<string>([...STANDARD_CATEGORIES, ...loadCustomCategories().map((cat) => cat.id)]);
  if (cards.some((card) => !card || !categories.has(card.category))) {
    throw new StorageError('لا يمكن حفظ بطاقة بفئة غير معروفة.');
  }
  write(CARDS_KEY, cards);
}

export const riskFor = (score: number): RiskLevel => (score <= 2 ? 'low' : score <= 7 ? 'medium' : 'high');

export const DISCLAIMER = 'إخلاء مسؤولية طبية: هذا التقييم أداة مسح مبدئية فقط، ولا يعتبر تشخيصاً طبياً نهائياً دون فحص سريري معتمد من قبل طبيب أطفال أو أخصائي نمو وتطور.';

export const RISK_META: Record<RiskLevel, { label: string; badge: string; panel: string }> = {
  low: { label: 'مؤشر خطر منخفض', badge: 'bg-[#DCFCE7] text-[#14532D] border-[#86EFAC]', panel: 'bg-[#F0FDF4] border-[#BBF7D0]' },
  medium: { label: 'مؤشر خطر متوسط', badge: 'bg-[#FEF3C7] text-[#78350F] border-[#FCD34D]', panel: 'bg-[#FFFBEB] border-[#FDE68A]' },
  high: { label: 'مؤشر خطر مرتفع', badge: 'bg-[#FFE4E6] text-[#881337] border-[#FDA4AF]', panel: 'bg-[#FFF1F2] border-[#FECDD3]' },
};

export function guidanceFor(level: RiskLevel, age: number): string[] {
  if (level === 'low')
    return [
      'تشير الإجابات إلى مؤشر خطر منخفض في هذا المسح. تابعي فحوصات النمو الدورية لدى طبيب الأطفال كالمعتاد؛ لا تستبعد النتيجة المنخفضة وجود التوحد.',
      ...(age < 24 ? ['لأن عمر طفلكِ أقل من 24 شهراً، يُنصح بإعادة المسح عند بلوغه 24 شهراً.'] : []),
      'إذا كان لديكِ أي قلق بشأن تواصل طفلكِ أو سلوكه، استشيري طبيب الأطفال أو أخصائي النمو دون انتظار.',
    ];
  if (level === 'medium')
    return ['تظهر النتائج وجود بعض العلامات السلوكية التي تتطلب المتابعة والاهتمام. لا تعني هذه النتيجة تشخيصاً بالتوحد، ولكن يُوصى بإجراء التقييم المتابع أو استشارة أخصائي نمو وتطور للحصول على تقييم أوضح ومبكر.'];
  return ['تظهر النتائج وجود مؤشرات نمو وسلوك تستدعي الانتباه والتقييم المتخصص. يُوصى بالتوجّه المباشر لطبيب أطفال أو أخصائي نمو وتطور لإجراء فحص سريري شامل ومبكر لتقديم الدعم المناسب لطفلكِ.'];
}

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('ar', { year: 'numeric', month: 'long', day: 'numeric' });
