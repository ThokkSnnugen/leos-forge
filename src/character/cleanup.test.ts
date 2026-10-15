import { kael } from './__fixtures__/characters';
import { pruneBrokenReferences } from './cleanup';
import { deriveSheet } from './derive';

test('remove referências que não existem mais nos dados', () => {
  const c = kael();
  c.skills.push({ id: 'pericia-que-sumiu', points: 2 });
  c.advantages = [{ id: 'sorte' }, { id: 'vantagem-que-sumiu' }];
  c.disadvantages = [{ id: 'desvantagem-que-sumiu' }];
  c.equipment.weaponIds.push('arma-que-sumiu');
  c.equipment.parryOverrides = { 'arma-que-sumiu': 1 };
  c.equipment.armorId = 'armadura-que-sumiu';
  c.equipment.shieldId = 'escudo-que-sumiu';

  pruneBrokenReferences(c);

  expect(c.skills).toEqual([{ id: 'lamina-larga', points: 4 }]);
  expect(c.advantages).toEqual([{ id: 'sorte' }]);
  expect(c.disadvantages).toEqual([]);
  expect(c.equipment).toEqual({ weaponIds: ['espada-larga'], armorId: 'nenhuma', shieldId: 'nenhum', parryOverrides: {} });
  expect(deriveSheet(c).issues.filter((i) => i.code.startsWith('ref-'))).toEqual([]);
});

test('mantém perícias personalizadas', () => {
  const c = kael();
  c.customSkills = [{ id: 'custom-1', name: 'Rastrear', attr: 'Per', diff: 'M' }];
  c.skills.push({ id: 'custom-1', points: 2 });
  pruneBrokenReferences(c);
  expect(c.skills.map((s) => s.id)).toEqual(['lamina-larga', 'custom-1']);
});
