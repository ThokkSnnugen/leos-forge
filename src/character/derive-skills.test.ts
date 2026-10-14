import { GAME_DATA } from '../data';
import { deriveSkills } from './derive-skills';
import { createCharacter } from './factory';

const attrs = { ST: 10, DX: 13, IQ: 10, HT: 10, Will: 10, Per: 10 };

describe('deriveSkills', () => {
  it('Kael: Lâmina Larga com 4 pts e DX 13 = NH 14 (DX+1)', () => {
    const c = createCharacter();
    c.skills = [{ id: 'lamina-larga', points: 4 }];
    const r = deriveSkills(c, attrs, GAME_DATA);
    expect(r.skills[0]).toMatchObject({ id: 'lamina-larga', level: 14, relative: 'DX+1', profile: 'corpo', custom: false });
    expect(r.profile.corpo).toBe(4);
  });

  it('perícia personalizada usa o atributo escolhido', () => {
    const c = createCharacter();
    c.customSkills = [{ id: 'custom-1', name: 'Rastrear', attr: 'Per', diff: 'M' }];
    c.skills = [{ id: 'custom-1', points: 2 }];
    const r = deriveSkills(c, attrs, GAME_DATA);
    expect(r.skills[0]).toMatchObject({ name: 'Rastrear', level: 10, relative: 'Per', profile: null, custom: true });
  });

  it('ignora perícias com 0 pontos', () => {
    const c = createCharacter();
    c.skills = [{ id: 'faca', points: 0 }];
    expect(deriveSkills(c, attrs, GAME_DATA).skills).toEqual([]);
  });

  it('perícia que sumiu dos dados vira problema', () => {
    const c = createCharacter();
    c.skills = [{ id: 'pericia-que-sumiu', points: 2 }];
    const r = deriveSkills(c, attrs, GAME_DATA);
    expect(r.skills).toEqual([]);
    expect(r.issues[0].code).toBe('ref-pericia');
  });

  it('ordena por nome', () => {
    const c = createCharacter();
    c.skills = [
      { id: 'furtividade', points: 1 },
      { id: 'escudo', points: 1 },
    ];
    expect(deriveSkills(c, attrs, GAME_DATA).skills.map((s) => s.name)).toEqual(['Escudo', 'Furtividade']);
  });
});
