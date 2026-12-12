import React, { useState } from 'react';
import { ArrowLeft, Check, Pin, Search, Share2 } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { filterAndSortArticles, getRelatedArticles, paginateItems } from '../lib/filter';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import type { NewsCategory } from '../types/portal';

const NEWS_CATEGORIES: Array<'all' | NewsCategory> = [
  'all',
  'important',
  'update',
  'maintenance',
  'incident',
  'service',
  'other',
];

interface NewsPageProps {
  slug?: string;
  navigate: (path: string) => void;
}

export function NewsPage({ slug, navigate }: NewsPageProps) {
  const { dataset } = usePortal();
  const { t, prefs } = useAccessibility();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | NewsCategory>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [page, setPage] = useState(1);
  const [copied, setCopied] = useState(false);

  const newsArticles = dataset.articles.filter((a) => a.type === 'news');

  const handleShare = async (title: string) => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  // Article Detail View
  if (slug) {
    const article = newsArticles.find((a) => a.slug === slug && a.status === 'published');
    if (!article) {
      return (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold">お知らせが見つかりませんでした</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            記事が削除されたか、非公開設定になっている可能性があります。
          </p>
          <button
            type="button"
            onClick={() => navigate('/news')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-[#0F52BA] text-white"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{t.common.backToList}</span>
          </button>
        </div>
      );
    }

    const localized = prefs.locale !== 'ja' ? article.translations?.[prefs.locale] : undefined;
    const displayTitle = localized?.title || article.title;
    const displaySummary = localized?.summary || article.summary;
    const displayContent = localized?.content || article.content;
    const related = getRelatedArticles(article, dataset.articles, 3);

    return (
      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
        <button
          type="button"
          onClick={() => navigate('/news')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-[#0F52BA] dark:hover:text-[#38BDF8]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{t.common.backToList}</span>
        </button>

        <header className="space-y-4 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium text-[#0F52BA] dark:text-[#38BDF8]">
              {t.newsCategories[article.category as NewsCategory] || article.category}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {t.common.publishedOn} {article.publishedAt}
            </span>
            {article.updatedAt !== article.publishedAt && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {t.common.updatedOn} {article.updatedAt}
                </span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>{article.author}</span>
          </div>

          <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#0B1220] dark:text-white leading-tight">
            {displayTitle}
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {displaySummary}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              {article.tags.map((tag) => (
                <span key={tag}>#{tag}</span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => handleShare(displayTitle)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" /> : <Share2 className="w-3.5 h-3.5" aria-hidden="true" />}
              <span>{copied ? t.common.copied : t.common.share}</span>
            </button>
          </div>
        </header>

        {prefs.locale !== 'ja' && !localized && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
            {t.common.untranslatedNotice}
          </div>
        )}

        <MarkdownRenderer content={displayContent} />

        {related.length > 0 && (
          <section className="pt-10 border-t border-slate-200 dark:border-slate-800 space-y-4">
            <h2 className="font-display text-lg font-semibold text-[#0B1220] dark:text-white">
              {t.common.relatedArticles}
            </h2>
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {related.map((rel) => (
                <a
                  key={rel.id}
                  href={`#/news/${rel.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(`/news/${rel.slug}`);
                  }}
                  className="block py-3.5 group"
                >
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    {rel.publishedAt} · {t.newsCategories[rel.category as NewsCategory] || rel.category}
                  </div>
                  <div className="text-sm font-medium text-[#0B1220] dark:text-white group-hover:text-[#0F52BA] dark:group-hover:text-[#38BDF8] mt-0.5">
                    {rel.title}
                  </div>
                </a>
              ))}
            </div>
          </section>
        )}
      </article>
    );
  }

  // List View
  const filtered = filterAndSortArticles(newsArticles, {
    query,
    category,
    sortOrder,
  });
  const paginated = paginateItems(filtered, page, 6);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
      <header className="space-y-3">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1220] dark:text-white">
          {t.nav.news}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
          重要なお知らせ、アップデート、メンテナンス、障害情報、サービスに関する公式発表を掲載しています。
        </p>
      </header>

      {/* Search, Category Filter & Sort Bar */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder={t.common.searchPlaceholder}
              aria-label="お知らせを全文検索"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl aurora-glass text-sm text-[#0B1220] dark:text-white placeholder:text-slate-400"
            />
          </div>
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as 'newest' | 'oldest')}
            aria-label="日付順の並べ替え"
            className="px-4 py-2.5 rounded-xl aurora-glass text-sm text-[#0B1220] dark:text-white"
          >
            <option value="newest">{t.common.newest}</option>
            <option value="oldest">{t.common.oldest}</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="お知らせカテゴリ絞り込み">
          {NEWS_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setPage(1);
              }}
              aria-pressed={category === cat}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                category === cat
                  ? 'bg-[#0F52BA] text-white dark:bg-[#0284C7]'
                  : 'bg-slate-200/70 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {cat === 'all' ? t.common.all : t.newsCategories[cat]}
            </button>
          ))}
        </div>
      </div>

      {/* Results List */}
      {paginated.items.length === 0 ? (
        <div className="rounded-2xl aurora-glass p-10 text-center space-y-3">
          <p className="text-sm text-slate-600 dark:text-slate-400">{t.common.noResults}</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('all');
              setPage(1);
            }}
            className="px-4 py-2 rounded-lg text-xs font-medium bg-[#0F52BA] text-white"
          >
            {t.common.clearFilters}
          </button>
        </div>
      ) : (
        <div className="rounded-2xl aurora-glass divide-y divide-slate-200/80 dark:divide-slate-800/80">
          {paginated.items.map((item) => {
            const localizedTitle =
              prefs.locale !== 'ja' && item.translations?.[prefs.locale]?.title
                ? item.translations[prefs.locale]!.title
                : item.title;
            const localizedSummary =
              prefs.locale !== 'ja' && item.translations?.[prefs.locale]?.summary
                ? item.translations[prefs.locale]!.summary
                : item.summary;
            return (
              <article key={item.id} className="p-5 sm:p-6">
                <a
                  href={`#/news/${item.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(`/news/${item.slug}`);
                  }}
                  className="group block space-y-2"
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono tabular-nums">{item.publishedAt}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`font-medium ${
                        item.category === 'important' || item.category === 'incident'
                          ? 'text-amber-700 dark:text-amber-300'
                          : 'text-[#0F52BA] dark:text-[#38BDF8]'
                      }`}
                    >
                      {t.newsCategories[item.category as NewsCategory] || item.category}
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
                  <h2 className="font-display text-lg font-semibold text-[#0B1220] dark:text-white group-hover:text-[#0F52BA] dark:group-hover:text-[#38BDF8] transition-colors">
                    {localizedTitle}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {localizedSummary}
                  </p>
                </a>
              </article>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {paginated.totalPages > 1 && (
        <nav aria-label="ページネーション" className="flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={paginated.currentPage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 disabled:opacity-40"
          >
            前へ
          </button>
          <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 px-2">
            {paginated.currentPage} / {paginated.totalPages}
          </span>
          <button
            type="button"
            disabled={paginated.currentPage >= paginated.totalPages}
            onClick={() => setPage((p) => Math.min(paginated.totalPages, p + 1))}
            className="px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 disabled:opacity-40"
          >
            次へ
          </button>
        </nav>
      )}
    </div>
  );
}
