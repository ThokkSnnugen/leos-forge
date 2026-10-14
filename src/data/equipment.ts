import type { ArmorDef, ShieldDef, WeaponDef } from './types';

export const WEAPONS: WeaponDef[] = [
  { id: 'adaga', name: 'Adaga', kind: 'melee', basis: 'thrust', delta: -2, stMin: 6, twoHanded: false, parry: 0, skillId: 'faca', damageType: 'perf', source: 'combate-lite' },
  { id: 'faca', name: 'Faca', kind: 'melee', basis: 'thrust', delta: -1, stMin: 5, twoHanded: false, parry: -1, skillId: 'faca', damageType: 'perf', source: 'combate-lite' },
  { id: 'espada-curta', name: 'Espada Curta', kind: 'melee', basis: 'thrust', delta: 1, stMin: 8, twoHanded: false, parry: 0, skillId: 'espada-curta', damageType: 'perf', source: 'combate-lite' },
  { id: 'florete', name: 'Florete', kind: 'melee', basis: 'thrust', delta: 1, stMin: 8, twoHanded: false, parry: 0, skillId: 'florete', damageType: 'perf', source: 'combate-lite' },
  { id: 'sabre', name: 'Sabre', kind: 'melee', basis: 'swing', delta: 1, stMin: 10, twoHanded: false, parry: 0, skillId: 'lamina-larga', damageType: 'corte', source: 'combate-lite' },
  { id: 'espada-larga', name: 'Espada Larga', kind: 'melee', basis: 'swing', delta: 1, stMin: 9, twoHanded: false, parry: 0, skillId: 'lamina-larga', damageType: 'corte', source: 'combate-lite' },
  { id: 'espada-longa', name: 'Espada Longa', kind: 'melee', basis: 'swing', delta: 2, stMin: 10, twoHanded: true, parry: 0, skillId: 'duas-maos', damageType: 'corte', source: 'combate-lite' },
  { id: 'montante', name: 'Montante', kind: 'melee', basis: 'swing', delta: 3, stMin: 12, twoHanded: true, parry: -1, skillId: 'duas-maos', damageType: 'corte', source: 'combate-lite' },
  { id: 'machado', name: 'Machado', kind: 'melee', basis: 'swing', delta: 1, stMin: 7, twoHanded: false, parry: -1, skillId: 'machado-maca', damageType: 'corte', source: 'combate-lite' },
  { id: 'machado-batalha', name: 'Machado de Batalha', kind: 'melee', basis: 'swing', delta: 2, stMin: 10, twoHanded: true, parry: -1, skillId: 'machado-maca', damageType: 'corte', source: 'combate-lite' },
  { id: 'maca', name: 'Maça', kind: 'melee', basis: 'swing', delta: 2, stMin: 10, twoHanded: false, parry: 0, skillId: 'machado-maca', damageType: 'cont', source: 'combate-lite' },
  { id: 'martelo-guerra', name: 'Martelo de Guerra', kind: 'melee', basis: 'swing', delta: 3, stMin: 12, twoHanded: false, parry: -1, skillId: 'machado-maca', damageType: 'cont', source: 'combate-lite' },
  { id: 'mangual', name: 'Mangual', kind: 'melee', basis: 'swing', delta: 3, stMin: 8, twoHanded: false, parry: null, skillId: 'mangual', damageType: 'cont', source: 'combate-lite' },
  { id: 'lanca', name: 'Lança', kind: 'melee', basis: 'thrust', delta: 2, stMin: 7, twoHanded: true, parry: 0, skillId: 'lanca', damageType: 'perf', source: 'combate-lite' },
  { id: 'bordao', name: 'Bordão', kind: 'melee', basis: 'thrust', delta: 3, stMin: 7, twoHanded: true, parry: 2, skillId: 'cajado', damageType: 'cont', source: 'combate-lite' },
  { id: 'alabarda', name: 'Alabarda', kind: 'melee', basis: 'swing', delta: 3, stMin: 11, twoHanded: true, parry: -1, skillId: 'haste', damageType: 'corte', source: 'combate-lite' },
  { id: 'pique', name: 'Pique', kind: 'melee', basis: 'thrust', delta: 3, stMin: 11, twoHanded: true, parry: -2, skillId: 'haste', damageType: 'perf', source: 'combate-lite' },
  { id: 'arco-curto', name: 'Arco Curto', kind: 'bow', delta: -1, stCap: 9, twoHanded: true, skillId: 'arco', damageType: 'perf', source: 'combate-lite' },
  { id: 'arco-composto', name: 'Arco Composto', kind: 'bow', delta: 1, stCap: 10, twoHanded: true, skillId: 'arco', damageType: 'perf', source: 'combate-lite' },
  { id: 'arco-longo', name: 'Arco Longo', kind: 'bow', delta: 2, stCap: 12, twoHanded: true, skillId: 'arco', damageType: 'perf', source: 'combate-lite' },
  { id: 'besta-leve', name: 'Besta Leve', kind: 'fixed', damage: '1d+2', stMin: 7, range: '150/200', reload: 'Lenta (1 turno c/ gancho)', twoHanded: true, skillId: 'besta', damageType: 'perf', source: 'combate-lite' },
  { id: 'besta-pesada', name: 'Besta Pesada', kind: 'fixed', damage: '2d+1', stMin: 9, range: '200/250', reload: '2 turnos (manivela)', twoHanded: true, skillId: 'besta', damageType: 'perf', source: 'combate-lite' },
  { id: 'pistola-roda', name: 'Pistola de Roda', kind: 'fixed', damage: '2d+1', stMin: 8, range: '100/140', reload: 'Lenta, 1 tiro', twoHanded: false, skillId: 'arma-fogo', damageType: 'pa', source: 'combate-lite' },
  { id: 'mosquete', name: 'Mosquete/Arcabuz', kind: 'fixed', damage: '3d', stMin: 10, range: '200/300', reload: '2 turnos, 1 tiro', twoHanded: true, skillId: 'arma-fogo', damageType: 'pa', source: 'combate-lite' },
];

export const ARMORS: ArmorDef[] = [
  { id: 'nenhuma', name: 'Nenhuma', dr: 0, source: 'gerador' },
  { id: 'roupas-reforcadas', name: 'Roupas reforçadas', dr: 1, source: 'gerador' },
  { id: 'couro', name: 'Couro', dr: 2, source: 'gerador' },
  { id: 'couro-reforcado', name: 'Couro reforçado / brigantina', dr: 3, source: 'gerador' },
  { id: 'cota-malha', name: 'Cota de malha', dr: 4, source: 'gerador' },
  { id: 'cota-malha-couro', name: 'Cota de malha + couro', dr: 5, source: 'gerador' },
  { id: 'placas-parciais', name: 'Placas parciais', dr: 6, source: 'gerador' },
  { id: 'placas-completas', name: 'Placas completas', dr: 8, source: 'gerador' },
];

export const SHIELDS: ShieldDef[] = [
  { id: 'nenhum', name: 'Nenhum', blockMod: null, dr: 0, source: 'gerador' },
  { id: 'broquel', name: 'Broquel', blockMod: 0, dr: 2, source: 'gerador' },
  { id: 'escudo-medio', name: 'Escudo médio', blockMod: 1, dr: 2, source: 'gerador' },
  { id: 'escudo-grande', name: 'Escudo grande', blockMod: 2, dr: 2, source: 'gerador' },
];
