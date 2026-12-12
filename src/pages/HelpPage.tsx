import React, { useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { filterFaqs } from '../lib/filter';
import type { FaqCategory } from '../types/portal';

const FAQ_CATEGORIES: Array<'all' | FaqCategory> = [
  'all',
  'faq',
  'setup',
  'notifications',
  'map-generation',
  'troubleshooting',
];

export function HelpPage({ navigate }: { navigate: (path: string) => void }) {
  const { dataset } = usePortal();
  const { t } = useAccessibility();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | FaqCategory>('all');
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});

  const filtered = filterFaqs(dataset.faqs, query, category);

  const toggle = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
      <header className="space-y-3">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1220] dark:text-white">
          {t.nav.help}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
          FAQ、初期設定ガイド、通知設定ガイド、地図生成ガイド、トラブルシューティングを検索・閲覧できます。
        </p>
      </header>

      <div className="space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="困っていることや設定項目を検索..."
            aria-label="ヘルプセンターを検索"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl aurora-glass text-sm text-[#0B1220] dark:text-white placeholder:text-slate-400"
          />
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="ヘルプカテゴリ絞り込み">
          {FAQ_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              aria-pressed={category === cat}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                category === cat
                  ? 'bg-[#0F52BA] text-white dark:bg-[#0284C7]'
                  : 'bg-slate-200/70 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300'
              }`}
            >
              {cat === 'all' ? t.common.all : t.faqCategories[cat]}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl aurora-glass p-10 text-center space-y-3">
          <p className="text-sm text-slate-600 dark:text-slate-400">{t.common.noResults}</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('all');
            }}
            className="px-4 py-2 rounded-lg text-xs font-medium bg-[#0F52BA] text-white"
          >
            {t.common.clearFilters}
          </button>
        </div>
      ) : (
        <div className="rounded-2xl aurora-glass divide-y divide-slate-200/80 dark:divide-slate-800/80">
          {filtered.map((item) => {
            const isOpen = Boolean(openIds[item.id]);
            return (
              <div key={item.id} className="p-5 sm:p-6">
                <button
                  type="button"
                  onClick={() => toggle(item.id)}
                  aria-expanded={isOpen}
                  className="w-full text-left flex items-start justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="text-xs text-[#0F52BA] dark:text-[#38BDF8] font-medium">
                      {t.faqCategories[item.category]}
                    </div>
                    <h2 className="font-display text-base sm:text-lg font-semibold text-[#0B1220] dark:text-white leading-snug">
                      {item.question}
                    </h2>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 shrink-0 mt-1 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="mt-4 pt-4 border-t border-slate-200/70 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-300 leading-relaxed space-y-2">
                    <p>{item.answer}</p>
                    <div className="text-xs font-mono text-slate-400 tabular-nums">
                      最終更新: {item.updatedAt}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="rounded-2xl aurora-glass p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-base font-semibold text-[#0B1220] dark:text-white">
            解決しない場合・不具合のご報告
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            一般問い合わせ・不具合報告・セキュリティ報告はお問い合わせページから窓口をご確認ください。
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/contact')}
          className="px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-[#0F52BA] hover:bg-[#0B3F91] dark:bg-[#0284C7] whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          お問い合わせへ
        </button>
      </div>
    </div>
  );
}
