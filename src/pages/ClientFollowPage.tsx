import { useEffect, useState } from 'react';
import type { RsvpEntry } from '../types/invitation';
import { downloadRsvpCsv } from '../utils/rsvpCsv';

export function ClientFollowPage({ slug }: { slug: string }) {
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading');
  const [message, setMessage] = useState('');
  const [couple, setCouple] = useState('');
  const [rsvps, setRsvps] = useState<RsvpEntry[]>([]);

  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get('token') || '';
    // Remove token from visible URL/history after reading it.
    window.history.replaceState(null, '', window.location.pathname);
    fetch(`/api/client-rsvps?slug=${encodeURIComponent(slug)}&token=${encodeURIComponent(token)}`)
      .then(async (r) => {
        const data = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(data.error || 'تعذر تحميل الردود');
        setCouple(`${data.couple?.groomAr || ''} و ${data.couple?.brideAr || ''}`);
        setRsvps(data.rsvps || []);
        setState('ok');
      })
      .catch((e) => { setMessage(e instanceof Error ? e.message : 'تعذر تحميل الردود'); setState('error'); });
  }, [slug]);

  const attending = rsvps.filter((r) => r.attending);
  const guests = attending.reduce((sum, r) => sum + (r.guests || 1), 0);
  return (
    <main dir="rtl" style={{ minHeight: '100dvh', background: 'var(--ivory)', color: 'var(--brown)', padding: '2rem 1.25rem' }}>
      <div style={{ maxWidth: 760, margin: '0 auto' }}>
        <p className="font-micro" dir="ltr" style={{ color: 'var(--gold-deep)' }}>da3oa</p>
        <h1 className="font-arabic" style={{ fontWeight: 400 }}>متابعة تأكيد الحضور {couple && `— ${couple}`}</h1>
        {state === 'loading' && <p className="font-arabic">جارٍ تحميل الردود...</p>}
        {state === 'error' && <p className="font-arabic" style={{ color: '#9E3A3A' }}>{message}. تأكدوا إن الرابط كامل أو كلمونا على واتساب.</p>}
        {state === 'ok' && (
          <>
            <p className="font-arabic">{attending.length} رد بالحضور ({guests} ضيف) • {rsvps.length - attending.length} اعتذار</p>
            <button type="button" className="btn-luxury" disabled={!rsvps.length} onClick={() => downloadRsvpCsv(slug, rsvps)}>تصدير CSV</button>
            <div style={{ display: 'grid', gap: '.75rem', marginTop: '1.5rem' }}>
              {rsvps.map((r) => (
                <article key={r.id} style={{ padding: '1rem', border: '1px solid rgba(198,167,105,.35)', background: 'var(--surface-card)' }}>
                  <strong>{r.name}</strong> — {r.attending ? `سيحضر (${r.guests})` : 'اعتذر'}
                  {r.note && <p style={{ margin: '.4rem 0 0', color: 'var(--brown-soft)' }}>{r.note}</p>}
                </article>
              ))}
              {!rsvps.length && <p className="font-arabic">لسه مفيش ردود.</p>}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
