import type {
  Article,
  FaqItem,
  PolicyDocument,
  ReleaseNote,
  ServiceComponentStatus,
  SiteSettings,
} from '../types/portal';

// Verbatim blueprint constants synchronized with firebase-blueprint.json & firestore.rules
export const BLUEPRINT_LIMITS = {
  idPattern: /^[a-zA-Z0-9_-]+$/,
  datePattern: /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/,
  idMaxLength: 128,
  slugMaxLength: 160,
  titleMaxLength: 200,
  summaryMaxLength: 500,
  contentMaxLength: 60000,
  authorMaxLength: 120,
  urlMaxLength: 512,
  altMaxLength: 240,
  maxTags: 12,
  maxTagLength: 300,
  maxReleaseListItems: 30,
  releaseVersionMaxLength: 64,
  releaseSummaryMaxLength: 1000,
  faqQuestionMaxLength: 300,
  faqAnswerMaxLength: 6000,
  policyTitleMaxLength: 160,
  policyVersionMaxLength: 40,
  statusNameMaxLength: 140,
  statusDescMaxLength: 500,
  statusMessageMaxLength: 500,
  siteNameMaxLength: 120,
  catchphraseMaxLength: 240,
  descriptionMaxLength: 1000,
  logoTextMaxLength: 40,
  maintenanceMsgMaxLength: 300,
  maxRelatedLinks: 20,
} as const;

export const ALLOWED_ARTICLE_CATEGORIES = new Set<string>([
  'important',
  'update',
  'maintenance',
  'incident',
  'service',
  'other',
  'engineering',
  'design',
  'accessibility',
  'operations',
  'release-note',
]);

export function sanitizeId(raw: string, fallbackPrefix = 'item'): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, BLUEPRINT_LIMITS.idMaxLength);
  if (cleaned.length > 0 && BLUEPRINT_LIMITS.idPattern.test(cleaned)) {
    return cleaned;
  }
  return `${fallbackPrefix}-${Date.now()}`;
}

export function sanitizeDateString(raw: string): string {
  const trimmed = raw.trim().slice(0, 10);
  if (BLUEPRINT_LIMITS.datePattern.test(trimmed)) {
    return trimmed;
  }
  return new Date().toISOString().slice(0, 10);
}

export function clampString(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().slice(0, maxLen);
}

