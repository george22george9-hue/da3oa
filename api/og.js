// Dynamic WhatsApp/OG metadata per invitation (Vercel serverless function).
// vercel.json rewrites /i/:slug here; we fetch the public invitation doc from
// Firestore REST, inject per-couple meta into the SPA shell, and return it.
// Any failure falls back to the generic shell so guests always reach the app.
const PROJECT = process.env.FIREBASE_PROJECT_ID || 'ahmed-menna-2026';

function esc(v = '') {
  return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function field(doc, name) {
  const f = doc?.fields?.[name];
  return f?.stringValue || '';
}

export default async function handler(req, res) {
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const host = req.headers.host;
  const origin = `${proto}://${host}`;
  const slug = String(req.query.slug || '').toLowerCase().replace(/[^a-z0-9-]/g, '');

  let shell = '';
  try {
    const shellRes = await fetch(`${origin}/index.html`);
    shell = await shellRes.text();
  } catch {
    shell = '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><title>da3oa</title></head><body><div id="root"></div></body></html>';
  }

  try {
    if (slug) {
      const url = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/invitations/${encodeURIComponent(slug)}`;
      const r = await fetch(url);
      if (r.ok) {
        const doc = await r.json();
        const status = field(doc, 'status');
        if (!status || status === 'published') {
          const groomAr = field(doc, 'groomAr'), brideAr = field(doc, 'brideAr');
          const groomEn = field(doc, 'groomEn'), brideEn = field(doc, 'brideEn');
          const venueAr = field(doc, 'venueNameAr');
          const photo = field(doc, 'couplePhotoUrl');
          const title = groomAr && brideAr ? `دعوة زفاف ${groomAr} و ${brideAr}` : `${groomEn} & ${brideEn} — Wedding Invitation`;
          const desc = `يسعدنا دعوتكم لحضور حفل زفاف ${groomAr} و ${brideAr}${venueAr ? ` في ${venueAr}` : ''} — افتحوا الدعوة لتأكيد الحضور.`;
          const image = photo && photo.startsWith('http') ? photo : `${origin}/og-invitation.png`;
          const pageUrl = `${origin}/i/${slug}`;
          shell = shell
            .replace(/<title>.*?<\/title>/, `<title>${esc(title)} | da3oa</title>`)
            .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${esc(pageUrl)}$2`)
            .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(title)}$2`)
            .replace(/(<meta\s+property="og:description"\s+content=")[^"]*(")/, `$1${esc(desc)}$2`)
            .replace(/(<meta property="og:image" content=")[^"]*(")/, `$1${esc(image)}$2`)
            .replace(/(<meta property="og:image:secure_url" content=")[^"]*(")/, `$1${esc(image)}$2`)
            .replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${esc(title)}$2`)
            .replace(/(<meta\s+name="twitter:description"\s+content=")[^"]*(")/, `$1${esc(desc)}$2`)
            .replace(/(<meta name="twitter:image" content=")[^"]*(")/, `$1${esc(image)}$2`);
        }
      }
    }
  } catch { /* fall through with generic shell */ }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=86400');
  res.status(200).send(shell);
}
