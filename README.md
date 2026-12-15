# da3oa — دعوات زفاف رقمية فاخرة

**da3oa** is an Arabic-first digital wedding invitation studio. Each couple gets a
shareable invitation link with a 3D envelope opening, wax seal, countdown, venue map,
gallery, music, Arabic/English switching, calendar download, sharing, and RSVP or
guestbook responses.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Arabic-first marketing landing page |
| `/demo` | Live demo invitation |
| `/i/:slug` | Public invitation for a couple |
| `/admin` | Invitation studio / admin dashboard |

The landing page lazy-loads the invitation and admin routes, so visitors do not
download Three.js or Firebase until they open a demo, invitation, or the studio.

## Features

- 3D envelope opening with procedural paper and wax-seal textures
- 6 themes and 3 invitation layouts
- Arabic and English invitation content with RTL/LTR switching
- Countdown and post-wedding message
- Venue details and Google Maps link
- Couple photo and optional gallery
- Music toggle and optional custom MP3 URL
- RSVP or guestbook mode with customizable labels
- Admin RSVP review and Excel-friendly CSV export (UTF-8 BOM)
- Add-to-calendar `.ics` download, including optional `eventEndIso`
- Web Share API with WhatsApp fallback
- Firebase Authentication and Firestore-backed invitation management

## Tech stack

- React 19 + TypeScript
- Vite
- Three.js
- Firebase Authentication, Firestore, and Hosting
- Lucide icons
- Oxlint

## Getting started

Requirements: Node.js and npm.

```bash
npm ci
npm run dev
```

Then open the local URL printed by Vite.

## Scripts

```bash
npm run dev      # start the development server
npm run lint     # run Oxlint
npm run build    # type-check and create a production build in dist/
npm run preview  # preview the production build locally
```

## Configuration

Central public site settings live in `src/config/site.ts`:

- demo invitation slug
- WhatsApp order number already used by the product
- WhatsApp URL builder

Firebase client configuration currently lives in `src/firebase/client.ts`, and
Firestore access rules live in `firestore.rules`. Review both before changing the
Firebase project or admin access model.

## Project structure

```text
src/
  audio/        Wedding music controller
  components/   Invitation sections and ornaments
  config/       Public site configuration
  data/         Default/demo invitation
  firebase/     Firebase client and invitation service
  i18n/         Invitation and admin strings/presets
  pages/        Landing, invitation, and admin pages
  three/        3D envelope scene and procedural textures
  types/        Invitation and RSVP types
  utils/        Calendar/share and RSVP CSV helpers
```

## Deployment notes

The repository includes Firebase Hosting configuration in `firebase.json`, with SPA
rewrites to `index.html`. Build before deploying:

```bash
npm run build
```

Do not deploy from an unreviewed working tree. Check Firestore rules, authorized
domains, and the production Firebase project first.

## Known next steps

- Dynamic Open Graph metadata per invitation slug for WhatsApp previews
- Move uploaded invitation images from Firestore data URLs to Firebase Storage or a CDN
- Firebase App Check / anti-spam protection for public RSVP submissions
- Draft/published/archived invitation states
- Automated tests and CI
- RSVP analytics and couple-facing read-only dashboard

## License

Private project. All rights reserved unless the owner states otherwise.

## النشر على Vercel (GitHub → Vercel)

1. ارفع المشروع إلى GitHub (`main`).
2. في Vercel: **Add New → Project → Import** ريبو `da3oa`. الإعدادات تُقرأ من `vercel.json` تلقائيًا (Build: `npm run build`، Output: `dist`).
3. أضف متغيرات البيئة من `.env.example` في **Settings → Environment Variables** (اختياري لتشغيل الأساسيات، مطلوب لمتابعة العروسين وApp Check).
4. Deploy. روابط الدعوات `/i/:slug` تمر عبر `api/og.js` لتوليد معاينة واتساب باسم كل عروسين، وباقي المسارات SPA.

## خطوات Firebase اليدوية (مرة واحدة)

- **Storage:** فعّله من Firebase Console ثم انشر `storage.rules`. قبل التفعيل، رفع الصور يرجع تلقائيًا لطريقة Data URL القديمة.
- **Firestore rules:** راجع `firestore.rules` ثم انشرها من Console/CLI. لا تُنشر تلقائيًا من Vercel.
- **App Check:** سجّل التطبيق (reCAPTCHA v3)، ضع `VITE_RECAPTCHA_V3_SITE_KEY` في Vercel، ثم فعّل Enforcement بعد التأكد.
- **متابعة العروسين:** ضع `FIREBASE_SERVICE_ACCOUNT_JSON` كمتغير خادم فقط في Vercel (لا تضعه في الريبو أو الشات). من لوحة التحكم ولّد رابط متابعة لكل دعوة واحفظها؛ يظهر الرابط مرة واحدة ويُخزَّن الـhash فقط.

## المسارات

- `/` صفحة هبوط عربية لبيع الخدمة
- `/demo` دعوة تجريبية
- `/i/:slug` دعوة منشورة
- `/follow/:slug?token=...` متابعة RSVP للعروسين (قراءة فقط)
- `/admin` لوحة التحكم
