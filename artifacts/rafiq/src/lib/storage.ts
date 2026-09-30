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

export type Category = 'needs' | 'emotions' | 'activities' | 'social';

export interface AacCard {
  id: string;
  label: string;
  emoji: string;
  category: Category;
  custom?: boolean;
}

const REPORTS_KEY = 'rafiq.reports.v1';
const CARDS_KEY = 'rafiq.customCards.v1';

export class StorageError extends Error {}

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
        ? 'امتلأت مساحة التخزين في جهازكِ. احذفي بعض التقارير القديمة ثم حاولي مجدداً.'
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

export const loadCustomCards = () => read<AacCard[]>(CARDS_KEY, []);
export function saveCustomCards(cards: AacCard[]) {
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
