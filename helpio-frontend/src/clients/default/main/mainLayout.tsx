import { ChevronLeft } from 'lucide-react';
import { HelpioLogo } from '@/components/common';
import { Avatar } from '@/components/ui';
import type { MainLayoutProps } from '@/pages/main/types/main.dto';

/**
 * 430px iOS-style shell: a top bar on the grey page (logo on main screens, back + title on detail screens), the
 * scrolling page, and a frosted tab bar. Bars pad themselves for the iPhone notch and home indicator.
 */
const MainLayout = (p: MainLayoutProps) => (
  <div className="min-h-dvh w-full bg-slate-200/60 sm:flex sm:justify-center">
    <div className="flex h-dvh w-full max-w-[430px] flex-col overflow-hidden bg-slate-100 sm:border-x sm:border-slate-200">
      <header className="shrink-0 bg-slate-100/95 pt-safe backdrop-blur-xl">
        {p.nav.mode === 'detail' ? (
          <div className="grid h-[52px] grid-cols-[1fr_auto_1fr] items-center gap-2 px-2">
            <button
              type="button"
              onClick={p.nav.onBack}
              className="flex h-11 items-center justify-self-start pr-2 text-body text-indigo-600 active:opacity-60"
            >
              <ChevronLeft size={28} strokeWidth={2.2} className="-mr-0.5" />
              Back
            </button>
            <h1 className="max-w-[55vw] truncate text-center text-headline text-slate-900 sm:max-w-[230px]">{p.nav.title}</h1>
            <div className="justify-self-end pr-2">
              {p.nav.action && (
                <button
                  type="button"
                  onClick={p.nav.action.onPress}
                  disabled={p.nav.action.disabled || p.nav.action.loading}
                  className="flex h-11 items-center px-2 text-body font-semibold text-indigo-600 active:opacity-60 disabled:text-slate-400"
                >
                  {p.nav.action.loading ? 'Saving…' : p.nav.action.label}
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="flex h-[52px] items-center justify-between px-5">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                p.onHome();
              }}
              className="-m-1 rounded-lg p-1 active:opacity-60"
              aria-label="Helpio home"
            >
              <HelpioLogo />
            </a>
            {p.user ? (
              <div className="-mr-1 flex items-center gap-1">
                {p.bell}
                <button
                  type="button"
                  onClick={p.onProfile}
                  aria-label="Your profile"
                  className="flex h-11 w-11 items-center justify-center rounded-full active:opacity-60"
                >
                  <Avatar name={p.user.name ?? p.user.email} src={p.user.avatarUrl} size="sm" />
                </button>
              </div>
            ) : (
              p.onLogin && (
                <button
                  type="button"
                  onClick={p.onLogin}
                  className="flex h-9 items-center rounded-full bg-indigo-600 px-4 text-subhead font-semibold text-white active:bg-indigo-700"
                >
                  Log in
                </button>
              )
            )}
          </div>
        )}
      </header>
      {p.overlays}

      <main id={p.scrollId} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5">
        {p.content}
      </main>

      {p.tabs && (
        <nav
          aria-label="Bottom navigation"
          className="grid shrink-0 auto-cols-fr grid-flow-col border-t border-slate-200/80 bg-white/90 pb-safe backdrop-blur-xl"
        >
          {p.tabs.map(({ label, path, Icon, active, onSelect }) => (
            <a
              key={path}
              href={path}
              aria-current={active ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                onSelect();
              }}
              className={`flex h-[52px] flex-col items-center justify-center gap-0.5 active:opacity-60 ${
                active ? '!text-indigo-600' : '!text-slate-400'
              }`}
            >
              <Icon size={24} strokeWidth={active ? 2.3 : 1.8} />
              <span className="text-[11px] leading-none font-medium">{label}</span>
            </a>
          ))}
        </nav>
      )}
    </div>
  </div>
);

export default MainLayout;
