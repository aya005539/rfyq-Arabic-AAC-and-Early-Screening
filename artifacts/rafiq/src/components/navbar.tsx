import { Link, useLocation } from 'wouter';
import { Home, ClipboardCheck, MessageCircleHeart, FolderHeart } from 'lucide-react';

const items = [
  { href: '/', label: 'الرئيسية', icon: Home },
  { href: '/screening', label: 'المسح المبكر', icon: ClipboardCheck },
  { href: '/aac', label: 'لوحة التواصل', icon: MessageCircleHeart },
  { href: '/reports', label: 'التقارير', icon: FolderHeart },
];

export function Navbar() {
  const [loc] = useLocation();
  return (
    <header className="no-print fixed top-0 inset-x-0 z-40 bg-[hsl(38_45%_96%/0.92)] backdrop-blur border-b border-border">
      <nav aria-label="التنقل الرئيسي" className="mx-auto max-w-5xl px-3 h-16 flex items-center gap-2">
        <Link href="/" className="font-display text-2xl text-primary px-2 shrink-0" data-testid="link-logo">
          رفيق
        </Link>
        <ul className="flex flex-1 justify-end gap-1 overflow-x-auto">
          {items.map(({ href, label, icon: Icon }) => {
            const active = loc === href;
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  data-testid={`link-nav-${href.slice(1) || 'home'}`}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold whitespace-nowrap transition-colors ${
                    active ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-accent'
                  }`}
                >
                  <Icon className="size-4 shrink-0" aria-hidden />
                  <span className="hidden sm:inline">{label}</span>
                  <span className="sr-only sm:hidden">{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
