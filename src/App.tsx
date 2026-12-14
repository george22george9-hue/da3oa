import { Suspense, lazy, useEffect, useState } from 'react';
import { InvitationPage } from './pages/InvitationPage';

const AdminDashboard = lazy(() =>
  import('./pages/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);

function parseRoute(pathname: string): { kind: 'admin' } | { kind: 'invite'; slug: string } {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/admin' || clean.startsWith('/admin/')) {
    return { kind: 'admin' };
  }
  if (clean.startsWith('/i/')) {
    const slug = decodeURIComponent(clean.slice(3)).split('/')[0];
    if (slug) return { kind: 'invite', slug };
  }
  return { kind: 'invite', slug: 'ahmed-menna' };
}

export function App() {
  const [route, setRoute] = useState(() => parseRoute(window.location.pathname));

  useEffect(() => {
    const onPop = () => setRoute(parseRoute(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  if (route.kind === 'admin') {
    return (
      <Suspense
        fallback={
          <div
            style={{
              minHeight: '100dvh',
              backgroundColor: 'var(--ivory)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <p className="font-micro" style={{ fontSize: '0.7rem', color: 'var(--brown-muted)' }}>
              Loading Studio...
            </p>
          </div>
        }
      >
        <AdminDashboard />
      </Suspense>
    );
  }

  return <InvitationPage slug={route.slug} />;
}

export default App;
