import React, { useEffect, useState } from 'react';
import {
  ExternalLink,
  Menu,
  SlidersHorizontal,
  X,
  RotateCcw,
  AlertCircle,
  Radio,
} from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext';
import { usePortal } from '../context/PortalContext';
import { BrandMark } from './BrandMark';
import type { SupportedLocale, ThemePreference } from '../types/portal';

interface PortalLayoutProps {
  currentPath: string;
  navigate: (path: string) => void;
  children: React.ReactNode;
}

type DomainKey = 'home' | 'service' | 'updates' | 'support';

interface DomainTab {
  path: string;
  label: string;
  matchPrefix: string;
}

export function PortalLayout({ currentPath, navigate, children }: PortalLayoutProps) {
  const {
    prefs,
    t,
    panelOpen,
    setPanelOpen,
    setLocale,
    setTheme,
    setHighContrast,
    setMonochrome,
    setFontScale,
    setReduceMotion,
    setReduceGlass,
    resetPrefs,
  } = useAccessibility();
  const { dataset, connectionMode, lastRealtimeSyncAt } = usePortal();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [currentPath]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setPanelOpen(false);
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('keydown', handleKey);
    };
  }, [setPanelOpen]);

  const { siteSettings } = dataset;

  const isActive = (prefix: string) =>
    prefix === '/' ? currentPath === '/' : currentPath === prefix || currentPath.startsWith(`${prefix}/`);

  const activeDomain: DomainKey =
    isActive('/overview') || isActive('/features') || isActive('/design') || isActive('/releases')
      ? 'service'
      : isActive('/news') || isActive('/blog') || isActive('/status')
        ? 'updates'
        : isActive('/help') || isActive('/policies') || isActive('/contact') || isActive('/about')
          ? 'support'
          : 'home';

  const domainSubTabs: Record<Exclude<DomainKey, 'home'>, { title: string; tabs: DomainTab[] }> = {
    service: {
      title: t.nav.service,
      tabs: [
        { path: '/overview', label: t.nav.overview, matchPrefix: '/overview' },
        { path: '/features', label: t.nav.features, matchPrefix: '/features' },
        { path: '/design', label: 'UI・デザイン体験', matchPrefix: '/design' },
        { path: '/releases', label: t.nav.releases, matchPrefix: '/releases' },
      ],
    },
    updates: {
      title: 'お知らせ・発信',
      tabs: [
        { path: '/news', label: t.nav.news, matchPrefix: '/news' },
        { path: '/blog', label: t.nav.blog, matchPrefix: '/blog' },
        { path: '/status', label: t.nav.status, matchPrefix: '/status' },
      ],
    },
    support: {
      title: t.nav.support,
      tabs: [
        { path: '/help', label: t.nav.help, matchPrefix: '/help' },
        { path: '/policies', label: t.nav.policies, matchPrefix: '/policies' },
        { path: '/contact', label: t.nav.contact, matchPrefix: '/contact' },
        { path: '/about', label: t.nav.about, matchPrefix: '/about' },
      ],
    },
  };

  const handleNavClick = (path: string) => {
    setMobileMenuOpen(false);
    navigate(path);
  };

  const currentSubGroup = activeDomain === 'home' ? null : domainSubTabs[activeDomain];

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FC] text-[#0B1220] dark:bg-[#070B14] dark:text-[#F1F5F9] aurora-ambient">
      {/* Skip to main content link for keyboard/screen reader users */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#0F52BA] focus:text-white focus:text-sm focus:font-medium"
      >
        {t.nav.skipToContent}
      </a>

      {/* Optional Maintenance Notice Banner */}
      {siteSettings.maintenanceNotice.enabled && siteSettings.maintenanceNotice.message && (
        <div
          role="region"
          aria-label="メンテナンス告知"
          className={`text-xs sm:text-sm py-2.5 px-4 border-b ${
            siteSettings.maintenanceNotice.severity === 'warning'
              ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800/60 text-amber-950 dark:text-amber-100'
              : 'bg-sky-50 dark:bg-sky-950/60 border-sky-200 dark:border-sky-800/60 text-sky-950 dark:text-sky-100'
          }`}
        >
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{siteSettings.maintenanceNotice.message}</span>
            </div>
            {siteSettings.maintenanceNotice.scheduledAt && (
              <span className="font-mono text-xs tabular-nums opacity-80">
                {siteSettings.maintenanceNotice.scheduledAt}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Floating AURORA NEXT Top Navigation Bar — Strict 3-Zone Contract with Domain Tabs */}
      <div className="sticky top-0 z-40 px-4 sm:px-6 pt-3 pb-2 pointer-events-none">
        <header className="pointer-events-auto max-w-6xl mx-auto h-14 px-4 sm:px-6 rounded-2xl aurora-glass shadow-sm flex items-center justify-between gap-6 lg:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('/');
            }}
            className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-[#0B1220] dark:text-[#F8FAFC] whitespace-nowrap shrink-0"
          >
            <BrandMark className="w-6 h-6 shrink-0" />
            <span>{siteSettings.logoText || 'NEiN'}</span>
          </a>

          {/* Zone 2: 5 concise single-line domain tabs (no hidden dropdowns) */}
          <nav
            aria-label="メイン分野タブ"
            className="hidden md:flex items-center gap-1.5 text-sm font-medium"
          >
            {(
              [
                { key: 'home', label: 'ホーム', path: '/', active: activeDomain === 'home' },
                { key: 'service', label: t.nav.service, path: '/overview', active: activeDomain === 'service' },
                { key: 'updates', label: 'お知らせ・発信', path: '/news', active: activeDomain === 'updates' },
                { key: 'support', label: t.nav.support, path: '/help', active: activeDomain === 'support' },
                { key: 'admin', label: '管理', path: '/admin', active: false },
              ] as const
            ).map((item) => (
              <a
                key={item.key}
                href={`#${item.path}`}
                aria-current={item.active ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.path);
                }}
                className={`px-3.5 py-1.5 rounded-xl transition-colors whitespace-nowrap shrink-0 ${
                  item.active
                    ? 'bg-[#0F52BA]/10 text-[#0F52BA] dark:bg-[#38BDF8]/15 dark:text-[#38BDF8] font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#0B1220] dark:hover:text-white hover:bg-slate-900/5 dark:hover:bg-white/5'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: 1 Primary CTA (desktop) + Mobile menu toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={siteSettings.appLaunchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#0F52BA] hover:bg-[#0B3F91] dark:bg-[#0284C7] dark:hover:bg-[#0369A1] transition-colors whitespace-nowrap shrink-0"
            >
              <span>{t.nav.launchApp}</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? t.nav.closeMenu : t.nav.menu}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-900/5 dark:hover:bg-white/10"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </header>

        {/* Mobile Navigation Sheet — Organized by Domain */}
        {mobileMenuOpen && (
          <nav
            aria-label="モバイル分野ナビゲーション"
            className="pointer-events-auto md:hidden mt-2 max-w-6xl mx-auto rounded-2xl aurora-glass shadow-lg p-4 space-y-4 max-h-[78vh] overflow-y-auto"
          >
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => handleNavClick('/')}
                className={`w-full text-left px-3 py-2 rounded-xl text-sm font-semibold ${
                  activeDomain === 'home'
                    ? 'bg-[#0F52BA]/10 text-[#0F52BA] dark:bg-[#38BDF8]/15 dark:text-[#38BDF8]'
                    : 'text-slate-700 dark:text-slate-200'
                }`}
              >
                ホーム
              </button>

              {(['service', 'updates', 'support'] as const).map((domainKey) => {
                const group = domainSubTabs[domainKey];
                return (
                  <div key={domainKey} className="space-y-1.5 pt-2 border-t border-slate-200/70 dark:border-slate-800/80">
                    <div className="px-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {group.title}
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 text-sm">
                      {group.tabs.map((tab) => (
                        <button
                          key={tab.path}
                          type="button"
                          onClick={() => handleNavClick(tab.path)}
                          className={`text-left px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                            isActive(tab.matchPrefix)
                              ? 'bg-[#0F52BA] text-white dark:bg-[#0284C7]'
                              : 'text-slate-700 dark:text-slate-200 bg-slate-900/[0.03] dark:bg-white/[0.04]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 flex flex-col gap-2">
              <a
                href={siteSettings.appLaunchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#0F52BA] dark:bg-[#0284C7]"
              >
                <span>{t.nav.launchApp}</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setPanelOpen(true);
                  }}
                  className="px-3 py-2.5 rounded-xl text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200"
                >
                  {t.a11y.panelTitle}
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick('/admin')}
                  className="px-3 py-2.5 rounded-xl text-xs font-medium border border-slate-300 dark:border-slate-700 text-[#0F52BA] dark:text-[#38BDF8]"
                >
                  記事管理・投稿
                </button>
              </div>
            </div>
          </nav>
        )}
      </div>

      {/* Domain Sub-Tab Strip — Cleanly separates each field by interactive tabs */}
      {currentSubGroup && (
        <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 pt-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 dark:border-slate-800/80 pb-3">
            <div
              role="tablist"
              aria-label={`${currentSubGroup.title}の分野タブ`}
              className="flex items-center gap-1.5 overflow-x-auto p-1 rounded-xl bg-slate-200/60 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800"
            >
              {currentSubGroup.tabs.map((tab) => {
                const selected = isActive(tab.matchPrefix);
                return (
                  <button
                    key={tab.path}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => handleNavClick(tab.path)}
                    className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                      selected
                        ? 'bg-white dark:bg-slate-800 text-[#0F52BA] dark:text-[#38BDF8] shadow-sm font-semibold'
                        : 'text-slate-600 dark:text-slate-400 hover:text-[#0B1220] dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {activeDomain === 'updates' && connectionMode === 'firebase-realtime' && (
              <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                <Radio className="w-3.5 h-3.5 text-[#0F52BA] dark:text-[#38BDF8]" aria-hidden="true" />
                <span>
                  リアルタイム同期中
                  {lastRealtimeSyncAt ? ` · ${new Date(lastRealtimeSyncAt).toLocaleTimeString('ja-JP')}` : ''}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main id="main-content" className="flex-1 w-full">
        {children}
      </main>

      {/* Quiet Structured Footer */}
      <footer className="mt-20 border-t border-slate-200/80 dark:border-slate-800/80 bg-white/60 dark:bg-slate-950/60 pb-14 sm:pb-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-10">
          {/* Official Disaster Disclaimer Strip */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/60 px-5 py-4 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {siteSettings.footerDisclaimer}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-4 space-y-3">
              <div className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-[#0B1220] dark:text-white">
                <BrandMark className="w-6 h-6" />
                <span>{siteSettings.siteName}</span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {siteSettings.serviceDescription}
              </p>
              <div className="pt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                <span>運営: {siteSettings.organizationName}</span>
                <span aria-hidden="true">·</span>
                <span>Design System: AURORA NEXT</span>
              </div>
            </div>

            <div className="md:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-8 text-sm">
              <div className="space-y-2.5">
                <h2 className="font-semibold text-[#0B1220] dark:text-white text-xs tracking-wide">
                  {t.nav.service}
                </h2>
                <ul className="space-y-2 text-slate-600 dark:text-slate-400">
                  <li>
                    <a href="#/overview" onClick={(e) => { e.preventDefault(); handleNavClick('/overview'); }} className="hover:text-[#0F52BA] dark:hover:text-[#38BDF8]">
                      {t.nav.overview}
                    </a>
                  </li>
                  <li>
                    <a href="#/features" onClick={(e) => { e.preventDefault(); handleNavClick('/features'); }} className="hover:text-[#0F52BA] dark:hover:text-[#38BDF8]">
                      {t.nav.features}
                    </a>
                  </li>
                  <li>
                    <a href="#/design" onClick={(e) => { e.preventDefault(); handleNavClick('/design'); }} className="hover:text-[#0F52BA] dark:hover:text-[#38BDF8]">
                      UI・デザイン体験
                    </a>
                  </li>
                  <li>
                    <a href="#/releases" onClick={(e) => { e.preventDefault(); handleNavClick('/releases'); }} className="hover:text-[#0F52BA] dark:hover:text-[#38BDF8]">
                      {t.nav.releases}
                    </a>
                  </li>
                </ul>
              </div>

              <div className="space-y-2.5">
                <h2 className="font-semibold text-[#0B1220] dark:text-white text-xs tracking-wide">
                  お知らせ・発信
                </h2>
                <ul className="space-y-2 text-slate-600 dark:text-slate-400">
                  <li>
                    <a href="#/news" onClick={(e) => { e.preventDefault(); handleNavClick('/news'); }} className="hover:text-[#0F52BA] dark:hover:text-[#38BDF8]">
                      {t.nav.news}
                    </a>
                  </li>
                  <li>
                    <a href="#/blog" onClick={(e) => { e.preventDefault(); handleNavClick('/blog'); }} className="hover:text-[#0F52BA] dark:hover:text-[#38BDF8]">
                      {t.nav.blog}
                    </a>
                  </li>
                  <li>
                    <a href="#/status" onClick={(e) => { e.preventDefault(); handleNavClick('/status'); }} className="hover:text-[#0F52BA] dark:hover:text-[#38BDF8]">
                      {t.nav.status}
                    </a>
                  </li>
                  <li>
                    <a href="#/admin" onClick={(e) => { e.preventDefault(); handleNavClick('/admin'); }} className="hover:text-[#0F52BA] dark:hover:text-[#38BDF8]">
                      NEiN Content Manager
                    </a>
                  </li>
                </ul>
              </div>

              <div className="space-y-2.5">
                <h2 className="font-semibold text-[#0B1220] dark:text-white text-xs tracking-wide">
                  {t.nav.support}
                </h2>
                <ul className="space-y-2 text-slate-600 dark:text-slate-400">
                  <li>
                    <a href="#/help" onClick={(e) => { e.preventDefault(); handleNavClick('/help'); }} className="hover:text-[#0F52BA] dark:hover:text-[#38BDF8]">
                      {t.nav.help}
                    </a>
                  </li>
                  <li>
                    <a href="#/policies" onClick={(e) => { e.preventDefault(); handleNavClick('/policies'); }} className="hover:text-[#0F52BA] dark:hover:text-[#38BDF8]">
                      {t.nav.policies}
                    </a>
                  </li>
                  <li>
                    <a href="#/contact" onClick={(e) => { e.preventDefault(); handleNavClick('/contact'); }} className="hover:text-[#0F52BA] dark:hover:text-[#38BDF8]">
                      {t.nav.contact}
                    </a>
                  </li>
                  <li>
                    <a href="#/about" onClick={(e) => { e.preventDefault(); handleNavClick('/about'); }} className="hover:text-[#0F52BA] dark:hover:text-[#38BDF8]">
                      {t.nav.about}
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
            <p>{siteSettings.footerCopyright}</p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => setPanelOpen(true)}
                className="underline underline-offset-4 hover:text-[#0B1220] dark:hover:text-white"
              >
                {t.a11y.panelTitle}
              </button>
              <a
                href="#/policies/license"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick('/policies/license');
                }}
                className="hover:text-[#0B1220] dark:hover:text-white"
              >
                ライセンス・第三者クレジット
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Compact Floating Accessibility & Language Trigger (bottom-right) */}
      <button
        type="button"
        onClick={() => setPanelOpen(true)}
        aria-label={t.a11y.triggerLabel}
        className="fixed bottom-4 right-4 z-40 inline-flex items-center justify-center gap-2 w-11 h-11 sm:w-auto sm:h-auto sm:px-3.5 sm:py-2.5 rounded-xl aurora-glass shadow-md text-xs font-medium text-[#0B1220] dark:text-[#F8FAFC] hover:border-[#0F52BA]/50 dark:hover:border-[#38BDF8]/50 transition-colors whitespace-nowrap"
      >
        <SlidersHorizontal className="w-4 h-4 text-[#0F52BA] dark:text-[#38BDF8]" aria-hidden="true" />
        <span className="hidden sm:inline">{t.a11y.triggerLabel}</span>
      </button>

      {/* Accessibility & Language Drawer */}
      {panelOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={t.a11y.panelTitle}>
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-[2px]"
            onClick={() => setPanelOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-sm bg-white dark:bg-[#0D1322] border-l border-slate-200 dark:border-slate-800 h-full overflow-y-auto p-6 flex flex-col justify-between gap-6 shadow-2xl">
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                <h2 className="font-display text-lg font-semibold text-[#0B1220] dark:text-white">
                  {t.a11y.panelTitle}
                </h2>
                <button
                  type="button"
                  onClick={() => setPanelOpen(false)}
                  aria-label="閉じる"
                  className="w-9 h-9 inline-flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Language selector */}
              <div className="space-y-2">
                <span className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                  {t.a11y.language}
                </span>
                <div className="grid grid-cols-2 gap-2" role="group" aria-label={t.a11y.language}>
                  {(
                    [
                      { code: 'ja', label: '日本語' },
                      { code: 'en', label: 'English' },
                      { code: 'zh', label: '简体中文' },
                      { code: 'ko', label: '한국어' },
                    ] as Array<{ code: SupportedLocale; label: string }>
                  ).map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => setLocale(lang.code)}
                      aria-pressed={prefs.locale === lang.code}
                      className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                        prefs.locale === lang.code
                          ? 'bg-[#0F52BA] text-white border-[#0F52BA] dark:bg-[#0284C7] dark:border-[#0284C7]'
                          : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Theme selector */}
              <div className="space-y-2">
                <span className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                  {t.a11y.theme}
                </span>
                <div className="grid grid-cols-3 gap-2" role="group" aria-label={t.a11y.theme}>
                  {(
                    [
                      { key: 'system', label: t.a11y.themeSystem },
                      { key: 'light', label: t.a11y.themeLight },
                      { key: 'dark', label: t.a11y.themeDark },
                    ] as Array<{ key: ThemePreference; label: string }>
                  ).map((mode) => (
                    <button
                      key={mode.key}
                      type="button"
                      onClick={() => setTheme(mode.key)}
                      aria-pressed={prefs.theme === mode.key}
                      className={`px-2.5 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                        prefs.theme === mode.key
                          ? 'bg-[#0F52BA] text-white border-[#0F52BA] dark:bg-[#0284C7] dark:border-[#0284C7]'
                          : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Font scale 100% - 200% */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="a11y-font-scale" className="font-medium text-slate-500 dark:text-slate-400">
                    {t.a11y.fontSize}
                  </label>
                  <span className="font-mono font-semibold tabular-nums text-[#0B1220] dark:text-white">
                    {prefs.fontScale}%
                  </span>
                </div>
                <input
                  id="a11y-font-scale"
                  type="range"
                  min={100}
                  max={200}
                  step={10}
                  value={prefs.fontScale}
                  onChange={(e) => setFontScale(Number(e.target.value))}
                  className="w-full accent-[#0F52BA] dark:accent-[#38BDF8]"
                />
                <div className="flex justify-between gap-1.5">
                  {[100, 125, 150, 175, 200].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setFontScale(v)}
                      className={`flex-1 py-1 rounded text-[11px] font-mono tabular-nums border ${
                        prefs.fontScale === v
                          ? 'border-[#0F52BA] text-[#0F52BA] dark:border-[#38BDF8] dark:text-[#38BDF8] font-semibold'
                          : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {v}%
                    </button>
                  ))}
                </div>
              </div>

              {/* Toggles */}
              <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                {[
                  { id: 'toggle-hc', label: t.a11y.highContrast, checked: prefs.highContrast, onChange: setHighContrast },
                  { id: 'toggle-mono', label: t.a11y.monochrome, checked: prefs.monochrome, onChange: setMonochrome },
                  { id: 'toggle-motion', label: t.a11y.reduceMotion, checked: prefs.reduceMotion, onChange: setReduceMotion },
                  { id: 'toggle-glass', label: t.a11y.reduceGlass, checked: prefs.reduceGlass, onChange: setReduceGlass },
                ].map((item) => (
                  <label
                    key={item.id}
                    htmlFor={item.id}
                    className="flex items-center justify-between gap-3 py-1 cursor-pointer text-sm text-slate-700 dark:text-slate-200"
                  >
                    <span>{item.label}</span>
                    <input
                      id={item.id}
                      type="checkbox"
                      checked={item.checked}
                      onChange={(e) => item.onChange(e.target.checked)}
                      className="w-4 h-4 accent-[#0F52BA] dark:accent-[#38BDF8] rounded"
                    />
                  </label>
                ))}
              </div>

              <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {t.a11y.wcagNote}
              </p>
            </div>

            <button
              type="button"
              onClick={resetPrefs}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.a11y.reset}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
