import { Link } from 'wouter';
import { Lock, ClipboardCheck, MessageCircleHeart, ArrowLeft } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="rise text-center pt-6 sm:pt-12">
        <p className="inline-flex items-center gap-2 rounded-full bg-accent text-accent-foreground px-4 py-1.5 text-sm font-semibold" data-testid="badge-privacy">
          <Lock className="size-4" aria-hidden />
          خاص تماماً: كل بياناتكِ تبقى على جهازكِ فقط
        </p>
        <h1 className="mt-6 font-display text-4xl sm:text-6xl leading-tight text-primary">رفيق – تواصل أسهل، يوم أهدأ</h1>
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
          <h2 className="mt-5 font-display text-2xl sm:text-3xl text-[#5A2E0E]">تسجيل نتيجة المسح المبكر</h2>
          <p className="mt-2 text-[#6B4026]">أكملي نموذج M-CHAT-R الرسمي ورقياً (16–30 شهراً)، ثم سجّلي الدرجة هنا لتحصلي على الإرشادات وتحفظي التقرير.</p>
          <span className="mt-6 inline-flex items-center gap-2 font-bold text-[#7A3E12]">
            سجّلي النتيجة <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" aria-hidden />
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
          <p className="mt-2 text-[#24564E]">بطاقات كبيرة ملوّنة ينطقها الجهاز بالعربية، ليقول طفلكِ ما يحتاجه.</p>
          <span className="mt-6 inline-flex items-center gap-2 font-bold text-[#134E45]">
            افتحي اللوحة <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" aria-hidden />
          </span>
        </Link>
      </section>

      <section className="rounded-[2rem] bg-card border border-border p-6 sm:p-8 grid gap-6 sm:grid-cols-3 text-center">
        {[
          ['بلا حسابات', 'لا تسجيل ولا خوادم. افتحي وابدئي.'],
          ['هادئ للحواس', 'ألوان ناعمة وحركة خفيفة يمكن إيقافها من إعدادات جهازكِ.'],
          ['تقارير للطبيب', 'اطبعي نتيجة المسح وخذيها معكِ إلى الموعد.'],
        ].map(([t, d]) => (
          <div key={t}>
            <h3 className="font-bold text-lg text-primary">{t}</h3>
            <p className="text-muted-foreground mt-1">{d}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
