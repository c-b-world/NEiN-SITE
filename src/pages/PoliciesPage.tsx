import React from 'react';
import { usePortal } from '../context/PortalContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import type { PolicySlug } from '../types/portal';

interface PoliciesPageProps {
  slug?: string;
  navigate: (path: string) => void;
}

export function PoliciesPage({ slug, navigate }: PoliciesPageProps) {
  const { dataset } = usePortal();
  const { t, prefs } = useAccessibility();

  const activeSlug = (slug as PolicySlug) || dataset.policies[0]?.slug || 'terms';
  const currentDoc =
    dataset.policies.find((p) => p.slug === activeSlug) || dataset.policies[0];

  const localized =
    currentDoc && prefs.locale !== 'ja'
      ? currentDoc.translations?.[prefs.locale]
      : undefined;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
      <header className="space-y-3 max-w-3xl">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1220] dark:text-white">
          {t.nav.policies}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
          利用規約、プライバシーポリシー、セキュリティポリシー、免責事項、ライセンス、外部サービスに関する情報を管理しています。未翻訳の正式文書は機械翻訳で補完せず、日本語原文を表示します。
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Document Selector */}
        <nav
          aria-label="ポリシー文書一覧"
          className="lg:col-span-4 rounded-2xl aurora-glass p-2 space-y-1 lg:sticky lg:top-24"
        >
          {dataset.policies.map((doc) => {
            const isSelected = doc.slug === currentDoc?.slug;
            return (
              <button
                key={doc.id}
                type="button"
                onClick={() => navigate(`/policies/${doc.slug}`)}
                aria-current={isSelected ? 'page' : undefined}
                className={`w-full text-left px-4 py-3 rounded-xl transition-colors ${
                  isSelected
                    ? 'bg-[#0F52BA] text-white dark:bg-[#0284C7]'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-900/5 dark:hover:bg-white/10'
                }`}
              >
                <div className="text-sm font-semibold">{doc.title}</div>
                <div
                  className={`text-xs font-mono mt-0.5 tabular-nums ${
                    isSelected ? 'text-sky-100' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  v{doc.version} · 改定 {doc.revisedAt}
                </div>
              </button>
            );
          })}
        </nav>

        {/* Active Policy Content */}
        {currentDoc && (
          <article className="lg:col-span-8 rounded-2xl aurora-glass p-6 sm:p-9 space-y-6">
            <header className="space-y-4 pb-6 border-b border-slate-200 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-mono tabular-nums">文書バージョン: {currentDoc.version}</span>
                <span>
                  {currentDoc.migrationStatus === 'verified'
                    ? '公開文書'
                    : '既存正式原文の移行待ち（暫定テンプレート）'}
                </span>
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1220] dark:text-white">
                {localized?.title || currentDoc.title}
              </h2>

              <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-2">
                <div className="rounded-lg bg-slate-100/70 dark:bg-slate-900/70 px-3.5 py-2.5">
                  <dt className="text-slate-500 dark:text-slate-400">制定日</dt>
                  <dd className="font-mono font-medium text-[#0B1220] dark:text-white mt-0.5 tabular-nums">
                    {currentDoc.enactedAt}
                  </dd>
                </div>
                <div className="rounded-lg bg-slate-100/70 dark:bg-slate-900/70 px-3.5 py-2.5">
                  <dt className="text-slate-500 dark:text-slate-400">施行日</dt>
                  <dd className="font-mono font-medium text-[#0B1220] dark:text-white mt-0.5 tabular-nums">
                    {currentDoc.effectiveAt}
                  </dd>
                </div>
                <div className="rounded-lg bg-slate-100/70 dark:bg-slate-900/70 px-3.5 py-2.5">
                  <dt className="text-slate-500 dark:text-slate-400">最終改定日</dt>
                  <dd className="font-mono font-medium text-[#0B1220] dark:text-white mt-0.5 tabular-nums">
                    {currentDoc.revisedAt}
                  </dd>
                </div>
              </dl>
            </header>

            {prefs.locale !== 'ja' && !localized && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                {t.common.untranslatedNotice}
              </div>
            )}

            <MarkdownRenderer content={localized?.content || currentDoc.content} />
          </article>
        )}
      </div>
    </div>
  );
}
