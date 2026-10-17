import { kael } from '../character/__fixtures__/characters';
import { createCharacter } from '../character/factory';
import type { Character } from '../character/types';
import { PALETTES } from './catalog';
import { activePreset, bodyTypeFor, colorChannelsInUse, composeAvatar, selectedParts } from './compose';

const ids = (c: Character) => selectedParts(c).map((p) => p.partId);

describe('selectedParts', () => {
  it('personagem novo usa a cabeça pronta da raça e a roupa padrão', () => {
    expect(ids(createCharacter())).toEqual(['corpo', 'calca', 'botas', 'camisa', 'cabeca-homem', 'cabelo-liso']);
  });

  it('Anão sem escolha usa corpo muscular e cabeça pronta com barba', () => {
    const c = createCharacter();
    c.raceId = 'anao';
    expect(bodyTypeFor('anao', 'masculino')).toBe('muscular');
    expect(activePreset(c)?.id).toBe('a01');
    expect(ids(c)).toContain('barba-cheia');
  });

  it('corpo feminino é o female do LPC em qualquer raça', () => {
    expect(bodyTypeFor('humano', 'feminino')).toBe('female');
    expect(bodyTypeFor('anao', 'feminino')).toBe('female');
    expect(bodyTypeFor('humano', 'masculino')).toBe('male');
  });

  it('peça que o corpo escolhido não tem volta para o padrão', () => {
    const c = createCharacter();
    c.avatar.layers = { tronco: 'vestido-faixa', pernas: 'saia-rodada' };
    expect(ids(c)).toEqual(['corpo', 'calca', 'botas', 'camisa', 'cabeca-homem', 'cabelo-liso']);
    c.avatar.bodyShape = 'feminino';
    expect(ids(c)).toEqual(expect.arrayContaining(['vestido-faixa', 'saia-rodada']));
  });

  it('mostra capa, acessório e chapéu escolhidos no ajuste fino', () => {
    const c = createCharacter();
    c.avatar.layers = { capa: 'capa', acessorio: 'colar', elmo: 'chapeu-bruxa' };
    expect(ids(c)).toEqual(expect.arrayContaining(['capa', 'colar', 'chapeu-bruxa']));
  });

  it('ajuste fino vale mais que a cabeça pronta e "nenhum" tira a peça', () => {
    const c = createCharacter();
    c.avatar.presetId = 'h02';
    c.avatar.layers = { cabelo: 'cabelo-afro', barba: 'nenhum', elmo: 'elmo-nasal' };
    const parts = ids(c);
    expect(parts).toContain('cabelo-afro');
    expect(parts).not.toContain('barba-cheia');
    expect(parts).toContain('elmo-nasal');
  });

  it('peça ou cabeça pronta que não existe mais volta para o padrão', () => {
    const c = createCharacter();
    c.avatar.presetId = 'preset-apagado';
    c.avatar.layers = { cabelo: 'cabelo-que-sumiu', tronco: 'camisa-que-sumiu' };
    expect(ids(c)).toEqual(['corpo', 'calca', 'botas', 'camisa', 'cabeca-homem', 'cabelo-liso']);
  });

  it('mostra armadura, escudo e a primeira arma com desenho', () => {
    const c = kael();
    c.equipment.weaponIds = ['arco-longo', 'pistola-roda', 'machado-batalha', 'espada-larga'];
    c.equipment.armorId = 'placas-completas';
    c.equipment.shieldId = 'escudo-medio';
    const parts = ids(c);
    expect(parts).toEqual(expect.arrayContaining(['armadura-placas', 'armadura-pernas', 'armadura-pes', 'escudo-heater']));
    expect(parts.filter((id) => id.startsWith('arma-'))).toEqual(['arma-machado-guerra']);
  });

  it('item sem desenho e id de equipamento desconhecido não aparecem nem quebram', () => {
    const c = createCharacter();
    c.equipment = { weaponIds: ['arco-curto', 'arma-inventada'], armorId: 'armadura-inventada', shieldId: 'x', parryOverrides: {} };
    expect(ids(c)).toEqual(['corpo', 'calca', 'botas', 'camisa', 'cabeca-homem', 'cabelo-liso']);
  });

  it('ids de equipamento iguais a nomes do JavaScript (constructor, toString) não quebram', () => {
    const c = createCharacter();
    c.equipment = { weaponIds: ['constructor'], armorId: 'toString', shieldId: '__proto__', parryOverrides: {} };
    expect(() => composeAvatar(c)).not.toThrow();
    expect(ids(c)).toEqual(['corpo', 'calca', 'botas', 'camisa', 'cabeca-homem', 'cabelo-liso']);
  });
});

