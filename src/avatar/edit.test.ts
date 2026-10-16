import { createCharacter } from '../character/factory';
import { AVATAR_PRESETS } from '../data/avatar';
import { applyPreset, avatarForRace, setColor, setPart } from './edit';

const sabio = AVATAR_PRESETS.find((p) => p.id === 'h07')!;

describe('edição do avatar', () => {
  it('cabeça pronta limpa rosto, cabelo e barba do ajuste fino e mantém o resto', () => {
    const c = createCharacter();
    c.avatar.layers = { cabeca: 'cabeca-mulher', cabelo: 'cabelo-afro', barba: 'nenhum', elmo: 'elmo-nasal', tronco: 'regata' };
    applyPreset(c, sabio);
    expect(c.avatar).toMatchObject({ presetId: 'h07', hairColor: 'white', layers: { elmo: 'elmo-nasal', tronco: 'regata' } });
    expect(c.avatar.layers).toEqual({ elmo: 'elmo-nasal', tronco: 'regata' });
  });

  it('troca peça e cor pelos campos certos', () => {
    const c = createCharacter();
    setPart(c, 'pes', 'nenhum');
    setColor(c, 'legs', 'black');
    setColor(c, 'skin', 'brown');
    expect(c.avatar.layers.pes).toBe('nenhum');
    expect(c.avatar).toMatchObject({ legsColor: 'black', skinTone: 'brown' });
  });

  it('ao trocar de raça só sai a cabeça pronta que não serve para a nova raça', () => {
    const avatar = { ...createCharacter().avatar, presetId: 'h07' };
    expect(avatarForRace(avatar, 'anao').presetId).toBeNull();
    expect(avatarForRace(avatar, 'humano')).toBe(avatar);
    const dwarf = { ...avatar, presetId: 'a02' };
    expect(avatarForRace(dwarf, 'anao')).toBe(dwarf);
  });
});
