import type { Listing } from '../api/types';

/** Foto de capa do anúncio: a destacada, ou a primeira; null quando não há foto. */
export function coverOf(l: Listing): string | null {
  const photos = l.medias.filter((m) => m.tipo === 'FOTO');
  const p = photos.find((m) => m.is_highlight) ?? photos[0];
  return p ? p.thumbnail_url ?? p.url_optimized : null;
}

export const titleOf = (l: Listing) => l.titulo?.trim() || 'Sem título';

/**
 * Regras de mídia do servidor (media/views.py): fotos JPEG/PNG/WebP/HEIC até 10 MB;
 * vídeos MP4/MOV até 100 MB; 50 fotos e 5 vídeos por USUÁRIO; 30 envios por hora.
 * O app pré-valida para dar retorno rápido; o servidor decide.
 */
export const PHOTO_MAX_MB = 10;
export const VIDEO_MAX_MB = 100;
export const MAX_PHOTOS_PER_USER = 50;
export const MAX_VIDEOS_PER_USER = 5;

const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];
const PHOTO_EXT = /\.(jpe?g|png|webp|heic|heif)$/i;
const VIDEO_TYPES = ['video/mp4', 'video/quicktime'];
const VIDEO_EXT = /\.(mp4|mov)$/i;

export function checkFile(file: { name: string; type: string; size: number }, kind: 'FOTO' | 'VIDEO'): string | null {
  const okType = kind === 'FOTO'
    ? PHOTO_TYPES.includes(file.type) || (!file.type && PHOTO_EXT.test(file.name))
    : VIDEO_TYPES.includes(file.type) || (!file.type && VIDEO_EXT.test(file.name));
  if (!okType) return kind === 'FOTO' ? 'Use fotos em JPG, PNG, WebP ou HEIC.' : 'Use vídeos em MP4 ou MOV.';
  const max = kind === 'FOTO' ? PHOTO_MAX_MB : VIDEO_MAX_MB;
  if (file.size > max * 1024 * 1024) return `Arquivo muito grande. O máximo é ${max} MB.`;
  return null;
}

/** Reduz a foto (lado maior 1600 px, JPEG 82%) antes do envio. Se não conseguir, envia o original. */
export async function preparePhoto(file: File): Promise<{ blob: Blob; name: string }> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext('2d')?.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close();
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.82));
    if (blob && blob.size < file.size) return { blob, name: `${file.name.replace(/\.[^.]+$/, '') || 'foto'}.jpg` };
  } catch { /* formato que o WebView não decodifica (ex.: HEIC): envia como está */ }
  return { blob: file, name: file.name || 'foto.jpg' };
}

/** Abre o seletor nativo (galeria ou câmera, conforme o Android oferecer). */
export function pickFile(accept: string): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.onchange = () => resolve(input.files?.[0] ?? null);
    input.addEventListener('cancel', () => resolve(null));
    input.click();
  });
}
