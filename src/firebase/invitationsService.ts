import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore';
import { DEFAULT_INVITATION } from '../data/defaultInvitation';
import type { InvitationConfig, RsvpEntry } from '../types/invitation';
import { db } from './client';

const INVITATIONS_COL = 'invitations';

export async function getInvitationBySlug(slug: string): Promise<InvitationConfig | null> {
  const cleanSlug = slug.trim().toLowerCase();
  if (!cleanSlug) return null;

  try {
    const snap = await getDoc(doc(db, INVITATIONS_COL, cleanSlug));
    if (snap.exists()) {
      return snap.data() as InvitationConfig;
    }
  } catch {
    // Fall back to default showcase if Firestore is unreachable or offline
  }

  if (cleanSlug === DEFAULT_INVITATION.slug) {
    return DEFAULT_INVITATION;
  }

  return null;
}

export async function listInvitations(): Promise<InvitationConfig[]> {
  const q = query(collection(db, INVITATIONS_COL), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as InvitationConfig);
}

export async function saveInvitation(inv: InvitationConfig): Promise<void> {
  const cleanSlug = inv.slug.trim().toLowerCase();
  await setDoc(doc(db, INVITATIONS_COL, cleanSlug), {
    ...inv,
    slug: cleanSlug,
    updatedAt: Date.now(),
  });
}

export async function deleteInvitation(slug: string): Promise<void> {
  const cleanSlug = slug.trim().toLowerCase();
  await deleteDoc(doc(db, INVITATIONS_COL, cleanSlug));
}

export async function submitRsvp(
  slug: string,
  payload: { name: string; attending: boolean; guests: number; note?: string }
): Promise<void> {
  const cleanSlug = slug.trim().toLowerCase();
  await addDoc(collection(db, INVITATIONS_COL, cleanSlug, 'rsvps'), {
    name: payload.name.trim().slice(0, 100),
    attending: payload.attending,
    guests: Math.max(1, Math.min(15, Math.floor(payload.guests))),
    note: (payload.note || '').trim().slice(0, 400),
    createdAt: Date.now(),
  });
}

export async function listRsvps(slug: string): Promise<RsvpEntry[]> {
  const cleanSlug = slug.trim().toLowerCase();
  const q = query(
    collection(db, INVITATIONS_COL, cleanSlug, 'rsvps'),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<RsvpEntry, 'id'>),
  }));
}