export function clampStringList(arr: unknown, maxItems: number, maxItemLen = 300): string[] {
  if (!Array.isArray(arr)) return [];
  return arr
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim().slice(0, maxItemLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

export interface SanitizedArticlePayload {
  id: string;
  slug: string;
  type: 'news' | 'blog';
  title: string;
  summary: string;
  content: string;
  category: string;
  tags: string[];
  thumbnailUrl: string;
  thumbnailAlt: string;
  author: string;
  publishedAt: string;
  updatedAt: string;
  pinned: boolean;
  status: 'published' | 'draft' | 'private';
  createdBy: string;
}

export function validateAndSanitizeArticlePayload(
  article: Article,
  actorUid: string,
): { ok: true; payload: SanitizedArticlePayload } | { ok: false; error: string } {
  const id = sanitizeId(article.id, article.type);
  const slug = sanitizeId(article.slug || id, article.type).slice(0, BLUEPRINT_LIMITS.slugMaxLength);
  const title = clampString(article.title, BLUEPRINT_LIMITS.titleMaxLength);
  const content = typeof article.content === 'string' ? article.content.slice(0, BLUEPRINT_LIMITS.contentMaxLength) : '';

  if (!title) {
    return { ok: false, error: '記事タイトルは必須です（200文字以内）。' };
  }
  if (!content.trim()) {
    return { ok: false, error: '記事本文は必須です（60,000文字以内）。' };
  }
  if (!ALLOWED_ARTICLE_CATEGORIES.has(article.category)) {
    return { ok: false, error: '無効なカテゴリが指定されています。' };
  }
  const createdBy = clampString(article.createdBy || actorUid, BLUEPRINT_LIMITS.idMaxLength);
  if (!createdBy) {
    return { ok: false, error: '作成者UIDを確認できません。サインイン状態を確認してください。' };
  }

  return {
    ok: true,
    payload: {
      id,
      slug,
      type: article.type === 'blog' ? 'blog' : 'news',
      title,
      summary: clampString(article.summary, BLUEPRINT_LIMITS.summaryMaxLength),
      content,
      category: article.category,
      tags: clampStringList(article.tags, BLUEPRINT_LIMITS.maxTags, BLUEPRINT_LIMITS.maxTagLength),
      thumbnailUrl: clampString(article.thumbnailUrl, BLUEPRINT_LIMITS.urlMaxLength),
      thumbnailAlt: clampString(article.thumbnailAlt, BLUEPRINT_LIMITS.altMaxLength),
      author: clampString(article.author, BLUEPRINT_LIMITS.authorMaxLength) || 'IDIO 運営チーム',
      publishedAt: sanitizeDateString(article.publishedAt),
      updatedAt: sanitizeDateString(article.updatedAt),
      pinned: Boolean(article.pinned),
      status:
        article.status === 'published' || article.status === 'private'
          ? article.status
          : 'draft',
      createdBy,
    },
  };
}

export function sanitizeReleasePayload(release: ReleaseNote, actorUid: string) {
  const id = sanitizeId(release.id, 'rel');
  return {
    id,
    version: clampString(release.version, BLUEPRINT_LIMITS.releaseVersionMaxLength) || 'v0.0.0',
    releaseDate: sanitizeDateString(release.releaseDate),
    title: clampString(release.title, BLUEPRINT_LIMITS.titleMaxLength) || '無題のアップデート',
    summary: clampString(release.summary, BLUEPRINT_LIMITS.releaseSummaryMaxLength),
    added: clampStringList(release.added, BLUEPRINT_LIMITS.maxReleaseListItems),
    improved: clampStringList(release.improved, BLUEPRINT_LIMITS.maxReleaseListItems),
    fixed: clampStringList(release.fixed, BLUEPRINT_LIMITS.maxReleaseListItems),
    knownIssues: clampStringList(release.knownIssues, BLUEPRINT_LIMITS.maxReleaseListItems),
    importantNotes: clampStringList(release.importantNotes, BLUEPRINT_LIMITS.maxReleaseListItems),
    status: release.status === 'draft' ? ('draft' as const) : ('published' as const),
    createdBy: clampString(release.createdBy || actorUid, BLUEPRINT_LIMITS.idMaxLength),
  };
}

export function sanitizeServiceStatusPayload(status: ServiceComponentStatus) {
  const id = sanitizeId(status.id, 'status');
  return {
    id,
    name: clampString(status.name, BLUEPRINT_LIMITS.statusNameMaxLength) || 'Component',
    description: clampString(status.description, BLUEPRINT_LIMITS.statusDescMaxLength),
    manualStatus: status.manualStatus,
    manualMessage: clampString(status.manualMessage, BLUEPRINT_LIMITS.statusMessageMaxLength),
    updatedAt: clampString(status.updatedAt, 64) || new Date().toISOString(),
    probeUrl: clampString(status.probeUrl || '', BLUEPRINT_LIMITS.urlMaxLength),
    supportsAutoProbe: Boolean(status.supportsAutoProbe),
    isPublic: true,
  };
}

export function sanitizeFaqPayload(faq: FaqItem) {
  const id = sanitizeId(faq.id, 'faq');
  return {
    id,
    category: faq.category,
    question: clampString(faq.question, BLUEPRINT_LIMITS.faqQuestionMaxLength) || '質問',
    answer: clampString(faq.answer, BLUEPRINT_LIMITS.faqAnswerMaxLength) || '回答',
    order: Math.max(0, Math.min(10000, Number.isFinite(faq.order) ? Math.floor(faq.order) : 1)),
    updatedAt: sanitizeDateString(faq.updatedAt),
    isPublic: true,
  };
}

export function sanitizePolicyPayload(policy: PolicyDocument) {
  const id = sanitizeId(policy.id, 'policy');
  return {
    id,
    slug: policy.slug,
    title: clampString(policy.title, BLUEPRINT_LIMITS.policyTitleMaxLength) || 'ポリシー',
    enactedAt: clampString(policy.enactedAt, 40),
    effectiveAt: clampString(policy.effectiveAt, 40),
    revisedAt: clampString(policy.revisedAt, 40),
    version: clampString(policy.version, BLUEPRINT_LIMITS.policyVersionMaxLength) || '1.0',
    migrationStatus: policy.migrationStatus === 'verified' ? ('verified' as const) : ('pending-migration' as const),
    content: typeof policy.content === 'string' ? policy.content.slice(0, BLUEPRINT_LIMITS.contentMaxLength) : '',
    isPublic: true,
  };
}

export function sanitizeSiteSettingsPayload(settings: SiteSettings) {
  return {
    siteName: clampString(settings.siteName, BLUEPRINT_LIMITS.siteNameMaxLength) || 'NEiN Official Portal',
    organizationName: clampString(settings.organizationName, BLUEPRINT_LIMITS.siteNameMaxLength) || 'IDIO',
    catchphrase: clampString(settings.catchphrase, BLUEPRINT_LIMITS.catchphraseMaxLength),
    serviceDescription: clampString(settings.serviceDescription, BLUEPRINT_LIMITS.descriptionMaxLength),
    logoText: clampString(settings.logoText, BLUEPRINT_LIMITS.logoTextMaxLength) || 'NEiN',
    logoImageUrl: clampString(settings.logoImageUrl, BLUEPRINT_LIMITS.urlMaxLength),
    appLaunchUrl: clampString(settings.appLaunchUrl, BLUEPRINT_LIMITS.urlMaxLength) || 'https://c-b-world.github.io/NEiN/',
    footerCopyright: clampString(settings.footerCopyright, 200),
    footerDisclaimer: clampString(settings.footerDisclaimer, 1000),
    contact: {
      generalUrl: clampString(settings.contact.generalUrl, BLUEPRINT_LIMITS.urlMaxLength),
      generalEmail: clampString(settings.contact.generalEmail, 254),
      bugReportUrl: clampString(settings.contact.bugReportUrl, BLUEPRINT_LIMITS.urlMaxLength),
      securityReportUrl: clampString(settings.contact.securityReportUrl, BLUEPRINT_LIMITS.urlMaxLength),
      securityEmail: clampString(settings.contact.securityEmail, 254),
      note: clampString(settings.contact.note, 500),
    },
    relatedLinks: (settings.relatedLinks || []).slice(0, BLUEPRINT_LIMITS.maxRelatedLinks).map((l) => ({
      id: sanitizeId(l.id, 'link'),
      label: clampString(l.label, 120),
      url: clampString(l.url, BLUEPRINT_LIMITS.urlMaxLength),
      description: clampString(l.description, 300),
      category: l.category,
    })),
    maintenanceNotice: {
      enabled: Boolean(settings.maintenanceNotice.enabled),
      message: clampString(settings.maintenanceNotice.message, BLUEPRINT_LIMITS.maintenanceMsgMaxLength),
      scheduledAt: clampString(settings.maintenanceNotice.scheduledAt, 100),
      severity: settings.maintenanceNotice.severity === 'warning' ? ('warning' as const) : ('info' as const),
    },
    isPublic: true,
  };
}
