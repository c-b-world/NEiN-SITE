import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { filterReleases } from '../lib/filter';

export function ReleasesPage() {
  const { dataset } = usePortal();
  const { t } = useAccessibility();
  const [query, setQuery] = useState('');

  const releases = filterReleases(dataset.releases, query, false);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
      <header className="space-y-3">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1220] dark:text-white">
          {t.nav.releases}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
          バージョン単位での新機能・改善・不具合修正・既知の問題・重要事項を時系列で管理しています。
        </p>
      </header>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="バージョンや変更内容を検索..."
          aria-label="アップデート履歴を検索"
          className="w-full pl-10 pr-4 py-2.5 rounded-xl aurora-glass text-sm text-[#0B1220] dark:text-white placeholder:text-slate-400"
        />
      </div>

      {releases.length === 0 ? (
        <div className="rounded-2xl aurora-glass p-10 text-center space-y-3">
          <p className="text-sm text-slate-600 dark:text-slate-400">{t.common.noResults}</p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="px-4 py-2 rounded-lg text-xs font-medium bg-[#0F52BA] text-white"
          >
            {t.common.clearFilters}
          </button>
        </div>
      ) : (
        <ol className="space-y-8 relative">
          {releases.map((rel) => (
            <li key={rel.id} className="rounded-2xl aurora-glass p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-slate-200/80 dark:border-slate-800">
                <div className="space-y-1">
                  <div className="font-mono text-sm font-semibold text-[#0F52BA] dark:text-[#38BDF8] tabular-nums">
                    {rel.version}
                  </div>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B1220] dark:text-white">
                    {rel.title}
                  </h2>
                </div>
                <time className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  リリース日: {rel.releaseDate}
                </time>
              </div>

              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{rel.summary}</p>

              <div className="grid grid-cols-1 gap-5">
                {rel.importantNotes.length > 0 && (
                  <div className="rounded-xl border border-amber-300/80 dark:border-amber-700/60 bg-amber-50/70 dark:bg-amber-950/30 p-4 space-y-2">
                    <h3 className="text-xs font-semibold text-amber-900 dark:text-amber-200">重要事項</h3>
                    <ul className="list-disc pl-5 space-y-1 text-sm text-amber-950/90 dark:text-amber-100/90">
                      {rel.importantNotes.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {rel.added.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">新機能</h3>
                    <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {rel.added.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {rel.improved.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold text-[#0F52BA] dark:text-[#38BDF8]">改善</h3>
                    <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {rel.improved.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {rel.fixed.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">不具合修正</h3>
                    <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {rel.fixed.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {rel.knownIssues.length > 0 && (
                  <div className="space-y-2 pt-3 border-t border-slate-200/80 dark:border-slate-800">
                    <h3 className="text-xs font-semibold text-rose-700 dark:text-rose-400">既知の問題</h3>
                    <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {rel.knownIssues.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
