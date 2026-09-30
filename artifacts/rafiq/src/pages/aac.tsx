import { useEffect, useState, type FormEvent } from 'react';
import { Volume2, Trash2, Plus, Delete, AlertCircle, X } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { CLOUD_DISCLOSURE, cancelSpeech, cloudConsent, setCloudConsent, speak } from '@/lib/speech';
import { loadCustomCards, newId, saveCustomCards, StorageError, type AacCard, type Category } from '@/lib/storage';

const CATS: Record<Category, { label: string; bg: string; ring: string }> = {
  needs: { label: 'احتياجات', bg: '#E0F2FE', ring: '#7DD3FC' },
  emotions: { label: 'مشاعر', bg: '#FCE7F3', ring: '#F9A8D4' },
  activities: { label: 'أنشطة', bg: '#DCFCE7', ring: '#86EFAC' },
  social: { label: 'اجتماعي', bg: '#F3E8FF', ring: '#D8B4FE' },
};

const DEFAULTS: AacCard[] = [
  { id: 'd-milk', label: 'حليب', emoji: '🥛', category: 'needs' },
  { id: 'd-juice', label: 'عصير', emoji: '🧃', category: 'needs' },
  { id: 'd-bath', label: 'الحمّام', emoji: '🚽', category: 'needs' },
  { id: 'd-sleep', label: 'نوم', emoji: '😴', category: 'needs' },
  { id: 'd-food', label: 'طعام', emoji: '🍽️', category: 'needs' },
  { id: 'd-water', label: 'ماء', emoji: '💧', category: 'needs' },
  { id: 'd-happy', label: 'سعيد', emoji: '😊', category: 'emotions' },
  { id: 'd-angry', label: 'غاضب', emoji: '😠', category: 'emotions' },
  { id: 'd-sad', label: 'حزين', emoji: '😢', category: 'emotions' },
  { id: 'd-tired', label: 'متعب', emoji: '🥱', category: 'emotions' },
  { id: 'd-play', label: 'ألعب', emoji: '🧸', category: 'activities' },
  { id: 'd-tv', label: 'تلفاز', emoji: '📺', category: 'activities' },
  { id: 'd-out', label: 'نخرج', emoji: '🌳', category: 'activities' },
  { id: 'd-draw', label: 'أرسم', emoji: '🎨', category: 'activities' },
  { id: 'd-more', label: 'المزيد', emoji: '➕', category: 'social' },
  { id: 'd-want', label: 'أريد', emoji: '🙋', category: 'social' },
  { id: 'd-yes', label: 'نعم', emoji: '👍', category: 'social' },
  { id: 'd-no', label: 'لا', emoji: '✋', category: 'social' },
  { id: 'd-help', label: 'ساعدني', emoji: '🤝', category: 'social' },
  { id: 'd-hug', label: 'حضن', emoji: '🤗', category: 'social' },
];

