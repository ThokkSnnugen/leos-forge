import { draven, kael } from './__fixtures__/characters';
import { TEST_DATA } from './__fixtures__/races';
import { deriveSheet } from './derive';
import { createCharacter } from './factory';

describe('Kael (Combate Lite)', () => {
  const sheet = deriveSheet(kael());

  it('ataca com Espada Larga: NH 14, 1d+3 corte, Aparar 10', () => {
    expect(sheet.attacks).toHaveLength(1);
    expect(sheet.attacks[0]).toMatchObject({
      weaponId: 'espada-larga',
      level: 14,
      damage: '1d+3',
      damageType: 'corte',
      parry: 10,
      parryNote: '3 + 14÷2 + 0',
      critMax: 4,
    });
  });

  it('secundárias, Vel. 6,00 e Esquiva 9', () => {
    expect(sheet.secondary).toEqual({ HP: 12, Will: 10, Per: 10, FP: 11, basicSpeed: 6, basicMove: 6, dodge: 9 });
    expect(sheet.defenses.bestParry).toBe(10);
  });

  it('couro dá RD 2', () => {
    expect(sheet.dr).toEqual({ armor: 2, shield: 0, natural: 0, total: 2 });
    expect(sheet.armorName).toBe('Couro');
  });

  it('dano básico GdP 1d-1 e GeB 1d+2', () => {
    expect(sheet.damage).toEqual({ thrust: '1d-1', swing: '1d+2' });
  });

  it('cabe nos 100 pontos e pode finalizar', () => {
    expect(sheet.points.total).toBe(94);
    expect(sheet.canFinalize).toBe(true);
  });
});

describe('Draven (Combate Lite)', () => {
  const sheet = deriveSheet(draven());

  it('ataca com Faca: NH 16, 1d-3, Aparar 10, fulminante até 6', () => {
    expect(sheet.attacks[0]).toMatchObject({ level: 16, damage: '1d-3', parry: 10, critMax: 6 });
  });

  it('Vel. 6,25 e Esquiva 9', () => {
    expect(sheet.secondary.basicSpeed).toBe(6.25);
    expect(sheet.secondary.dodge).toBe(9);
  });

  it('passa do orçamento e não pode finalizar', () => {
    expect(sheet.points.total).toBe(122);
    expect(sheet.issues.map((i) => i.code)).toContain('orcamento');
    expect(sheet.canFinalize).toBe(false);
  });
});

describe('raças', () => {
  it('Anão não muda nada na ficha: sem custo, sem bônus e sem traços prontos', () => {
    const c = createCharacter();
    c.raceId = 'anao';
    const sheet = deriveSheet(c);
    expect(sheet.attributes.HT).toBe(10);
    expect(sheet.secondary.basicMove).toBe(5);
    expect(sheet.dr).toMatchObject({ natural: 0, total: 0 });
    expect(sheet.points.race).toBe(0);
    expect(sheet.advantages).toEqual([]);
  });

  it('raça com modificadores aplica HT +1, Deslocamento −1, RD natural 1 e custo 15', () => {
    const c = createCharacter();
    c.raceId = 'anao';
    const sheet = deriveSheet(c, TEST_DATA);
    expect(sheet.attributes.HT).toBe(11);
    expect(sheet.secondary.basicMove).toBe(4);
    expect(sheet.secondary.dodge).toBe(8);
    expect(sheet.dr).toMatchObject({ natural: 1, total: 1 });
    expect(sheet.points.race).toBe(15);
  });
});

