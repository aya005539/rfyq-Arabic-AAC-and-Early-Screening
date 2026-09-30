import { useEffect, useRef, useState, type FormEvent } from 'react';
import Picker from 'emoji-picker-element/picker';
import arabicPickerLabels from 'emoji-picker-element/i18n/ar';
import emojiDataUrl from 'emoji-picker-element-data/en/emojibase/data.json?url';
import { Volume2, Trash2, Plus, Delete, AlertCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { cancelSpeech, speak } from '@/lib/speech';
import { loadCustomCards, loadCustomCategories, newId, recordAacUsage, saveCustomCards, saveCustomCategory, StorageError, type AacCard, type Category, type CustomCategory } from '@/lib/storage';

type CategoryStyle = { label: string; bg: string; ring: string };
const CATS: Record<'needs' | 'emotions' | 'activities' | 'social', CategoryStyle> = {
  needs: { label: 'احتياجات', bg: '#E0F2FE', ring: '#7DD3FC' },
  emotions: { label: 'مشاعر', bg: '#FCE7F3', ring: '#F9A8D4' },
  activities: { label: 'أنشطة', bg: '#DCFCE7', ring: '#86EFAC' },
  social: { label: 'اجتماعي', bg: '#F3E8FF', ring: '#D8B4FE' },
};
const CUSTOM_COLORS = [
  { bg: '#FEF3C7', ring: '#FCD34D' },
  { bg: '#CCFBF1', ring: '#5EEAD4' },
  { bg: '#E0E7FF', ring: '#A5B4FC' },
  { bg: '#FFEDD5', ring: '#FDBA74' },
];

const DEFAULTS: AacCard[] = [
  { id: 'd-milk', label: 'حَلِيبٌ', emoji: '🥛', category: 'needs' },
  { id: 'd-juice', label: 'عَصِيرٌ', emoji: '🧃', category: 'needs' },
  { id: 'd-bath', label: 'الْحَمَّامُ', emoji: '🚽', category: 'needs' },
  { id: 'd-sleep', label: 'نَوْمٌ', emoji: '😴', category: 'needs' },
  { id: 'd-food', label: 'طَعَامٌ', emoji: '🍽️', category: 'needs' },
  { id: 'd-water', label: 'مَاءٌ', emoji: '💧', category: 'needs' },
  { id: 'd-happy', label: 'سَعِيدٌ', emoji: '😊', category: 'emotions' },
  { id: 'd-angry', label: 'غَاضِبٌ', emoji: '😠', category: 'emotions' },
  { id: 'd-sad', label: 'حَزِينٌ', emoji: '😢', category: 'emotions' },
  { id: 'd-tired', label: 'مُتْعَبٌ', emoji: '🥱', category: 'emotions' },
  { id: 'd-play', label: 'أَلْعَبُ', emoji: '🧸', category: 'activities' },
  { id: 'd-tv', label: 'تِلْفَازٌ', emoji: '📺', category: 'activities' },
  { id: 'd-out', label: 'نَخْرُجُ', emoji: '🌳', category: 'activities' },
  { id: 'd-draw', label: 'أَرْسُمُ', emoji: '🎨', category: 'activities' },
  { id: 'd-more', label: 'الْمَزِيدُ', emoji: '➕', category: 'social' },
  { id: 'd-want', label: 'أُرِيدُ', emoji: '🙋', category: 'social' },
  { id: 'd-yes', label: 'نَعَمْ', emoji: '👍', category: 'social' },
  { id: 'd-no', label: 'لَا', emoji: '✋', category: 'social' },
  { id: 'd-help', label: 'سَاعِدْنِي', emoji: '🤝', category: 'social' },
  { id: 'd-hug', label: 'حُضْنٌ', emoji: '🤗', category: 'social' },
];

export default function AacPage() {
  const [custom, setCustom] = useState<AacCard[]>([]);
  const [customCategories, setCustomCategories] = useState<CustomCategory[]>([]);
  const [loadError, setLoadError] = useState('');
  const [filter, setFilter] = useState<Category | 'all'>('all');
  const [strip, setStrip] = useState<AacCard[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      setCustomCategories(loadCustomCategories());
      setCustom(loadCustomCards());
    } catch (e) {
      setLoadError(e instanceof StorageError ? e.message : 'تعذّر تحميل البطاقات المخصصة.');
    }
  }, []);
  useEffect(() => {
    return () => {
      cancelSpeech();
    };
  }, []);

  const categories: Record<string, CategoryStyle> = { ...CATS };
  customCategories.forEach((cat, i) => {
    categories[cat.id] = { label: cat.label, ...CUSTOM_COLORS[i % CUSTOM_COLORS.length] };
  });
  const all = [...DEFAULTS, ...custom];
  const shown = filter === 'all' ? all : all.filter((c) => c.category === filter);

  function tap(card: AacCard) {
    setStrip((s) => [...s, card]);
    speak(card.label);
    try {
      recordAacUsage({ id: card.id, label: card.label });
    } catch (e) {
      setLoadError(e instanceof StorageError ? e.message : 'تعذّر تسجيل استخدام البطاقة.');
    }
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
      <p className="mt-1 text-muted-foreground">بطاقات كبيرة ملونة تنطق بالعربية لمساعدة طفلك على التعبير عن احتياجاته. نفضّل الصوت العربي المتاح في جهازك، وإن لم يتوفر نستخدم محرّك نطق عربي مضمّناً يعمل على جهازك.</p>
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
                 <span key={i} className="shrink-0 flex flex-col items-center rounded-2xl px-3 py-1" style={{ background: categories[c.category]?.bg ?? CATS.needs.bg }}>
                  <span className="text-3xl" aria-hidden>{c.emoji}</span>
                  <span className="text-sm font-bold">{c.label}</span>
                </span>
              ))
            )}
          </div>
          <button onClick={() => setStrip((s) => s.slice(0, -1))} disabled={!strip.length} aria-label="حذف آخر بطاقة" data-testid="button-backspace" className="grid size-12 place-items-center rounded-2xl bg-muted disabled:opacity-40">
            <Delete aria-hidden />
          </button>
          <button onClick={() => speak(strip.map((c) => c.label).join(' '))} disabled={!strip.length} aria-label="انطقي الجملة" data-testid="button-speak" className="grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground disabled:opacity-40">
            <Volume2 aria-hidden />
          </button>
          <button onClick={() => setStrip([])} disabled={!strip.length} aria-label="مسح الجملة" data-testid="button-clear" className="grid size-12 place-items-center rounded-2xl bg-[#FFE4E6] text-[#881337] disabled:opacity-40">
            <Trash2 aria-hidden />
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="تصفية حسب الفئة">
        {(['all', ...Object.keys(CATS), ...customCategories.map((cat) => cat.id)] as (Category | 'all')[]).map((k) => (
          <button
            key={k}
            onClick={() => setFilter(k)}
            aria-pressed={filter === k}
            data-testid={`button-filter-${k}`}
            className="rounded-full px-4 py-2 font-bold border-2 transition-colors"
            style={
              k === 'all'
                ? { background: filter === k ? 'hsl(var(--primary))' : 'transparent', color: filter === k ? 'hsl(var(--primary-foreground))' : undefined, borderColor: 'hsl(var(--primary))' }
                 : { background: categories[k].bg, borderColor: filter === k ? '#1f3a44' : categories[k].ring }
            }
          >
             {k === 'all' ? 'الكل' : categories[k].label}
          </button>
        ))}
         <button onClick={() => setOpen(true)} disabled={!!loadError} data-testid="button-add-card" className="ms-auto inline-flex items-center gap-1 rounded-full bg-secondary text-secondary-foreground px-4 py-2 font-bold disabled:opacity-40">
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
               style={{ background: categories[c.category]?.bg ?? CATS.needs.bg, borderColor: categories[c.category]?.ring ?? CATS.needs.ring }}
            >
              <span className="text-6xl sm:text-7xl leading-none" aria-hidden>{c.emoji}</span>
              <span className="text-xl font-bold text-[#1f3a44]">{c.label}</span>
            </button>
            {c.custom && (
               <button onClick={() => removeCustom(c.id)} disabled={!!loadError} aria-label={`حذف بطاقة ${c.label}`} data-testid={`button-delete-card-${c.id}`} className="absolute top-2 start-2 grid size-9 place-items-center rounded-full bg-card/90 text-[#881337] disabled:opacity-40">
                <Trash2 className="size-4" aria-hidden />
              </button>
            )}
          </li>
        ))}
      </ul>

      <AddCardDialog
        open={open}
        onOpenChange={setOpen}
        categories={categories}
        onCreateCategory={(name) => {
          const category = saveCustomCategory(name);
          setCustomCategories((current) => [...current, category]);
          return category;
        }}
        onAdd={(card) => {
          const next = [...custom, card];
          saveCustomCards(next);
          setCustom(next);
        }}
      />
    </div>
  );
}

