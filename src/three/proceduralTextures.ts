import * as THREE from 'three';
import type { InvitationTheme, SealTone } from '../types/invitation';

export interface WaxSealTextureSet {
  diffuseMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

export const THEME_3D_PALETTES: Record<
  InvitationTheme,
  {
    bgHex: string;
    paperHex: string;
    paperTint: string;
    innerHex: string;
    foilHex: string;
    cardBgHex: string;
    cardInkHex: string;
    cardAccentHex: string;
    cardMutedHex: string;
    botanicalHex: string;
    stemHex: string;
  }
> = {
  'ivory-gold': {
    bgHex: '#FAF7F2',
    paperHex: '#F6EFE3',
    paperTint: '#FBF6EE',
    innerHex: '#E7D7BE',
    foilHex: '#C9A86A',
    cardBgHex: '#FBF7F0',
    cardInkHex: '#2C221E',
    cardAccentHex: '#B99451',
    cardMutedHex: '#86766B',
    botanicalHex: '#D5C7B2',
    stemHex: '#BFA988',
  },
  'midnight-noir': {
    bgHex: '#141210',
    paperHex: '#26221E',
    paperTint: '#2E2823',
    innerHex: '#3A3126',
    foilHex: '#DFC080',
    cardBgHex: '#1C1916',
    cardInkHex: '#F5EFE6',
    cardAccentHex: '#DFC080',
    cardMutedHex: '#A69987',
    botanicalHex: '#6E6254',
    stemHex: '#9C8458',
  },
  'emerald-botanical': {
    bgHex: '#F4F7F4',
    paperHex: '#EAF0EA',
    paperTint: '#F2F6F2',
    innerHex: '#D5E0D7',
    foilHex: '#B69556',
    cardBgHex: '#F7FAF7',
    cardInkHex: '#1B2E24',
    cardAccentHex: '#8E7038',
    cardMutedHex: '#667D70',
    botanicalHex: '#B8C9BA',
    stemHex: '#8FA693',
  },
  'blush-rose': {
    bgHex: '#FBF5F4',
    paperHex: '#F5E9E7',
    paperTint: '#FAF0EE',
    innerHex: '#EAD6D3',
    foilHex: '#C29286',
    cardBgHex: '#FDF8F7',
    cardInkHex: '#362426',
    cardAccentHex: '#96655A',
    cardMutedHex: '#8C7073',
    botanicalHex: '#DEC5C1',
    stemHex: '#C29A93',
  },
  'royal-sapphire': {
    bgHex: '#0F1826',
    paperHex: '#19263B',
    paperTint: '#20304A',
    innerHex: '#2B3F5E',
    foilHex: '#DFC286',
    cardBgHex: '#152033',
    cardInkHex: '#F4F1EA',
    cardAccentHex: '#DFC286',
    cardMutedHex: '#9BA6B8',
    botanicalHex: '#4E6280',
    stemHex: '#A68D5B',
  },
  'terracotta-linen': {
    bgHex: '#F6EFE9',
    paperHex: '#EFE3D9',
    paperTint: '#F5ECE4',
    innerHex: '#E2CFC1',
    foilHex: '#A9644F',
    cardBgHex: '#FAF5F0',
    cardInkHex: '#33211B',
    cardAccentHex: '#8C4C39',
    cardMutedHex: '#8A6D62',
    botanicalHex: '#D8BFB0',
    stemHex: '#B38572',
  },
};

const SEAL_PALETTES: Record<
  SealTone,
  { highlight: string; mid: string; edge: string; text: string; ringLight: string }
> = {
  'champagne-gold': {
    highlight: '#DFC388',
    mid: '#C4A15C',
    edge: '#9E7C3C',
    text: '#E8CF96',
    ringLight: 'rgba(246, 229, 188, 0.55)',
  },
  'muted-burgundy': {
    highlight: '#9E535A',
    mid: '#7B383F',
    edge: '#582228',
    text: '#D9B89C',
    ringLight: 'rgba(232, 198, 178, 0.48)',
  },
  'emerald-sage': {
    highlight: '#6F8A75',
    mid: '#4F6A56',
    edge: '#344B3A',
    text: '#E0CFA4',
    ringLight: 'rgba(235, 222, 188, 0.5)',
  },
};

export function createCottonPaperDiffuseTexture(
  theme: InvitationTheme = 'ivory-gold'
): THREE.CanvasTexture {
  const palette = THEME_3D_PALETTES[theme] || THEME_3D_PALETTES['ivory-gold'];
  const size = 256;
  const diffCanvas = document.createElement('canvas');
  diffCanvas.width = size;
  diffCanvas.height = size;
  const dCtx = diffCanvas.getContext('2d')!;

  dCtx.fillStyle = palette.paperHex;
  dCtx.fillRect(0, 0, size, size);

  const grad = dCtx.createRadialGradient(
    size * 0.45,
    size * 0.4,
    size * 0.08,
    size * 0.5,
    size * 0.5,
    size * 0.75
  );
  grad.addColorStop(
    0,
    theme === 'midnight-noir' || theme === 'royal-sapphire'
      ? 'rgba(255, 240, 214, 0.08)'
      : 'rgba(255, 252, 246, 0.42)'
  );
  grad.addColorStop(
    1,
    theme === 'midnight-noir' || theme === 'royal-sapphire'
      ? 'rgba(0, 0, 0, 0.25)'
      : 'rgba(218, 202, 180, 0.22)'
  );
  dCtx.fillStyle = grad;
  dCtx.fillRect(0, 0, size, size);

  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = 0; i < 650; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 2 + rand() * 5;
    const angle = rand() * Math.PI * 2;
    const light = rand() > 0.45;
    dCtx.strokeStyle = light
      ? `rgba(255, 253, 249, ${0.14 + rand() * 0.14})`
      : `rgba(186, 168, 144, ${0.06 + rand() * 0.08})`;
    dCtx.lineWidth = 0.6;
    dCtx.beginPath();
    dCtx.moveTo(x, y);
    dCtx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    dCtx.stroke();
  }

