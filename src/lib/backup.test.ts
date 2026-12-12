import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildArticlesBackup,
  buildPublicPortalBundle,
  buildSiteSettingsBackup,
  stripSensitiveKeys,
  validateArticlesImport,
  validateImageFile,
  validateImageUrl,
  validateSiteSettingsImport,
} from './backup';
import { SEED_PORTAL_DATA } from '../data/seedData';

test('stripSensitiveKeys removes secrets, tokens, and service_role keys recursively', () => {
  const dirty = {
    siteName: 'NEiN',
    api_key: 'sk-12345',
    nested: {
      service_role: 'secret',
      passwordHash: 'abc',
      safeField: 'ok',
    },
  };
  const clean = stripSensitiveKeys(dirty) as Record<string, unknown>;
  assert.equal(clean.siteName, 'NEiN');
  assert.equal('api_key' in clean, false);
  const nested = clean.nested as Record<string, unknown>;
  assert.equal('service_role' in nested, false);
  assert.equal('passwordHash' in nested, false);
  assert.equal(nested.safeField, 'ok');
});

test('buildPublicPortalBundle excludes draft and private articles', () => {
  const bundle = buildPublicPortalBundle(SEED_PORTAL_DATA);
  assert.equal(bundle.articles.some((a) => a.status !== 'published'), false);
  assert.ok(bundle.articles.length > 0);
});

test('articles backup export and import validation round-trip cleanly and reject invalid payloads', () => {
  const exported = buildArticlesBackup(SEED_PORTAL_DATA.articles);
  const res = validateArticlesImport(JSON.stringify(exported));
  assert.equal(res.ok, true);
  assert.equal(res.data?.length, SEED_PORTAL_DATA.articles.length);

  const invalidJson = validateArticlesImport('{ broken');
  assert.equal(invalidJson.ok, false);

  const xssArticle = {
    schemaVersion: '1.0.0',
    articles: [
      {
        ...SEED_PORTAL_DATA.articles[0],
        thumbnailUrl: 'javascript:alert(1)',
      },
    ],
  };
  const xssRes = validateArticlesImport(JSON.stringify(xssArticle));
  assert.equal(xssRes.ok, false);
});

test('site settings export and import validation round-trip and reject invalid URLs', () => {
  const exported = buildSiteSettingsBackup(SEED_PORTAL_DATA.siteSettings);
  const valid = validateSiteSettingsImport(JSON.stringify(exported));
  assert.equal(valid.ok, true);

  const badUrl = validateSiteSettingsImport(
    JSON.stringify({
      schemaVersion: '1.0.0',
      siteSettings: { ...SEED_PORTAL_DATA.siteSettings, appLaunchUrl: 'javascript:alert(1)' },
    }),
  );
  assert.equal(badUrl.ok, false);
});

test('image URL and file validators enforce format and 2MB size limits', () => {
  assert.equal(validateImageUrl('https://example.com/photo.webp').valid, true);
  assert.equal(validateImageUrl('javascript:alert(1)').valid, false);
  assert.equal(validateImageUrl('https://example.com/file.exe').valid, false);

  assert.equal(validateImageFile({ size: 500_000, type: 'image/png', name: 'a.png' }).valid, true);
  assert.equal(validateImageFile({ size: 3_000_000, type: 'image/png', name: 'big.png' }).valid, false);
  assert.equal(validateImageFile({ size: 1000, type: 'application/pdf', name: 'doc.pdf' }).valid, false);
});
