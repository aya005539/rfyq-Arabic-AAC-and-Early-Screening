import { useState, type FormEvent } from 'react';
import { Link } from 'wouter';
import { RotateCcw, AlertCircle, FileText, ExternalLink, KeyRound, Calculator } from 'lucide-react';
import { ResultCard } from '@/components/result-card';
import { newId, saveReport, StorageError, type ScreeningReport } from '@/lib/storage';

const PDF = 'https://www.mchatscreen.com/wp-content/uploads/2015/05/M-CHAT-R_F_Arabic.pdf';
const LICENSE = 'https://www.mchatscreen.com/license-inquiry/';
const SCORING = 'https://www.mchatscreen.com/mchat-rf/scoring/';

const ext = 'inline-flex items-center gap-1.5 font-bold text-primary underline underline-offset-4';

export default function ScreeningPage() {
  const [age, setAge] = useState('');
  const [score, setScore] = useState('');
  const [errors, setErrors] = useState<{ age?: string; score?: string }>({});
  const [result, setResult] = useState<ScreeningReport | null>(null);
  const [saveError, setSaveError] = useState('');

  function persist(r: ScreeningReport) {
    try {
      saveReport(r);
      setSaveError('');
    } catch (e) {
      setSaveError(e instanceof StorageError ? e.message : 'تعذّر حفظ التقرير.');
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    const a = Number(age);
    const s = Number(score);
    const errs: typeof errors = {};
    if (!age.trim() || !Number.isInteger(a) || a < 16 || a > 30) errs.age = 'أدخلي عمراً صحيحاً بالأشهر بين 16 و30 شهراً.';
    if (!score.trim() || !Number.isInteger(s) || s < 0 || s > 20) errs.score = 'أدخلي الدرجة الكلية كرقم صحيح بين 0 و20.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const r: ScreeningReport = { id: newId(), age: a, score: s, date: new Date().toISOString(), manual: true };
    setResult(r);
    persist(r);
  }

  function reset() {
    setAge('');
    setScore('');
    setResult(null);
    setSaveError('');
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-3xl sm:text-4xl text-primary">تسجيل نتيجة المسح المبكر</h1>
      <p className="mt-2 text-muted-foreground">
        رفيق لا يتضمن استبيان M-CHAT-R الرسمي. أكملي النموذج الرسمي ورقياً، ثم سجّلي هنا الدرجة التي حسبتِها يدوياً لتحصلي على الإرشادات وتحفظي التقرير.
      </p>

      <section className="rise mt-6 rounded-[2rem] bg-[#FFF4EA] border-2 border-[#F6D5B8] p-6 space-y-4 text-[#4A2A12]">
        <h2 className="font-display text-xl text-[#5A2E0E]">قبل أن تبدئي</h2>
        <ol className="space-y-3">
          <li className="flex gap-3">
            <FileText className="size-5 shrink-0 mt-1" aria-hidden />
            <span>
              حمّلي النموذج العربي الرسمي واطبعيه وأجيبي عنه:{' '}
              <a href={PDF} target="_blank" rel="noopener noreferrer" className={ext} data-testid="link-official-pdf">
                M-CHAT-R/F بالعربية (PDF) <ExternalLink className="size-4" aria-hidden />
                <span className="sr-only">(يفتح في نافذة جديدة)</span>
              </a>
            </span>
          </li>
          <li className="flex gap-3">
            <Calculator className="size-5 shrink-0 mt-1" aria-hidden />
            <span>
              احسبي الدرجة الكلية (0–20) وفق{' '}
              <a href={SCORING} target="_blank" rel="noopener noreferrer" className={ext} data-testid="link-scoring">
                تعليمات التصحيح الرسمية <ExternalLink className="size-4" aria-hidden />
                <span className="sr-only">(يفتح في نافذة جديدة)</span>
              </a>
            </span>
          </li>
          <li className="flex gap-3">
            <KeyRound className="size-5 shrink-0 mt-1" aria-hidden />
            <span>
              الاستبيان الإلكتروني المدمج يتطلب ترخيصاً من أصحاب الأداة، ولذلك لا نعرض الأسئلة هنا.{' '}
              <a href={LICENSE} target="_blank" rel="noopener noreferrer" className={ext} data-testid="link-license">
                استفسار الترخيص <ExternalLink className="size-4" aria-hidden />
                <span className="sr-only">(يفتح في نافذة جديدة)</span>
              </a>
            </span>
          </li>
        </ol>
        <p className="text-sm">
          M-CHAT-R/F™ © 2009 Diana Robins, Deborah Fein, Marianne Barton. رفيق غير تابع لأصحاب الأداة.
        </p>
      </section>

      {!result && (
        <form onSubmit={submit} noValidate className="rise mt-6 rounded-[2rem] bg-card border border-border p-6 sm:p-8 space-y-5">
          <h2 className="font-display text-xl">إدخال الدرجة يدوياً</h2>
          <div>
            <label htmlFor="age" className="block font-bold">عمر الطفل بالأشهر (16–30)</label>
            <input id="age" type="number" inputMode="numeric" min={16} max={30} value={age} onChange={(e) => setAge(e.target.value)}
              aria-invalid={!!errors.age} aria-describedby={errors.age ? 'age-error' : undefined} data-testid="input-age"
              className="mt-2 w-full rounded-2xl border-2 border-input bg-background px-4 py-3 text-xl" />
            {errors.age && <p id="age-error" role="alert" className="mt-2 flex gap-2 text-destructive font-semibold"><AlertCircle className="size-5 shrink-0" aria-hidden />{errors.age}</p>}
          </div>
          <div>
            <label htmlFor="score" className="block font-bold">الدرجة الكلية المحسوبة يدوياً (0–20)</label>
            <input id="score" type="number" inputMode="numeric" min={0} max={20} value={score} onChange={(e) => setScore(e.target.value)}
              aria-invalid={!!errors.score} aria-describedby={errors.score ? 'score-error' : undefined} data-testid="input-score"
              className="mt-2 w-full rounded-2xl border-2 border-input bg-background px-4 py-3 text-xl" />
            {errors.score && <p id="score-error" role="alert" className="mt-2 flex gap-2 text-destructive font-semibold"><AlertCircle className="size-5 shrink-0" aria-hidden />{errors.score}</p>}
          </div>
          <button type="submit" data-testid="button-submit-score" className="tap w-full rounded-2xl bg-primary text-primary-foreground py-3 text-lg font-bold">
            عرض الإرشادات وحفظ التقرير
          </button>
        </form>
      )}

      {result && (
        <section className="rise mt-8 space-y-4" aria-live="polite">
          <h2 className="font-display text-2xl">النتيجة</h2>
          {saveError ? (
            <div role="alert" className="rounded-2xl border-2 border-destructive/40 bg-[#FFF1F2] p-4 text-destructive">
              <p className="font-bold flex gap-2"><AlertCircle className="size-5 shrink-0" aria-hidden /> لم يُحفظ التقرير</p>
              <p className="mt-1">{saveError}</p>
              <button onClick={() => persist(result)} data-testid="button-retry-save" className="mt-3 rounded-full bg-destructive text-destructive-foreground px-4 py-2 font-bold">إعادة المحاولة</button>
            </div>
          ) : (
            <p className="rounded-2xl bg-accent text-accent-foreground p-3 font-semibold" data-testid="status-saved">حُفظ التقرير على جهازكِ.</p>
          )}
          <ResultCard report={result} />
          <div className="flex flex-wrap gap-3">
            <Link href="/reports" data-testid="link-reports" className="rounded-2xl bg-primary text-primary-foreground px-5 py-3 font-bold">عرض التقارير والطباعة</Link>
            <button onClick={reset} data-testid="button-restart" className="inline-flex items-center gap-2 rounded-2xl border-2 border-border px-5 py-3 font-bold">
              <RotateCcw className="size-4" aria-hidden /> تسجيل نتيجة أخرى
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
