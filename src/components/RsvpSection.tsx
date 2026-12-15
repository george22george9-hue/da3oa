import { Check } from 'lucide-react';
import { useState } from 'react';
import { submitRsvp } from '../firebase/invitationsService';
import { trackEvent } from '../utils/analytics';
import { TRANSLATIONS } from '../i18n/translations';
import type { InvitationConfig, InvitationLang } from '../types/invitation';

interface RsvpSectionProps {
  invitation: InvitationConfig;
  lang: InvitationLang;
}

export function RsvpSection({ invitation, lang }: RsvpSectionProps) {
  const [name, setName] = useState('');
  const [attending, setAttending] = useState(true);
  const [guests, setGuests] = useState(1);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedChoice, setSubmittedChoice] = useState<boolean | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [honeypot, setHoneypot] = useState('');

  if (!invitation.showRsvp) {
    return null;
  }

  const strings = TRANSLATIONS[lang];
  const cfg = invitation.rsvpConfig;
  const isGuestbook = cfg?.mode === 'guestbook';

  const defaultGbTitleAr = 'اترك لنا كلمة حلوة';
  const defaultGbTitleEn = 'Leave a Sweet Wish';
  const defaultGbSubAr = 'دعوة صادقة أو كلمة جميلة تبقى معنا للذكرى';
  const defaultGbSubEn = 'Share a warm blessing or memory for the couple';
  const defaultGbSubmitAr = 'إرسال التهنئة';
  const defaultGbSubmitEn = 'Send Wish';
  const defaultGbSuccessAr = 'شكرًا لك من القلب على كلماتك الجميلة ودعواتك الصادقة!';
  const defaultGbSuccessEn = 'Thank you from our hearts for your warm wishes!';

  const titleText =
    (lang === 'ar' ? cfg?.titleAr : cfg?.titleEn)?.trim() ||
    (isGuestbook ? (lang === 'ar' ? defaultGbTitleAr : defaultGbTitleEn) : strings.rsvpTitle);
  const subtitleText =
    (lang === 'ar' ? cfg?.subtitleAr : cfg?.subtitleEn)?.trim() ||
    (isGuestbook ? (lang === 'ar' ? defaultGbSubAr : defaultGbSubEn) : strings.rsvpSubtitle);
  const yesLabel =
    (lang === 'ar' ? cfg?.yesLabelAr : cfg?.yesLabelEn)?.trim() || strings.rsvpAttendYes;
  const noLabel =
    (lang === 'ar' ? cfg?.noLabelAr : cfg?.noLabelEn)?.trim() || strings.rsvpAttendNo;
  const submitLabel =
    (lang === 'ar' ? cfg?.submitLabelAr : cfg?.submitLabelEn)?.trim() ||
    (isGuestbook ? (lang === 'ar' ? defaultGbSubmitAr : defaultGbSubmitEn) : strings.rsvpSubmit);
  const successYesText =
    (lang === 'ar' ? cfg?.successYesAr : cfg?.successYesEn)?.trim() ||
    (isGuestbook ? (lang === 'ar' ? defaultGbSuccessAr : defaultGbSuccessEn) : strings.rsvpSuccessYes);
  const showGuestsCount = !isGuestbook && (cfg?.showGuestsCount ?? true);
  const showNote = isGuestbook ? true : (cfg?.showNote ?? true);
  const maxGuests = Math.max(1, Math.min(15, cfg?.maxGuests || 8));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || submitting) return;
    if (honeypot) { setSubmittedChoice(attending); return; } // silent bot trap
    const last = Number(localStorage.getItem(`rsvp_last_${invitation.slug}`) || 0);
    if (Date.now() - last < 60000) {
      setErrorMsg(lang === 'ar' ? 'استنى دقيقة قبل ما تبعت رد تاني.' : 'Please wait a minute before sending another response.');
      return;
    }
    setSubmitting(true);
    setErrorMsg('');

    try {
      await submitRsvp(invitation.slug, {
        name: name.trim(),
        attending: isGuestbook ? true : attending,
        guests: !isGuestbook && attending && showGuestsCount ? guests : 1,
        note: showNote ? note.trim() : '',
      });
      localStorage.setItem(`rsvp_last_${invitation.slug}`, String(Date.now()));
      trackEvent('rsvp_submit', invitation.slug);
      setSubmittedChoice(isGuestbook ? true : attending);
    } catch {
      setErrorMsg(strings.rsvpError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="rsvp"
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      aria-labelledby="rsvp-heading"
      style={{
        padding: 'clamp(4.5rem, 10vh, 7.5rem) 1.5rem',
        backgroundColor: 'var(--ivory)',
        borderTop: '1px solid rgba(198, 167, 105, 0.22)',
      }}
    >
      <div className="reveal-item" style={{ maxWidth: 640, margin: '0 auto', textAlign: 'center' }}>
        <p
          className={lang === 'ar' ? 'font-arabic' : 'font-micro'}
          style={{
            margin: '0 0 0.65rem',
            fontSize: lang === 'ar' ? '1.05rem' : '0.66rem',
            color: 'var(--gold-deep)',
          }}
        >
          {strings.rsvpTag}
        </p>
        <h2
          id="rsvp-heading"
          className={lang === 'ar' ? 'font-arabic' : 'font-editorial'}
          style={{
            margin: '0 0 0.6rem',
            fontSize: 'clamp(1.9rem, 4.8vw, 2.9rem)',
            fontWeight: 400,
            color: 'var(--brown)',
          }}
        >
          {titleText}
        </h2>
        <p
          className={lang === 'ar' ? 'font-arabic' : 'font-editorial'}
          style={{
            margin: '0 auto 2.5rem',
            fontSize: 'clamp(1.05rem, 2.5vw, 1.2rem)',
            fontStyle: lang === 'ar' ? 'normal' : 'italic',
            color: 'var(--brown-soft)',
          }}
        >
          {subtitleText}
        </p>

        {submittedChoice !== null ? (
          <div
            style={{
              padding: '2.2rem 1.5rem',
              border: '1px solid rgba(198, 167, 105, 0.45)',
              backgroundColor: 'var(--ivory-deep)',
            }}
          >
            <div
              style={{
                width: 44,
                height: 44,
                margin: '0 auto 1rem',
                borderRadius: '50%',
                border: '1px solid var(--gold)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--gold-deep)',
              }}
            >
              <Check size={20} />
            </div>
            <p
              className={lang === 'ar' ? 'font-arabic' : 'font-editorial'}
              style={{
                margin: 0,
                fontSize: 'clamp(1.12rem, 2.6vw, 1.32rem)',
                color: 'var(--brown)',
                lineHeight: 1.7,
              }}
            >
              {submittedChoice ? successYesText : strings.rsvpSuccessNo}
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            style={{
              textAlign: lang === 'ar' ? 'right' : 'left',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.25rem',
              padding: 'clamp(1.6rem, 4vw, 2.6rem)',
              border: '1px solid rgba(198, 167, 105, 0.35)',
              backgroundColor: 'var(--surface-card)',
            }}
          >
            <input type="text" name="website" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }} />
            <div>
              <label
                htmlFor="rsvp-name"
                className={lang === 'ar' ? 'font-arabic' : 'font-micro'}
                style={{
                  display: 'block',
                  marginBottom: '0.45rem',
                  fontSize: lang === 'ar' ? '1rem' : '0.62rem',
                  color: 'var(--brown-muted)',
                }}
              >
                {strings.rsvpName}
              </label>
              <input
                id="rsvp-name"
                type="text"
                required
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={strings.rsvpNamePlaceholder}
                style={{
                  width: '100%',
                  minHeight: 46,
                  padding: '0.7rem 0.95rem',
                  border: '1px solid rgba(198, 167, 105, 0.45)',
                  backgroundColor: 'var(--ivory)',
                  color: 'var(--brown)',
                  fontFamily: lang === 'ar' ? 'var(--font-arabic)' : 'var(--font-serif)',
                  fontSize: '1.08rem',
                  outline: 'none',
                }}
              />
            </div>

            {!isGuestbook && (
              <div>
                <span
                  className={lang === 'ar' ? 'font-arabic' : 'font-micro'}
                  style={{
                    display: 'block',
                    marginBottom: '0.55rem',
                    fontSize: lang === 'ar' ? '1rem' : '0.62rem',
                    color: 'var(--brown-muted)',
                  }}
                >
                  {strings.rsvpAttendance}
                </span>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <button
                    type="button"
                    onClick={() => setAttending(true)}
                    style={{
                      minHeight: 46,
                      padding: '0.6rem 0.75rem',
                      border: attending
                        ? '1px solid var(--gold-deep)'
                        : '1px solid rgba(198, 167, 105, 0.35)',
                      backgroundColor: attending ? 'var(--champagne-light)' : 'var(--ivory)',
                      color: 'var(--brown)',
                      fontFamily: lang === 'ar' ? 'var(--font-arabic)' : 'var(--font-serif)',
                      fontSize: '1rem',
                      cursor: 'pointer',
                    }}
                  >
                    {yesLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAttending(false)}
                    style={{
                      minHeight: 46,
                      padding: '0.6rem 0.75rem',
                      border: !attending
                        ? '1px solid var(--gold-deep)'
                        : '1px solid rgba(198, 167, 105, 0.35)',
                      backgroundColor: !attending ? 'var(--champagne-light)' : 'var(--ivory)',
                      color: 'var(--brown)',
                      fontFamily: lang === 'ar' ? 'var(--font-arabic)' : 'var(--font-serif)',
                      fontSize: '1rem',
                      cursor: 'pointer',
                    }}
                  >
                    {noLabel}
                  </button>
                </div>
              </div>
            )}

            {attending && showGuestsCount && (
              <div>
                <label
                  htmlFor="rsvp-guests"
                  className={lang === 'ar' ? 'font-arabic' : 'font-micro'}
                  style={{
                    display: 'block',
                    marginBottom: '0.45rem',
                    fontSize: lang === 'ar' ? '1rem' : '0.62rem',
                    color: 'var(--brown-muted)',
                  }}
                >
                  {strings.rsvpGuests}
                </label>
                <select
                  id="rsvp-guests"
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  style={{
                    width: '100%',
                    minHeight: 46,
                    padding: '0.65rem 0.9rem',
                    border: '1px solid rgba(198, 167, 105, 0.45)',
                    backgroundColor: 'var(--ivory)',
                    color: 'var(--brown)',
                    fontFamily: 'var(--font-serif)',
                    fontSize: '1.1rem',
                  }}
                >
                  {Array.from({ length: maxGuests }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {showNote && (
              <div>
                <label
                  htmlFor="rsvp-note"
                  className={lang === 'ar' ? 'font-arabic' : 'font-micro'}
                  style={{
                    display: 'block',
                    marginBottom: '0.45rem',
                    fontSize: lang === 'ar' ? '1rem' : '0.62rem',
                    color: 'var(--brown-muted)',
                  }}
                >
                  {strings.rsvpNote}
                </label>
                <textarea
                  id="rsvp-note"
                  rows={2}
                  maxLength={350}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={strings.rsvpNotePlaceholder}
                  style={{
                    width: '100%',
                    padding: '0.7rem 0.95rem',
                    border: '1px solid rgba(198, 167, 105, 0.45)',
                    backgroundColor: 'var(--ivory)',
                    color: 'var(--brown)',
                    fontFamily: lang === 'ar' ? 'var(--font-arabic)' : 'var(--font-serif)',
                    fontSize: '1.05rem',
                    resize: 'vertical',
                  }}
                />
              </div>
            )}

            {errorMsg && (
              <p style={{ margin: 0, color: '#9E3A3A', fontSize: '0.95rem', textAlign: 'center' }}>
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-luxury"
              style={{
                width: '100%',
                marginTop: '0.3rem',
                fontFamily: lang === 'ar' ? 'var(--font-arabic)' : 'var(--font-sans)',
                fontSize: lang === 'ar' ? '1.08rem' : '0.72rem',
                letterSpacing: lang === 'ar' ? '0' : '0.22em',
                textTransform: lang === 'ar' ? 'none' : 'uppercase',
              }}
            >
              {submitting ? strings.rsvpSubmitting : submitLabel}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
