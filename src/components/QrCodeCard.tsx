import QRCode from 'qrcode';
import { useEffect, useState } from 'react';

export function QrCodeCard({ url, label }: { url: string; label: string }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    let active = true;
    QRCode.toDataURL(url, { width: 360, margin: 2, color: { dark: '#3b2d24', light: '#fffaf0' } })
      .then((data) => { if (active) setSrc(data); })
      .catch(() => undefined);
    return () => { active = false; };
  }, [url]);
  if (!src) return null;
  return (
    <figure style={{ margin: 0, textAlign: 'center' }}>
      <img src={src} alt={label} width={180} height={180} style={{ border: '1px solid rgba(198,167,105,.4)', background: '#fffaf0' }} />
      <figcaption style={{ marginTop: '.5rem', color: 'var(--brown-soft)' }}>{label}</figcaption>
      <a href={src} download="da3oa-qr.png" style={{ color: 'var(--gold-deep)' }}>تنزيل QR</a>
    </figure>
  );
}
