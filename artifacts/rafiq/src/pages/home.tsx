import { Link } from 'wouter';
import { Lock, ClipboardCheck, MessageCircleHeart, ArrowLeft } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="rise text-center pt-6 sm:pt-12">
        <p className="inline-flex items-center gap-2 rounded-full bg-accent text-accent-foreground px-4 py-1.5 text-sm font-semibold" data-testid="badge-privacy">
          <Lock className="size-4" aria-hidden />
          بيانات المسح والبطاقات تُحفظ على جهازكِ فقط
        </p>
        <h1 className="mt-6 text-4xl sm:text-6xl leading-tight text-primary"><span className="font-brand">رفيق</span> – تواصل أسهل، يوم أهدأ</h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg sm:text-xl text-muted-foreground">
          مساحتكِ الآمنة لتقييم التطور النمائي ومساعدة طفلكِ على التعبير عن احتياجاته بسهولة
        </p>
      </section>

      <section aria-label="ابدئي من هنا" className="grid gap-5 md:grid-cols-5">
        <Link
          href="/screening"
          data-testid="link-cta-screening"
          className="rise md:col-span-3 group rounded-[2rem] bg-[#FFF4EA] border-2 border-[#F6D5B8] p-7 sm:p-9 block hover:border-[#E8A970] transition-colors"
        >
          <span className="grid size-14 place-items-center rounded-2xl bg-[#F6D5B8] text-[#7A3E12]">
            <ClipboardCheck className="size-7" aria-hidden />
          </span>
           <h2 className="mt-5 font-display text-2xl sm:text-3xl text-[#5A2E0E]">المسح المبكر التفاعلي</h2>
           <p className="mt-2 text-[#6B4026]">أجيبي عن 20 سؤالاً (16-30 شهراً) لحساب مؤشر المسح وحفظ التقرير. أداة استرشادية أولية وليست تشخيصاً طبياً معتمداً.</p>
          <span className="mt-6 inline-flex items-center gap-2 font-bold text-[#7A3E12]">
             ابدئي الأسئلة <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" aria-hidden />
          </span>
        </Link>
        <Link
          href="/aac"
          data-testid="link-cta-aac"
          className="rise md:col-span-2 group rounded-[2rem] bg-[#E6F4F1] border-2 border-[#B5DDD5] p-7 sm:p-9 block hover:border-[#5FA99A] transition-colors"
          style={{ animationDelay: '.1s' }}
        >
          <span className="grid size-14 place-items-center rounded-2xl bg-[#B5DDD5] text-[#134E45]">
            <MessageCircleHeart className="size-7" aria-hidden />
          </span>
          <h2 className="mt-5 font-display text-2xl sm:text-3xl text-[#0F3F38]">لوحة التواصل</h2>
           <p className="mt-2 text-[#24564E]">بطاقات كبيرة ملونة تخرج صوتاً عربياً واضحاً لمساعدة طفلك على التعبير عن احتياجاته.</p>
          <span className="mt-6 inline-flex items-center gap-2 font-bold text-[#134E45]">
            افتحي اللوحة <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" aria-hidden />
          </span>
        </Link>
      </section>

      <section className="rounded-[2rem] bg-card border border-border p-6 sm:p-8 grid gap-6 sm:grid-cols-3 text-center">
        {[
          ['بلا حسابات', 'تُحفظ التقارير والبطاقات على جهازك فقط. نستخدم الصوت العربي المتاح في جهازك، أو المحرك المدمج لضمان النطق الواضح دون الحاجة لاتصال خارجي.'],
          ['هادئ للحواس', 'تصميم مهدئ للحواس: ألوان ناعمة وواجهة خالية من المؤثرات المشتتة لتوفير تجربة مريحة وآمنة للطفل.'],
          ['تقارير للطبيب', 'اطبعي نتيجة المسح وخذيها معكِ إلى الموعد.'],
        ].map(([t, d]) => (
          <div key={t}>
            <h3 className="font-bold text-lg text-primary">{t}</h3>
            <p className="text-muted-foreground mt-1">{d}</p>
            {t === 'بلا حسابات' && <p className="text-sm text-muted-foreground mt-2">للاستخدام دون اتصال، حمّلي التطبيق والمحرّك مرة أولى.</p>}
          </div>
        ))}
      </section>
      <p className="text-center text-sm text-muted-foreground">
        محرّك النطق المضمّن eSpeak NG مرخّص بموجب GPL-3.0-or-later.{' '}
        <a className="underline" href={`${import.meta.env.BASE_URL}espeak-ng-NOTICE.txt`}>المصدر ومعلومات البناء</a>
        {' · '}
        <a className="underline" href={`${import.meta.env.BASE_URL}espeak-ng-LICENSE.txt`}>نص الترخيص الكامل</a>
      </p>
    </div>
  );
}
