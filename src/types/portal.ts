export type SupportedLocale = 'ja' | 'en' | 'zh' | 'ko';

export type ArticleType = 'news' | 'blog';

export type NewsCategory =
  | 'important'
  | 'update'
  | 'maintenance'
  | 'incident'
  | 'service'
  | 'other';

export type BlogCategory =
  | 'engineering'
  | 'design'
  | 'accessibility'
  | 'operations'
  | 'release-note';

export type PublishStatus = 'published' | 'draft' | 'private';

export interface LocalizedArticleFields {
  title: string;
  summary: string;
  content: string;
}

export interface Article {
  id: string;
  slug: string;
  type: ArticleType;
  title: string;
  summary: string;
  content: string;
  category: NewsCategory | BlogCategory;
  tags: string[];
  thumbnailUrl: string;
  thumbnailAlt: string;
  author: string;
  publishedAt: string; // YYYY-MM-DD
  updatedAt: string; // YYYY-MM-DD
  pinned: boolean;
  status: PublishStatus;
  createdBy?: string;
  translations?: Partial<Record<Exclude<SupportedLocale, 'ja'>, LocalizedArticleFields>>;
}

export interface ReleaseNote {
  id: string;
  version: string;
  releaseDate: string; // YYYY-MM-DD
  title: string;
  summary: string;
  added: string[];
  improved: string[];
  fixed: string[];
  knownIssues: string[];
  importantNotes: string[];
  status: 'published' | 'draft';
  createdBy?: string;
}

export type ServiceHealth =
  | 'operational'
  | 'degraded'
  | 'outage'
  | 'maintenance'
  | 'unknown';

export interface ServiceComponentStatus {
  id: string;
  name: string;
  description: string;
  manualStatus: ServiceHealth;
  manualMessage: string;
  updatedAt: string;
  probeUrl: string | null; // null if cannot be auto-probed from browser
  supportsAutoProbe: boolean;
}

export type FaqCategory =
  | 'faq'
  | 'setup'
  | 'notifications'
  | 'map-generation'
  | 'troubleshooting';

export interface FaqItem {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
  order: number;
  updatedAt: string;
}

export type PolicySlug =
  | 'terms'
  | 'privacy'
  | 'security'
  | 'disclaimer'
  | 'license'
  | 'external-services';

export interface PolicyDocument {
  id: string;
  slug: PolicySlug;
  title: string;
  enactedAt: string;
  effectiveAt: string;
  revisedAt: string;
  version: string;
  migrationStatus: 'verified' | 'pending-migration';
  content: string;
  translations?: Partial<Record<Exclude<SupportedLocale, 'ja'>, { title: string; content: string }>>;
}

export interface RelatedLink {
  id: string;
  label: string;
  url: string;
  description: string;
  category: 'service' | 'official-agency' | 'repository';
}

export interface ContactChannels {
  generalUrl: string;
  generalEmail: string;
  bugReportUrl: string;
  securityReportUrl: string;
  securityEmail: string;
  note: string;
}

export interface MaintenanceNotice {
  enabled: boolean;
  message: string;
  scheduledAt: string;
  severity: 'info' | 'warning';
}

export interface SiteSettings {
  siteName: string;
  organizationName: string;
  catchphrase: string;
  serviceDescription: string;
  logoText: string;
  logoImageUrl: string;
  appLaunchUrl: string;
  footerCopyright: string;
  footerDisclaimer: string;
  contact: ContactChannels;
  relatedLinks: RelatedLink[];
  maintenanceNotice: MaintenanceNotice;
}

export interface PortalDataset {
  schemaVersion: string;
  exportedAt: string;
  articles: Article[];
  releases: ReleaseNote[];
  serviceStatuses: ServiceComponentStatus[];
  faqs: FaqItem[];
  policies: PolicyDocument[];
  siteSettings: SiteSettings;
}

export type ThemePreference = 'system' | 'light' | 'dark';

export interface AccessibilityPreferences {
  locale: SupportedLocale;
  theme: ThemePreference;
  highContrast: boolean;
  monochrome: boolean;
  fontScale: number; // 100 to 200
  reduceMotion: boolean;
  reduceGlass: boolean;
}

export type ConnectionMode =
  | 'firebase-realtime'
  | 'firebase-error'
  | 'static-local'
  | 'supabase-connected'
  | 'supabase-error';

export interface AdminSession {
  mode: ConnectionMode;
  authenticated: boolean;
  uid: string | null;
  email: string | null;
  displayName: string | null;
  accessToken: string | null;
  isAdminVerified: boolean;
  localOfflineOverride?: boolean;
}
