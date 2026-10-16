import type { ComposedLayer } from './compose';
import { canRenderAvatars, drawAvatar, layersKey, type CanvasLike, type Context2D, type PixelData, type RenderDeps } from './render';

interface FakeCanvas extends CanvasLike {
  calls: string[];
}

function fakeDeps(failing: string[] = []): RenderDeps & { canvases: FakeCanvas[] } {
  const canvases: FakeCanvas[] = [];
  return {
    canvases,
    createCanvas: () => {
      const calls: string[] = [];
      const pixels: PixelData = { data: new Uint8ClampedArray([204, 134, 101, 255]) };
      const ctx: Context2D = {
        imageSmoothingEnabled: true,
        drawImage: (image) => calls.push(`draw ${typeof image === 'string' ? image : 'canvas'}`),
        getImageData: () => pixels,
        putImageData: (data) => calls.push(`put ${[...data.data].join(',')}`),
      };
      const canvas: FakeCanvas = { calls, getContext: () => ctx, toDataURL: () => 'data:image/png;base64,FAKE' };
      canvases.push(canvas);
      return canvas;
    },
    loadImage: (url) => (failing.some((f) => url.endsWith(f)) ? Promise.reject(new Error('404')) : Promise.resolve(url)),
  };
}

const layer = (file: string, recolor: ComposedLayer['recolor'] = []): ComposedLayer => ({ partId: file, slot: 'corpo', file, z: 0, recolor });

describe('drawAvatar', () => {
  it('desenha as camadas na ordem recebida e devolve um PNG', async () => {
    const deps = fakeDeps();
    const url = await drawAvatar([layer('a.png'), layer('b.png')], deps);
    expect(url).toBe('data:image/png;base64,FAKE');
    expect(deps.canvases[0].calls).toEqual(['draw /a.png', 'draw /b.png']);
  });

  it('troca a paleta numa tela separada antes de desenhar', async () => {
    const deps = fakeDeps();
    await drawAvatar([layer('pele.png', [{ source: ['#CC8665'], target: ['#7F4C31'] }])], deps);
    expect(deps.canvases[1].calls).toEqual(['draw /pele.png', 'put 127,76,49,255']);
    expect(deps.canvases[0].calls).toEqual(['draw canvas']);
  });

  it('pula a camada cuja imagem não carrega', async () => {
    const deps = fakeDeps(['quebrada.png']);
    const url = await drawAvatar([layer('quebrada.png'), layer('ok.png')], deps);
    expect(url).not.toBeNull();
    expect(deps.canvases[0].calls).toEqual(['draw /ok.png']);
  });

  it('sem canvas devolve null', async () => {
    const deps: RenderDeps = { createCanvas: () => null, loadImage: () => Promise.resolve('x') };
    expect(await drawAvatar([layer('a.png')], deps)).toBeNull();
    expect(canRenderAvatars(deps)).toBe(false);
  });
});

test('layersKey muda quando a cor muda', () => {
  const a = layersKey([layer('a.png', [{ source: ['#000000'], target: ['#111111'] }])]);
  const b = layersKey([layer('a.png', [{ source: ['#000000'], target: ['#222222'] }])]);
  expect(a).not.toBe(b);
});