  const diffuseMap = new THREE.CanvasTexture(diffCanvas);
  diffuseMap.colorSpace = THREE.SRGBColorSpace;
  diffuseMap.wrapS = THREE.RepeatWrapping;
  diffuseMap.wrapT = THREE.RepeatWrapping;
  return diffuseMap;
}

export function createSoftShadowTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 192;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.shadowColor = 'rgba(104, 82, 60, 0.34)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = 'rgba(104, 82, 60, 0.22)';
  ctx.beginPath();
  ctx.roundRect(46, 42, w - 92, h - 84, 8);
  ctx.fill();
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createWaxSealTextures(
  monogram = 'A & M',
  sealTone: SealTone = 'champagne-gold'
): WaxSealTextureSet {
  const size = 256;
  const palette = SEAL_PALETTES[sealTone] || SEAL_PALETTES['champagne-gold'];
  const cleanMonogram = monogram.trim() || 'A & M';

  const diffCanvas = document.createElement('canvas');
  diffCanvas.width = size;
  diffCanvas.height = size;
  const dCtx = diffCanvas.getContext('2d')!;

  const grad = dCtx.createRadialGradient(
    size * 0.38,
    size * 0.35,
    size * 0.05,
    size * 0.5,
    size * 0.5,
    size * 0.5
  );
  grad.addColorStop(0, palette.highlight);
  grad.addColorStop(0.55, palette.mid);
  grad.addColorStop(1, palette.edge);
  dCtx.fillStyle = grad;
  dCtx.fillRect(0, 0, size, size);

  dCtx.strokeStyle = 'rgba(40, 26, 20, 0.35)';
  dCtx.lineWidth = 4;
  dCtx.beginPath();
  dCtx.arc(size / 2, size / 2, size * 0.36, 0, Math.PI * 2);
  dCtx.stroke();

  dCtx.strokeStyle = palette.ringLight;
  dCtx.lineWidth = 1.5;
  dCtx.beginPath();
  dCtx.arc(size / 2, size / 2, size * 0.34, 0, Math.PI * 2);
  dCtx.stroke();

  const fontSize = cleanMonogram.length > 5 ? 42 : 52;
  dCtx.fillStyle = palette.text;
  dCtx.textAlign = 'center';
  dCtx.textBaseline = 'middle';
  dCtx.font = `500 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
  dCtx.fillText(cleanMonogram, size / 2, size / 2 + 2);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  bCtx.fillStyle = '#686868';
  bCtx.fillRect(0, 0, size, size);

  bCtx.strokeStyle = '#E0E0E0';
  bCtx.lineWidth = 22;
  bCtx.beginPath();
  bCtx.arc(size / 2, size / 2, size * 0.44, 0, Math.PI * 2);
  bCtx.stroke();

  bCtx.strokeStyle = '#CFCFCF';
  bCtx.lineWidth = 3.5;
  bCtx.beginPath();
  bCtx.arc(size / 2, size / 2, size * 0.35, 0, Math.PI * 2);
  bCtx.stroke();

  bCtx.fillStyle = '#F5F5F5';
  bCtx.textAlign = 'center';
  bCtx.textBaseline = 'middle';
  bCtx.font = `500 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
  bCtx.fillText(cleanMonogram, size / 2, size / 2 + 2);

  const diffuseMap = new THREE.CanvasTexture(diffCanvas);
  diffuseMap.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);

  return { diffuseMap, bumpMap };
}

