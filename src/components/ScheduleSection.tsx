import type { InvitationConfig, InvitationLang } from '../types/invitation';

export function ScheduleSection({ invitation, lang }: { invitation: InvitationConfig; lang: InvitationLang }) {
  const items = (invitation.schedule || []).filter((i) => i.titleAr || i.titleEn);
  if (!items.length) return null;
  const ar = lang === 'ar';
  return (
    <section dir={ar ? 'rtl' : 'ltr'} style={{ padding: 'clamp(4rem,9vh,7rem) 1.5rem', background: 'var(--ivory-deep)', borderTop: '1px solid rgba(198,167,105,.22)' }}>
      <div className="reveal-item" style={{ maxWidth: 680, margin: '0 auto', textAlign: 'center' }}>
        <h2 className={ar ? 'font-arabic' : 'font-editorial'} style={{ fontWeight: 400, fontSize: 'clamp(1.9rem,4.8vw,2.9rem)', margin: '0 0 2rem' }}>
          {ar ? 'برنامج اليوم' : 'The Day’s Programme'}
        </h2>
        <div style={{ display: 'grid', gap: '1rem', textAlign: ar ? 'right' : 'left' }}>
          {items.map((item, idx) => (
            <article key={idx} style={{ display: 'grid', gridTemplateColumns: '110px 1fr', gap: '1rem', padding: '1rem 1.2rem', border: '1px solid rgba(198,167,105,.35)', background: 'var(--surface-card)' }}>
              <strong className={ar ? 'font-arabic' : 'font-editorial'} style={{ color: 'var(--gold-deep)' }}>{ar ? item.timeAr || item.timeEn : item.timeEn || item.timeAr}</strong>
              <div>
                <h3 className={ar ? 'font-arabic' : 'font-editorial'} style={{ margin: 0, fontWeight: 500 }}>{ar ? item.titleAr || item.titleEn : item.titleEn || item.titleAr}</h3>
                {(item.placeAr || item.placeEn) && <p style={{ margin: '.3rem 0 0', color: 'var(--brown-soft)' }}>{ar ? item.placeAr || item.placeEn : item.placeEn || item.placeAr}</p>}
                {item.mapsUrl && <a href={item.mapsUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--gold-deep)' }}>{ar ? 'افتح الخريطة' : 'Open map'}</a>}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
