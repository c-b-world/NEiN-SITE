import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterAndSortArticles,
  filterFaqs,
  filterReleases,
  getRelatedArticles,
  paginateItems,
} from './filter';
import { SEED_PORTAL_DATA } from '../data/seedData';

test('filterAndSortArticles excludes drafts by default and sorts pinned articles first', () => {
  const news = SEED_PORTAL_DATA.articles.filter((a) => a.type === 'news');
  const publicNews = filterAndSortArticles(news);
  assert.equal(publicNews.some((a) => a.status !== 'published'), false);
  assert.equal(publicNews[0].pinned, true);

  const oldest = filterAndSortArticles(news, { sortOrder: 'oldest' });
  // Pinned items remain first, then unpinned items ordered oldest first
  assert.equal(oldest[0].pinned, true);
  const unpinned = oldest.filter((a) => !a.pinned);
  assert.ok(unpinned[0].publishedAt <= unpinned[unpinned.length - 1].publishedAt);
});

test('filterAndSortArticles supports keyword search and category filtering', () => {
  const news = SEED_PORTAL_DATA.articles.filter((a) => a.type === 'news');
  const maintenance = filterAndSortArticles(news, { category: 'maintenance' });
  assert.equal(maintenance.length, 1);
  assert.equal(maintenance[0].category, 'maintenance');

  const queryMatch = filterAndSortArticles(news, { query: 'Content Manager' });
  assert.equal(queryMatch.length, 1);
  assert.equal(queryMatch[0].slug, 'nein-content-manager-release');
});

test('paginateItems clamps pages cleanly', () => {
  const items = [1, 2, 3, 4, 5, 6, 7];
  const p1 = paginateItems(items, 1, 3);
  assert.deepEqual(p1.items, [1, 2, 3]);
  assert.equal(p1.totalPages, 3);

  const pOverflow = paginateItems(items, 99, 3);
  assert.equal(pOverflow.currentPage, 3);
  assert.deepEqual(pOverflow.items, [7]);
});

test('getRelatedArticles returns same-type published articles excluding current', () => {
  const firstNews = SEED_PORTAL_DATA.articles.find((a) => a.id === 'news-aurora-next-launch')!;
  const related = getRelatedArticles(firstNews, SEED_PORTAL_DATA.articles, 3);
  assert.ok(related.length > 0);
  assert.equal(related.some((a) => a.id === firstNews.id), false);
  assert.equal(related.every((a) => a.type === 'news' && a.status === 'published'), true);
});

test('filterFaqs and filterReleases match categories and search terms', () => {
  const setupFaqs = filterFaqs(SEED_PORTAL_DATA.faqs, '', 'setup');
  assert.ok(setupFaqs.length >= 1);
  assert.equal(setupFaqs.every((f) => f.category === 'setup'), true);

  const rels = filterReleases(SEED_PORTAL_DATA.releases, 'AURORA');
  assert.equal(rels.length, 1);
});
