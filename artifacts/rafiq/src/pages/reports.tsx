import { useEffect, useState } from 'react';
import { Link } from 'wouter';
import { Printer, Trash2, AlertCircle, FolderHeart, ChartNoAxesColumn } from 'lucide-react';
import { ResultCard, RiskBadge, ScoreValue } from '@/components/result-card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { QUESTIONS, isRiskAnswer, type Answer } from '@/lib/questions';
import { deleteReport, formatDate, loadAacUsage, loadReports, StorageError, type AacUsage, type ScreeningReport } from '@/lib/storage';

function savedAnswer(report: ScreeningReport, index: number): Answer | null {
  const answer = report.answers?.[index];
  if (answer === 'نعم' || answer === true) return 'نعم';
  if (answer === 'لا' || answer === false) return 'لا';
  return null;
}

function ReportAnswers({ report }: { report: ScreeningReport }) {
  return (
    <section className="mt-5 rounded-3xl border border-border bg-card p-5 sm:p-7" aria-label="الأسئلة والإجابات المحفوظة">
      <h3 className="font-display text-xl text-primary">الأسئلة والإجابات المحفوظة</h3>
      <p className="mt-1 text-sm text-muted-foreground">تُبرز الإجابات التي تدخل في حساب مؤشر الخطر.</p>
      <ol className="mt-4 space-y-3">
        {QUESTIONS.map((question, index) => {
          const answer = savedAnswer(report, index);
          const risk = answer !== null && isRiskAnswer(index, answer);
          return (
            <li key={question.id} className={`rounded-2xl border p-4 ${risk ? 'border-[#FDA4AF] bg-[#FFF1F2]' : 'border-border bg-background'}`}>
              <p className="font-semibold">{question.id}. {question.text}</p>
              <p className={`mt-2 text-sm font-bold ${risk ? 'text-[#881337]' : answer === null ? 'text-muted-foreground' : 'text-foreground'}`}>
                {answer === null ? 'الإجابة غير متاحة في هذا التقرير القديم' : <>الإجابة المحفوظة: {answer}{risk && ' · إجابة تُحتسب في مؤشر الخطر'}</>}
              </p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export default function ReportsPage() {
  const [reports, setReports] = useState<ScreeningReport[] | null>(null);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [usage, setUsage] = useState<AacUsage | null>(null);
  const [usageError, setUsageError] = useState('');

  function load() {
    try {
      const r = loadReports();
      setReports(r);
      setError('');
      setSelected((s) => r.some((report) => report.id === s) ? s : r[0]?.id ?? null);
    } catch (e) {
      setError(e instanceof StorageError ? e.message : 'تعذّر تحميل التقارير.');
      setReports([]);
    }
  }

  function loadUsage() {
    try {
      setUsage(loadAacUsage());
      setUsageError('');
    } catch (e) {
      setUsage(null);
      setUsageError(e instanceof StorageError ? e.message : 'تعذّر تحميل استخدام لوحة التواصل.');
    }
  }

  useEffect(() => { load(); loadUsage(); }, []);

  function remove(id: string) {
    if (!window.confirm('هل تريدين حذف هذا التقرير نهائياً؟')) return;
    try {
      deleteReport(id);
      const r = loadReports();
      setReports(r);
      setError('');
      if (selected === id) setSelected(r[0]?.id ?? null);
    } catch (e) {
      setError(e instanceof StorageError ? e.message : 'تعذّر حذف التقرير.');
    }
  }

  const current = reports?.find((r) => r.id === selected);
  const ranking = [...(usage?.cards ?? [])].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'ar'));

  return (
    <div>
      <div className="no-print">
        <h1 className="font-display text-3xl sm:text-4xl text-primary">التقارير المحفوظة</h1>
        <p className="mt-1 text-muted-foreground">محفوظة على هذا الجهاز فقط.</p>
      </div>

      <Tabs defaultValue="screening" dir="rtl" className="mt-6">
        <TabsList className="no-print h-auto w-full flex-wrap justify-start gap-2 bg-[#FFF4EA] p-2 sm:w-auto" aria-label="أنواع التقارير">
          <TabsTrigger value="screening" className="whitespace-normal py-2.5 text-base">تقارير المسح المبكر</TabsTrigger>
          <TabsTrigger value="usage" onClick={loadUsage} className="whitespace-normal py-2.5 text-base">استخدام لوحة التواصل</TabsTrigger>
        </TabsList>
        <TabsContent value="screening" className="mt-5">
          {error && (
            <div role="alert" className="no-print rounded-2xl bg-[#FFF1F2] border border-[#FECDD3] p-4 text-destructive">
              <p className="font-semibold flex gap-2"><AlertCircle className="size-5 shrink-0" aria-hidden /> {error}</p>
              <button onClick={load} data-testid="button-retry" className="mt-2 rounded-full bg-destructive text-destructive-foreground px-4 py-1.5 font-bold">إعادة المحاولة</button>
            </div>
          )}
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
            <div className="mt-5 grid gap-6 md:grid-cols-[18rem_1fr] print:block">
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
                      <span className="mt-1 flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
                        <span>{r.age} شهراً · <ScoreValue score={r.score} /></span> <RiskBadge score={r.score} />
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
                  <ReportAnswers report={current} />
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
        </TabsContent>
        <TabsContent value="usage" className="no-print mt-5">
          {usageError ? (
            <div role="alert" className="rounded-2xl bg-[#FFF1F2] border border-[#FECDD3] p-4 text-destructive">
              <p className="font-semibold flex gap-2"><AlertCircle className="size-5 shrink-0" aria-hidden /> {usageError}</p>
              <button onClick={loadUsage} className="mt-2 rounded-full bg-destructive text-destructive-foreground px-4 py-1.5 font-bold">إعادة المحاولة</button>
            </div>
          ) : usage && usage.totalClicks === 0 ? (
            <div className="rounded-[2rem] bg-[#FFF4EA] border-2 border-dashed border-[#F6D5B8] p-10 text-center">
              <ChartNoAxesColumn className="mx-auto size-12 text-[#B7652A]" aria-hidden />
              <h2 className="mt-3 font-display text-2xl text-[#5A2E0E]">لا توجد بيانات استخدام بعد</h2>
              <p className="mt-1 text-[#6B4026]">ستظهر هنا نقرات بطاقات لوحة التواصل المسجّلة على هذا الجهاز فقط.</p>
            </div>
          ) : usage ? (
            <section>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-3xl border border-border bg-card p-5"><p className="text-muted-foreground">إجمالي النقرات</p><p className="mt-2 text-3xl font-bold">{usage.totalClicks}</p></div>
                <div className="rounded-3xl border border-border bg-card p-5"><p className="text-muted-foreground">الكلمات / البطاقات المختلفة</p><p className="mt-2 text-3xl font-bold">{usage.cards.length}</p></div>
              </div>
              <h2 className="mt-7 font-display text-2xl text-primary">الأكثر استخداماً</h2>
              <p className="mt-1 text-sm text-muted-foreground">ترتيب البطاقات بحسب عدد النقرات المسجّلة محلياً.</p>
              <ol className="mt-4 space-y-2">
                {ranking.map((card, index) => (
                  <li key={card.id} className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4">
                    <span className="font-semibold">{index + 1}. {card.label}</span>
                    <span className="shrink-0 text-muted-foreground">{card.count} {card.count === 1 ? 'نقرة' : 'نقرات'}</span>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}
        </TabsContent>
      </Tabs>
    </div>
  );
}