import { Globe } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { WeddingMusicController } from '../audio/weddingMusic';
import { ClosingSection } from '../components/ClosingSection';
import { CountdownSection } from '../components/CountdownSection';
import { DetailsSection } from '../components/DetailsSection';
import { GallerySection } from '../components/GallerySection';
import { HeroSection } from '../components/HeroSection';
import { MusicToggle } from '../components/MusicToggle';
import { RsvpSection } from '../components/RsvpSection';
import { ScheduleSection } from '../components/ScheduleSection';
import { trackEvent } from '../utils/analytics';
import { isPubliclyVisible } from '../utils/invitationLogic';
import { VenueSection } from '../components/VenueSection';
import { getInvitationBySlug } from '../firebase/invitationsService';
import { EnvelopeScene } from '../three/EnvelopeScene';
import type { InvitationConfig, InvitationLang } from '../types/invitation';

interface InvitationPageProps {
  slug: string;
}

export function InvitationPage({ slug }: InvitationPageProps) {
  const sessionKey = `inv_opened_${slug}`;
  const [invitation, setInvitation] = useState<InvitationConfig | null>(null);
  const [loadedSlug, setLoadedSlug] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const loading = loadedSlug !== slug;

  const [opened, setOpened] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(sessionKey) === '1';
    } catch {
      return false;
    }
  });
  const [showEnvelope, setShowEnvelope] = useState<boolean>(() => !opened);
  const [envelopeKey, setEnvelopeKey] = useState(0);
  const [lang, setLang] = useState<InvitationLang>('en');
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);

  const musicRef = useRef<WeddingMusicController | null>(null);

  useEffect(() => {
    let active = true;

    void getInvitationBySlug(slug).then((data) => {
      if (!active) return;
      if (!data) {
        setNotFound(true);
        setInvitation(null);
      } else {
        if (!isPubliclyVisible(data)) {
          setNotFound(true);
          setInvitation(null);
          setLoadedSlug(slug);
          return;
        }
        setNotFound(false);
        setInvitation(data);
        trackEvent('invitation_open', slug);
        setLang(data.defaultLang || 'en');
      }
      setLoadedSlug(slug);
    });

    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    document.documentElement.lang = lang === 'ar' ? 'ar' : 'en';
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    if (invitation) {
      document.title =
        lang === 'ar'
          ? `دعوة زفاف ${invitation.groomAr} و ${invitation.brideAr}`
          : `${invitation.groomEn} & ${invitation.brideEn} — Wedding Invitation`;
    }
  }, [invitation, lang]);

  useEffect(() => {
    const controller = new WeddingMusicController(invitation?.musicUrl);
    musicRef.current = controller;
    return () => {
      controller.destroy();
      musicRef.current = null;
    };
  }, [invitation?.musicUrl]);

  useEffect(() => {
    if (!opened || !invitation) return;

    const elements = document.querySelectorAll<HTMLElement>('.reveal-item');
    if (!('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [opened, invitation, lang]);

  const handleOpenStart = useCallback(async () => {
    if (!musicRef.current) return;
    const playing = await musicRef.current.play();
    setIsPlayingMusic(playing);
  }, []);

  const markOpened = useCallback(() => {
    try {
      sessionStorage.setItem(sessionKey, '1');
    } catch {
      // ignore storage restrictions
    }
    setOpened(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [sessionKey]);

  const handleEnvelopeComplete = useCallback(() => {
    markOpened();
    window.setTimeout(() => {
      setShowEnvelope(false);
    }, 680);
  }, [markOpened]);

  const handleSkipEnvelope = useCallback(() => {
    markOpened();
    setShowEnvelope(false);
  }, [markOpened]);

  const handleReplayEnvelope = useCallback(() => {
    try {
      sessionStorage.removeItem(sessionKey);
    } catch {
      // ignore
    }
    setOpened(false);
    setShowEnvelope(true);
    setEnvelopeKey((k) => k + 1);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [sessionKey]);

  const handleToggleMusic = useCallback(async () => {
    if (!musicRef.current) return;
    const playing = await musicRef.current.toggle();
    setIsPlayingMusic(playing);
  }, []);

  const handleToggleLang = useCallback(() => {
    setLang((prev) => (prev === 'en' ? 'ar' : 'en'));
  }, []);

  if (loading) {
    return (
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
          Preparing Invitation...
        </p>
      </div>
    );
  }

  if (notFound || !invitation) {
    return (
      <div
        style={{
          minHeight: '100dvh',
          backgroundColor: 'var(--ivory)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2rem',
          textAlign: 'center',
        }}
      >
        <p className="font-micro" style={{ fontSize: '0.68rem', color: 'var(--gold-deep)' }}>
          404 • Invitation Not Found
        </p>
        <h1
          className="font-editorial"
          style={{ margin: '0.75rem 0', fontSize: '2.2rem', fontWeight: 400 }}
        >
          This invitation link is unavailable
        </h1>
        <p className="font-arabic" style={{ color: 'var(--brown-soft)', fontSize: '1.15rem' }}>
          عذرًا، رابط الدعوة غير متاح أو تم حذفه.
        </p>
      </div>
    );
  }

  return (
    <div
      data-theme={invitation.theme || 'ivory-gold'}
      style={{
        minHeight: '100dvh',
        backgroundColor: 'var(--ivory)',
        color: 'var(--brown)',
        position: 'relative',
      }}
    >
      {showEnvelope && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 30,
            opacity: opened ? 0 : 1,
            pointerEvents: opened ? 'none' : 'auto',
            transition: 'opacity 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <EnvelopeScene
            key={`${slug}-${envelopeKey}`}
            invitation={invitation}
            lang={lang}
            onOpenStart={handleOpenStart}
            onSkip={handleSkipEnvelope}
            onComplete={handleEnvelopeComplete}
          />
        </div>
      )}

      {opened && (
        <main
          style={{
            opacity: opened ? 1 : 0,
            transition: 'opacity 0.9s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <HeroSection
            invitation={invitation}
            lang={lang}
            onReplayEnvelope={handleReplayEnvelope}
          />
          <DetailsSection invitation={invitation} lang={lang} />
          <CountdownSection invitation={invitation} lang={lang} />
          <VenueSection invitation={invitation} lang={lang} />
          <ScheduleSection invitation={invitation} lang={lang} />
          <GallerySection invitation={invitation} lang={lang} />
          <RsvpSection invitation={invitation} lang={lang} />
          <ClosingSection invitation={invitation} lang={lang} />
          <button
            type="button"
            onClick={handleToggleLang}
            aria-label={lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
            style={{
              position: 'fixed',
              left: 'clamp(0.95rem, 2.8vw, 1.8rem)',
              bottom: 'max(1.1rem, env(safe-area-inset-bottom))',
              zIndex: 50,
              height: 44,
              padding: '0 0.95rem',
              borderRadius: '999px',
              border: '1px solid rgba(198, 167, 105, 0.68)',
              background: 'var(--surface-pill)',
              color: 'var(--brown)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              fontFamily: lang === 'en' ? 'var(--font-arabic)' : 'var(--font-sans)',
              fontSize: lang === 'en' ? '0.96rem' : '0.64rem',
              letterSpacing: lang === 'en' ? '0' : '0.16em',
              cursor: 'pointer',
              boxShadow: '0 10px 24px -10px rgba(44, 34, 30, 0.25)',
            }}
          >
            <Globe size={14} strokeWidth={1.65} style={{ color: 'var(--gold-deep)' }} />
            <span>{lang === 'en' ? 'عربي' : 'EN'}</span>
          </button>
          <MusicToggle isPlaying={isPlayingMusic} onToggle={handleToggleMusic} />
        </main>
      )}
    </div>
  );
}