describe('composeAvatar', () => {
  it('ordena as camadas pelo z do LPC: parte de trás da arma antes do corpo', () => {
    const c = kael();
    c.equipment.weaponIds = ['machado-batalha'];
    const layers = composeAvatar(c);
    const zs = layers.map((l) => l.z);
    expect(zs).toEqual([...zs].sort((a, b) => a - b));
    expect(layers[0]).toMatchObject({ partId: 'arma-machado-guerra', z: 9 });
    expect(layers[1].partId).toBe('corpo');
    expect(layers.at(-1)?.partId).toBe('arma-machado-guerra');
  });

  it('Anão de armadura usa o corpo muscular com a armadura do corpo male', () => {
    const c = kael();
    c.raceId = 'anao';
    const files = composeAvatar(c).map((l) => l.file);
    expect(files).toContain('assets/lpc/body/bodies/muscular.png');
    expect(files).toContain('assets/lpc/torso/armour/leather/male.png');
  });

  it('corpo feminino desenha corpo e roupas do female', () => {
    const c = createCharacter();
    c.avatar.bodyShape = 'feminino';
    const files = composeAvatar(c).map((l) => l.file);
    expect(files).toContain('assets/lpc/body/bodies/female.png');
    expect(files.some((f) => f.includes('/female'))).toBe(true);
  });

  it('peça em cores prontas usa o arquivo da cor escolhida, ou o da cor padrão quando não tem a escolhida', () => {
    const c = createCharacter();
    c.avatar.bodyShape = 'feminino';
    c.avatar.layers = { tronco: 'vestido-faixa', elmo: 'chapeu-mago' };
    c.avatar.clothColor = 'pink';
    c.avatar.hatColor = 'purple';
    const layers = composeAvatar(c);
    expect(layers.find((l) => l.partId === 'vestido-faixa')?.file).toMatch(/\/pink\.png$/);
    expect(layers.find((l) => l.partId === 'chapeu-mago')?.file).toMatch(/\/purple\.png$/);
    c.avatar.layers.tronco = 'blusa';
    c.avatar.clothColor = 'rose';
    expect(composeAvatar(c).find((l) => l.partId === 'blusa')?.file).toMatch(/\/tan\.png$/);
  });

  it('calçado, chapéu e capa seguem as próprias cores; faixa e fivela do chapéu de bruxa não', () => {
    const c = createCharacter();
    c.avatar.layers = { elmo: 'chapeu-bruxa', capa: 'capa' };
    c.avatar.feetColor = 'black';
    c.avatar.hatColor = 'black';
    c.avatar.capeColor = 'navy';
    const layers = composeAvatar(c);
    expect(layers.find((l) => l.partId === 'botas')?.recolor[0].target).toEqual(PALETTES.cloth.variants.black);
    expect(layers.filter((l) => l.partId === 'chapeu-bruxa').map((l) => l.file)).toEqual([
      'assets/lpc/hat/magic/wizard/base/adult/black.png',
      'assets/lpc/hat/magic/wizard/belt/adult/purple.png',
      'assets/lpc/hat/magic/wizard/buckle/adult/gold.png',
    ]);
    expect(layers.find((l) => l.partId === 'capa')?.recolor[0].target).toEqual(PALETTES.cloth.variants.navy);
  });

  it('troca a pele pela variante escolhida e não troca quando é a cor original', () => {
    const c = createCharacter();
    c.avatar.skinTone = 'bronze';
    const body = composeAvatar(c).find((l) => l.partId === 'corpo');
    expect(body?.recolor).toEqual([{ source: PALETTES.body.variants.light, target: PALETTES.body.variants.bronze }]);
    c.avatar.skinTone = 'light';
    expect(composeAvatar(c).find((l) => l.partId === 'corpo')?.recolor).toEqual([]);
  });

  it('cabelo e barba seguem a cor do cabelo; botas nascem em couro', () => {
    const c = createCharacter();
    c.avatar.presetId = 'h02';
    c.avatar.hairColor = 'white';
    const layers = composeAvatar(c);
    const beard = layers.find((l) => l.partId === 'barba-cheia');
    expect(beard?.recolor[0].target).toEqual(PALETTES.hair.variants.white);
    const boots = layers.find((l) => l.partId === 'botas');
    expect(boots?.recolor[0].target).toEqual(PALETTES.cloth.variants.leather);
  });

  it('cor que não existe na paleta usa a padrão', () => {
    const c = createCharacter();
    c.avatar.clothColor = 'cor-inventada';
    const shirt = composeAvatar(c).find((l) => l.partId === 'camisa');
    expect(shirt?.recolor[0].target).toEqual(PALETTES.cloth.variants.tan);
  });
});

describe('colorChannelsInUse', () => {
  it('lista só as cores que as peças do boneco usam', () => {
    const c = createCharacter();
    expect(colorChannelsInUse(c)).toEqual(['skin', 'hair', 'cloth', 'legs', 'feet']);
    c.avatar.layers = { elmo: 'chapeu-mago', capa: 'capa', pes: 'nenhum' };
    expect(colorChannelsInUse(c)).toEqual(['skin', 'hair', 'cloth', 'legs', 'hat', 'cape']);
  });
});
