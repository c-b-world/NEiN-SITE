import React, { Suspense, lazy, useEffect } from 'react';
import { AccessibilityProvider, useAccessibility } from './context/AccessibilityContext';
import { PortalProvider, usePortal } from './context/PortalContext';
import { useHashRouter } from './lib/router';
import { PortalLayout } from './components/PortalLayout';
import { HomePage } from './pages/HomePage';
import { OverviewPage } from './pages/OverviewPage';
import { FeaturesPage } from './pages/FeaturesPage';
import { DesignLabPage } from './pages/DesignLabPage';
import { NewsPage } from './pages/NewsPage';
import { BlogPage } from './pages/BlogPage';
import { ReleasesPage } from './pages/ReleasesPage';
import { StatusPage } from './pages/StatusPage';
import { HelpPage } from './pages/HelpPage';
import { PoliciesPage } from './pages/PoliciesPage';
import { ContactPage } from './pages/ContactPage';
import { AboutPage } from './pages/AboutPage';
import { ErrorBoundary } from './components/ErrorBoundary';

const AdminConsolePage = lazy(() =>
  import('./admin/AdminConsolePage').then((m) => ({ default: m.AdminConsolePage })),
);

function PortalRouter() {
  const { path, segments, navigate } = useHashRouter();
  const { dataset } = usePortal();
  const { t } = useAccessibility();

  const rootSegment = segments[0] || '';
  const subSegment = segments[1];

  // Dynamic document title per route for SEO & browser tabs
  useEffect(() => {
    const baseName = dataset.siteSettings.siteName || 'NEiN Official Portal';
    const titleMap: Record<string, string> = {
      '': `${baseName} — 防災情報サービスの公式情報ポータル`,
      overview: `${t.nav.overview} | ${baseName}`,
      features: `${t.nav.features} | ${baseName}`,
      design: `UI・デザイン体験 | ${baseName}`,
      news: `${t.nav.news} | ${baseName}`,
      blog: `${t.nav.blog} | ${baseName}`,
      releases: `${t.nav.releases} | ${baseName}`,
      status: `${t.nav.status} | ${baseName}`,
      help: `${t.nav.help} | ${baseName}`,
      policies: `${t.nav.policies} | ${baseName}`,
      contact: `${t.nav.contact} | ${baseName}`,
      about: `${t.nav.about} | ${baseName}`,
      admin: `NEiN Content Manager | ${baseName}`,
    };
    document.title = titleMap[rootSegment] || baseName;
  }, [dataset.siteSettings.siteName, rootSegment, t.nav]);

  // Dedicated Admin Shell (separate UI from Public Portal, lazy-loaded)
  if (rootSegment === 'admin') {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#F3F5F9] dark:bg-[#080C15] flex items-center justify-center p-6">
            <div className="w-full max-w-md space-y-3" aria-busy="true">
              <div className="h-6 w-48 rounded-lg bg-slate-200 dark:bg-slate-800 animate-pulse" />
              <div className="h-24 w-full rounded-xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
            </div>
          </div>
        }
      >
        <AdminConsolePage navigate={navigate} />
      </Suspense>
    );
  }

  let content: React.ReactNode;
  switch (rootSegment) {
    case '':
      content = <HomePage navigate={navigate} />;
      break;
    case 'overview':
      content = <OverviewPage navigate={navigate} />;
      break;
    case 'features':
      content = <FeaturesPage navigate={navigate} />;
      break;
    case 'design':
      content = <DesignLabPage />;
      break;
    case 'news':
      content = <NewsPage slug={subSegment} navigate={navigate} />;
      break;
    case 'blog':
      content = <BlogPage slug={subSegment} navigate={navigate} />;
      break;
    case 'releases':
      content = <ReleasesPage />;
      break;
    case 'status':
      content = <StatusPage />;
      break;
    case 'help':
      content = <HelpPage navigate={navigate} />;
      break;
    case 'policies':
      content = <PoliciesPage slug={subSegment} navigate={navigate} />;
      break;
    case 'contact':
      content = <ContactPage />;
      break;
    case 'about':
      content = <AboutPage navigate={navigate} />;
      break;
    default:
      content = (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center space-y-4">
          <div className="font-mono text-xs text-slate-400">404</div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">
            お探しのページが見つかりませんでした
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            URLが変更されたか、存在しないルートが指定されています。
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#0F52BA] dark:bg-[#0284C7]"
          >
            ホームへ戻る
          </button>
        </div>
      );
  }

  return (
    <PortalLayout currentPath={path} navigate={navigate}>
      {content}
    </PortalLayout>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AccessibilityProvider>
        <PortalProvider>
          <PortalRouter />
        </PortalProvider>
      </AccessibilityProvider>
    </ErrorBoundary>
  );
}
