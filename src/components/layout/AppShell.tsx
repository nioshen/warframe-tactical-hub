import { type ReactNode } from 'react'
import {
  Compass,
  Cpu,
  Flame,
  Home,
  Languages,
  Moon,
  Search,
  Sun,
  UserCheck,
} from 'lucide-react'
import { useAppStore } from '../../hooks/useAppStore'
import { UI_STRINGS, pickText } from '../../i18n/translations'
import type { MainTab } from '../../types/warframe'
import { ToastBanner } from '../common/ToastBanner'

export function AppShell({ children }: { children: ReactNode }) {
  const { lang, setLang, theme, toggleTheme, activeTab, setActiveTab, setSearchOpen, farmingList } =
    useAppStore()

  const navItems: { id: MainTab; label: string; icon: typeof Home; badge?: number }[] = [
    { id: 'hub', label: pickText(UI_STRINGS.nav.hub, lang), icon: Home },
    { id: 'guides', label: pickText(UI_STRINGS.nav.guides, lang), icon: Compass },
    { id: 'builds', label: pickText(UI_STRINGS.nav.builds, lang), icon: Cpu },
    { id: 'tools', label: pickText(UI_STRINGS.nav.tools, lang), icon: Flame },
    {
      id: 'my-tenno',
      label: pickText(UI_STRINGS.nav.myTenno, lang),
      icon: UserCheck,
      badge: farmingList.filter((f) => !f.done).length || undefined,
    },
  ]

  return (
    <div className="min-h-dvh bg-surface text-ink flex flex-col">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 border-b border-border bg-surface-elevated/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
          {/* Brand */}
          <button
            type="button"
            onClick={() => setActiveTab('hub')}
            className="flex items-center gap-2.5 text-left shrink-0"
          >
            <img src="./icon.svg" alt="" className="h-8 w-8 shrink-0 rounded-lg border border-orokin/40" />
            <div className="hidden lg:block">
              <div className="text-sm font-bold tracking-wide text-orokin-bright whitespace-nowrap">
                {pickText(UI_STRINGS.appName, lang)}
              </div>
              <div className="text-[11px] text-ink-muted whitespace-nowrap">
                {pickText(UI_STRINGS.appSubtitle, lang)}
              </div>
            </div>
          </button>

          {/* Desktop Center Nav */}
          <nav className="hidden md:flex shrink-0 items-center gap-1 rounded-xl border border-border bg-surface p-1" aria-label="Main Navigation">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = activeTab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 lg:px-3 py-1.5 text-xs lg:text-sm font-medium transition-colors ${
                    active
                      ? 'bg-orokin text-on-orokin font-semibold shadow-sm'
                      : 'text-ink-muted hover:text-ink hover:bg-card'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="ml-0.5 rounded-full bg-void px-1.5 py-0.2 text-[10px] font-bold text-white">
                      {item.badge}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>

          {/* Right Controls: Search + Lang + Theme */}
          <div className="flex min-w-0 flex-1 md:flex-initial items-center justify-end gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex min-w-0 flex-1 md:flex-initial md:w-44 lg:w-52 xl:w-64 items-center justify-between gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-xs text-ink-muted hover:border-orokin hover:text-ink"
              aria-label="Open Global Search"
            >
              <span className="flex min-w-0 items-center gap-2 truncate">
                <Search className="h-3.5 w-3.5 shrink-0 text-orokin" aria-hidden="true" />
                <span className="truncate">
                  {lang === 'zh' ? '搜尋攻略 / Mod / 資源...' : 'Search guides / mods...'}
                </span>
              </span>
              <kbd className="hidden lg:inline-block shrink-0 rounded bg-card px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
                Ctrl+K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}
              aria-label="Switch Language"
              className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-border bg-card px-2.5 py-2 text-xs font-semibold text-ink hover:border-orokin"
            >
              <Languages className="h-3.5 w-3.5 text-void" aria-hidden="true" />
              <span>{lang === 'zh' ? '繁 / EN' : 'EN / 繁'}</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex shrink-0 items-center justify-center rounded-xl border border-border bg-card p-2 text-ink-muted hover:border-orokin hover:text-orokin"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-orokin-bright" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4 text-void" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area (padded above fixed mobile bottom nav) */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-3 pt-4 pb-24 sm:px-6 md:pb-10">
        {children}
      </main>

      {/* Mobile One-Handed Quick Search FAB */}
      <button
        type="button"
        onClick={() => setSearchOpen(true)}
        aria-label={lang === 'zh' ? '單手快搜攻略' : 'Quick Search'}
        className="md:hidden fixed right-3.5 bottom-[4.75rem] z-30 flex h-12 w-12 items-center justify-center rounded-full border border-orokin-bright/50 bg-orokin text-on-orokin shadow-lg active:scale-95 transition-transform"
      >
        <Search className="h-5 w-5" aria-hidden="true" />
      </button>

      <ToastBanner />

      {/* Mobile Fixed Bottom Thumb Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="safe-bottom-bar fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface-elevated/95 backdrop-blur-md md:hidden"
      >
        <div className="grid grid-cols-5 gap-1 pt-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = activeTab === item.id
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => setActiveTab(item.id)}
                className={`relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-medium transition-colors ${
                  active ? 'text-orokin-bright' : 'text-ink-muted'
                }`}
              >
                <span
                  className={`flex h-7 w-11 items-center justify-center rounded-full ${
                    active ? 'bg-orokin/20 text-orokin-bright' : ''
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="truncate max-w-full">{item.label}</span>
                {item.badge && (
                  <span className="absolute right-2 top-1 rounded-full bg-void px-1.5 text-[9px] font-bold text-white">
                    {item.badge}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
