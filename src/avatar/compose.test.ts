import { kael } from '../character/__fixtures__/characters';
import { createCharacter } from '../character/factory';
import type { Character } from '../character/types';
import { PALETTES } from './catalog';
import { activePreset, bodyTypeFor, composeAvatar, selectedParts } from './compose';

const ids = (c: Character) => selectedParts(c).map((p) => p.partId);

describe('selectedParts', () => {
  it('personagem novo usa a cabeça pronta da raça e a roupa padrão', () => {
    expect(ids(createCharacter())).toEqual(['corpo', 'calca', 'botas', 'camisa', 'cabeca-homem', 'cabelo-liso']);
  });

  it('Anão sem escolha usa corpo muscular e cabeça pronta com barba', () => {
    const c = createCharacter();
    c.raceId = 'anao';
    expect(bodyTypeFor('anao')).toBe('muscular');
    expect(activePreset(c)?.id).toBe('a01');
    expect(ids(c)).toContain('barba-cheia');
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

  it('troca a pele pela variante escolhida e não troca quando é a cor original', () => {
    const c = createCharacter();
    c.avatar.skinTone = 'bronze';
    const body = composeAvatar(c).find((l) => l.partId === 'corpo');
    expect(body?.recolor).toEqual([{ source: PALETTES.body.variants.light, target: PALETTES.body.variants.bronze }]);
    c.avatar.skinTone = 'light';
    expect(composeAvatar(c).find((l) => l.partId === 'corpo')?.recolor).toEqual([]);
  });

  it('cabelo e barba seguem a cor do cabelo; botas ficam em couro', () => {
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