export function createCardFrontTexture(opts?: {
  groom?: string;
  bride?: string;
  blessingAr?: string;
  metaLine?: string;
  theme?: InvitationTheme;
}): THREE.CanvasTexture {
  const theme = opts?.theme || 'ivory-gold';
  const palette = THEME_3D_PALETTES[theme] || THEME_3D_PALETTES['ivory-gold'];
  const groom = (opts?.groom || 'AHMED').toUpperCase();
  const bride = (opts?.bride || 'MENNA').toUpperCase();
  const blessingAr = (opts?.blessingAr || 'بكل الحب، ندعوكم لتشاركونا أجمل لحظات العمر').replace(
    /\n/g,
    ' '
  );
  const metaLine = (opts?.metaLine || '12 DECEMBER 2026  •  ALMASA OPEN AIR').toUpperCase();

  const w = 768;
  const h = 540;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = palette.cardBgHex;
  ctx.fillRect(0, 0, w, h);

  const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, 45, w * 0.5, h * 0.5, w * 0.65);
  grad.addColorStop(
    0,
    theme === 'midnight-noir' || theme === 'royal-sapphire'
      ? 'rgba(255, 240, 210, 0.06)'
      : 'rgba(255, 255, 255, 0.45)'
  );
  grad.addColorStop(
    1,
    theme === 'midnight-noir' || theme === 'royal-sapphire'
      ? 'rgba(0, 0, 0, 0.25)'
      : 'rgba(218, 202, 178, 0.24)'
  );
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = palette.foilHex;
  ctx.globalAlpha = 0.75;
  ctx.lineWidth = 2;
  ctx.strokeRect(27, 27, w - 54, h - 54);

  ctx.globalAlpha = 0.36;
  ctx.lineWidth = 1;
  ctx.strokeRect(36, 36, w - 72, h - 72);
  ctx.globalAlpha = 1;

  ctx.fillStyle = palette.foilHex;
  for (const [cx, cy] of [
    [36, 36],
    [w - 36, 36],
    [36, h - 36],
    [w - 36, h - 36],
  ]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = palette.cardMutedHex;
  ctx.textAlign = 'center';
  ctx.font = '400 13px Montserrat, sans-serif';
  ctx.fillText('TOGETHER WITH OUR FAMILIES', w / 2, 111);

  ctx.strokeStyle = palette.foilHex;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 40, 130);
  ctx.lineTo(w / 2 + 40, 130);
  ctx.stroke();

  const nameFontSize = Math.max(groom.length, bride.length) > 8 ? 48 : 58;
  ctx.fillStyle = palette.cardInkHex;
  ctx.font = `400 ${nameFontSize}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(groom, w / 2, 208);

  ctx.fillStyle = palette.cardAccentHex;
  ctx.font = 'italic 400 33px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('&', w / 2, 254);

  ctx.fillStyle = palette.cardInkHex;
  ctx.font = `400 ${nameFontSize}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(bride, w / 2, 309);

  ctx.fillStyle = palette.cardMutedHex;
  ctx.font = '400 22px "Amiri", Georgia, serif';
  ctx.fillText(blessingAr, w / 2, 372, w - 120);

  ctx.fillStyle = palette.cardMutedHex;
  ctx.font = '400 13px Montserrat, sans-serif';
  ctx.fillText(metaLine, w / 2, 434, w - 120);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
