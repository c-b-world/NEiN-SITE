-- =============================================================================
-- NEiN Official Portal (AURORA NEXT) — Supabase Free Initialization SQL & RLS
-- Organization: IDIO
-- Policy: ZERO COST (Supabase Free Tier, Public Read Published Only, Admin RLS)
-- =============================================================================
-- IMPORTANT:
-- 1. In Supabase Dashboard -> Authentication -> Providers -> Email:
--    DISABLE "Allow new users to sign up" (manual admin creation only).
-- 2. Manually create your admin user in Authentication -> Users.
-- 3. Insert that user's UUID into public.admin_users:
--    INSERT INTO public.admin_users (user_id, email, role)
--    VALUES ('<AUTH_USER_UUID>', 'admin@example.com', 'super_admin');
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Admin Users Table (Never readable by anon/public)
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'super_admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Helper function to verify admin membership safely inside RLS policies
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = auth.uid()
  );
$$;

-- 2. Articles Table (News & Developer Blog)
CREATE TABLE IF NOT EXISTS public.articles (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL CHECK (type IN ('news', 'blog')),
  title TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL,
  category TEXT NOT NULL,
  tags TEXT[] NOT NULL DEFAULT '{}',
  thumbnail_url TEXT NOT NULL DEFAULT '',
  thumbnail_alt TEXT NOT NULL DEFAULT '',
  author TEXT NOT NULL DEFAULT 'IDIO',
  published_at DATE NOT NULL DEFAULT CURRENT_DATE,
  updated_at DATE NOT NULL DEFAULT CURRENT_DATE,
  pinned BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('published', 'draft', 'private')),
  translations JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_articles_type_status_date
  ON public.articles (type, status, pinned DESC, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_articles_slug ON public.articles (slug);
CREATE INDEX IF NOT EXISTS idx_articles_tags ON public.articles USING GIN (tags);

-- 3. Releases Table
CREATE TABLE IF NOT EXISTS public.releases (
  id TEXT PRIMARY KEY,
  version TEXT NOT NULL,
  release_date DATE NOT NULL DEFAULT CURRENT_DATE,
  title TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  added JSONB NOT NULL DEFAULT '[]'::jsonb,
  improved JSONB NOT NULL DEFAULT '[]'::jsonb,
  fixed JSONB NOT NULL DEFAULT '[]'::jsonb,
  known_issues JSONB NOT NULL DEFAULT '[]'::jsonb,
  important_notes JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('published', 'draft')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_releases_status_date
  ON public.releases (status, release_date DESC);

-- 4. Service Status Table
CREATE TABLE IF NOT EXISTS public.service_status (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  manual_status TEXT NOT NULL DEFAULT 'unknown'
    CHECK (manual_status IN ('operational', 'degraded', 'outage', 'maintenance', 'unknown')),
  manual_message TEXT NOT NULL DEFAULT '',
  probe_url TEXT,
  supports_auto_probe BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. FAQ Table
CREATE TABLE IF NOT EXISTS public.faq (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL CHECK (category IN ('faq', 'setup', 'notifications', 'map-generation', 'troubleshooting')),
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 1,
  updated_at DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE INDEX IF NOT EXISTS idx_faq_category_order ON public.faq (category, sort_order ASC);

-- 6. Policies Table
CREATE TABLE IF NOT EXISTS public.policies (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE CHECK (slug IN ('terms', 'privacy', 'security', 'disclaimer', 'license', 'external-services')),
  title TEXT NOT NULL,
  enacted_at TEXT NOT NULL DEFAULT '',
  effective_at TEXT NOT NULL DEFAULT '',
  revised_at TEXT NOT NULL DEFAULT '',
  version TEXT NOT NULL DEFAULT '1.0.0',
  migration_status TEXT NOT NULL DEFAULT 'pending-migration' CHECK (migration_status IN ('verified', 'pending-migration')),
  content TEXT NOT NULL,
  translations JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Site Settings Table (Public-safe configuration ONLY — never store secrets)
CREATE TABLE IF NOT EXISTS public.site_settings (
  id TEXT PRIMARY KEY DEFAULT 'default' CHECK (id = 'default'),
  config JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================================================
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.releases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faq ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- admin_users: Only authenticated user can view their own admin row; no public access, no client inserts
DROP POLICY IF EXISTS "admin_users_select_self" ON public.admin_users;
CREATE POLICY "admin_users_select_self"
  ON public.admin_users FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- articles: Public reads ONLY published articles; Admins have full CRUD
DROP POLICY IF EXISTS "articles_public_read_published" ON public.articles;
CREATE POLICY "articles_public_read_published"
  ON public.articles FOR SELECT
  TO anon, authenticated
  USING (status = 'published' OR public.is_admin());

DROP POLICY IF EXISTS "articles_admin_insert" ON public.articles;
CREATE POLICY "articles_admin_insert"
  ON public.articles FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "articles_admin_update" ON public.articles;
CREATE POLICY "articles_admin_update"
  ON public.articles FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "articles_admin_delete" ON public.articles;
CREATE POLICY "articles_admin_delete"
  ON public.articles FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- releases: Public reads ONLY published releases; Admins full CRUD
DROP POLICY IF EXISTS "releases_public_read_published" ON public.releases;
CREATE POLICY "releases_public_read_published"
  ON public.releases FOR SELECT
  TO anon, authenticated
  USING (status = 'published' OR public.is_admin());

DROP POLICY IF EXISTS "releases_admin_write" ON public.releases;
CREATE POLICY "releases_admin_write"
  ON public.releases FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- service_status: Public read, Admin write
DROP POLICY IF EXISTS "service_status_public_read" ON public.service_status;
CREATE POLICY "service_status_public_read"
  ON public.service_status FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "service_status_admin_write" ON public.service_status;
CREATE POLICY "service_status_admin_write"
  ON public.service_status FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- faq: Public read, Admin write
DROP POLICY IF EXISTS "faq_public_read" ON public.faq;
CREATE POLICY "faq_public_read"
  ON public.faq FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "faq_admin_write" ON public.faq;
CREATE POLICY "faq_admin_write"
  ON public.faq FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- policies: Public read, Admin write
DROP POLICY IF EXISTS "policies_public_read" ON public.policies;
CREATE POLICY "policies_public_read"
  ON public.policies FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "policies_admin_write" ON public.policies;
CREATE POLICY "policies_admin_write"
  ON public.policies FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- site_settings: Public read, Admin write
DROP POLICY IF EXISTS "site_settings_public_read" ON public.site_settings;
CREATE POLICY "site_settings_public_read"
  ON public.site_settings FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "site_settings_admin_write" ON public.site_settings;
CREATE POLICY "site_settings_admin_write"
  ON public.site_settings FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
