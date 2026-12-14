import { useState } from 'react';
import { THEME_PRESETS } from '../i18n/adminTranslations';
import type { InvitationConfig, InvitationLang, SealTone } from '../types/invitation';

const SEAL_BG: Record<SealTone, string> = {
  'champagne-gold': 'radial-gradient(circle at 35% 35%, #DFC388, #9E7C3C)',
  'muted-burgundy': 'radial-gradient(circle at 35% 35%, #9E535A, #582228)',
  'emerald-sage': 'radial-gradient(circle at 35% 35%, #6F8A75, #344B3A)',
};

export function AdminDesignPreview({
  draft,
  title,
}: {
  draft: InvitationConfig;
  title: string;
}) {
  const [previewLang, setPreviewLang] = useState<InvitationLang>(draft.defaultLang || 'ar');
  const theme = THEME_PRESETS.find((p) => p.id === (draft.theme || 'ivory-gold')) || THEME_PRESETS[0];
  const layout = draft.layout || 'editorial-classic';
  const sealBg = SEAL_BG[draft.sealTone || 'champagne-gold'];

  const groom =
    previewLang === 'ar'
      ? draft.groomAr.trim() || 'أحمد'
      : (draft.groomEn.trim() || 'AHMED').toUpperCase();
  const bride =
    previewLang === 'ar'
      ? draft.brideAr.trim() || 'منة'
      : (draft.brideEn.trim() || 'MENNA').toUpperCase();
  const monogram =
    draft.monogram.trim() ||
    `${(draft.groomEn[0] || 'A').toUpperCase()} & ${(draft.brideEn[0] || 'M').toUpperCase()}`;

  const dateObj = new Date(draft.eventDateIso);
  const dateText = Number.isNaN(dateObj.getTime())
    ? '12 Dec 2026'
    : dateObj.toLocaleDateString(previewLang === 'ar' ? 'ar-EG' : 'en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });

  return (
    <div
      style={{
        position: 'sticky',
        top: 0,
        border: '1px solid rgba(198, 167, 105, 0.35)',
        backgroundColor: '#FFFDF9',
        padding: '1rem',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '0.75rem',
        }}
      >
        <span className="font-arabic" style={{ fontSize: '0.95rem', color: 'var(--brown-muted)' }}>
          {title}
        </span>
        <button
          type="button"
          onClick={() => setPreviewLang((l) => (l === 'ar' ? 'en' : 'ar'))}
          style={{
            padding: '0.2rem 0.65rem',
            borderRadius: '999px',
            border: '1px solid rgba(198, 167, 105, 0.5)',
            background: 'var(--ivory)',
            color: 'var(--brown)',
            fontSize: '0.78rem',
            cursor: 'pointer',
          }}
        >
          {previewLang === 'ar' ? 'EN' : 'عربي'}
        </button>
      </div>

      {/* Live Miniature Invitation Card + Envelope Seal */}
      <div
        dir={previewLang === 'ar' ? 'rtl' : 'ltr'}
        style={{
          backgroundColor: theme.bg,
          color: theme.ink,
          padding: '1.75rem 1.2rem 1.5rem',
          position: 'relative',
          overflow: 'hidden',
          textAlign: 'center',
          border: `1px solid ${theme.accent}`,
          minHeight: 370,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'background-color 0.35s ease, color 0.35s ease',
        }}
      >
        {/* Layout Visual Frame */}
        {layout === 'royal-arch' ? (
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 12,
              border: `1px solid ${theme.accent}`,
              opacity: 0.55,
              borderRadius: '999px 999px 10px 10px',
              pointerEvents: 'none',
            }}
          />
        ) : layout === 'modern-split' ? (
          <div
            aria-hidden="true"
            className="font-editorial"
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '7.5rem',
              color: theme.accent,
              opacity: 0.08,
              pointerEvents: 'none',
            }}
          >
            {monogram}
          </div>
        ) : (
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 10,
              border: `1px solid ${theme.accent}`,
              opacity: 0.36,
              pointerEvents: 'none',
            }}
          />
        )}

        {/* Miniature 3D Wax Seal Badge */}
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: '50%',
            background: sealBg,
            color: '#FAF7F2',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '0.68rem',
            letterSpacing: '0.06em',
            boxShadow: '0 6px 14px rgba(0,0,0,0.22)',
            marginBottom: '0.85rem',
            position: 'relative',
            zIndex: 1,
          }}
        >
          {monogram}
        </div>

        {/* Optional Couple Portrait Preview */}
        {draft.couplePhotoUrl && (
          <div
            style={{
              width: 72,
              height: 88,
              padding: 3,
              borderRadius: '999px 999px 8px 8px',
              border: `1px solid ${theme.accent}`,
              marginBottom: '0.7rem',
              position: 'relative',
              zIndex: 1,
            }}
          >
            <img
              src={draft.couplePhotoUrl}
              alt="Couple preview"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                borderRadius: '999px 999px 6px 6px',
                display: 'block',
              }}
            />
          </div>
        )}

        <div style={{ position: 'relative', zIndex: 1 }}>
          <p
            className={previewLang === 'ar' ? 'font-arabic' : 'font-editorial'}
            style={{
              margin: 0,
              fontSize: '1.85rem',
              lineHeight: 1.05,
            }}
          >
            {groom}
          </p>
          <p
            style={{
              margin: '0.15rem 0',
              fontSize: '1.15rem',
              color: theme.accent,
              fontStyle: previewLang === 'ar' ? 'normal' : 'italic',
            }}
          >
            {previewLang === 'ar' ? 'و' : '&'}
          </p>
          <p
            className={previewLang === 'ar' ? 'font-arabic' : 'font-editorial'}
            style={{
              margin: '0 0 0.75rem',
              fontSize: '1.85rem',
              lineHeight: 1.05,
            }}
          >
            {bride}
          </p>

          <div
            style={{
              width: 64,
              height: 1,
              backgroundColor: theme.accent,
              opacity: 0.65,
              margin: '0 auto 0.7rem',
            }}
          />

          <p
            className="font-arabic"
            style={{
              margin: '0 auto 0.55rem',
              fontSize: '0.92rem',
              opacity: 0.9,
              maxWidth: '24ch',
            }}
          >
            {draft.heroBlessingAr.replace(/\n/g, ' ')}
          </p>

          <p style={{ margin: 0, fontSize: '0.78rem', color: theme.accent }}>
            {dateText} •{' '}
            {previewLang === 'ar'
              ? draft.venueNameAr.trim() || 'مكان الحفل'
              : draft.venueNameEn.trim() || 'VENUE NAME'}
          </p>
        </div>
      </div>
    </div>
  );
}
