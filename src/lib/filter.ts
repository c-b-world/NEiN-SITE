import type { Article, FaqCategory, FaqItem, ReleaseNote } from '../types/portal';

export interface ArticleFilterOptions {
  query?: string;
  category?: string; // 'all' or specific category
  tag?: string; // 'all' or specific tag
  sortOrder?: 'newest' | 'oldest';
  includeUnpublished?: boolean;
  statusFilter?: 'all' | 'published' | 'draft' | 'private';
}

export interface PaginatedResult<T> {
  items: T[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
}

export function filterAndSortArticles(
  articles: Article[],
  options: ArticleFilterOptions = {},
): Article[] {
  const {
    query = '',
    category = 'all',
    tag = 'all',
    sortOrder = 'newest',
    includeUnpublished = false,
    statusFilter = 'all',
  } = options;

  const q = query.trim().toLowerCase();

  const filtered = articles.filter((article) => {
    if (!includeUnpublished && article.status !== 'published') return false;
    if (includeUnpublished && statusFilter !== 'all' && article.status !== statusFilter) {
      return false;
    }
    if (category !== 'all' && article.category !== category) return false;
    if (tag !== 'all' && !article.tags.includes(tag)) return false;

    if (q) {
      const haystack = [
        article.title,
        article.summary,
        article.content,
        article.author,
        ...article.tags,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });

  return filtered.sort((a, b) => {
    // Pinned items always come first
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    const dateCompare = a.publishedAt.localeCompare(b.publishedAt);
    return sortOrder === 'newest' ? -dateCompare : dateCompare;
  });
}

export function paginateItems<T>(
  items: T[],
  page: number,
  pageSize: number,
): PaginatedResult<T> {
  const safePageSize = Math.max(1, pageSize);
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const currentPage = Math.min(Math.max(1, Math.floor(page)), totalPages);
  const start = (currentPage - 1) * safePageSize;
  return {
    items: items.slice(start, start + safePageSize),
    totalItems,
    totalPages,
    currentPage,
  };
}

export function getRelatedArticles(
  current: Article,
  allArticles: Article[],
  limit = 3,
): Article[] {
  return allArticles
    .filter((a) => a.id !== current.id && a.type === current.type && a.status === 'published')
    .map((candidate) => {
      let score = 0;
      if (candidate.category === current.category) score += 3;
      const sharedTags = candidate.tags.filter((t) => current.tags.includes(t)).length;
      score += sharedTags * 2;
      return { candidate, score };
    })
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return b.candidate.publishedAt.localeCompare(a.candidate.publishedAt);
    })
    .slice(0, limit)
    .map((entry) => entry.candidate);
}

export function filterFaqs(
  faqs: FaqItem[],
  query: string,
  category: FaqCategory | 'all',
): FaqItem[] {
  const q = query.trim().toLowerCase();
  return faqs
    .filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (q) {
        const text = `${item.question} ${item.answer}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => a.order - b.order);
}

export function filterReleases(releases: ReleaseNote[], query: string, includeDrafts = false): ReleaseNote[] {
  const q = query.trim().toLowerCase();
  return releases
    .filter((rel) => {
      if (!includeDrafts && rel.status !== 'published') return false;
      if (!q) return true;
      const text = [
        rel.version,
        rel.title,
        rel.summary,
        ...rel.added,
        ...rel.improved,
        ...rel.fixed,
        ...rel.knownIssues,
        ...rel.importantNotes,
      ]
        .join(' ')
        .toLowerCase();
      return text.includes(q);
    })
    .sort((a, b) => b.releaseDate.localeCompare(a.releaseDate));
}
