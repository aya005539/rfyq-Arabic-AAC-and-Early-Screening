import { useEffect, useState } from 'react';
import { Link } from 'wouter';
import { Printer, Trash2, AlertCircle, FolderHeart } from 'lucide-react';
import { ResultCard, RiskBadge } from '@/components/result-card';
import { deleteReport, formatDate, loadReports, StorageError, type ScreeningReport } from '@/lib/storage';

export default function ReportsPage() {
  const [reports, setReports] = useState<ScreeningReport[] | null>(null);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<string | null>(null);

  function load() {
    try {
      const r = loadReports();
      setReports(r);
      setError('');
      setSelected((s) => s ?? r[0]?.id ?? null);
    } catch (e) {
      setError(e instanceof StorageError ? e.message : 'تعذّر تحميل التقارير.');
      setReports([]);
    }
  }
  useEffect(load, []);

  function remove(id: string) {
    if (!window.confirm('هل تريدين حذف هذا التقرير نهائياً؟')) return;
    try {
      deleteReport(id);
      const r = loadReports();
      setReports(r);
      if (selected === id) setSelected(r[0]?.id ?? null);
    } catch (e) {
      setError(e instanceof StorageError ? e.message : 'تعذّر حذف التقرير.');
    }
  }

  const current = reports?.find((r) => r.id === selected);

  return (
    <div>
      <div className="no-print">
        <h1 className="font-display text-3xl sm:text-4xl text-primary">التقارير المحفوظة</h1>
        <p className="mt-1 text-muted-foreground">محفوظة على هذا الجهاز فقط.</p>
        {error && (
          <div role="alert" className="mt-4 rounded-2xl bg-[#FFF1F2] border border-[#FECDD3] p-4 text-destructive">
            <p className="font-semibold flex gap-2"><AlertCircle className="size-5 shrink-0" aria-hidden /> {error}</p>
            <button onClick={load} data-testid="button-retry" className="mt-2 rounded-full bg-destructive text-destructive-foreground px-4 py-1.5 font-bold">إعادة المحاولة</button>
          </div>
        )}
      </div>

      {reports === null ? (
        <div className="mt-6 space-y-3">{[0, 1].map((i) => <div key={i} className="h-20 rounded-3xl bg-muted animate-pulse" />)}</div>
      ) : reports.length === 0 && !error ? (
        <div className="no-print mt-8 rounded-[2rem] bg-[#FFF4EA] border-2 border-dashed border-[#F6D5B8] p-10 text-center">
          <FolderHeart className="mx-auto size-12 text-[#B7652A]" aria-hidden />
          <h2 className="mt-3 font-display text-2xl text-[#5A2E0E]">لا توجد تقارير بعد</h2>
          <p className="mt-1 text-[#6B4026]">عند إكمال أسئلة المسح التفاعلي، ستُحفظ النتيجة هنا تلقائياً.</p>
          <Link href="/screening" data-testid="link-start-screening" className="mt-5 inline-block rounded-2xl bg-primary text-primary-foreground px-5 py-3 font-bold">ابدئي المسح</Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 md:grid-cols-[18rem_1fr]">
          <ul className="no-print space-y-2" aria-label="قائمة التقارير">
            {reports.map((r) => (
              <li key={r.id}>
                <button
                  onClick={() => setSelected(r.id)}
                  aria-current={selected === r.id}
                  data-testid={`button-report-${r.id}`}
                  className={`w-full text-right rounded-2xl border-2 p-4 transition-colors ${selected === r.id ? 'border-primary bg-accent' : 'border-border bg-card hover:bg-muted'}`}
                >
                  <span className="block font-bold">{formatDate(r.date)}</span>
                  <span className="mt-1 flex items-center justify-between gap-2 text-sm text-muted-foreground">
                    {r.age} شهراً · {r.score}/20 <RiskBadge score={r.score} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {current && (
            <section>
              <div className="print-only mb-6">
                <h1 className="text-2xl font-bold">رفيق — تقرير المسح المبكر</h1>
                <p>تقرير أعدّه ولي الأمر ذاتياً، غير موقّع من مختص. {current.manual !== false ? 'سجل سابق: أُدخلت النتيجة بواسطة المستخدم.' : 'النتيجة محسوبة من إجابات الاستبيان التفاعلي بصياغة قدّمها المستخدم، وليست النسخة الإلكترونية الرسمية المعتمدة.'}</p>
              </div>
              <ResultCard report={current} />
              <div className="no-print mt-4 flex flex-wrap gap-3">
                <button onClick={() => window.print()} data-testid="button-print" className="inline-flex items-center gap-2 rounded-2xl bg-primary text-primary-foreground px-5 py-3 font-bold">
                  <Printer className="size-4" aria-hidden /> طباعة هذا التقرير
                </button>
                <button onClick={() => remove(current.id)} data-testid="button-delete-report" className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#FECDD3] text-[#881337] px-5 py-3 font-bold">
                  <Trash2 className="size-4" aria-hidden /> حذف
                </button>
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
