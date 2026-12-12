import React, { useState } from 'react';
import {
  ArrowRight,
  ExternalLink,
  Pin,
  Radio,
  SlidersHorizontal,
  ShieldAlert,
} from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext';
import { usePortal } from '../context/PortalContext';
import { HERO_IMAGE_PATH } from '../data/seedData';
import { filterAndSortArticles, filterReleases } from '../lib/filter';
import { estimateReadingTimeMinutes } from '../lib/markdown';
import { SafeImage } from '../components/SafeImage';
import { DesignExperienceLab } from '../components/DesignExperienceLab';

interface HomePageProps {
  navigate: (path: string) => void;
}

type HomeDomainTab = 'news' | 'blog' | 'features' | 'design' | 'releases';

const HOME_TABS: Array<{ key: HomeDomainTab; label: string }> = [
  { key: 'news', label: 'お知らせ' },
  { key: 'blog', label: '開発者ブログ' },
  { key: 'features', label: '主要機能' },
  { key: 'design', label: 'UI・デザイン体験' },
  { key: 'releases', label: '更新履歴・アクセシビリティ' },
];

export function HomePage({ navigate }: HomePageProps) {
  const { t, setPanelOpen, prefs } = useAccessibility();
  const { dataset, loading, connectionMode } = usePortal();
  const { siteSettings } = dataset;
  const [activeTab, setActiveTab] = useState<HomeDomainTab>('news');

  const allNews = filterAndSortArticles(
    dataset.articles.filter((a) => a.type === 'news'),
    { sortOrder: 'newest' },
  );
  const importantNews = allNews.filter((a) => a.category === 'important' || a.pinned).slice(0, 2);
  const latestNews = allNews.slice(0, 4);
  const latestBlogs = filterAndSortArticles(
    dataset.articles.filter((a) => a.type === 'blog'),
    { sortOrder: 'newest' },
  ).slice(0, 3);
  const latestReleases = filterReleases(dataset.releases, '').slice(0, 3);

  const getLocalizedTitle = (article: typeof allNews[number]) => {
    if (prefs.locale !== 'ja' && article.translations?.[prefs.locale]?.title) {
      return article.translations[prefs.locale]!.title;
    }
    return article.title;
  };

  const getLocalizedSummary = (article: typeof allNews[number]) => {
    if (prefs.locale !== 'ja' && article.translations?.[prefs.locale]?.summary) {
      return article.translations[prefs.locale]!.summary;
    }
    return article.summary;
  };

  return (
    <div className="space-y-12 sm:space-y-16 pb-8">
      {/* 1. Hero Section — AURORA NEXT Architectural Horizon */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10">
        <div className="relative rounded-3xl overflow-hidden border border-slate-200/80 dark:border-slate-800/80 bg-slate-950 text-white">
          <SafeImage
            src={HERO_IMAGE_PATH}
            alt="AURORA NEXTの透明感と静かな北の水平線を表現したキービジュアル"
            className="absolute inset-0 w-full h-full object-cover opacity-85"
            fallbackTitle="NEiN Official Portal"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#060B16]/90 via-[#071124]/70 to-[#060B16]/45"
            aria-hidden="true"
          />

          <div className="relative z-10 px-6 py-10 sm:px-12 sm:py-14 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-sky-200/90 font-medium">
                <span>{siteSettings.organizationName}</span>
                <span aria-hidden="true">·</span>
                <span>NEiN Official Portal</span>
                <span aria-hidden="true">·</span>
                <span>AURORA NEXT</span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[3.1rem] font-bold tracking-tight leading-[1.18] text-white max-w-2xl">
                {siteSettings.catchphrase === '防災情報に、静かな精度と透明な信頼を。' ? (
                  <>
                    <span className="inline-block">防災情報に、</span>
                    <span className="inline-block">静かな精度と</span>
                    <span className="inline-block">透明な信頼を。</span>
                  </>
                ) : (
                  siteSettings.catchphrase
                )}
              </h1>

              <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-xl">
                {siteSettings.serviceDescription}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <a
                  href={siteSettings.appLaunchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-[#0F52BA] hover:bg-[#1D4ED8] transition-colors whitespace-nowrap"
                >
                  <span>{t.nav.launchApp}</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href="#/features"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/features');
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium text-white border border-white/25 bg-white/10 hover:bg-white/15 backdrop-blur-sm transition-colors whitespace-nowrap"
                >
                  <span>{t.home.heroSecondaryCta}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>

              <p className="text-xs text-slate-300/90 leading-relaxed pt-1 max-w-xl">
                {t.common.officialDisclaimerShort}
              </p>
            </div>

            {/* Product Screen Preview Card inside Hero — Explicit Sample Label */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/15 bg-slate-950/65 backdrop-blur-xl p-5 space-y-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10 text-xs">
                  <span className="font-medium text-amber-200 inline-flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>デモ・訓練用サンプル表示</span>
                  </span>
                  <span className="font-mono text-slate-400 tabular-nums">NEiN Preview</span>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-amber-600/90 text-white flex flex-col items-center justify-center shrink-0">
                      <span className="text-[9px] leading-none">訓練震度</span>
                      <span className="text-xl font-bold tabular-nums leading-tight">3</span>
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-white truncate">
                        架空震源：サンプル沖
                      </div>
                      <div className="text-xs text-slate-300 tabular-nums">
                        M4.2 · 深さ 20km · 実際の警報ではありません
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/10 text-xs">
                    <div>
                      <div className="text-slate-400">UIモード</div>
                      <div className="text-white font-medium mt-0.5">Liquid Glass</div>
                    </div>
                    <div>
                      <div className="text-slate-400">配色</div>
                      <div className="text-white font-medium mt-0.5">CUD対応</div>
                    </div>
                    <div>
                      <div className="text-slate-400">費用</div>
                      <div className="text-white font-mono font-medium mt-0.5 tabular-nums">JPY 0</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Domain-Tabbed Home Workspace */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800/80 pb-4">
          <div
            role="tablist"
            aria-label="ホーム分野別タブ"
            className="flex items-center gap-1.5 overflow-x-auto p-1 rounded-xl bg-slate-200/60 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800"
          >
            {HOME_TABS.map((tab) => {
              const selected = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.key)}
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

          {connectionMode === 'firebase-realtime' && (
            <div className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
              <Radio className="w-3.5 h-3.5 text-[#0F52BA] dark:text-[#38BDF8]" aria-hidden="true" />
              <span>リアルタイム記事配信対応（無料枠）</span>
            </div>
          )}
        </div>

        {/* Tab Panel 1: News & Important Notices */}
        {activeTab === 'news' && (
          <div role="tabpanel" className="space-y-8">
            {importantNews.length > 0 && (
              <div className="rounded-2xl aurora-glass p-6 sm:p-7 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display text-base sm:text-lg font-semibold text-[#0B1220] dark:text-white">
                    {t.home.importantNoticesTitle}
                  </h2>
                  <a
                    href="#/news"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('/news');
                    }}
                    className="text-xs font-medium text-[#0F52BA] dark:text-[#38BDF8] hover:underline whitespace-nowrap"
                  >
                    {t.home.viewAllNews}
                  </a>
                </div>
                <div className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
                  {importantNews.map((item) => (
                    <article key={item.id} className="py-3.5 first:pt-1 last:pb-0">
                      <a
                        href={`#/news/${item.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(`/news/${item.slug}`);
                        }}
                        className="group flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5 sm:gap-6"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <span className="font-mono tabular-nums">{item.publishedAt}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-amber-700 dark:text-amber-300">
                              {t.newsCategories[item.category as keyof typeof t.newsCategories] || item.category}
                            </span>
                            {item.pinned && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1">
                                  <Pin className="w-3 h-3" aria-hidden="true" />
                                  {t.common.pinned}
                                </span>
                              </>
                            )}
                          </div>
                          <h3 className="text-sm sm:text-base font-medium text-[#0B1220] dark:text-[#F8FAFC] group-hover:text-[#0F52BA] dark:group-hover:text-[#38BDF8] transition-colors">
                            {getLocalizedTitle(item)}
                          </h3>
                        </div>
                        <span className="text-xs font-medium text-slate-400 group-hover:text-[#0F52BA] dark:group-hover:text-[#38BDF8] whitespace-nowrap shrink-0">
                          {t.common.readMore} →
                        </span>
                      </a>
                    </article>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-5">
              <div className="flex items-end justify-between gap-4">
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1220] dark:text-white">
                  {t.home.latestNewsTitle}
                </h2>
                <a
                  href="#/news"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/news');
                  }}
                  className="text-sm font-medium text-[#0F52BA] dark:text-[#38BDF8] hover:underline whitespace-nowrap"
                >
                  {t.home.viewAllNews}
                </a>
              </div>

              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5" aria-busy="true">
                  {[0, 1, 2, 3].map((s) => (
                    <div key={s} className="h-32 rounded-2xl aurora-glass animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {latestNews.map((item) => (
                    <a
                      key={item.id}
                      href={`#/news/${item.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(`/news/${item.slug}`);
                      }}
                      className="group rounded-2xl aurora-glass p-6 hover:border-[#0F52BA]/40 dark:hover:border-[#38BDF8]/40 transition-colors flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-mono tabular-nums">{item.publishedAt}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {t.newsCategories[item.category as keyof typeof t.newsCategories] || item.category}
                          </span>
                        </div>
                        <h3 className="font-display text-base sm:text-lg font-semibold text-[#0B1220] dark:text-[#F8FAFC] group-hover:text-[#0F52BA] dark:group-hover:text-[#38BDF8] transition-colors leading-snug">
                          {getLocalizedTitle(item)}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                          {getLocalizedSummary(item)}
                        </p>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab Panel 2: Developer Blog */}
        {activeTab === 'blog' && (
          <div role="tabpanel" className="space-y-6">
            <div className="flex items-end justify-between gap-4">
              <div className="space-y-1">
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1220] dark:text-white">
                  {t.home.latestBlogTitle}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  設計思想・ゼロコスト運用・アクセシビリティに関する開発記録をお届けします。
                </p>
              </div>
              <a
                href="#/blog"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/blog');
                }}
                className="text-sm font-medium text-[#0F52BA] dark:text-[#38BDF8] hover:underline whitespace-nowrap"
              >
                {t.home.viewAllBlog}
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {latestBlogs.map((post) => (
                <a
                  key={post.id}
                  href={`#/blog/${post.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(`/blog/${post.slug}`);
                  }}
                  className="group rounded-2xl aurora-glass overflow-hidden hover:border-[#0F52BA]/40 dark:hover:border-[#38BDF8]/40 transition-colors flex flex-col"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-900">
                    <SafeImage
                      src={post.thumbnailUrl}
                      alt={post.thumbnailAlt || post.title}
                      fallbackTitle={post.title}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono tabular-nums">{post.publishedAt}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {t.blogCategories[post.category as keyof typeof t.blogCategories] || post.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {estimateReadingTimeMinutes(post.content)} {t.common.readTimeUnit}
                        </span>
                      </div>
                      <h3 className="font-display text-base font-semibold text-[#0B1220] dark:text-[#F8FAFC] group-hover:text-[#0F52BA] dark:group-hover:text-[#38BDF8] transition-colors leading-snug">
                        {getLocalizedTitle(post)}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                        {getLocalizedSummary(post)}
                      </p>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Tab Panel 3: Core Capabilities Bento Grid */}
        {activeTab === 'features' && (
          <div role="tabpanel" className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1220] dark:text-white">
                  {t.home.capabilitiesTitle}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {t.home.capabilitiesLead}
                </p>
              </div>
              <a
                href="#/features"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/features');
                }}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F52BA] dark:text-[#38BDF8] hover:underline whitespace-nowrap shrink-0"
              >
                <span>{t.home.viewAllFeatures}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-6 gap-5">
              <div className="md:col-span-4 rounded-2xl aurora-glass p-7 flex flex-col justify-between gap-5">
                <div className="space-y-2">
                  <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    01 · 地震・緊急地震速報・災害情報
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#0B1220] dark:text-white">
                    震度・震源・津波情報を一目で判読できる情報階層
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
                    色分けだけに頼らず、数値・文字情報・音声読み上げを組み合わせて伝達。緊急地震速報や各種災害情報の確認を支援します。公的機関の警報との併用を前提に設計されています。
                  </p>
                </div>
                <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-200/70 dark:border-slate-800">
                  <span>地震情報</span>
                  <span>緊急地震速報</span>
                  <span>気象観測・予報</span>
                  <span>火山情報</span>
                </div>
              </div>

              <div className="md:col-span-2 rounded-2xl aurora-glass p-7 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    02 · 予算0円・リアルタイム対応
                  </div>
                  <h3 className="font-display text-xl font-semibold text-[#0B1220] dark:text-white">
                    完全無料で継続・即時配信
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    Firebase Firestore 無料枠によるリアルタイム記事配信と、静的JSONフォールバックを両立。外部障害時も基本閲覧を維持します。
                  </p>
                </div>
                <div className="font-mono text-xs text-[#0F52BA] dark:text-[#38BDF8] tabular-nums">
                  ZERO COST POLICY · JPY 0
                </div>
              </div>

              <div className="md:col-span-2 rounded-2xl aurora-glass p-7 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    03 · 伝達と記録
                  </div>
                  <h3 className="font-display text-xl font-semibold text-[#0B1220] dark:text-white">
                    通知・音声読み上げ・多言語
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    画面を見続けられない場面での音声読み上げ、4言語UI、地図画像生成ガイドまで一貫して整備しています。
                  </p>
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  日本語 · English · 简体中文 · 한국어
                </div>
              </div>

              <div className="md:col-span-4 rounded-2xl aurora-glass p-7 flex flex-col justify-between gap-5">
                <div className="space-y-2">
                  <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    04 · Classic UI / Liquid Glass UI / 色覚配慮
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#0B1220] dark:text-white">
                    環境と好みに合わせて選べる2つのUI系統と季節背景
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
                    透明感と奥行きを備えたLiquid Glass UIと、低負荷・高コントラストなClassic UIの両方を用意。色覚多様性（CUD）に配慮した配色モードや春夏秋冬の控えめな背景を選択できます。
                  </p>
                </div>
                <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => setActiveTab('design')}
                    className="font-medium text-[#0F52BA] dark:text-[#38BDF8] hover:underline"
                  >
                    「UI・デザイン体験」タブで試す →
                  </button>
                  <a
                    href="#/features"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('/features');
                    }}
                    className="font-medium text-slate-600 dark:text-slate-300 hover:underline whitespace-nowrap"
                  >
                    全16機能一覧へ →
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab Panel 4: Interactive Design Experience Lab */}
        {activeTab === 'design' && (
          <div role="tabpanel" className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1220] dark:text-white">
                  {t.home.designLabTitle}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {t.home.designLabLead}
                </p>
              </div>
              <a
                href="#/design"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/design');
                }}
                className="text-sm font-medium text-[#0F52BA] dark:text-[#38BDF8] hover:underline whitespace-nowrap"
              >
                フル画面で体験する →
              </a>
            </div>
            <DesignExperienceLab compact />
          </div>
        )}

        {/* Tab Panel 5: Releases, Accessibility & Related Links */}
        {activeTab === 'releases' && (
          <div role="tabpanel" className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-7 rounded-2xl aurora-glass p-6 sm:p-7 flex flex-col justify-between gap-5">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <h2 className="font-display text-xl font-semibold text-[#0B1220] dark:text-white">
                      {t.home.latestReleasesTitle}
                    </h2>
                    <a
                      href="#/releases"
                      onClick={(e) => {
                        e.preventDefault();
                        navigate('/releases');
                      }}
                      className="text-xs font-medium text-[#0F52BA] dark:text-[#38BDF8] hover:underline whitespace-nowrap"
                    >
                      {t.home.viewAllReleases}
                    </a>
                  </div>

                  <div className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
                    {latestReleases.map((rel) => (
                      <div key={rel.id} className="py-4 first:pt-1 last:pb-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-mono font-semibold text-[#0F52BA] dark:text-[#38BDF8] tabular-nums">
                            {rel.version}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{rel.releaseDate}</span>
                        </div>
                        <h3 className="text-sm sm:text-base font-semibold text-[#0B1220] dark:text-white">
                          {rel.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                          {rel.summary}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl aurora-glass p-6 sm:p-7 flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    Accessibility · WCAG 2.2 AA Target
                  </div>
                  <h2 className="font-display text-xl font-semibold text-[#0B1220] dark:text-white">
                    {t.home.accessibilityTitle}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {t.home.accessibilityLead}
                  </p>
                  <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 pt-1">
                    <li>・ ライト / ダーク / OS連動・高コントラスト・モノクロ</li>
                    <li>・ 文字サイズ 100%〜200% スケーリング</li>
                    <li>・ アニメーション軽減 / ガラス効果軽減</li>
                    <li>・ キーボード操作・フォーカス表示・代替テキスト</li>
                  </ul>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => setPanelOpen(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-[#0B1220] dark:text-white border border-slate-300 dark:border-slate-700 hover:bg-slate-900/5 dark:hover:bg-white/10 transition-colors whitespace-nowrap"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 text-[#0F52BA] dark:text-[#38BDF8]" aria-hidden="true" />
                    <span>{t.home.openAccessibility}</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#0B1220] dark:text-white">
                {t.home.relatedServicesTitle}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {siteSettings.relatedLinks.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group rounded-2xl aurora-glass p-5 hover:border-[#0F52BA]/40 dark:hover:border-[#38BDF8]/40 transition-colors flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {link.category === 'official-agency'
                            ? '公的機関（一次情報源）'
                            : link.category === 'repository'
                              ? 'リポジトリ'
                              : '関連サービス'}
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0F52BA] dark:group-hover:text-[#38BDF8]" aria-hidden="true" />
                      </div>
                      <h4 className="font-display text-base font-semibold text-[#0B1220] dark:text-white group-hover:text-[#0F52BA] dark:group-hover:text-[#38BDF8] transition-colors">
                        {link.label}
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {link.description}
                      </p>
                    </div>
                    <span className="font-mono text-[11px] text-slate-400 truncate">{link.url}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
