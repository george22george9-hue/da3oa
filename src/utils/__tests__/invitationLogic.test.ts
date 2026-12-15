import { describe, expect, it } from 'vitest';
import { eventEndDate, isPubliclyVisible, normalizeSlug, slugifyInvitation } from '../invitationLogic';
import { buildRsvpCsv } from '../rsvpCsv';

describe('slug logic', () => {
  it('slugifies names', () => expect(slugifyInvitation('Ahmed', 'Menna')).toBe('ahmed-menna'));
  it('normalizes slugs', () => expect(normalizeSlug('  Ahmed & Menna!! ')).toBe('ahmed-menna'));
});
describe('visibility', () => {
  it('old invitations without status stay published', () => expect(isPubliclyVisible({})).toBe(true));
  it('drafts and archived are hidden', () => {
    expect(isPubliclyVisible({ status: 'draft' })).toBe(false);
    expect(isPubliclyVisible({ status: 'archived' })).toBe(false);
    expect(isPubliclyVisible({ status: 'published' })).toBe(true);
  });
});
describe('event end / ICS basis', () => {
  it('uses configured end', () => {
    const end = eventEndDate({ eventDateIso: '2027-02-14T16:00:00+02:00', eventEndIso: '2027-02-14T20:00:00+02:00' });
    expect(end?.toISOString()).toBe('2027-02-14T18:00:00.000Z');
  });
  it('falls back to +3h', () => {
    const end = eventEndDate({ eventDateIso: '2027-02-14T16:00:00+02:00' });
    expect(end?.toISOString()).toBe('2027-02-14T17:00:00.000Z');
  });
  it('rejects invalid dates', () => expect(eventEndDate({ eventDateIso: 'nope' })).toBeNull());
});
describe('RSVP CSV', () => {
  it('has BOM, Arabic, escaping and formula protection', () => {
    const csv = buildRsvpCsv([{ id: '1', name: '=HYPERLINK("x")', attending: true, guests: 2, note: 'أهلًا, "بكم"', createdAt: 0 }]);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv).toContain('سيحضر');
    expect(csv).toContain("'=HYPERLINK");
    expect(csv).toContain('""بكم""');
  });
});
