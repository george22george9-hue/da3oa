import { X } from 'lucide-react';
import { useState } from 'react';
import { TRANSLATIONS } from '../i18n/translations';
import type { InvitationConfig, InvitationLang } from '../types/invitation';

interface GallerySectionProps {
  invitation: InvitationConfig;
  lang: InvitationLang;
}

export function GallerySection({ invitation, lang }: GallerySectionProps) {
  const [selectedUrl, setSelectedUrl] = useState<string | null>(null);
  const strings = TRANSLATIONS[lang];

  if (!invitation.showGallery || invitation.galleryUrls.length === 0) {
    return null;
  }

  return (
    <section
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      aria-labelledby="gallery-heading"
      style={{
        padding: 'clamp(4rem, 9vh, 7rem) 1.5rem',
        backgroundColor: 'var(--ivory-deep)',
        borderTop: '1px solid rgba(198, 167, 105, 0.22)',
      }}
    >
      <div style={{ maxWidth: 1080, margin: '0 auto' }}>
        <div className="reveal-item" style={{ textAlign: 'center', marginBottom: 'clamp(2.5rem, 6vh, 3.8rem)' }}>
          <p
            className={lang === 'ar' ? 'font-arabic' : 'font-micro'}
            style={{
              margin: '0 0 0.6rem',
              fontSize: lang === 'ar' ? '1.05rem' : '0.66rem',
              color: 'var(--gold-deep)',
            }}
          >
            {strings.galleryTag}
          </p>
          <h2
            id="gallery-heading"
            className={lang === 'ar' ? 'font-arabic' : 'font-editorial'}
            style={{
              margin: 0,
              fontSize: 'clamp(1.9rem, 4.8vw, 3rem)',
              fontWeight: 400,
              color: 'var(--brown)',
            }}
          >
            {strings.galleryTitle}
          </h2>
        </div>

        <div
          className="reveal-item"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
            gap: 'clamp(1rem, 2.5vw, 1.6rem)',
          }}
        >
          {invitation.galleryUrls.map((url, idx) => (
            <button
              key={`${url}-${idx}`}
              type="button"
              onClick={() => setSelectedUrl(url)}
              style={{
                padding: 8,
                backgroundColor: 'var(--ivory)',
                border: '1px solid rgba(198, 167, 105, 0.36)',
                cursor: 'pointer',
                aspectRatio: '4 / 5',
                overflow: 'hidden',
              }}
            >
              <img
                src={url}
                alt={`${invitation.groomEn} & ${invitation.brideEn} memory ${idx + 1}`}
                loading="lazy"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: 'block',
                }}
              />
            </button>
          ))}
        </div>
      </div>

      {selectedUrl && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedUrl(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 60,
            backgroundColor: 'rgba(28, 22, 18, 0.86)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
          }}
        >
          <button
            type="button"
            aria-label="Close"
            onClick={() => setSelectedUrl(null)}
            style={{
              position: 'absolute',
              top: '1.2rem',
              right: '1.2rem',
              width: 44,
              height: 44,
              borderRadius: '50%',
              border: '1px solid rgba(250, 247, 242, 0.35)',
              background: 'rgba(28, 22, 18, 0.6)',
              color: '#FAF7F2',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={20} />
          </button>
          <img
            src={selectedUrl}
            alt="Memory preview"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '92vw',
              maxHeight: '86vh',
              objectFit: 'contain',
              border: '1px solid rgba(198, 167, 105, 0.5)',
            }}
          />
        </div>
      )}
    </section>
  );
}
