// @vitest-environment node
import { PNG } from 'pngjs';
import {
  acceptedLicenses,
  cropFrontFrame,
  listLayers,
  mergeBounds,
  opaqueBounds,
  outputFileFor,
  pickCredit,
  recolorsOf,
  resolveBasePath,
  variantToFilename,
  walkSpritePath,
  type SheetDefinition,
} from './lib.ts';

const hair: SheetDefinition = {
  name: 'Plain',
  layer_1: { zPos: 120, male: 'hair/plain/adult/', muscular: 'hair/plain/adult/' },
  recolors: { material: 'hair', palettes: ['ulpc'] } as never,
};

const sword: SheetDefinition = {
  name: 'Arming Sword',
  variants: ['brass', 'steel'],
  layer_1: { zPos: 140, male: 'weapon/sword/arming/universal/fg/' },
  layer_2: { zPos: 9, male: 'weapon/sword/arming/universal/bg/' },
  layer_10: { zPos: 150, male: 'weapon/x/', custom_animation: 'slash_128' },
};

describe('definições do LPC', () => {
  it('lista só as camadas do andar, na ordem de N', () => {
    const def: SheetDefinition = {
      name: 'x',
      layer_10: { zPos: 1, male: 'c/' },
      layer_2: { zPos: 2, male: 'b/' },
      layer_1: { zPos: 3, male: 'a/' },
      layer_3: { zPos: 4, male: 'd/', custom_animation: 'walk_128' },
    };
    expect(listLayers(def).map((l) => l.male)).toEqual(['a/', 'b/', 'c/']);
  });

  it('normaliza a troca de paleta simples e a de várias cores', () => {
    expect(recolorsOf(hair)).toEqual([{ material: 'hair', palettes: ['ulpc'] }]);
    const multi: SheetDefinition = {
      name: 'Leather',
      recolors: { color_1: { material: 'cloth', base: 'leather' }, color_2: { material: 'metal', type_name: 'belt' } },
    };
    expect(recolorsOf(multi).map((r) => r.material)).toEqual(['cloth', 'metal']);
    expect(recolorsOf(sword)).toEqual([]);
  });

  it('cai para o corpo seguinte da cadeia quando falta o caminho', () => {
    const armour = { zPos: 60, male: 'torso/armour/plate/male/', teen: 'torso/armour/plate/teen/' };
    expect(resolveBasePath(armour, ['muscular', 'male'])).toEqual({ body: 'male', basePath: 'torso/armour/plate/male/' });
    expect(resolveBasePath(armour, ['teen', 'male'])).toEqual({ body: 'teen', basePath: 'torso/armour/plate/teen/' });
    expect(resolveBasePath({ zPos: 1, female: 'x/' }, ['male'])).toBeNull();
  });
});

describe('caminhos das imagens', () => {
  it('troca de paleta usa walk.png; variante usa walk/<variante>.png', () => {
    expect(walkSpritePath('hair/plain/adult/', hair)).toBe('spritesheets/hair/plain/adult/walk.png');
    expect(walkSpritePath('weapon/sword/arming/universal/fg/', sword, 'steel')).toBe(
      'spritesheets/weapon/sword/arming/universal/fg/walk/steel.png',
    );
    expect(walkSpritePath('weapon/sword/arming/universal/fg/', sword)).toBe(
      'spritesheets/weapon/sword/arming/universal/fg/walk/brass.png',
    );
  });

  it('troca espaço por _ no nome da variante', () => {
    expect(variantToFilename('kite gray')).toBe('kite_gray');
  });

  it('recusa caminho com modelo ${...}', () => {
    expect(() => walkSpritePath('head/faces/${head}/', hair)).toThrow('modelo');
  });

  it('gera o arquivo de saída sem a pasta da animação', () => {
    expect(outputFileFor('spritesheets/hair/plain/adult/walk.png')).toBe('assets/lpc/hair/plain/adult.png');
    expect(outputFileFor('spritesheets/weapon/sword/dagger/walk/dagger.png')).toBe('assets/lpc/weapon/sword/dagger/dagger.png');
  });
});

describe('licenças e créditos', () => {
  it('aceita CC0, CC-BY, CC-BY-SA e OGA-BY e descarta GPL', () => {
    expect(acceptedLicenses(['OGA-BY 3.0', 'CC-BY-SA 3.0', 'GPL 3.0'])).toEqual(['OGA-BY 3.0', 'CC-BY-SA 3.0']);
    expect(acceptedLicenses(['OGA-BY-3.0', 'CC-BY 4.0', 'CC0', 'CC-BY-SA 3.0+'])).toHaveLength(4);
    expect(acceptedLicenses(['GPL 2.0', 'GPL 3.0'])).toEqual([]);
    expect(acceptedLicenses(['CC-BY-NC 3.0', 'CC-BY-ND 4.0', 'CC-BY-NC-SA 3.0'])).toEqual([]);
  });

  it('escolhe o crédito de prefixo mais longo', () => {
    const credits = [
      { file: 'feet/shoes', authors: ['A'], licenses: ['CC0'], urls: [] },
      { file: 'feet/shoes/basic/thin', authors: ['B'], licenses: ['CC0'], urls: [] },
    ];
    expect(pickCredit(credits, 'spritesheets/feet/shoes/basic/thin/walk.png')?.authors).toEqual(['B']);
    expect(pickCredit(credits, 'spritesheets/feet/shoes/basic/male/walk.png')?.authors).toEqual(['A']);
  });

  it('não confunde pastas de nome parecido', () => {
    const credits = [{ file: 'body/bodies/male', authors: ['A'], licenses: ['CC0'], urls: [] }];
    expect(pickCredit(credits, 'spritesheets/body/bodies/male_extra/walk.png')).toBeNull();
  });
});

describe('recorte', () => {
  function sheet(width: number, height: number): PNG {
    return new PNG({ width, height });
  }

  it('copia o quadro da coluna 0, linha 2', () => {
    const walk = sheet(576, 256);
    const i = ((128 + 7) * 576 + 5) * 4;
    walk.data[i] = 200;
    walk.data[i + 3] = 255;
    const frame = cropFrontFrame(walk);
    expect(frame.width).toBe(64);
    expect(frame.height).toBe(64);
    const j = (7 * 64 + 5) * 4;
    expect(frame.data[j]).toBe(200);
    expect(frame.data[j + 3]).toBe(255);
  });

  it('recusa folha fora do formato de andar', () => {
    expect(() => cropFrontFrame(sheet(832, 1344))).toThrow('formato inesperado');
    expect(() => cropFrontFrame(sheet(100, 256))).toThrow('formato inesperado');
  });

  it('mede a caixa dos pixels visíveis e junta caixas', () => {
    const frame = sheet(64, 64);
    for (const [x, y] of [
      [20, 15],
      [40, 61],
    ]) {
      frame.data[(y * 64 + x) * 4 + 3] = 255;
    }
    const box = opaqueBounds(frame);
    expect(box).toEqual({ top: 15, bottom: 61, left: 20, right: 40 });
    expect(opaqueBounds(sheet(64, 64))).toBeNull();
    expect(mergeBounds(box, { top: 10, bottom: 20, left: 30, right: 50 })).toEqual({ top: 10, bottom: 61, left: 20, right: 50 });
    expect(mergeBounds(null, box)).toEqual(box);
  });
});
