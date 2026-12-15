import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Globe,
  LogOut,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { AdminDesignPreview } from '../components/AdminDesignPreview';
import { QrCodeCard } from '../components/QrCodeCard';
import { randomToken, sha256Hex, slugifyInvitation } from '../utils/invitationLogic';
import { DEFAULT_INVITATION } from '../data/defaultInvitation';
import { ADMIN_EMAIL, auth, googleProvider } from '../firebase/client';
import {
  deleteInvitation,
  listInvitations,
  listRsvps,
  saveInvitation,
  uploadInvitationImage,
} from '../firebase/invitationsService';
import { ADMIN_STRINGS, LAYOUT_PRESETS, THEME_PRESETS } from '../i18n/adminTranslations';
import { downloadRsvpCsv } from '../utils/rsvpCsv';
import type {
  InvitationConfig,
  InvitationLang,
  InvitationLayout,
  InvitationTheme,
  RsvpCustomConfig,
  RsvpEntry,
  RsvpMode,
  InvitationStatus,
  SealTone,
} from '../types/invitation';

function compressImage(file: File, maxDim = 820): Promise<{ dataUrl: string; blob: Blob }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
        canvas.toBlob((blob) => resolve({ dataUrl, blob: blob || new Blob() }), 'image/jpeg', 0.78);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

const slugify = slugifyInvitation;

