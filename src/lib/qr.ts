import QRCode from 'qrcode';

/**
 * QR codes for the app's share link. Error correction H, so the app icon in
 * the middle (a fifth of the width) still leaves every code readable.
 */
export async function qrSvg(text: string): Promise<string> {
  return QRCode.toString(text, { type: 'svg', errorCorrectionLevel: 'H', margin: 0, color: { dark: '#1a1b25', light: '#ffffff' } });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/** A 1024 px PNG of the code with the app icon in the middle, for printing on a notice board. */
export async function qrPng(text: string, colour: string): Promise<Blob> {
  const size = 1024;
  const margin = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No canvas');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);
  const code = await loadImage(await QRCode.toDataURL(text, { errorCorrectionLevel: 'H', margin: 0, width: size - margin * 2, color: { dark: '#1a1b25', light: '#ffffff' } }));
  ctx.drawImage(code, margin, margin);

  const tile = Math.round(size * 0.2);
  const x = (size - tile) / 2;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(x - 12, x - 12, tile + 24, tile + 24, 48);
  ctx.fill();
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.roundRect(x, x, tile, tile, 40);
  ctx.fill();
  const glyph = await loadImage('/icons/islamic/mosque-01.svg');
  const g = tile * 0.56;
  ctx.drawImage(glyph, x + (tile - g) / 2, x + (tile - g) / 2, g, g);

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('No image'))), 'image/png'));
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
