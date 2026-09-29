import { ShieldAlert } from 'lucide-react';
import { DISCLAIMER, RISK_META, formatDate, guidanceFor, riskFor, type ScreeningReport } from '@/lib/storage';

export function RiskBadge({ score }: { score: number }) {
  const m = RISK_META[riskFor(score)];
  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-1 text-sm font-bold ${m.badge}`} data-testid="status-risk">
      {m.label}
    </span>
  );
}

export function ResultCard({ report }: { report: ScreeningReport }) {
  const level = riskFor(report.score);
  const m = RISK_META[level];
  return (
    <article className={`rounded-3xl border-2 p-5 sm:p-7 ${m.panel}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <RiskBadge score={report.score} />
        <p className="text-sm text-muted-foreground">
          {formatDate(report.date)} · العمر {report.age} شهراً
        </p>
      </div>
      <p className="mt-3 text-sm font-bold text-muted-foreground">الدرجة المُدخلة يدوياً</p>
      <p className="font-display text-5xl text-foreground" data-testid="text-score">
        {report.score}
        <span className="text-xl text-muted-foreground"> / 20</span>
      </p>
      <h3 className="mt-5 font-bold text-lg">ماذا تعني النتيجة؟</h3>
      <ul className="mt-2 space-y-2 list-disc ps-5 text-base">
        {guidanceFor(level, report.age).map((g) => (
          <li key={g}>{g}</li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-muted-foreground">
        درجة أدخلها ولي الأمر يدوياً بعد إكمال نموذج M-CHAT-R الرسمي ورقياً؛ وليست اختباراً مدمجاً في التطبيق، ولا تتضمن مقابلة المتابعة (Follow-Up). الإرشادات مبنية على{' '}
        <a href="https://www.mchatscreen.com/mchat-rf/scoring/" target="_blank" rel="noopener noreferrer" className="underline font-semibold">تعليمات التصحيح الرسمية</a>.
      </p>
      <p className="mt-4 flex gap-2 rounded-2xl bg-card/80 border border-border p-3 text-sm font-semibold" data-testid="text-disclaimer">
        <ShieldAlert className="size-5 shrink-0 text-primary" aria-hidden />
        {DISCLAIMER}
      </p>
    </article>
  );
}
