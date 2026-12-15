import type { RsvpEntry } from '../types/invitation';

function escapeCsvCell(value: string | number | boolean): string {
  let text = String(value ?? '');

  // Prevent spreadsheet formula injection when a guest name/note starts
  // with a character Excel or Sheets may interpret as a formula.
  if (/^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }

  return `"${text.replace(/"/g, '""')}"`;
}

export function buildRsvpCsv(rsvps: RsvpEntry[]): string {
  const headers = [
    'الاسم',
    'الحضور',
    'عدد الضيوف',
    'الرسالة',
    'تاريخ الرد (ISO)',
    'تاريخ الرد (محلي)',
    'معرف الرد',
  ];

  const rows = rsvps.map((rsvp) => {
    const createdAt = new Date(rsvp.createdAt);
    const hasValidDate = !Number.isNaN(createdAt.getTime());

    return [
      rsvp.name,
      rsvp.attending ? 'سيحضر' : 'اعتذر',
      rsvp.guests,
      rsvp.note ?? '',
      hasValidDate ? createdAt.toISOString() : '',
      hasValidDate
        ? createdAt.toLocaleString('ar-EG', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
          })
        : '',
      rsvp.id,
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  // UTF-8 BOM helps Excel detect Arabic text correctly.
  return `\uFEFF${[headers.map(escapeCsvCell).join(','), ...rows].join('\r\n')}\r\n`;
}

export function downloadRsvpCsv(slug: string, rsvps: RsvpEntry[]): void {
  const csv = buildRsvpCsv(rsvps);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const date = new Date().toISOString().slice(0, 10);

  link.href = url;
  link.download = `${slug}-rsvps-${date}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