export default function AacPage() {
  const [cloudEnabled, setCloudEnabled] = useState(() => {
    try { return cloudConsent(); } catch { return false; }
  });
  const [custom, setCustom] = useState<AacCard[]>([]);
  const [loadError, setLoadError] = useState('');
  const [filter, setFilter] = useState<Category | 'all'>('all');
  const [strip, setStrip] = useState<AacCard[]>([]);
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    try {
      setCustom(loadCustomCards());
    } catch (e) {
      setLoadError(e instanceof StorageError ? e.message : 'تعذّر تحميل البطاقات المخصصة.');
    }
  }, []);
  useEffect(() => () => cancelSpeech(), []);

  const all = [...DEFAULTS, ...custom];
  const shown = filter === 'all' ? all : all.filter((c) => c.category === filter);

  function say(text: string) {
    speak(text, cloudEnabled, setNotice);
  }

  function toggleCloud(enabled: boolean) {
    try {
      setCloudConsent(enabled);
      setCloudEnabled(enabled);
      setNotice('');
    } catch {
      setNotice('تعذّر حفظ اختيار الصوت السحابي على هذا الجهاز. اسمحي بالتخزين المحلي ثم أعيدي المحاولة.');
    }
  }

  function tap(card: AacCard) {
    setStrip((s) => [...s, card]);
    say(card.label);
  }

  function removeCustom(id: string) {
    const next = custom.filter((c) => c.id !== id);
    try {
      saveCustomCards(next);
      setCustom(next);
    } catch (e) {
      setLoadError(e instanceof StorageError ? e.message : 'تعذّر حذف البطاقة.');
    }
  }

  return (
    <div>
      <h1 className="font-display text-3xl sm:text-4xl text-primary">لوحة التواصل</h1>
      <p className="mt-1 text-muted-foreground">اضغطي على البطاقة لسماعها وإضافتها إلى الجملة.</p>

      <div className="mt-4 rounded-2xl border border-border bg-card p-4">
        <label className="flex items-center gap-3 font-bold">
          <input type="checkbox" checked={cloudEnabled} onChange={(e) => toggleCloud(e.target.checked)} className="size-5 accent-primary" data-testid="toggle-cloud-speech" />
          السماح بالصوت السحابي عند تعذّر النطق العربي المحلي
        </label>
        <p className="mt-2 text-sm text-muted-foreground">{CLOUD_DISCLOSURE}</p>
      </div>
      {loadError && (
        <p role="alert" className="mt-4 flex gap-2 rounded-2xl bg-[#FFF1F2] border border-[#FECDD3] p-3 text-destructive font-semibold">
          <AlertCircle className="size-5 shrink-0" aria-hidden /> {loadError}
        </p>
      )}

      <div className="sticky top-16 z-30 -mx-4 px-4 py-3 mt-4 bg-[hsl(38_45%_96%/0.95)] backdrop-blur">
        <div className="rounded-3xl bg-card border-2 border-border p-3 flex items-center gap-2">
          <div className="flex-1 flex gap-2 overflow-x-auto min-h-16 items-center" aria-label="شريط الجملة" aria-live="polite" data-testid="strip-sentence">
            {strip.length === 0 ? (
              <span className="text-muted-foreground px-2">جملتكِ ستظهر هنا…</span>
            ) : (
              strip.map((c, i) => (
                <span key={i} className="shrink-0 flex flex-col items-center rounded-2xl px-3 py-1" style={{ background: CATS[c.category].bg }}>
                  <span className="text-3xl" aria-hidden>{c.emoji}</span>
                  <span className="text-sm font-bold">{c.label}</span>
                </span>
              ))
            )}
          </div>
          <button onClick={() => setStrip((s) => s.slice(0, -1))} disabled={!strip.length} aria-label="حذف آخر بطاقة" data-testid="button-backspace" className="grid size-12 place-items-center rounded-2xl bg-muted disabled:opacity-40">
            <Delete aria-hidden />
          </button>
          <button onClick={() => say(strip.map((c) => c.label).join(' '))} disabled={!strip.length} aria-label="انطقي الجملة" data-testid="button-speak" className="grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground disabled:opacity-40">
            <Volume2 aria-hidden />
          </button>
          <button onClick={() => setStrip([])} disabled={!strip.length} aria-label="مسح الجملة" data-testid="button-clear" className="grid size-12 place-items-center rounded-2xl bg-[#FFE4E6] text-[#881337] disabled:opacity-40">
            <Trash2 aria-hidden />
          </button>
        </div>
        {notice && (
          <p role="status" className="mt-2 text-sm font-semibold text-[#78350F] flex items-center gap-2">
            {notice}
            <button onClick={() => setNotice('')} aria-label="إغلاق التنبيه"><X className="size-4" /></button>
          </p>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="تصفية حسب الفئة">
        {(['all', ...Object.keys(CATS)] as (Category | 'all')[]).map((k) => (
          <button
            key={k}
            onClick={() => setFilter(k)}
            aria-pressed={filter === k}
            data-testid={`button-filter-${k}`}
            className="rounded-full px-4 py-2 font-bold border-2 transition-colors"
            style={
              k === 'all'
                ? { background: filter === k ? 'hsl(var(--primary))' : 'transparent', color: filter === k ? 'hsl(var(--primary-foreground))' : undefined, borderColor: 'hsl(var(--primary))' }
                : { background: CATS[k].bg, borderColor: filter === k ? '#1f3a44' : CATS[k].ring }
            }
          >
            {k === 'all' ? 'الكل' : CATS[k].label}
          </button>
        ))}
        <button onClick={() => setOpen(true)} data-testid="button-add-card" className="ms-auto inline-flex items-center gap-1 rounded-full bg-secondary text-secondary-foreground px-4 py-2 font-bold">
          <Plus className="size-4" aria-hidden /> بطاقة جديدة
        </button>
      </div>

      <ul className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {shown.map((c) => (
          <li key={c.id} className="relative">
            <button
              onClick={() => tap(c)}
              data-testid={`card-aac-${c.id}`}
              className="tap w-full aspect-square rounded-[2rem] border-2 flex flex-col items-center justify-center gap-2"
              style={{ background: CATS[c.category].bg, borderColor: CATS[c.category].ring }}
            >
              <span className="text-6xl sm:text-7xl leading-none" aria-hidden>{c.emoji}</span>
              <span className="text-xl font-bold text-[#1f3a44]">{c.label}</span>
            </button>
            {c.custom && (
              <button onClick={() => removeCustom(c.id)} aria-label={`حذف بطاقة ${c.label}`} data-testid={`button-delete-card-${c.id}`} className="absolute top-2 start-2 grid size-9 place-items-center rounded-full bg-card/90 text-[#881337]">
                <Trash2 className="size-4" aria-hidden />
              </button>
            )}
          </li>
        ))}
      </ul>

      <AddCardDialog
        open={open}
        onOpenChange={setOpen}
        onAdd={(card) => {
          const next = [...custom, card];
          saveCustomCards(next);
          setCustom(next);
        }}
      />
    </div>
  );
}

function AddCardDialog({ open, onOpenChange, onAdd }: { open: boolean; onOpenChange: (o: boolean) => void; onAdd: (c: AacCard) => void }) {
  const [label, setLabel] = useState('');
  const [emoji, setEmoji] = useState('');
  const [category, setCategory] = useState<Category>('needs');
  const [error, setError] = useState('');

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!label.trim()) return setError('اكتبي اسم البطاقة.');
    if (!emoji.trim()) return setError('أضيفي رمزاً تعبيرياً للبطاقة.');
    try {
      onAdd({ id: newId(), label: label.trim(), emoji: emoji.trim(), category, custom: true });
      setLabel('');
      setEmoji('');
      setError('');
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof StorageError ? err.message : 'تعذّر حفظ البطاقة.');
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent dir="rtl" className="rounded-3xl bg-card text-right">
        <DialogHeader className="text-right sm:text-right">
          <DialogTitle className="font-display text-2xl">بطاقة جديدة</DialogTitle>
          <DialogDescription>تُحفظ على هذا الجهاز فقط.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="card-label" className="font-bold">الاسم</label>
            <input id="card-label" value={label} onChange={(e) => setLabel(e.target.value)} maxLength={30} data-testid="input-card-label" className="mt-1 w-full rounded-2xl border-2 border-input bg-background px-4 py-3 text-lg" />
          </div>
          <div>
            <label htmlFor="card-emoji" className="font-bold">الرمز التعبيري</label>
            <input id="card-emoji" value={emoji} onChange={(e) => setEmoji(e.target.value)} maxLength={8} placeholder="🍎" data-testid="input-card-emoji" className="mt-1 w-full rounded-2xl border-2 border-input bg-background px-4 py-3 text-3xl" />
          </div>
          <fieldset>
            <legend className="font-bold">الفئة</legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(Object.keys(CATS) as Category[]).map((k) => (
                <label key={k} className="flex items-center gap-2 rounded-2xl border-2 px-3 py-2 cursor-pointer font-semibold" style={{ background: CATS[k].bg, borderColor: category === k ? '#1f3a44' : CATS[k].ring }}>
                  <input type="radio" name="cat" value={k} checked={category === k} onChange={() => setCategory(k)} data-testid={`radio-cat-${k}`} />
                  {CATS[k].label}
                </label>
              ))}
            </div>
          </fieldset>
          {error && <p role="alert" className="text-destructive font-semibold">{error}</p>}
          <button type="submit" data-testid="button-save-card" className="w-full rounded-2xl bg-primary text-primary-foreground py-3 font-bold text-lg">حفظ البطاقة</button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
