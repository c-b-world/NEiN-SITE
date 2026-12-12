import React, { useState } from 'react';
import { NEIN_FEATURES, type FeatureSpec } from '../data/seedData';
import { useAccessibility } from '../context/AccessibilityContext';

const CATEGORY_TABS: Array<{ key: 'all' | FeatureSpec['category']; label: string }> = [
  { key: 'all', label: '全16機能' },
  { key: 'observation', label: '観測・速報' },
  { key: 'delivery', label: '伝達・共有' },
  { key: 'visual', label: 'UI・視覚演出' },
  { key: 'accessibility', label: 'アクセシビリティ' },
];

const STATUS_META: Record<FeatureSpec['implementationStatus'], { label: string; colorClass: string }> = {
  available: {
    label: '提供・対応済み',
    colorClass: 'text-emerald-700 dark:text-emerald-400',
  },
  verifying: {
    label: '本体実装状況を確認中',
    colorClass: 'text-amber-700 dark:text-amber-400',
  },
  planned: {
    label: '整備予定',
    colorClass: 'text-slate-500 dark:text-slate-400',
  },
};

export function FeaturesPage({ navigate }: { navigate?: (path: string) => void }) {
  const { t } = useAccessibility();
  const [category, setCategory] = useState<'all' | FeatureSpec['category']>('all');

  const filtered =
    category === 'all'
      ? NEIN_FEATURES
      : NEIN_FEATURES.filter((item) => item.category === category);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-12">
      <header className="space-y-4 max-w-3xl">
        <div className="text-xs text-slate-500 dark:text-slate-400">
          {t.nav.service} · {t.nav.features}
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#0B1220] dark:text-white">
          機能紹介（全16項目）
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          NEiNが対象とする全16機能と、現在の実装確認ステータスを分野別タブで一覧案内します。未確認または整備中の機能を実装済みと誤認されないよう、状態を明記しています。
        </p>
        {navigate && (
          <div>
            <button
              type="button"
              onClick={() => navigate('/design')}
              className="text-xs sm:text-sm font-medium text-[#0F52BA] dark:text-[#38BDF8] hover:underline"
            >
              UI・デザイン体験タブ（Classic / Liquid Glass / 季節背景 / CUD配色）へ切替 →
            </button>
          </div>
        )}
      </header>

      {/* All 16 Features */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-bold text-[#0B1220] dark:text-white">
            機能一覧（16項目）
          </h2>
          <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800/80" role="tablist" aria-label="機能カテゴリ絞り込み">
            {CATEGORY_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={category === tab.key}
                onClick={() => setCategory(tab.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  category === tab.key
                    ? 'bg-white dark:bg-slate-950 text-[#0B1220] dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((feat, idx) => {
            const status = STATUS_META[feat.implementationStatus];
            return (
              <article key={feat.id} className="rounded-2xl aurora-glass p-6 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-slate-400 tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className={`font-medium ${status.colorClass}`}>
                      {status.label}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#0B1220] dark:text-white">
                    {feat.name}
                  </h3>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {feat.summary}
                  </p>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-200/70 dark:border-slate-800 leading-relaxed">
                  {feat.detail}
                </p>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
