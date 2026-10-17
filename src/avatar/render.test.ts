import type { ComposedLayer } from './compose';
import { canRenderAvatars, drawAvatar, layersKey, renderAvatar, type CanvasLike, type Context2D, type PixelData, type RenderDeps } from './render';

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
    const { url, missing } = await drawAvatar([layer('a.png'), layer('b.png')], deps);
    expect(url).toBe('data:image/png;base64,FAKE');
    expect(missing).toEqual([]);
    expect(deps.canvases[0].calls).toEqual(['draw /a.png', 'draw /b.png']);
    expect(deps.canvases[0].getContext('2d')?.imageSmoothingEnabled).toBe(false);
  });

  it('troca a paleta numa tela separada antes de desenhar', async () => {
    const deps = fakeDeps();
    await drawAvatar([layer('pele.png', [{ source: ['#CC8665'], target: ['#7F4C31'] }])], deps);
    expect(deps.canvases[1].calls).toEqual(['draw /pele.png', 'put 127,76,49,255']);
    expect(deps.canvases[0].calls).toEqual(['draw canvas']);
  });

  it('pula a camada cuja imagem não carrega', async () => {
    const deps = fakeDeps(['quebrada.png']);
    const result = await drawAvatar([layer('quebrada.png'), layer('ok.png')], deps);
    expect(result.url).not.toBeNull();
    expect(result.missing).toEqual(['quebrada.png']);
    expect(deps.canvases[0].calls).toEqual(['draw /ok.png']);
  });

  it('sem canvas devolve null', async () => {
    const deps: RenderDeps = { createCanvas: () => null, loadImage: () => Promise.resolve('x') };
    expect(await drawAvatar([layer('a.png')], deps)).toEqual({ url: null, missing: [] });
    expect(canRenderAvatars(deps)).toBe(false);
  });
});

describe('renderAvatar', () => {
  it('guarda no cache o desenho completo', async () => {
    const deps = fakeDeps();
    const load = vi.spyOn(deps, 'loadImage');
    await renderAvatar([layer('cache-ok.png')], deps);
    await renderAvatar([layer('cache-ok.png')], deps);
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('não guarda desenho com camada que falhou e avisa no console', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const deps = fakeDeps(['cache-quebrada.png']);
    const load = vi.spyOn(deps, 'loadImage');
    await renderAvatar([layer('cache-quebrada.png')], deps);
    await renderAvatar([layer('cache-quebrada.png')], deps);
    expect(load).toHaveBeenCalledTimes(2);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('cache-quebrada.png'));
    warn.mockRestore();
  });
});

test('layersKey muda quando a cor muda', () => {
  const a = layersKey([layer('a.png', [{ source: ['#000000'], target: ['#111111'] }])]);
  const b = layersKey([layer('a.png', [{ source: ['#000000'], target: ['#222222'] }])]);
  expect(a).not.toBe(b);
});
