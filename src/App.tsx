import { Suspense, lazy, useEffect, useState } from 'react';
import { SITE_CONFIG } from './config/site';
import { LandingPage } from './pages/LandingPage';

const AdminDashboard = lazy(() =>
  import('./pages/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);

// Lazy-load the invitation so the landing page does not download
// Three.js, Firebase, or the envelope scene.
const ClientFollowPage = lazy(() =>
  import('./pages/ClientFollowPage').then((m) => ({ default: m.ClientFollowPage }))
);
const InvitationPage = lazy(() =>
  import('./pages/InvitationPage').then((m) => ({ default: m.InvitationPage }))
);

type Route =
  | { kind: 'landing' }
  | { kind: 'admin' }
  | { kind: 'invite'; slug: string }
  | { kind: 'follow'; slug: string };

function parseRoute(pathname: string): Route {
  const clean = pathname.replace(/\/+$/, '') || '/';

  if (clean === '/') {
    return { kind: 'landing' };
  }
  if (clean === '/admin' || clean.startsWith('/admin/')) {
    return { kind: 'admin' };
  }
  if (clean === '/demo') {
    return { kind: 'invite', slug: SITE_CONFIG.demoSlug };
  }
  if (clean.startsWith('/follow/')) {
    const slug = decodeURIComponent(clean.slice(8)).split('/')[0];
    if (slug) return { kind: 'follow', slug };
  }
  if (clean.startsWith('/i/')) {
    const slug = decodeURIComponent(clean.slice(3)).split('/')[0];
    if (slug) return { kind: 'invite', slug };
  }

  return { kind: 'landing' };
}

function RouteFallback({ label }: { label: string }) {
  return (
    <div
      style={{
        minHeight: '100dvh',
        backgroundColor: 'var(--ivory)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
        textAlign: 'center',
      }}
      role="status"
      aria-live="polite"
    >
      <p className="font-arabic" style={{ fontSize: '1.15rem', color: 'var(--brown-muted)' }}>
        {label}
      </p>
    </div>
  );
}

export function App() {
  const [route, setRoute] = useState<Route>(() => parseRoute(window.location.pathname));

  useEffect(() => {
    const onPop = () => setRoute(parseRoute(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    if (route.kind === 'landing') {
      document.documentElement.lang = 'ar';
      document.documentElement.dir = 'rtl';
      document.title = 'da3oa | دعوات زفاف رقمية فاخرة';
    } else if (route.kind === 'admin') {
      document.documentElement.lang = 'ar';
      document.documentElement.dir = 'rtl';
      document.title = 'da3oa Studio — Admin';
    }
    // InvitationPage owns lang/dir/title once the invitation data loads.
  }, [route.kind]);

  if (route.kind === 'landing') {
    return <LandingPage />;
  }

  if (route.kind === 'admin') {
    return (
      <Suspense fallback={<RouteFallback label="جارٍ تحميل الاستوديو..." />}>
        <AdminDashboard />
      </Suspense>
    );
  }

  if (route.kind === 'follow') {
    return (
      <Suspense fallback={<RouteFallback label="جارٍ تحميل الردود..." />}>
        <ClientFollowPage slug={route.slug} />
      </Suspense>
    );
  }
  return (
    <Suspense fallback={<RouteFallback label="جارٍ تجهيز الدعوة..." />}>
      <InvitationPage slug={route.slug} />
    </Suspense>
  );
}

export default App;