function AddCardDialog({
  open, onOpenChange, onAdd, categories, onCreateCategory,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onAdd: (c: AacCard) => void;
  categories: Record<string, CategoryStyle>;
  onCreateCategory: (name: string) => CustomCategory;
}) {
  const [label, setLabel] = useState('');
  const [emoji, setEmoji] = useState('');
  const [category, setCategory] = useState<Category>('needs');
  const [error, setError] = useState('');
  const [categoryError, setCategoryError] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const pickerContainer = useRef<HTMLDivElement>(null);
  const [addingCategory, setAddingCategory] = useState(false);
  const [categoryName, setCategoryName] = useState('');

  useEffect(() => {
    if (!pickerOpen || !pickerContainer.current) return;
    // Construct with the bundled data URL before connecting, so the picker never
    // requests its default CDN URL (including on a fresh offline installation).
    const picker = new Picker({
      dataSource: emojiDataUrl,
      locale: 'en',
      i18n: arabicPickerLabels,
    });
    picker.classList.add('light');
    picker.setAttribute('dir', 'rtl');
    const chooseEmoji = (event: CustomEvent<{ unicode: string }>) => {
      setEmoji(event.detail.unicode);
      setError('');
      setPickerOpen(false);
    };
    picker.addEventListener('emoji-click', chooseEmoji);
    pickerContainer.current.appendChild(picker);
    return () => {
      picker.removeEventListener('emoji-click', chooseEmoji);
      picker.remove();
    };
  }, [pickerOpen]);

  function createCategory() {
    try {
      const created = onCreateCategory(categoryName);
      setCategory(created.id);
      setCategoryName('');
      setCategoryError('');
      setAddingCategory(false);
    } catch (err) {
      setCategoryError(err instanceof StorageError ? err.message : 'تعذّر حفظ الفئة.');
    }
  }

  function changeOpen(next: boolean) {
    if (!next) {
      setPickerOpen(false);
      setAddingCategory(false);
      setCategoryName('');
      setCategoryError('');
    }
    onOpenChange(next);
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!label.trim()) return setError('اكتبي اسم البطاقة.');
    if (!emoji.trim()) return setError('أضيفي رمزاً تعبيرياً للبطاقة.');
    try {
      onAdd({ id: newId(), label: label.trim(), emoji: emoji.trim(), category, custom: true });
      setLabel('');
      setEmoji('');
      setError('');
       changeOpen(false);
    } catch (err) {
      setError(err instanceof StorageError ? err.message : 'تعذّر حفظ البطاقة.');
    }
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogContent dir="rtl" className="rounded-3xl bg-card text-right max-h-[90vh] overflow-y-auto">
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
            <div className="mt-1 flex gap-2">
              <input id="card-emoji" value={emoji} onChange={(e) => setEmoji(e.target.value)} maxLength={8} placeholder="🍎" data-testid="input-card-emoji" className="min-w-0 flex-1 rounded-2xl border-2 border-input bg-background px-4 py-3 text-3xl" />
              <button type="button" onClick={() => setPickerOpen((previous) => !previous)} aria-label="اختيار رمز تعبيري" aria-expanded={pickerOpen} aria-controls="card-emoji-picker" data-testid="button-emoji-picker" className="grid size-14 shrink-0 place-items-center rounded-2xl border-2 border-primary bg-secondary text-primary">
                <Plus aria-hidden />
              </button>
            </div>
            {pickerOpen && (
              <div id="card-emoji-picker" role="group" aria-label="اختاري رمزاً تعبيرياً" className="mt-2 min-w-0 max-w-full">
                <p className="mb-2 text-sm text-muted-foreground">ابحثي بالإنجليزية أو تصفحي الفئات لاختيار الرمز.</p>
                <div ref={pickerContainer} className="w-full [&_emoji-picker]:block [&_emoji-picker]:h-[min(340px,55vh)] [&_emoji-picker]:w-full [&_emoji-picker]:max-w-full [&_emoji-picker]:[--num-columns:6] [&_emoji-picker]:[--emoji-size:1.5rem] [&_emoji-picker]:[--emoji-padding:0.25rem]" />
              </div>
            )}
          </div>
          <fieldset>
            <legend className="font-bold">الفئة</legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(Object.keys(categories) as Category[]).map((k) => (
                <label key={k} className="flex items-center gap-2 rounded-2xl border-2 px-3 py-2 cursor-pointer font-semibold" style={{ background: categories[k].bg, borderColor: category === k ? '#1f3a44' : categories[k].ring }}>
                  <input type="radio" name="cat" value={k} checked={category === k} onChange={() => setCategory(k)} data-testid={`radio-cat-${k}`} />
                  {categories[k].label}
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <button type="button" onClick={() => { setAddingCategory((previous) => !previous); setCategoryError(''); }} aria-expanded={addingCategory} aria-controls="new-category-fields" data-testid="button-new-category" className="rounded-2xl border-2 border-primary px-4 py-2 font-bold text-primary">+ فئة جديدة</button>
            {addingCategory && (
              <div id="new-category-fields" className="mt-2 flex flex-wrap gap-2">
                <label htmlFor="new-category-name" className="w-full font-semibold">اسم الفئة الجديدة</label>
                <input id="new-category-name" value={categoryName} onChange={(e) => { setCategoryName(e.target.value); setCategoryError(''); }} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); createCategory(); } }} maxLength={30} data-testid="input-new-category" className="min-w-0 flex-1 rounded-2xl border-2 border-input bg-background px-4 py-2" />
                <button type="button" onClick={createCategory} data-testid="button-save-category" className="rounded-2xl bg-secondary px-4 py-2 font-bold">إضافة الفئة</button>
              </div>
            )}
            {categoryError && <p role="alert" data-testid="error-category" className="mt-1 text-destructive font-semibold">{categoryError}</p>}
          </div>
          {error && <p role="alert" className="text-destructive font-semibold">{error}</p>}
          <button type="submit" data-testid="button-save-card" className="w-full rounded-2xl bg-primary text-primary-foreground py-3 font-bold text-lg">حفظ البطاقة</button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
