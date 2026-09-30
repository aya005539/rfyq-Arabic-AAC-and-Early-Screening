import { useState, type FormEvent } from 'react';
import { Link } from 'wouter';
import { RotateCcw, AlertCircle, ExternalLink } from 'lucide-react';
import { ResultCard } from '@/components/result-card';
import { QUESTIONS, scoreAnswers, type Answer } from '@/lib/questions';
import { newId, saveReport, StorageError, type ScreeningReport } from '@/lib/storage';

const LICENSE = 'https://www.mchatscreen.com/license-inquiry/';

export default function ScreeningPage() {
  const [age, setAge] = useState('');
  const [answers, setAnswers] = useState<(Answer | null)[]>(() => QUESTIONS.map(() => null));
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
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
    if (!age.trim() || !Number.isInteger(a) || a < 16 || a > 30) {
      setError('أدخلي عمراً صحيحاً بالأشهر بين 16 و30 شهراً.');
      return;
    }
    if (answers[step] === null) {
      setError('أجيبي عن هذا السؤال للمتابعة.');
      return;
    }
    if (step < QUESTIONS.length - 1) {
      setError('');
      setStep(step + 1);
      return;
    }
    const missing = answers.findIndex((answer) => answer === null);
    if (missing !== -1) {
      setStep(missing);
      setError('أجيبي عن جميع الأسئلة قبل عرض النتيجة.');
      return;
    }
    const r: ScreeningReport = { id: newId(), age: a, answers: answers as Answer[], score: scoreAnswers(answers), date: new Date().toISOString(), manual: false };
    setError('');
    setResult(r);
    persist(r);
  }

  function reset() {
    setAge('');
    setAnswers(QUESTIONS.map(() => null));
    setStep(0);
    setError('');
    setResult(null);
    setSaveError('');
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-3xl sm:text-4xl text-primary">المسح المبكر التفاعلي</h1>
      <p className="mt-2 text-muted-foreground">
        أجيبي عن 20 سؤالاً بنعم أو لا لطفل بعمر 16–30 شهراً. تُحسب النتيجة تلقائياً وتُحفظ على جهازكِ مع إجاباتكِ.
      </p>
      <section className="rise mt-6 rounded-[2rem] bg-[#FFF4EA] border-2 border-[#F6D5B8] p-6 text-[#4A2A12]">
        <h2 className="font-display text-xl text-[#5A2E0E]">ملاحظة حول الأسئلة</h2>
        <p className="mt-2 text-sm">
          هذه الأسئلة مبنية على أداة المسح المبكر (M-CHAT-R) كاستبيان أولي استرشادي، ولا تُعد تشخيصاً طبياً نهائياً أو بديلاً عن استشارة الأخصائي الطبي وتطبيقه لأداة المتابعة الرسمية.
        </p>
        <p className="mt-2 text-sm">
          صياغة الأسئلة المقدّمة من المستخدم ليست نسخة إلكترونية رسمية معتمدة من M-CHAT-R/F، ولا يتضمن التطبيق مقابلة المتابعة. يتطلب نشر الأداة الرسمية إلكترونياً إذناً من أصحاب الحقوق.{' '}
          <a href={LICENSE} target="_blank" rel="noopener noreferrer" className="font-bold text-primary underline underline-offset-4">
            استفسار الترخيص <ExternalLink className="inline size-4" aria-hidden /><span className="sr-only">(يفتح في نافذة جديدة)</span>
          </a>
        </p>
      </section>

      {!result && (
        <form onSubmit={submit} noValidate className="rise mt-6 rounded-[2rem] bg-card border border-border p-6 sm:p-8 space-y-5">
          <div>
            <label htmlFor="age" className="block font-bold">عمر الطفل بالأشهر (16–30)</label>
            <input id="age" type="number" inputMode="numeric" min={16} max={30} value={age} onChange={(e) => { setAge(e.target.value); setError(''); }}
              aria-invalid={!!error && (!age.trim() || !Number.isInteger(Number(age)) || Number(age) < 16 || Number(age) > 30)} data-testid="input-age"
              className="mt-2 w-full rounded-2xl border-2 border-input bg-background px-4 py-3 text-xl" />
          </div>
          <div>
            <p className="font-bold" id="question-progress">السؤال {step + 1} من {QUESTIONS.length}</p>
            <div role="progressbar" aria-label="تقدم الاستبيان" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={QUESTIONS.length}
              className="mt-2 h-3 overflow-hidden rounded-full bg-muted">
              <div className="h-full bg-primary transition-all" style={{ width: `${((step + 1) / QUESTIONS.length) * 100}%` }} />
            </div>
            <p className="mt-2 text-sm text-muted-foreground">تمت الإجابة عن {answers.filter((a) => a !== null).length} من {QUESTIONS.length}</p>
          </div>
          <fieldset className="space-y-4">
            <legend className="font-display text-xl">{QUESTIONS[step].text}</legend>
            <div className="flex gap-3 pt-3">
              {(['نعم', 'لا'] as const).map((answer) => (
                <label key={answer} className={`tap flex-1 cursor-pointer rounded-2xl border-2 px-5 py-3 text-center font-bold ${answers[step] === answer ? 'border-primary bg-accent' : 'border-border bg-background'}`}>
                  <input type="radio" name={`question-${step}`} value={answer} checked={answers[step] === answer}
                    onChange={() => { setAnswers((previous) => previous.map((value, index) => index === step ? answer : value)); setError(''); }}
                    className="me-2 accent-primary" />
                  {answer}
                </label>
              ))}
            </div>
          </fieldset>
          {error && <p role="alert" className="flex gap-2 text-destructive font-semibold"><AlertCircle className="size-5 shrink-0" aria-hidden />{error}</p>}
          <div className="flex gap-3">
            {step > 0 && <button type="button" onClick={() => { setStep(step - 1); setError(''); }} className="rounded-2xl border-2 border-border px-5 py-3 font-bold">السابق</button>}
            <button type="submit" data-testid="button-next-question" className="tap flex-1 rounded-2xl bg-primary text-primary-foreground py-3 text-lg font-bold">
              {step === QUESTIONS.length - 1 ? 'عرض النتيجة وحفظ التقرير' : 'التالي'}
            </button>
          </div>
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
              <RotateCcw className="size-4" aria-hidden /> بدء استبيان آخر
            </button>
          </div>
        </section>
      )}
    </div>
  );
}