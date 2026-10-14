import { costToRaiseSkill, formatRelative, skillLevel, skillRelativeLevel, stepSkillPoints } from './skills';

describe('skillRelativeLevel', () => {
  it.each([
    [1, 'F', 0],
    [2, 'F', 1],
    [4, 'F', 2],
    [8, 'F', 3],
    [12, 'F', 4],
    [1, 'M', -1],
    [4, 'M', 1],
    [1, 'D', -2],
    [2, 'MD', -2],
  ] as const)('%i pts em %s = %i', (points, diff, expected) => {
    expect(skillRelativeLevel(points, diff)).toBe(expected);
  });

  it('sem pontos não tem nível', () => {
    expect(skillRelativeLevel(0, 'F')).toBeNull();
  });
});

describe('skillLevel', () => {
  it('Kael: Lâmina Larga (M) com DX 13 e 4 pts = NH 14', () => {
    expect(skillLevel(4, 13, 'M')).toBe(14);
  });
  it('Draven: Faca (F) com DX 15 e 2 pts = NH 16', () => {
    expect(skillLevel(2, 15, 'F')).toBe(16);
  });
});

describe('formatRelative', () => {
  it('mostra sinal só quando há diferença', () => {
    expect(formatRelative('DX', 2)).toBe('DX+2');
    expect(formatRelative('IQ', -1)).toBe('IQ-1');
    expect(formatRelative('DX', 0)).toBe('DX');
  });
});

describe('stepSkillPoints', () => {
  it('sobe pela tabela 0, 1, 2, 4, 8, 12...', () => {
    const up: number[] = [];
    let p = 0;
    for (let i = 0; i < 6; i++) {
      p = stepSkillPoints(p, 1);
      up.push(p);
    }
    expect(up).toEqual([1, 2, 4, 8, 12, 16]);
  });

  it('desce pela mesma tabela até 0', () => {
    const down: number[] = [];
    let p = 16;
    for (let i = 0; i < 6; i++) {
      p = stepSkillPoints(p, -1);
      down.push(p);
    }
    expect(down).toEqual([12, 8, 4, 2, 1, 0]);
  });

  it('valor fora da tabela vai para o degrau vizinho', () => {
    expect(stepSkillPoints(3, 1)).toBe(4);
    expect(stepSkillPoints(6, -1)).toBe(4);
    expect(stepSkillPoints(40, 1)).toBe(44);
  });
});

describe('costToRaiseSkill', () => {
  it.each([
    [0, 1],
    [1, 1],
    [2, 2],
    [4, 4],
    [8, 4],
  ])('de %i pts custa %i para subir +1', (points, expected) => {
    expect(costToRaiseSkill(points)).toBe(expected);
  });
});