describe('regras de combate', () => {
  it('ST abaixo do mínimo reduz o NH', () => {
    const c = kael();
    c.attributes.ST = 10;
    c.skills = [{ id: 'duas-maos', points: 4 }];
    c.equipment.weaponIds = ['montante'];
    expect(deriveSheet(c).attacks[0]).toMatchObject({ baseLevel: 14, stShortfall: 2, level: 12 });
  });

  it('Reflexos em Combate soma +1 em Esquiva e Aparar', () => {
    const c = kael();
    c.advantages = [{ id: 'reflexos-combate' }];
    const sheet = deriveSheet(c);
    expect(sheet.secondary.dodge).toBe(10);
    expect(sheet.defenses.bestParry).toBe(11);
  });

  it('escudo com perícia dá Bloqueio e RD de escudo separada', () => {
    const c = kael();
    c.equipment.shieldId = 'escudo-medio';
    c.skills.push({ id: 'escudo', points: 1 });
    const sheet = deriveSheet(c);
    expect(sheet.defenses.block).toBe(10);
    expect(sheet.dr).toEqual({ armor: 2, shield: 2, natural: 0, total: 2 });
  });

  it('escudo sem perícia não bloqueia', () => {
    const c = kael();
    c.equipment.shieldId = 'escudo-medio';
    const sheet = deriveSheet(c);
    expect(sheet.defenses.block).toBeNull();
    expect(sheet.defenses.blockNote).toBe('sem pontos em Escudo');
  });

  it('arma sem perícia não tem NH nem Aparar', () => {
    const c = createCharacter();
    c.equipment.weaponIds = ['espada-larga'];
    expect(deriveSheet(c).attacks[0]).toMatchObject({ level: null, parry: null, parryNote: 'sem pontos na perícia', critMax: null });
  });

  it('Mangual não apara', () => {
    const c = createCharacter();
    c.equipment.weaponIds = ['mangual'];
    c.skills = [{ id: 'mangual', points: 4 }];
    expect(deriveSheet(c).attacks[0]).toMatchObject({ parry: null, parryNote: 'não apara' });
  });

  it('ajuste manual de Aparar substitui o da arma', () => {
    const c = kael();
    c.equipment.parryOverrides = { 'espada-larga': 1 };
    expect(deriveSheet(c).attacks[0].parry).toBe(11);
  });

  it('arco com ST acima do teto não ganha dano', () => {
    const c = createCharacter();
    c.attributes.ST = 12;
    c.equipment.weaponIds = ['arco-curto'];
    c.skills = [{ id: 'arco', points: 2 }];
    expect(deriveSheet(c).attacks[0]).toMatchObject({ damage: '1d-3', damageCapped: true, parry: null, stCap: 9 });
  });

  it('besta usa dano fixo, recarga e penalidade de ST', () => {
    const c = createCharacter();
    c.attributes.ST = 8;
    c.equipment.weaponIds = ['besta-pesada'];
    c.skills = [{ id: 'besta', points: 1 }];
    expect(deriveSheet(c).attacks[0]).toMatchObject({
      damage: '2d+1',
      stShortfall: 1,
      level: 9,
      reload: '2 turnos (manivela)',
      range: '200/250',
    });
  });
});

describe('robustez', () => {
  it('referências quebradas não derrubam a ficha', () => {
    const c = kael();
    c.equipment.weaponIds = ['espada-larga', 'arma-que-sumiu'];
    c.equipment.armorId = 'armadura-que-sumiu';
    c.equipment.shieldId = 'escudo-que-sumiu';
    c.skills.push({ id: 'pericia-que-sumiu', points: 2 });
    const sheet = deriveSheet(c);
    expect(sheet.attacks).toHaveLength(1);
    expect(sheet.dr.armor).toBe(0);
    expect(sheet.issues.map((i) => i.code)).toEqual(
      expect.arrayContaining(['ref-arma', 'ref-armadura', 'ref-escudo', 'ref-pericia']),
    );
  });

  it('atributos no mínimo ainda geram ficha válida', () => {
    const c = createCharacter();
    c.attributes = { ST: 1, DX: 1, IQ: 1, HT: 1 };
    c.equipment.weaponIds = ['faca'];
    c.skills = [{ id: 'faca', points: 1 }];
    const sheet = deriveSheet(c);
    expect(sheet.damage.thrust).toBe('1d-6');
    expect(sheet.attacks[0].damage).toBe('1d-7');
    expect(sheet.attacks[0].level).toBe(-3);
    expect(sheet.secondary.basicMove).toBe(0);
    expect(sheet.secondary.dodge).toBe(3);
  });

  it('mais de 5 peculiaridades impede finalizar', () => {
    const c = kael();
    c.quirks = ['a', 'b', 'c', 'd', 'e', 'f'];
    const sheet = deriveSheet(c);
    expect(sheet.issues.map((i) => i.code)).toContain('peculiaridades');
    expect(sheet.canFinalize).toBe(false);
  });
});
