import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  BLUEPRINT_LIMITS,
  sanitizeDateString,
  sanitizeId,
  validateAndSanitizeArticlePayload,
} from './firebaseValidation';
import type { Article } from '../types/portal';

const BASE_ARTICLE: Article = {
  id: 'news-realtime-test',
  slug: 'news-realtime-test',
  type: 'news',
  title: 'リアルタイム更新テスト記事',
  summary: 'Firestoreリアルタイム配信の検証用記事です。',
  content: '## テスト見出し\n\n本文です。',
  category: 'update',
  tags: ['リアルタイム', 'Firestore'],
  thumbnailUrl: '',
  thumbnailAlt: '',
  author: 'IDIO 運営チーム',
  publishedAt: '2026-12-11',
  updatedAt: '2026-12-11',
  pinned: false,
  status: 'published',
};

describe('Firebase Blueprint Validation & Dirty Dozen Defenses', () => {
  it('sanitizes poisoned document IDs to safe alphanumeric/hyphen/underscore pattern', () => {
    const safe = sanitizeId('bad$id with spaces/../../etc/passwd');
    assert.ok(BLUEPRINT_LIMITS.idPattern.test(safe));
    assert.ok(safe.length <= BLUEPRINT_LIMITS.idMaxLength);
  });

  it('rejects empty title or empty content before Firestore write', () => {
    const emptyTitle = validateAndSanitizeArticlePayload({ ...BASE_ARTICLE, title: '   ' }, 'uid-admin-1');
    assert.equal(emptyTitle.ok, false);

    const emptyContent = validateAndSanitizeArticlePayload({ ...BASE_ARTICLE, content: '' }, 'uid-admin-1');
    assert.equal(emptyContent.ok, false);
  });

  it('clamps oversized strings and unbounded tag arrays to blueprint limits', () => {
    const oversizedTags = Array.from({ length: 25 }, (_, i) => `tag-${i}`);
    const longTitle = 'あ'.repeat(400);
    const result = validateAndSanitizeArticlePayload(
      { ...BASE_ARTICLE, title: longTitle, tags: oversizedTags },
      'uid-admin-1',
    );
    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.payload.title.length, BLUEPRINT_LIMITS.titleMaxLength);
      assert.equal(result.payload.tags.length, BLUEPRINT_LIMITS.maxTags);
      assert.equal(result.payload.createdBy, 'uid-admin-1');
    }
  });

  it('strips any undeclared shadow fields from article payload', () => {
    const withGhost = { ...BASE_ARTICLE, isSuperVerified: true } as Article & { isSuperVerified: boolean };
    const result = validateAndSanitizeArticlePayload(withGhost, 'uid-admin-1');
    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal('isSuperVerified' in result.payload, false);
    }
  });

  it('normalizes malformed date strings to YYYY-MM-DD', () => {
    assert.equal(sanitizeDateString('2026-12-11'), '2026-12-11');
    assert.ok(BLUEPRINT_LIMITS.datePattern.test(sanitizeDateString('not-a-date')));
  });
});
