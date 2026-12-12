import React, { useMemo, useState } from 'react';
import { ArrowLeft, Check, Search, Share2 } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { filterAndSortArticles, getRelatedArticles } from '../lib/filter';
import { estimateReadingTimeMinutes, parseMarkdown } from '../lib/markdown';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { SafeImage } from '../components/SafeImage';
import type { BlogCategory } from '../types/portal';

const BLOG_CATEGORIES: Array<'all' | BlogCategory> = [
  'all',
  'design',
  'engineering',
  'accessibility',
  'operations',
  'release-note',
];

interface BlogPageProps {
  slug?: string;
  navigate: (path: string) => void;
}

export function BlogPage({ slug, navigate }: BlogPageProps) {
  const { dataset } = usePortal();
  const { t, prefs } = useAccessibility();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | BlogCategory>('all');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [copied, setCopied] = useState(false);

  const blogPosts = dataset.articles.filter((a) => a.type === 'blog');

  const allTags = useMemo(() => {
    const set = new Set<string>();
    blogPosts.filter((p) => p.status === 'published').forEach((p) => p.tags.forEach((tag) => set.add(tag)));
    return Array.from(set);
  }, [blogPosts]);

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

  // Blog Article Detail View with Auto-Generated Table of Contents
  if (slug) {
    const post = blogPosts.find((p) => p.slug === slug && p.status === 'published');
    if (!post) {
      return (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold">ブログ記事が見つかりませんでした</h1>
          <button
            type="button"
            onClick={() => navigate('/blog')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-[#0F52BA] text-white"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{t.common.backToList}</span>
          </button>
        </div>
      );
    }

    const localized = prefs.locale !== 'ja' ? post.translations?.[prefs.locale] : undefined;
    const displayTitle = localized?.title || post.title;
    const displaySummary = localized?.summary || post.summary;
    const displayContent = localized?.content || post.content;
    const { toc } = parseMarkdown(displayContent);
    const readMinutes = estimateReadingTimeMinutes(displayContent);
    const related = getRelatedArticles(post, dataset.articles, 3);

    const scrollToHeading = (id: string) => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: prefs.reduceMotion ? 'auto' : 'smooth', block: 'start' });
      }
    };

    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
        <button
          type="button"
          onClick={() => navigate('/blog')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-[#0F52BA] dark:hover:text-[#38BDF8]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{t.common.backToList}</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Main Article Column */}
          <article className="lg:col-span-8 space-y-7">
            <header className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-medium text-[#0F52BA] dark:text-[#38BDF8]">
                  {t.blogCategories[post.category as BlogCategory] || post.category}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {t.common.publishedOn} {post.publishedAt}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {t.common.updatedOn} {post.updatedAt}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  約 {readMinutes} {t.common.readTimeUnit}
                </span>
              </div>

              <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#0B1220] dark:text-white leading-tight">
                {displayTitle}
              </h1>

              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {displaySummary}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>{t.common.author}: {post.author}</span>
                  {post.tags.length > 0 && <span aria-hidden="true">·</span>}
                  {post.tags.map((tag) => (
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

            {post.thumbnailUrl && (
              <div className="aspect-[16/10] w-full rounded-2xl overflow-hidden border border-slate-200/80 dark:border-slate-800">
                <SafeImage
                  src={post.thumbnailUrl}
                  alt={post.thumbnailAlt || displayTitle}
                  fallbackTitle={displayTitle}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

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
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {related.map((rel) => (
                    <a
                      key={rel.id}
                      href={`#/blog/${rel.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(`/blog/${rel.slug}`);
                      }}
                      className="rounded-xl aurora-glass p-4 hover:border-[#0F52BA]/40 dark:hover:border-[#38BDF8]/40 transition-colors space-y-1.5"
                    >
                      <div className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                        {rel.publishedAt}
                      </div>
                      <div className="text-sm font-semibold text-[#0B1220] dark:text-white leading-snug">
                        {rel.title}
                      </div>
                    </a>
                  ))}
                </div>
              </section>
            )}
          </article>

          {/* Auto-generated Sticky Table of Contents Sidebar */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
            {toc.length > 0 && (
              <nav
                aria-label={t.common.tableOfContents}
                className="rounded-2xl aurora-glass p-5 space-y-3"
              >
                <h2 className="font-display text-sm font-semibold text-[#0B1220] dark:text-white">
                  {t.common.tableOfContents}
                </h2>
                <ul className="space-y-2 text-xs sm:text-sm">
                  {toc.map((heading) => (
                    <li key={heading.id} className={heading.level === 3 ? 'pl-3.5' : ''}>
                      <button
                        type="button"
                        onClick={() => scrollToHeading(heading.id)}
                        className="text-left text-slate-600 dark:text-slate-400 hover:text-[#0F52BA] dark:hover:text-[#38BDF8] transition-colors leading-snug"
                      >
                        {heading.text}
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </aside>
        </div>
      </div>
    );
  }

  // Blog List View
  const filtered = filterAndSortArticles(blogPosts, {
    query,
    category,
    tag: selectedTag,
    sortOrder: 'newest',
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
      <header className="space-y-3 max-w-2xl">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1220] dark:text-white">
          {t.nav.blog}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
          AURORA NEXTの設計思想、ゼロコスト運用アーキテクチャ、アクセシビリティ検証などの技術記録を公開しています。
        </p>
      </header>

      <div className="space-y-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.common.searchPlaceholder}
            aria-label="開発者ブログを検索"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl aurora-glass text-sm text-[#0B1220] dark:text-white placeholder:text-slate-400"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="ブログカテゴリ">
          {BLOG_CATEGORIES.map((cat) => (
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
              {cat === 'all' ? t.common.all : t.blogCategories[cat]}
            </button>
          ))}
        </div>

        {allTags.length > 0 && (
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span>タグ:</span>
            <button
              type="button"
              onClick={() => setSelectedTag('all')}
              className={selectedTag === 'all' ? 'font-semibold text-[#0F52BA] dark:text-[#38BDF8] underline' : 'hover:text-slate-900 dark:hover:text-white'}
            >
              {t.common.all}
            </button>
            {allTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className={selectedTag === tag ? 'font-semibold text-[#0F52BA] dark:text-[#38BDF8] underline' : 'hover:text-slate-900 dark:hover:text-white'}
              >
                #{tag}
              </button>
            ))}
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl aurora-glass p-10 text-center space-y-3">
          <p className="text-sm text-slate-600 dark:text-slate-400">{t.common.noResults}</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('all');
              setSelectedTag('all');
            }}
            className="px-4 py-2 rounded-lg text-xs font-medium bg-[#0F52BA] text-white"
          >
            {t.common.clearFilters}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filtered.map((post) => {
            const localizedTitle =
              prefs.locale !== 'ja' && post.translations?.[prefs.locale]?.title
                ? post.translations[prefs.locale]!.title
                : post.title;
            const localizedSummary =
              prefs.locale !== 'ja' && post.translations?.[prefs.locale]?.summary
                ? post.translations[prefs.locale]!.summary
                : post.summary;
            return (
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
                    alt={post.thumbnailAlt || localizedTitle}
                    fallbackTitle={localizedTitle}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono tabular-nums">{post.publishedAt}</span>
                      <span aria-hidden="true">·</span>
                      <span>{t.blogCategories[post.category as BlogCategory] || post.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {estimateReadingTimeMinutes(post.content)} {t.common.readTimeUnit}
                      </span>
                    </div>
                    <h2 className="font-display text-lg font-semibold text-[#0B1220] dark:text-white group-hover:text-[#0F52BA] dark:group-hover:text-[#38BDF8] leading-snug">
                      {localizedTitle}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
                      {localizedSummary}
                    </p>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-200/70 dark:border-slate-800">
                    {post.author}
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}