function emptyDraft(): InvitationConfig {
  return {
    slug: '',
    groomEn: '',
    groomAr: '',
    brideEn: '',
    brideAr: '',
    monogram: '',
    sealTone: 'champagne-gold',
    theme: 'ivory-gold',
    layout: 'editorial-classic',
    eventDateIso: '2027-02-14T16:00:00+02:00',
    eventEndIso: '2027-02-14T20:00:00+02:00',
    timeLabelEn: '4:00 PM – 8:00 PM',
    timeLabelAr: '٤:٠٠ – ٨:٠٠ مساءً',
    venueNameEn: '',
    venueNameAr: '',
    venueAddressEn: '',
    venueAddressAr: '',
    venueCoords: '',
    heroSubtitleEn: 'Together with our families, we invite you to celebrate our wedding',
    heroBlessingAr: 'بكل الحب، ندعوكم لتشاركونا\nأجمل لحظات العمر',
    closingQuoteEn: 'One day. Two hearts. A lifetime together.',
    closingQuoteAr: 'يومٌ واحد، قلبان، وعمرٌ كامل معًا.',
    postWeddingEn:
      'Thank you for sharing the joy of our wedding day. Your presence made our beginning unforgettable.',
    postWeddingAr:
      'شكرًا لكل من شاركنا فرحة يوم زفافنا، حضوركم ومحبتكم جعلت بدايتنا لا تُنسى.',
    defaultLang: 'ar',
    showRsvp: true,
    rsvpConfig: {
      mode: 'rsvp',
      titleEn: 'Confirm Your Attendance',
      titleAr: 'يسعدنا تأكيد حضوركم',
      subtitleEn: 'We would be honored to celebrate this day with you',
      subtitleAr: 'تشريفكم يزيد فرحتنا بهجةً واكتمالًا',
      yesLabelEn: 'Joyfully Accepts',
      yesLabelAr: 'سأحضر بكل سرور',
      noLabelEn: 'Regretfully Declines',
      noLabelAr: 'أعتذر عن الحضور',
      submitLabelEn: 'Send Confirmation',
      submitLabelAr: 'تأكيد الرد',
      successYesEn: 'Thank you! Your attendance is confirmed.',
      successYesAr: 'تم تأكيد حضورك بنجاح! يسعدنا لقاؤكم.',
      maxGuests: 8,
      showGuestsCount: true,
      showNote: true,
    },
    showGallery: false,
    couplePhotoUrl: '',
    galleryUrls: [],
    musicUrl: '',
    status: 'draft',
    schedule: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

export function AdminDashboard() {
  const [adminLang, setAdminLang] = useState<InvitationLang>('ar');
  const t = ADMIN_STRINGS[adminLang];
  const isAr = adminLang === 'ar';

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState('');
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const [invitations, setInvitations] = useState<InvitationConfig[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const [editorOpen, setEditorOpen] = useState(false);
  const [isEditingExisting, setIsEditingExisting] = useState(false);
  const [draft, setDraft] = useState<InvitationConfig>(() => emptyDraft());
  const [galleryText, setGalleryText] = useState('');
  const [scheduleText, setScheduleText] = useState('');
  const [clientLink, setClientLink] = useState('');
  const [qrSlug, setQrSlug] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [rsvpModalSlug, setRsvpModalSlug] = useState<string | null>(null);
  const [rsvps, setRsvps] = useState<RsvpEntry[]>([]);
  const [loadingRsvps, setLoadingRsvps] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoadingList(true);
    try {
      const items = await listInvitations();
      setInvitations(items);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to load invitations.');
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    document.title = 'da3oa Studio — Admin';
    const unsub = onAuthStateChanged(auth, (u) => {
      if (u && u.email !== ADMIN_EMAIL) {
        void signOut(auth);
        setUser(null);
        setAuthError(`Access denied (${u.email}). Only developer account ${ADMIN_EMAIL} is allowed.`);
      } else {
        setUser(u);
        if (u) {
          setAuthError('');
          void loadAll();
        }
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, [loadAll]);

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in failed.';
      if (msg.includes('unauthorized-domain')) {
        setAuthError(
          `الدومين (${window.location.hostname}) غير مضاف في Authorized Domains. أضفه من Firebase Console ← Authentication ← Settings ← Authorized domains.`
        );
      } else if (msg.includes('operation-not-allowed') || msg.includes('configuration-not-found')) {
        setAuthError(
          'Enable Google Sign-In in Firebase Console → Authentication → Sign-in method for project ahmed-menna-2026.'
        );
      } else {
        setAuthError(msg);
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setSigningIn(true);
    setAuthError('');
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in failed.';
      if (msg.includes('operation-not-allowed') || msg.includes('configuration-not-found')) {
        setAuthError(
          'Enable Email/Password or Google Sign-In in Firebase Console → Authentication → Sign-in method.'
        );
      } else {
        setAuthError(msg);
      }
    } finally {
      setSigningIn(false);
    }
  };

  const openNew = () => {
    setIsEditingExisting(false);
    setDraft(emptyDraft());
    setGalleryText('');
    setScheduleText('');
    setClientLink('');
    setFormError('');
    setEditorOpen(true);
  };

  const openEdit = (inv: InvitationConfig) => {
    setIsEditingExisting(true);
    setDraft({
      ...inv,
      theme: inv.theme || 'ivory-gold',
      layout: inv.layout || 'editorial-classic',
      eventEndIso: inv.eventEndIso || '',
      rsvpConfig: {
        mode: 'rsvp',
        maxGuests: 8,
        showGuestsCount: true,
        showNote: true,
        ...(inv.rsvpConfig || {}),
      },
    });
    setGalleryText((inv.galleryUrls || []).join('\n'));
    setScheduleText((inv.schedule || []).map((i) => [i.timeAr, i.titleAr, i.placeAr || '', i.timeEn, i.titleEn, i.placeEn || '', i.mapsUrl || ''].join(' | ')).join('\n'));
    setClientLink('');
    setFormError('');
    setEditorOpen(true);
  };

  const updateRsvpCfg = (patch: Partial<RsvpCustomConfig>) => {
    setDraft((d) => ({
      ...d,
      rsvpConfig: {
        ...(d.rsvpConfig || {}),
        ...patch,
      },
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const computedSlug = (draft.slug || slugify(draft.groomEn, draft.brideEn))
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-');

    if (!computedSlug || computedSlug === 'admin') {
      setFormError('Please provide a valid URL slug.');
      return;
    }

    setSaving(true);
    setFormError('');
    try {
      const urls = galleryText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

      const monogram =
        draft.monogram.trim() ||
        `${(draft.groomEn[0] || 'A').toUpperCase()} & ${(draft.brideEn[0] || 'M').toUpperCase()}`;

      const schedule = scheduleText.split('\n').map((line) => line.trim()).filter(Boolean).map((line) => {
        const [timeAr = '', titleAr = '', placeAr = '', timeEn = '', titleEn = '', placeEn = '', mapsUrl = ''] = line.split('|').map((x) => x.trim());
        return { timeAr, titleAr, placeAr, timeEn, titleEn, placeEn, mapsUrl };
      });
      await saveInvitation({
        ...draft,
        schedule,
        slug: computedSlug,
        monogram,
        theme: draft.theme || 'ivory-gold',
        galleryUrls: urls,
        createdAt: isEditingExisting ? draft.createdAt : Date.now(),
        updatedAt: Date.now(),
      });
      setEditorOpen(false);
      await loadAll();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not save invitation.');
    } finally {
      setSaving(false);
    }
  };

  const handleSeedShowcase = async () => {
    setSaving(true);
    try {
      await saveInvitation(DEFAULT_INVITATION);
      await loadAll();
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await deleteInvitation(deleteTarget);
    setDeleteTarget(null);
    await loadAll();
  };

  const handleOpenRsvps = async (slug: string) => {
    setRsvpModalSlug(slug);
    setLoadingRsvps(true);
    try {
      const list = await listRsvps(slug);
      setRsvps(list);
    } finally {
      setLoadingRsvps(false);
    }
  };

  const copyInviteLink = async (slug: string) => {
    const link = `${window.location.origin}/i/${slug}`;
    await navigator.clipboard.writeText(link);
    setCopiedSlug(slug);
    window.setTimeout(() => setCopiedSlug(null), 2000);
  };

  const langBtn = (
    <button
      type="button"
      onClick={() => setAdminLang((l) => (l === 'ar' ? 'en' : 'ar'))}
      style={{
        ...actionBtnStyle,
        borderRadius: '999px',
        padding: '0.4rem 0.9rem',
        fontFamily: isAr ? 'var(--font-sans)' : 'var(--font-arabic)',
        fontSize: isAr ? '0.68rem' : '0.96rem',
      }}
    >
      <Globe size={13} style={{ color: 'var(--gold-deep)' }} />
      <span>{isAr ? 'EN' : 'عربي'}</span>
    </button>
  );

  if (!authReady) {
    return (
      <div style={centerShell}>
        <p className="font-micro" style={{ fontSize: '0.7rem', color: 'var(--brown-muted)' }}>
          Loading Studio...
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div dir={isAr ? 'rtl' : 'ltr'} style={centerShell}>
        <div
          style={{
            width: 'min(440px, 92vw)',
            padding: '2.2rem 2rem',
            border: '1px solid rgba(198, 167, 105, 0.45)',
            backgroundColor: '#FFFDF9',
            boxShadow: '0 24px 60px -24px rgba(44, 34, 30, 0.16)',
            textAlign: 'center',
            position: 'relative',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '0.5rem' }}>
            {langBtn}
          </div>

          <p
            className={isAr ? 'font-arabic' : 'font-micro'}
            style={{ margin: '0 0 0.45rem', fontSize: isAr ? '1rem' : '0.64rem', color: 'var(--gold-deep)' }}
          >
            {t.studioTag}
          </p>
          <h1
            className={isAr ? 'font-arabic' : 'font-editorial'}
            style={{ margin: '0 0 0.45rem', fontSize: '2.1rem', fontWeight: 400 }}
          >
            {t.loginTitle}
          </h1>
          <p
            className={isAr ? 'font-arabic' : undefined}
            style={{ margin: '0 0 1.6rem', color: 'var(--brown-soft)', fontSize: '0.98rem' }}
          >
            {t.loginSubtitle} ({ADMIN_EMAIL})
          </p>

          <button
            type="button"
            disabled={signingIn}
            onClick={handleGoogleSignIn}
            className="btn-luxury"
            style={{
              width: '100%',
              marginBottom: '1.25rem',
              fontFamily: isAr ? 'var(--font-arabic)' : 'var(--font-sans)',
              fontSize: isAr ? '1.05rem' : '0.72rem',
              letterSpacing: isAr ? '0' : '0.2em',
            }}
          >
            {t.continueGoogle}
          </button>

          <div className="hairline-gold" style={{ margin: '1rem 0 1.2rem' }} />

          <form onSubmit={handleEmailSignIn} style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            <input
              type="email"
              required
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.emailPlaceholder}
              style={inputStyle}
            />
            <input
              type="password"
              required
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t.passwordPlaceholder}
              style={inputStyle}
            />
            <button
              type="submit"
              disabled={signingIn}
              className="btn-luxury"
              style={{
                width: '100%',
                fontFamily: isAr ? 'var(--font-arabic)' : 'var(--font-sans)',
                fontSize: isAr ? '1.05rem' : '0.72rem',
                letterSpacing: isAr ? '0' : '0.2em',
              }}
            >
              {signingIn ? t.signingIn : t.signInEmail}
            </button>
          </form>

          {authError && (
            <div style={{ marginTop: '1.1rem', fontSize: '0.88rem', color: '#9E3A3A', lineHeight: 1.5 }}>
              {authError}
              {(authError.includes('Firebase Console') || authError.includes('Authorized Domains')) && (
                <div style={{ marginTop: '0.5rem' }}>
                  <a
                    href={
                      authError.includes('Authorized Domains')
                        ? 'https://console.firebase.google.com/project/ahmed-menna-2026/authentication/settings'
                        : 'https://console.firebase.google.com/project/ahmed-menna-2026/authentication/providers'
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: 'var(--gold-deep)', textDecoration: 'underline' }}
                  >
                    Firebase Authentication Settings
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  const attendingTotal = rsvps
    .filter((r) => r.attending)
    .reduce((sum, r) => sum + (r.guests || 1), 0);

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      style={{
        minHeight: '100dvh',
        backgroundColor: 'var(--ivory)',
        padding: 'clamp(1.5rem, 4vw, 3rem) 1.25rem',
        fontFamily: isAr ? 'var(--font-arabic)' : 'var(--font-serif)',
      }}
    >
      <div style={{ maxWidth: 1140, margin: '0 auto' }}>
        <header
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            paddingBottom: '1.5rem',
            borderBottom: '1px solid rgba(198, 167, 105, 0.35)',
            marginBottom: '2rem',
          }}
        >
          <div>
            <p
              className={isAr ? 'font-arabic' : 'font-micro'}
              style={{ margin: '0 0 0.35rem', fontSize: isAr ? '0.96rem' : '0.62rem', color: 'var(--gold-deep)' }}
            >
              {t.controlPanel} • {user.email}
            </p>
            <h1 style={{ margin: 0, fontSize: 'clamp(1.8rem, 4vw, 2.5rem)', fontWeight: 400 }}>
              {t.invitationsTitle} ({invitations.length})
            </h1>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.7rem', alignItems: 'center' }}>
            {langBtn}
            <button
              type="button"
              onClick={openNew}
              className="btn-luxury"
              style={{
                fontFamily: isAr ? 'var(--font-arabic)' : 'var(--font-sans)',
                fontSize: isAr ? '1.02rem' : '0.72rem',
                letterSpacing: isAr ? '0' : '0.2em',
              }}
            >
              <Plus size={15} />
              <span>{t.newInvitation}</span>
            </button>
            <button
              type="button"
              onClick={() => void signOut(auth)}
              style={{
                minHeight: 46,
                padding: '0.6rem 1.05rem',
                border: '1px solid rgba(198, 167, 105, 0.45)',
                background: 'transparent',
                color: 'var(--brown-muted)',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                fontFamily: isAr ? 'var(--font-arabic)' : 'var(--font-sans)',
                fontSize: isAr ? '0.96rem' : '0.68rem',
                letterSpacing: isAr ? '0' : '0.16em',
              }}
            >
              <LogOut size={14} />
              <span>{t.signOut}</span>
            </button>
          </div>
        </header>

        {loadingList ? (
          <p style={{ color: 'var(--brown-muted)' }}>{t.loadingList}</p>
        ) : invitations.length === 0 ? (
          <div
            style={{
              padding: '3rem 1.5rem',
              textAlign: 'center',
              border: '1px solid rgba(198, 167, 105, 0.35)',
              backgroundColor: '#FFFDF9',
            }}
          >
            <p style={{ fontSize: '1.45rem', margin: '0 0 1.2rem' }}>{t.emptyList}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem', justifyContent: 'center' }}>
              <button type="button" onClick={openNew} className="btn-luxury">
                <Plus size={15} />
                <span>{t.createFirst}</span>
              </button>
              <button type="button" onClick={handleSeedShowcase} className="btn-luxury">
                <Sparkles size={15} />
                <span>{t.importShowcase}</span>
              </button>
            </div>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))',
              gap: '1.25rem',
            }}
          >
            {invitations.map((inv) => {
              const themeMeta = THEME_PRESETS.find((p) => p.id === (inv.theme || 'ivory-gold'));
              return (
                <article
                  key={inv.slug}
                  style={{
                    padding: '1.4rem',
                    border: '1px solid rgba(198, 167, 105, 0.38)',
                    backgroundColor: '#FFFDF9',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '1rem',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                      <span className="font-micro" dir="ltr" style={{ fontSize: '0.58rem', color: 'var(--gold-deep)' }}>
                        /i/{inv.slug}
                      </span>
                      <span style={{ fontSize: '0.82rem', color: 'var(--brown-muted)', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                        <span
                          style={{
                            width: 10,
                            height: 10,
                            borderRadius: '50%',
                            backgroundColor: themeMeta?.bg || '#FAF7F2',
                            border: `1.5px solid ${themeMeta?.accent || '#C6A769'}`,
                            display: 'inline-block',
                          }}
                        />
                        {isAr ? themeMeta?.nameAr : themeMeta?.nameEn}
                      </span>
                    </div>

                    <h2 className="font-editorial" style={{ margin: '0.45rem 0 0.2rem', fontSize: '1.6rem', fontWeight: 400 }}>
                      {inv.groomEn} &amp; {inv.brideEn}
                    </h2>
                    <p className="font-arabic" style={{ margin: '0 0 0.6rem', fontSize: '1.15rem', color: 'var(--brown-soft)' }}>
                      {inv.groomAr} و {inv.brideAr}
                    </p>
                    <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--brown-muted)' }}>
                      {new Date(inv.eventDateIso).toLocaleDateString(isAr ? 'ar-EG' : 'en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}{' '}
                      • {isAr ? inv.venueNameAr : inv.venueNameEn} • {(inv.status || 'published') === 'published' ? (isAr ? 'منشورة' : 'Published') : inv.status === 'draft' ? (isAr ? 'مسودة' : 'Draft') : (isAr ? 'مؤرشفة' : 'Archived')}
                    </p>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', paddingTop: '0.75rem', borderTop: '1px solid rgba(198, 167, 105, 0.2)' }}>
                    <button type="button" onClick={() => void copyInviteLink(inv.slug)} style={actionBtnStyle}>
                      {copiedSlug === inv.slug ? <Check size={14} /> : <Copy size={14} />}
                      <span>{copiedSlug === inv.slug ? t.copied : t.copyLink}</span>
                    </button>

                    <a
                      href={`/i/${inv.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ ...actionBtnStyle, textDecoration: 'none' }}
                    >
                      <ExternalLink size={14} />
                      <span>{t.open}</span>
                    </a>

                    <button type="button" onClick={() => void handleOpenRsvps(inv.slug)} style={actionBtnStyle}>
                      <Users size={14} />
                      <span>{t.rsvps}</span>
                    </button>

                    <button type="button" onClick={() => setQrSlug(qrSlug === inv.slug ? null : inv.slug)} style={actionBtnStyle}>
                      <span>QR</span>
                    </button>
                    <button type="button" onClick={() => openEdit(inv)} style={actionBtnStyle}>
                      <Pencil size={14} />
                      <span>{t.edit}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(inv.slug)}
                      style={{ ...actionBtnStyle, color: '#9E3A3A', borderColor: 'rgba(158, 58, 58, 0.35)' }}
                    >
                      <Trash2 size={14} />
                      <span>{t.delete}</span>
                    </button>
                  </div>
                  {qrSlug === inv.slug && (
                    <div style={{ paddingTop: '0.75rem' }}>
                      <QrCodeCard url={`${window.location.origin}/i/${inv.slug}`} label={isAr ? 'امسح لفتح الدعوة' : 'Scan to open invitation'} />
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Create / Edit Modal with Live Design Preview */}
      {editorOpen && (
        <div style={modalBackdropStyle}>
          <div style={{ ...modalBoxStyle, width: 'min(1080px, 100%)' }} dir={isAr ? 'rtl' : 'ltr'}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 400 }}>
                {isEditingExisting ? `${t.editModalTitle}: ${draft.slug}` : t.newModalTitle}
              </h2>
              <button type="button" onClick={() => setEditorOpen(false)} style={iconCloseStyle}>
                <X size={18} />
              </button>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: '1.5rem',
                alignItems: 'start',
              }}
            >
              <AdminDesignPreview draft={draft} title={t.previewTitle} />

              <form onSubmit={handleSave} style={{ display: 'grid', gap: '0.95rem' }}>
                {/* Visual 6-Theme Design Picker */}
                <div>
                  <span className={isAr ? 'font-arabic' : 'font-micro'} style={{ display: 'block', marginBottom: '0.5rem', fontSize: isAr ? '0.96rem' : '0.58rem', color: 'var(--brown-muted)' }}>
                    {t.designThemeLabel}
                  </span>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: '0.55rem' }}>
                    {THEME_PRESETS.map((preset) => {
                      const selected = (draft.theme || 'ivory-gold') === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => setDraft((d) => ({ ...d, theme: preset.id as InvitationTheme }))}
                          style={{
                            padding: '0.6rem 0.7rem',
                            border: selected ? '2px solid var(--gold-deep)' : '1px solid rgba(198, 167, 105, 0.35)',
                            backgroundColor: preset.bg,
                            color: preset.ink,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            cursor: 'pointer',
                            textAlign: isAr ? 'right' : 'left',
                          }}
                        >
                          <span
                            style={{
                              width: 14,
                              height: 14,
                              borderRadius: '50%',
                              backgroundColor: preset.accent,
                              flexShrink: 0,
                            }}
                          />
                          <span style={{ fontSize: '0.85rem', fontWeight: selected ? 600 : 400 }}>
                            {isAr ? preset.nameAr : preset.nameEn}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3 Architectural Layout Picker */}
                <div>
                  <span className={isAr ? 'font-arabic' : 'font-micro'} style={{ display: 'block', marginBottom: '0.5rem', fontSize: isAr ? '0.96rem' : '0.58rem', color: 'var(--brown-muted)' }}>
                    {t.layoutStyleLabel}
                  </span>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '0.55rem' }}>
                    {LAYOUT_PRESETS.map((lp) => {
                      const selected = (draft.layout || 'editorial-classic') === lp.id;
                      return (
                        <button
                          key={lp.id}
                          type="button"
                          onClick={() => setDraft((d) => ({ ...d, layout: lp.id as InvitationLayout }))}
                          style={{
                            padding: '0.55rem 0.5rem',
                            border: selected ? '2px solid var(--gold-deep)' : '1px solid rgba(198, 167, 105, 0.35)',
                            backgroundColor: selected ? 'var(--champagne-light)' : 'var(--ivory)',
                            color: 'var(--brown)',
                            fontSize: '0.85rem',
                            fontWeight: selected ? 600 : 400,
                            cursor: 'pointer',
                          }}
                        >
                          {isAr ? lp.nameAr : lp.nameEn}
                        </button>
                      );
                    })}
                  </div>
                </div>

              <div style={twoColStyle}>
                <Field label={t.groomEn} isAr={isAr}>
                  <input
                    required
                    dir="ltr"
                    value={draft.groomEn}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDraft((d) => ({
                        ...d,
                        groomEn: val,
                        slug: isEditingExisting ? d.slug : slugify(val, d.brideEn),
                      }));
                    }}
                    style={inputStyle}
                  />
                </Field>
                <Field label={t.brideEn} isAr={isAr}>
                  <input
                    required
                    dir="ltr"
                    value={draft.brideEn}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDraft((d) => ({
                        ...d,
                        brideEn: val,
                        slug: isEditingExisting ? d.slug : slugify(d.groomEn, val),
                      }));
                    }}
                    style={inputStyle}
                  />
                </Field>
              </div>

              <div style={twoColStyle}>
                <Field label={t.groomAr} isAr={isAr}>
                  <input
                    required
                    dir="rtl"
                    value={draft.groomAr}
                    onChange={(e) => setDraft({ ...draft, groomAr: e.target.value })}
                    style={inputStyle}
                  />
                </Field>
                <Field label={t.brideAr} isAr={isAr}>
                  <input
                    required
                    dir="rtl"
                    value={draft.brideAr}
                    onChange={(e) => setDraft({ ...draft, brideAr: e.target.value })}
                    style={inputStyle}
                  />
                </Field>
              </div>

              <div style={twoColStyle}>
                <Field label={t.slugLabel} isAr={isAr}>
                  <input
                    required
                    dir="ltr"
                    disabled={isEditingExisting}
                    value={draft.slug}
                    onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                    placeholder="omar-sara"
                    style={inputStyle}
                  />
                </Field>
                <Field label={t.monogramLabel} isAr={isAr}>
                  <input
                    dir="ltr"
                    value={draft.monogram}
                    onChange={(e) => setDraft({ ...draft, monogram: e.target.value })}
                    placeholder="O & S"
                    style={inputStyle}
                  />
                </Field>
              </div>

              <div style={twoColStyle}>
                <Field label={t.sealColorLabel} isAr={isAr}>
                  <select
                    value={draft.sealTone}
                    onChange={(e) => setDraft({ ...draft, sealTone: e.target.value as SealTone })}
                    style={inputStyle}
                  >
                    <option value="champagne-gold">Champagne Gold</option>
                    <option value="muted-burgundy">Muted Burgundy</option>
                    <option value="emerald-sage">Emerald Sage</option>
                  </select>
                </Field>
                <Field label={t.defaultLangLabel} isAr={isAr}>
                  <select
                    value={draft.defaultLang}
                    onChange={(e) => setDraft({ ...draft, defaultLang: e.target.value as InvitationLang })}
                    style={inputStyle}
                  >
                    <option value="ar">العربية (Arabic)</option>
                    <option value="en">English</option>
                  </select>
                </Field>
              </div>

              <div style={twoColStyle}>
                <Field label={t.eventDateLabel} isAr={isAr}>
                  <input
                    required
                    dir="ltr"
                    value={draft.eventDateIso}
                    onChange={(e) => setDraft({ ...draft, eventDateIso: e.target.value })}
                    placeholder="2027-02-14T16:00:00+02:00"
                    style={inputStyle}
                  />
                </Field>
                <Field label={isAr ? 'نهاية الحفل (ISO) — اختياري' : 'Event end (ISO) — optional'} isAr={isAr}>
                  <input
                    dir="ltr"
                    value={draft.eventEndIso || ''}
                    onChange={(e) => setDraft({ ...draft, eventEndIso: e.target.value })}
                    placeholder="2027-02-14T20:00:00+02:00"
                    style={inputStyle}
                  />
                </Field>
                <Field label={t.timeEnLabel} isAr={isAr}>
                  <input
                    required
                    dir="ltr"
                    value={draft.timeLabelEn}
                    onChange={(e) => setDraft({ ...draft, timeLabelEn: e.target.value })}
                    style={inputStyle}
                  />
                </Field>
              </div>

              <div style={twoColStyle}>
                <Field label={t.timeArLabel} isAr={isAr}>
                  <input
                    required
                    dir="rtl"
                    value={draft.timeLabelAr}
                    onChange={(e) => setDraft({ ...draft, timeLabelAr: e.target.value })}
                    style={inputStyle}
                  />
                </Field>
                <Field label={t.coordsLabel} isAr={isAr}>
                  <input
                    required
                    dir="ltr"
                    value={draft.venueCoords}
                    onChange={(e) => setDraft({ ...draft, venueCoords: e.target.value })}
                    placeholder="30.0444,31.2357 or Venue Name"
                    style={inputStyle}
                  />
                </Field>
              </div>

              <div style={twoColStyle}>
                <Field label={t.venueEnLabel} isAr={isAr}>
                  <input
                    required
                    dir="ltr"
                    value={draft.venueNameEn}
                    onChange={(e) => setDraft({ ...draft, venueNameEn: e.target.value })}
                    style={inputStyle}
                  />
                </Field>
                <Field label={t.venueArLabel} isAr={isAr}>
                  <input
                    required
                    dir="rtl"
                    value={draft.venueNameAr}
                    onChange={(e) => setDraft({ ...draft, venueNameAr: e.target.value })}
                    style={inputStyle}
                  />
                </Field>
              </div>

              <div style={twoColStyle}>
                <Field label={t.addrEnLabel} isAr={isAr}>
                  <input
                    required
                    dir="ltr"
                    value={draft.venueAddressEn}
                    onChange={(e) => setDraft({ ...draft, venueAddressEn: e.target.value })}
                    style={inputStyle}
                  />
                </Field>
                <Field label={t.addrArLabel} isAr={isAr}>
                  <input
                    required
                    dir="rtl"
                    value={draft.venueAddressAr}
                    onChange={(e) => setDraft({ ...draft, venueAddressAr: e.target.value })}
                    style={inputStyle}
                  />
                </Field>
              </div>

              <Field label={t.blessingArLabel} isAr={isAr}>
                <textarea
                  rows={2}
                  dir="rtl"
                  value={draft.heroBlessingAr}
                  onChange={(e) => setDraft({ ...draft, heroBlessingAr: e.target.value })}
                  style={inputStyle}
                />
              </Field>

              <Field label={t.heroSubEnLabel} isAr={isAr}>
                <input
                  dir="ltr"
                  value={draft.heroSubtitleEn}
                  onChange={(e) => setDraft({ ...draft, heroSubtitleEn: e.target.value })}
                  style={inputStyle}
                />
              </Field>

              <div style={twoColStyle}>
                <Field label={t.closingArLabel} isAr={isAr}>
                  <input
                    dir="rtl"
                    value={draft.closingQuoteAr}
                    onChange={(e) => setDraft({ ...draft, closingQuoteAr: e.target.value })}
                    style={inputStyle}
                  />
                </Field>
                <Field label={t.closingEnLabel} isAr={isAr}>
                  <input
                    dir="ltr"
                    value={draft.closingQuoteEn}
                    onChange={(e) => setDraft({ ...draft, closingQuoteEn: e.target.value })}
                    style={inputStyle}
                  />
                </Field>
              </div>

              <div style={twoColStyle}>
                <Field label={t.postArLabel} isAr={isAr}>
                  <textarea
                    rows={2}
                    dir="rtl"
                    value={draft.postWeddingAr}
                    onChange={(e) => setDraft({ ...draft, postWeddingAr: e.target.value })}
                    style={inputStyle}
                  />
                </Field>
                <Field label={t.postEnLabel} isAr={isAr}>
                  <textarea
                    rows={2}
                    dir="ltr"
                    value={draft.postWeddingEn}
                    onChange={(e) => setDraft({ ...draft, postWeddingEn: e.target.value })}
                    style={inputStyle}
                  />
                </Field>
              </div>

              <Field label={t.portraitLabel} isAr={isAr}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
                  <input
                    dir="ltr"
                    value={draft.couplePhotoUrl || ''}
                    onChange={(e) => setDraft({ ...draft, couplePhotoUrl: e.target.value })}
                    placeholder="https://..."
                    style={{ ...inputStyle, flex: '1 1 240px' }}
                  />
                  <label style={{ ...actionBtnStyle, minHeight: 42 }}>
                    <span>{t.uploadPhoto}</span>
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        try {
                          const { dataUrl, blob } = await compressImage(file, 720);
                          const url = await uploadInvitationImage(draft.slug || slugify(draft.groomEn, draft.brideEn), blob, 'couple', dataUrl);
                          setDraft((d) => ({ ...d, couplePhotoUrl: url }));
                        } catch {
                          setFormError('Could not process portrait image.');
                        }
                      }}
                    />
                  </label>
                  {draft.couplePhotoUrl && (
                    <button type="button" onClick={() => setDraft({ ...draft, couplePhotoUrl: '' })} style={actionBtnStyle}>
                      {t.clear}
                    </button>
                  )}
                </div>
              </Field>

              <Field label={t.musicLabel} isAr={isAr}>
                <input
                  dir="ltr"
                  value={draft.musicUrl || ''}
                  onChange={(e) => setDraft({ ...draft, musicUrl: e.target.value })}
                  placeholder="https://..."
                  style={inputStyle}
                />
              </Field>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', paddingBlock: '0.25rem' }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={draft.showRsvp}
                    onChange={(e) => setDraft({ ...draft, showRsvp: e.target.checked })}
                  />
                  <span>{t.enableRsvp}</span>
                </label>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={draft.showGallery}
                    onChange={(e) => setDraft({ ...draft, showGallery: e.target.checked })}
                  />
                  <span>{t.enableGallery}</span>
                </label>
              </div>

              {draft.showRsvp && (
                <div
                  style={{
                    padding: '1rem',
                    border: '1px solid rgba(198, 167, 105, 0.35)',
                    backgroundColor: 'var(--ivory)',
                    display: 'grid',
                    gap: '0.85rem',
                  }}
                >
                  <p className={isAr ? 'font-arabic' : 'font-micro'} style={{ margin: 0, fontSize: isAr ? '1rem' : '0.6rem', color: 'var(--gold-deep)' }}>
                    {t.rsvpCustomTitle}
                  </p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', alignItems: 'center' }}>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                      <span>{t.rsvpModeLabel}</span>
                      <select
                        value={draft.rsvpConfig?.mode || 'rsvp'}
                        onChange={(e) => updateRsvpCfg({ mode: e.target.value as RsvpMode })}
                        style={{ ...inputStyle, width: 'auto', minHeight: 34, padding: '0.25rem 0.55rem' }}
                      >
                        <option value="rsvp">{t.rsvpModeFull}</option>
                        <option value="guestbook">{t.rsvpModeWish}</option>
                      </select>
                    </label>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={draft.rsvpConfig?.showGuestsCount ?? true}
                        onChange={(e) => updateRsvpCfg({ showGuestsCount: e.target.checked })}
                      />
                      <span>{t.showGuestsCount}</span>
                    </label>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={draft.rsvpConfig?.showNote ?? true}
                        onChange={(e) => updateRsvpCfg({ showNote: e.target.checked })}
                      />
                      <span>{t.showNoteBox}</span>
                    </label>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                      <span>{t.maxGuests}</span>
                      <input
                        type="number"
                        min={1}
                        max={15}
                        value={draft.rsvpConfig?.maxGuests ?? 8}
                        onChange={(e) => updateRsvpCfg({ maxGuests: Number(e.target.value) || 8 })}
                        style={{ ...inputStyle, width: 74, minHeight: 34, padding: '0.25rem 0.5rem' }}
                      />
                    </label>
                  </div>

                  <div style={twoColStyle}>
                    <Field label={t.rsvpTitleAr} isAr={isAr}>
                      <input
                        dir="rtl"
                        value={draft.rsvpConfig?.titleAr || ''}
                        onChange={(e) => updateRsvpCfg({ titleAr: e.target.value })}
                        style={inputStyle}
                      />
                    </Field>
                    <Field label={t.rsvpTitleEn} isAr={isAr}>
                      <input
                        dir="ltr"
                        value={draft.rsvpConfig?.titleEn || ''}
                        onChange={(e) => updateRsvpCfg({ titleEn: e.target.value })}
                        style={inputStyle}
                      />
                    </Field>
                  </div>

                  <div style={twoColStyle}>
                    <Field label={t.rsvpSubAr} isAr={isAr}>
                      <input
                        dir="rtl"
                        value={draft.rsvpConfig?.subtitleAr || ''}
                        onChange={(e) => updateRsvpCfg({ subtitleAr: e.target.value })}
                        style={inputStyle}
                      />
                    </Field>
                    <Field label={t.rsvpSubEn} isAr={isAr}>
                      <input
                        dir="ltr"
                        value={draft.rsvpConfig?.subtitleEn || ''}
                        onChange={(e) => updateRsvpCfg({ subtitleEn: e.target.value })}
                        style={inputStyle}
                      />
                    </Field>
                  </div>

                  <div style={twoColStyle}>
                    <Field label={t.rsvpYesAr} isAr={isAr}>
                      <input
                        dir="rtl"
                        value={draft.rsvpConfig?.yesLabelAr || ''}
                        onChange={(e) => updateRsvpCfg({ yesLabelAr: e.target.value })}
                        style={inputStyle}
                      />
                    </Field>
                    <Field label={t.rsvpNoAr} isAr={isAr}>
                      <input
                        dir="rtl"
                        value={draft.rsvpConfig?.noLabelAr || ''}
                        onChange={(e) => updateRsvpCfg({ noLabelAr: e.target.value })}
                        style={inputStyle}
                      />
                    </Field>
                  </div>

                  <div style={twoColStyle}>
                    <Field label={t.rsvpSubmitAr} isAr={isAr}>
                      <input
                        dir="rtl"
                        value={draft.rsvpConfig?.submitLabelAr || ''}
                        onChange={(e) => updateRsvpCfg({ submitLabelAr: e.target.value })}
                        style={inputStyle}
                      />
                    </Field>
                    <Field label={t.rsvpSuccessAr} isAr={isAr}>
                      <input
                        dir="rtl"
                        value={draft.rsvpConfig?.successYesAr || ''}
                        onChange={(e) => updateRsvpCfg({ successYesAr: e.target.value })}
                        style={inputStyle}
                      />
                    </Field>
                  </div>
                </div>
              )}

              {draft.showGallery && (
                <Field label={t.galleryLabel} isAr={isAr}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <textarea
                      rows={3}
                      dir="ltr"
                      value={galleryText}
                      onChange={(e) => setGalleryText(e.target.value)}
                      placeholder="https://.../photo1.jpg"
                      style={inputStyle}
                    />
                    <label style={{ ...actionBtnStyle, alignSelf: 'flex-start' }}>
                      <span>{t.addGalleryPhoto}</span>
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          try {
                            const { dataUrl, blob } = await compressImage(file, 780);
                            const url = await uploadInvitationImage(draft.slug || slugify(draft.groomEn, draft.brideEn), blob, 'gallery', dataUrl);
                            setGalleryText((prev) => (prev.trim() ? `${prev.trim()}\n${url}` : url));
                          } catch {
                            setFormError('Could not process gallery image.');
                          }
                        }}
                      />
                    </label>
                  </div>
                </Field>
              )}


              <Field label={isAr ? 'حالة الدعوة' : 'Invitation status'} isAr={isAr}>
                <select value={draft.status || 'published'} onChange={(e) => setDraft({ ...draft, status: e.target.value as InvitationStatus })} style={inputStyle}>
                  <option value="draft">{isAr ? 'مسودة (غير ظاهرة للضيوف)' : 'Draft (hidden)'}</option>
                  <option value="published">{isAr ? 'منشورة' : 'Published'}</option>
                  <option value="archived">{isAr ? 'مؤرشفة (غير ظاهرة)' : 'Archived (hidden)'}</option>
                </select>
              </Field>
              <Field label={isAr ? 'برنامج اليوم (سطر لكل فقرة: الوقت عربي | العنوان عربي | المكان عربي | الوقت إنجليزي | العنوان إنجليزي | المكان إنجليزي | رابط خريطة)' : 'Day programme (one line each: timeAr | titleAr | placeAr | timeEn | titleEn | placeEn | mapsUrl)'} isAr={isAr}>
                <textarea rows={4} value={scheduleText} onChange={(e) => setScheduleText(e.target.value)} placeholder={isAr ? '٤:٠٠ مساءً | الإكليل | الكنيسة | 4:00 PM | Ceremony | Church | https://maps...' : '4:00 PM | Ceremony | Church'} style={inputStyle} />
              </Field>
              <Field label={isAr ? 'رابط متابعة العروسين (للقراءة فقط)' : 'Couple follow-up link (read-only)'} isAr={isAr}>
                <div style={{ display: 'grid', gap: '0.5rem' }}>
                  <button type="button" style={{ ...actionBtnStyle, alignSelf: 'flex-start' }} onClick={async () => {
                    const token = randomToken();
                    const hash = await sha256Hex(token);
                    setDraft((d) => ({ ...d, clientTokenHash: hash }));
                    const slug = (draft.slug || slugify(draft.groomEn, draft.brideEn)).trim().toLowerCase();
                    setClientLink(`${window.location.origin}/follow/${slug}?token=${token}`);
                  }}>
                    {isAr ? 'توليد رابط متابعة جديد' : 'Generate new follow-up link'}
                  </button>
                  {clientLink && <input dir="ltr" readOnly value={clientLink} onFocus={(e) => e.target.select()} style={inputStyle} />}
                  <small style={{ color: 'var(--brown-muted)' }}>{isAr ? 'انسخ الرابط واحفظ الدعوة. الرابط يظهر مرة واحدة، وتوليد رابط جديد يلغي القديم بعد الحفظ.' : 'Copy the link and save. It is shown once; generating a new one revokes the old after saving.'}</small>
                </div>
              </Field>
              {formError && <p style={{ margin: 0, color: '#9E3A3A' }}>{formError}</p>}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button type="button" onClick={() => setEditorOpen(false)} style={actionBtnStyle}>
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-luxury"
                  style={{
                    fontFamily: isAr ? 'var(--font-arabic)' : 'var(--font-sans)',
                    fontSize: isAr ? '1.05rem' : '0.72rem',
                    letterSpacing: isAr ? '0' : '0.2em',
                  }}
                >
                  {saving ? t.saving : t.saveInvitation}
                </button>
              </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* RSVPs Modal */}
      {rsvpModalSlug && (
        <div style={modalBackdropStyle}>
          <div style={modalBoxStyle} dir={isAr ? 'rtl' : 'ltr'}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.7rem', fontWeight: 400 }}>
                  {t.rsvpsTitle} — /i/{rsvpModalSlug}
                </h2>
                <p style={{ margin: '0.25rem 0 0', color: 'var(--brown-soft)', fontSize: '0.92rem' }}>
                  {rsvps.filter((r) => r.attending).length} {t.confirmed} ({attendingTotal} {t.guestsTotal}) •{' '}
                  {rsvps.filter((r) => !r.attending).length} {t.declined}
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => downloadRsvpCsv(rsvpModalSlug, rsvps)}
                  disabled={loadingRsvps || rsvps.length === 0}
                  style={{
                    ...actionBtnStyle,
                    opacity: loadingRsvps || rsvps.length === 0 ? 0.55 : 1,
                    cursor: loadingRsvps || rsvps.length === 0 ? 'not-allowed' : 'pointer',
                  }}
                >
                  <Download size={16} />
                  {isAr ? 'تصدير CSV' : 'Export CSV'}
                </button>
                <button
                  type="button"
                  onClick={() => setRsvpModalSlug(null)}
                  style={iconCloseStyle}
                  aria-label={isAr ? 'إغلاق' : 'Close'}
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {loadingRsvps ? (
              <p>{t.loadingRsvps}</p>
            ) : rsvps.length === 0 ? (
              <p style={{ color: 'var(--brown-muted)' }}>{t.noRsvps}</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {rsvps.map((r) => (
                  <div
                    key={r.id}
                    style={{
                      padding: '0.9rem 1rem',
                      border: '1px solid rgba(198, 167, 105, 0.3)',
                      backgroundColor: 'var(--ivory)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong>{r.name}</strong>
                      <span style={{ fontSize: '0.88rem', color: r.attending ? '#3B6E4C' : '#9E3A3A' }}>
                        {r.attending ? `${t.attendingBadge} (${r.guests})` : t.declinedBadge}
                      </span>
                    </div>
                    {r.note && (
                      <p style={{ margin: '0.4rem 0 0', fontSize: '0.95rem', color: 'var(--brown-soft)' }}>
                        {r.note}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div style={modalBackdropStyle}>
          <div style={{ ...modalBoxStyle, maxWidth: 420, textAlign: 'center' }} dir={isAr ? 'rtl' : 'ltr'}>
            <h3 style={{ margin: '0 0 0.6rem', fontSize: '1.6rem', fontWeight: 400 }}>
              {t.deleteTitle}: /i/{deleteTarget}
            </h3>
            <p style={{ margin: '0 0 1.4rem', color: 'var(--brown-soft)' }}>{t.deleteDesc}</p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem' }}>
              <button type="button" onClick={() => setDeleteTarget(null)} style={actionBtnStyle}>
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmDelete()}
                style={{
                  ...actionBtnStyle,
                  backgroundColor: '#9E3A3A',
                  color: '#FFFDF9',
                  borderColor: '#9E3A3A',
                }}
              >
                {t.confirmDelete}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({
  label,
  isAr,
  children,
}: {
  label: string;
  isAr: boolean;
  children: React.ReactNode;
}) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
      <span
        className={isAr ? 'font-arabic' : 'font-micro'}
        style={{ fontSize: isAr ? '0.94rem' : '0.58rem', color: 'var(--brown-muted)' }}
      >
        {label}
      </span>
      {children}
    </label>
  );
}

const centerShell: React.CSSProperties = {
  minHeight: '100dvh',
  backgroundColor: 'var(--ivory)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '1.5rem',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  minHeight: 42,
  padding: '0.55rem 0.8rem',
  border: '1px solid rgba(198, 167, 105, 0.45)',
  backgroundColor: 'var(--ivory)',
  color: 'var(--brown)',
  fontFamily: 'inherit',
  fontSize: '0.98rem',
};

const actionBtnStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.38rem',
  minHeight: 36,
  padding: '0.38rem 0.72rem',
  border: '1px solid rgba(198, 167, 105, 0.45)',
  backgroundColor: 'var(--ivory)',
  color: 'var(--brown)',
  fontFamily: 'inherit',
  fontSize: '0.84rem',
  cursor: 'pointer',
};

const modalBackdropStyle: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  zIndex: 70,
  backgroundColor: 'rgba(32, 24, 18, 0.62)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '1rem',
};

const modalBoxStyle: React.CSSProperties = {
  width: 'min(740px, 100%)',
  maxHeight: '90dvh',
  overflowY: 'auto',
  padding: 'clamp(1.3rem, 3vw, 2rem)',
  backgroundColor: '#FFFDF9',
  border: '1px solid rgba(198, 167, 105, 0.5)',
};

const twoColStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
  gap: '0.85rem',
};

const iconCloseStyle: React.CSSProperties = {
  width: 38,
  height: 38,
  borderRadius: '50%',
  border: '1px solid rgba(198, 167, 105, 0.4)',
  background: 'transparent',
  color: 'var(--brown)',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
};
