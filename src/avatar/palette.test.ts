import { buildColorPairs, hexToRgb, recolorPixels } from './palette';

describe('hexToRgb', () => {
  it('lê cores com e sem #, maiúsculas ou minúsculas', () => {
    expect(hexToRgb('#CC8665')).toEqual({ r: 204, g: 134, b: 101 });
    expect(hexToRgb('cc8665')).toEqual({ r: 204, g: 134, b: 101 });
  });

  it('devolve null para texto que não é cor', () => {
    expect(hexToRgb('#12')).toBeNull();
    expect(hexToRgb('azul')).toBeNull();
  });
});

describe('recolorPixels', () => {
  const pairs = buildColorPairs(['#CC8665', '#271920'], ['#7F4C31', '#1A1213']);

  it('troca cada cor da origem pela cor na mesma posição do destino', () => {
    const data = new Uint8ClampedArray([204, 134, 101, 255, 39, 25, 32, 255]);
    recolorPixels(data, pairs);
    expect([...data]).toEqual([127, 76, 49, 255, 26, 18, 19, 255]);
  });

  it('aceita diferença de 1 por canal e mantém a transparência parcial', () => {
    const data = new Uint8ClampedArray([205, 133, 101, 128]);
    recolorPixels(data, pairs);
    expect([...data]).toEqual([127, 76, 49, 128]);
  });

  it('não mexe em cor fora da paleta nem em pixel transparente', () => {
    const data = new Uint8ClampedArray([207, 134, 101, 255, 204, 134, 101, 0]);
    recolorPixels(data, pairs);
    expect([...data]).toEqual([207, 134, 101, 255, 204, 134, 101, 0]);
  });

  it('ignora cores inválidas e paletas de tamanhos diferentes', () => {
    expect(buildColorPairs(['#000000', 'xx', '#FFFFFF'], ['#111111', '#222222'])).toHaveLength(1);
  });
});
