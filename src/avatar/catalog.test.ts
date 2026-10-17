import { z } from 'zod';
import { CREDITS, PALETTES, SPRITES, findPart, partsForSlot, swatchColor } from './catalog';
import type { PaletteMaterial } from './types';

const bodyType = z.enum(['male', 'muscular', 'teen', 'female']);
const metrics = z.object({ top: z.number().int(), bottom: z.number().int(), left: z.number().int(), right: z.number().int() });
const layer = z.object({
  file: z.string().regex(/^assets\/lpc\/.+\.png$/),
  z: z.number(),
  recolor: z.array(
    z.object({
      material: z.enum(['body', 'hair', 'cloth', 'metal', 'wood', 'eye']),
      base: z.string(),
      role: z.string().regex(/^(skin|hair|cloth|legs|feet|hat|cape|fixed:[a-z_]+)$/),
    }),
  ),
  colors: z
    .object({ channel: z.enum(['cloth', 'legs', 'feet', 'hat', 'cape']), files: z.record(z.string().regex(/^assets\/lpc\/.+\.png$/)) })
    .optional(),
});
const spriteIndex = z.object({
  frame: z.literal(64),
  metrics: z.record(bodyType, metrics),
  parts: z.array(
    z.object({
      id: z.string(),
      slot: z.enum(['corpo', 'pernas', 'pes', 'tronco', 'armadura', 'capa', 'cabeca', 'barba', 'cabelo', 'elmo', 'acessorio', 'escudo', 'arma']),
      label: z.string().min(1),
      layers: z.record(bodyType, z.array(layer).min(1)),
    }),
  ),
});

describe('arquivos gerados pelo pipeline LPC', () => {
  it('têm o formato esperado', () => {
    expect(spriteIndex.safeParse(SPRITES).success).toBe(true);
    expect(new Set(SPRITES.parts.map((p) => p.id)).size).toBe(SPRITES.parts.length);
    for (const material of Object.keys(PALETTES) as PaletteMaterial[]) {
      const set = PALETTES[material];
      expect(set.variants[set.base], `${material}.${set.base}`).toBeDefined();
    }
  });

  it('peças do LPC só femininas desenham no corpo feminino; as outras, em todos os corpos', () => {
    const femaleOnly = new Set([
      'blusa',
      'blusa-longa',
      'espartilho',
      'tunica',
      'manto',
      'vestido-faixa',
      'vestido-fenda',
      'vestido-corpete',
      'quimono',
      'saia-rodada',
      'saia-reta',
    ]);
    for (const part of SPRITES.parts) {
      const bodies = Object.keys(part.layers).sort();
      if (femaleOnly.has(part.id)) expect(bodies, part.id).toContain('female');
      else expect(bodies, part.id).toEqual(['female', 'male', 'muscular', 'teen']);
    }
  });

  it('mede o boneco (cabeça até os pés) em cada corpo', () => {
    for (const m of Object.values(SPRITES.metrics)) {
      expect(m.bottom - m.top + 1).toBeGreaterThan(40);
      expect(m.right).toBeGreaterThan(m.left);
    }
  });

  it('cada peça tem crédito com autor e licença aceita', () => {
    const credited = new Set(CREDITS.flatMap((c) => c.usedBy));
    for (const part of SPRITES.parts) expect(credited.has(part.label), part.label).toBe(true);
    for (const credit of CREDITS) {
      expect(credit.authors.length, credit.path).toBeGreaterThan(0);
      expect(credit.licenses.length, credit.path).toBeGreaterThan(0);
      expect(credit.licenses.every((l) => /^(CC0|CC-BY-SA|CC-BY|OGA-BY)(?=\s|-?\d|$)/i.test(l)), credit.path).toBe(true);
    }
  });
});

describe('consultas ao catálogo', () => {
  it('acha peças por id e por espaço do boneco', () => {
    expect(findPart('corpo')?.slot).toBe('corpo');
    expect(findPart('nao-existe')).toBeUndefined();
    expect(partsForSlot('barba').map((p) => p.id)).toContain('barba-cheia');
    expect(partsForSlot('cabeca').every((p) => p.slot === 'cabeca')).toBe(true);
  });

  it('amostra de cor usa o meio da paleta e tem cor reserva', () => {
    expect(swatchColor('body', 'light')).toBe(PALETTES.body.variants.light[3]);
    expect(swatchColor('hair', 'cor-inventada')).toBe('#888888');
  });
});
