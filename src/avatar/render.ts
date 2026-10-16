import type { ComposedLayer } from './compose';
import { buildColorPairs, recolorPixels } from './palette';

export interface PixelData {
  data: Uint8ClampedArray;
}

/** O pedaço do CanvasRenderingContext2D que o desenho usa (permite testar com objetos falsos). */
export interface Context2D {
  imageSmoothingEnabled: boolean;
  drawImage(image: unknown, dx: number, dy: number): void;
  getImageData(sx: number, sy: number, sw: number, sh: number): PixelData;
  putImageData(data: PixelData, dx: number, dy: number): void;
}

export interface CanvasLike {
  getContext(kind: '2d'): Context2D | null;
  toDataURL(type: string): string;
}

export interface RenderDeps {
  createCanvas(size: number): CanvasLike | null;
  loadImage(url: string): Promise<unknown>;
}

const FRAME = 64;

function browserCanvas(size: number): CanvasLike | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return canvas as unknown as CanvasLike;
}

function browserImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`não carregou ${url}`));
    img.src = url;
  });
}

export const browserDeps: RenderDeps = { createCanvas: browserCanvas, loadImage: browserImage };

/** URL pública de um quadro (`assets/lpc/...`), respeitando o `base` do Vite. */
export function assetUrl(file: string): string {
  return `${import.meta.env.BASE_URL}${file}`;
}

let canvasSupport: boolean | null = null;

/** Há canvas 2D neste ambiente? (No jsdom dos testes, não há.) */
export function canRenderAvatars(deps: RenderDeps = browserDeps): boolean {
  if (deps !== browserDeps) return deps.createCanvas(1)?.getContext('2d') != null;
  canvasSupport ??= browserCanvas(1)?.getContext('2d') != null;
  return canvasSupport;
}

/** Chave estável de um conjunto de camadas, para o cache. */
export function layersKey(layers: readonly ComposedLayer[]): string {
  return layers.map((l) => `${l.file}#${l.recolor.map((m) => m.target.join(',')).join('/')}`).join('|');
}

export interface DrawResult {
  /** PNG em `data:`; null quando não há canvas. */
  url: string | null;
  /** Arquivos que não carregaram (camadas puladas). */
  missing: string[];
}

/**
 * Desenha as camadas num quadro 64×64 e devolve um `data:` PNG.
 * Camada cuja imagem não carrega é pulada e listada em `missing`; sem canvas, `url` é null.
 */
export async function drawAvatar(layers: readonly ComposedLayer[], deps: RenderDeps = browserDeps): Promise<DrawResult> {
  const canvas = deps.createCanvas(FRAME);
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return { url: null, missing: [] };
  ctx.imageSmoothingEnabled = false;
  const images = await Promise.all(layers.map((l) => deps.loadImage(assetUrl(l.file)).catch(() => null)));
  const missing: string[] = [];
  layers.forEach((layer, i) => {
    const image = images[i];
    if (image === null) {
      missing.push(layer.file);
      return;
    }
    const pairs = layer.recolor.flatMap((m) => buildColorPairs(m.source, m.target));
    if (pairs.length === 0) {
      ctx.drawImage(image, 0, 0);
      return;
    }
    const scratch = deps.createCanvas(FRAME);
    const sctx = scratch?.getContext('2d');
    if (!scratch || !sctx) return;
    sctx.drawImage(image, 0, 0);
    const pixels = sctx.getImageData(0, 0, FRAME, FRAME);
    recolorPixels(pixels.data, pairs);
    sctx.putImageData(pixels, 0, 0);
    ctx.drawImage(scratch, 0, 0);
  });
  return { url: canvas.toDataURL('image/png'), missing };
}

const CACHE_LIMIT = 120;
const cache = new Map<string, Promise<string | null>>();

/** `drawAvatar` com cache. Desenho incompleto (imagem que não carregou) ou com erro não fica no cache. */
export function renderAvatar(layers: readonly ComposedLayer[], deps: RenderDeps = browserDeps): Promise<string | null> {
  const key = layersKey(layers);
  const hit = cache.get(key);
  if (hit) return hit;
  const pending = drawAvatar(layers, deps).then(
    ({ url, missing }) => {
      if (missing.length > 0) {
        cache.delete(key);
        console.warn(`Avatar: não carregou ${missing.join(', ')}`);
      }
      return url;
    },
    (error: unknown) => {
      cache.delete(key);
      console.warn('Avatar: falha ao desenhar', error);
      return null;
    },
  );
  cache.set(key, pending);
  if (cache.size > CACHE_LIMIT) cache.delete(cache.keys().next().value as string);
  return pending;
}
