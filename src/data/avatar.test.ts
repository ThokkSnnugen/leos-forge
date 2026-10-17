import { PALETTES, findPart } from '../avatar/catalog';
import type { ColorChannel } from '../avatar/types';
import { GAME_DATA } from './index';
import {
  ARMOR_PARTS,
  AVATAR_PRESETS,
  CHANNEL_MATERIAL,
  COLOR_CHOICES,
  DEFAULT_OUTFIT,
  FINE_TUNE_SLOTS,
  NO_PART,
  RACE_BODY,
  RACE_DEFAULT_PRESET,
  SHIELD_PARTS,
  WEAPON_PARTS,
} from './avatar';

describe('tabelas do avatar', () => {
  it('tem de 45 a 55 cabeças prontas, todas com peças que existem no espaço certo', () => {
    expect(AVATAR_PRESETS.length).toBeGreaterThanOrEqual(45);
    expect(AVATAR_PRESETS.length).toBeLessThanOrEqual(55);
    expect(new Set(AVATAR_PRESETS.map((p) => p.id)).size).toBe(AVATAR_PRESETS.length);
    for (const p of AVATAR_PRESETS) {
      expect(findPart(p.cabeca)?.slot, p.id).toBe('cabeca');
      if (p.cabelo !== NO_PART) expect(findPart(p.cabelo)?.slot, p.id).toBe('cabelo');
      if (p.barba !== NO_PART) expect(findPart(p.barba)?.slot, p.id).toBe('barba');
      expect(PALETTES.hair.variants[p.hairColor], p.id).toBeDefined();
      expect(p.body === 'feminino', p.id).toBe(p.cabeca.startsWith('cabeca-mulher'));
    }
  });

  it('Anão usa o corpo muscular, e os anões de corpo masculino têm barba', () => {
    expect(RACE_BODY).toEqual({ humano: 'male', anao: 'muscular' });
    const dwarf = AVATAR_PRESETS.filter((p) => p.races.includes('anao'));
    expect(dwarf).toHaveLength(18);
    expect(dwarf.filter((p) => p.body === 'feminino')).toHaveLength(6);
    expect(dwarf.filter((p) => p.body === 'masculino').every((p) => p.barba !== NO_PART)).toBe(true);
    expect(dwarf.map((p) => p.id)).toContain(RACE_DEFAULT_PRESET.anao);
    expect(AVATAR_PRESETS.filter((p) => p.races.includes('humano')).map((p) => p.id)).toContain(RACE_DEFAULT_PRESET.humano);
  });

  it('cobre todo o equipamento do jogo com peças que existem', () => {
    for (const w of GAME_DATA.weapons) {
      expect(w.id in WEAPON_PARTS, w.id).toBe(true);
      const id = WEAPON_PARTS[w.id];
      if (id) expect(findPart(id)?.slot, w.id).toBe('arma');
    }
    for (const a of GAME_DATA.armors) {
      expect(a.id in ARMOR_PARTS, a.id).toBe(true);
      for (const id of ARMOR_PARTS[a.id]) expect(findPart(id)?.slot, a.id).toBe('armadura');
    }
    for (const s of GAME_DATA.shields) {
      expect(s.id in SHIELD_PARTS, s.id).toBe(true);
      const id = SHIELD_PARTS[s.id];
      if (id) expect(findPart(id)?.slot, s.id).toBe('escudo');
    }
  });

  it('roupa padrão e cores oferecidas existem nas paletas', () => {
    for (const id of Object.values(DEFAULT_OUTFIT)) expect(findPart(id ?? ''), id).toBeDefined();
    for (const channel of Object.keys(COLOR_CHOICES) as ColorChannel[]) {
      for (const choice of COLOR_CHOICES[channel]) {
        expect(PALETTES[CHANNEL_MATERIAL[channel]].variants[choice.id], `${channel}.${choice.id}`).toBeDefined();
      }
    }
    expect(FINE_TUNE_SLOTS.map((s) => s.slot)).toEqual(['cabeca', 'cabelo', 'barba', 'elmo', 'tronco', 'pernas', 'pes', 'capa', 'acessorio']);
  });
});
