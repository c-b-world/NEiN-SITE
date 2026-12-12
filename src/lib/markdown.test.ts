import test from 'node:test';
import assert from 'node:assert/strict';
import {
  estimateReadingTimeMinutes,
  parseInlineMarkdown,
  parseMarkdown,
  sanitizeUrl,
} from './markdown';

test('sanitizeUrl blocks dangerous XSS schemes and protocol-relative URLs', () => {
  assert.equal(sanitizeUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeUrl('JAVASCRIPT:void(0)'), null);
  assert.equal(sanitizeUrl('data:text/html,<script>alert(1)</script>'), null);
  assert.equal(sanitizeUrl('vbscript:msgbox(1)'), null);
  assert.equal(sanitizeUrl('//evil.example/script.js'), null);
  assert.equal(sanitizeUrl('https://c-b-world.github.io/NEiN/'), 'https://c-b-world.github.io/NEiN/');
  assert.equal(sanitizeUrl('mailto:info@example.org'), 'mailto:info@example.org');
  assert.equal(sanitizeUrl('/src/assets/images/test.jpg', true), '/src/assets/images/test.jpg');
});

test('parseInlineMarkdown strips unsafe link hrefs while preserving safe links and inline formatting', () => {
  const unsafe = parseInlineMarkdown('[click me](javascript:alert(1)) and **bold**');
  assert.equal(unsafe[0].type, 'text');
  assert.equal((unsafe[0] as { type: 'text'; value: string }).value, 'click me');
  assert.equal(unsafe[2].type, 'strong');

  const safe = parseInlineMarkdown('[NEiN](https://c-b-world.github.io/NEiN/)');
  assert.equal(safe[0].type, 'link');
  assert.equal((safe[0] as { type: 'link'; href: string }).href, 'https://c-b-world.github.io/NEiN/');
});

test('parseMarkdown extracts unique ToC headings, tables, lists, and treats raw HTML as plain text', () => {
  const md = `## 概要
<script>alert('xss')</script>

### 詳細
- 項目1
- 項目2

| 列A | 列B |
| --- | --- |
| 値1 | 値2 |

## 概要`;

  const { blocks, toc } = parseMarkdown(md);
  assert.equal(toc.length, 3);
  assert.equal(toc[0].id, '概要');
  assert.equal(toc[1].level, 3);
  assert.equal(toc[2].id, '概要-2');

  const tableBlock = blocks.find((b) => b.type === 'table');
  assert.ok(tableBlock);
  assert.equal(tableBlock.headers.length, 2);
  assert.equal(tableBlock.rows.length, 1);
});

test('estimateReadingTimeMinutes computes at least 1 minute for Japanese and English text', () => {
  assert.equal(estimateReadingTimeMinutes('短い文章'), 1);
  assert.equal(estimateReadingTimeMinutes('あ'.repeat(950)), 3);
});
