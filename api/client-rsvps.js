// Read-only RSVP follow-up for the couple, protected by a random token.
// Only the SHA-256 hash of the token is stored on the invitation document.
// Requires FIREBASE_SERVICE_ACCOUNT_JSON in Vercel env (server-only secret,
// never in chat/repo). Without it this returns 501 and exposes nothing.
import { createHash, timingSafeEqual } from 'node:crypto';

let adminDb = null;
async function getDb() {
  if (adminDb) return adminDb;
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!raw) return null;
  const { initializeApp, cert, getApps } = await import('firebase-admin/app');
  const { getFirestore } = await import('firebase-admin/firestore');
  if (!getApps().length) initializeApp({ credential: cert(JSON.parse(raw)) });
  adminDb = getFirestore();
  return adminDb;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const slug = String(req.query.slug || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
  const token = String(req.query.token || '');
  if (!slug || token.length < 20) return res.status(400).json({ error: 'missing slug/token' });

  const db = await getDb().catch(() => null);
  if (!db) return res.status(501).json({ error: 'client follow-up not configured on server' });

  const invSnap = await db.collection('invitations').doc(slug).get();
  if (!invSnap.exists) return res.status(404).json({ error: 'not found' });
  const inv = invSnap.data();
  const expected = Buffer.from(String(inv.clientTokenHash || ''), 'hex');
  const actual = createHash('sha256').update(token).digest();
  if (!expected.length || expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
    return res.status(403).json({ error: 'invalid token' });
  }

  const snap = await db.collection('invitations').doc(slug).collection('rsvps')
    .orderBy('createdAt', 'desc').limit(1000).get();
  const rsvps = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  return res.status(200).json({
    couple: { groomAr: inv.groomAr, brideAr: inv.brideAr, groomEn: inv.groomEn, brideEn: inv.brideEn },
    rsvps,
  });
}
