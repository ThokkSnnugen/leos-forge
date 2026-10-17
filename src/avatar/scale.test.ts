import { MAX_DRAW_HEIGHT_CM, MIN_DRAW_HEIGHT_CM, REFERENCE_SCALE, avatarScale, figureHeightPx, pixelsPerCm, stageLayout } from './scale';

const male = { top: 15, bottom: 61, left: 17, right: 46 };
const muscular = { top: 15, bottom: 61, left: 16, right: 47 };
const short = { top: 20, bottom: 61, left: 18, right: 45 };

describe('avatarScale', () => {
  it('175 cm no corpo de referência dá escala 4', () => {
    expect(avatarScale(175, male, male)).toBeCloseTo(4);
  });

  it('a altura do boneco na tela é proporcional à altura em cm', () => {
    const perCm = pixelsPerCm(male);
    expect(figureHeightPx(muscular) * avatarScale(135, muscular, male)).toBeCloseTo(135 * perCm);
    expect(figureHeightPx(short) * avatarScale(160, short, male)).toBeCloseTo(160 * perCm);
  });

  it('sem altura usa a escala de referência', () => {
    expect(avatarScale(null, muscular, male)).toBe(REFERENCE_SCALE);
  });

  it('altura absurda é desenhada no limite', () => {
    expect(avatarScale(0, male, male)).toBeCloseTo(avatarScale(MIN_DRAW_HEIGHT_CM, male, male));
    expect(avatarScale(-30, male, male)).toBeCloseTo(avatarScale(MIN_DRAW_HEIGHT_CM, male, male));
    expect(avatarScale(9999, male, male)).toBeCloseTo(avatarScale(MAX_DRAW_HEIGHT_CM, male, male));
    expect(avatarScale(Number.NaN, male, male)).toBeCloseTo(4);
  });
});

describe('stageLayout', () => {
  it('põe os pés do boneco e da silhueta na linha do chão', () => {
    const layout = stageLayout(135, muscular, male);
    expect(layout.reference.top + (male.bottom + 1) * layout.reference.scale).toBeCloseTo(layout.groundY);
    expect(layout.avatar.top + (muscular.bottom + 1) * layout.avatar.scale).toBeCloseTo(layout.groundY);
    expect(layout.toScale).toBe(true);
  });

  it('o topo da cabeça bate com a marca da régua', () => {
    const layout = stageLayout(150, male, male);
    const headY = layout.avatar.top + male.top * layout.avatar.scale;
    const mark150 = layout.ticks.find((t) => t.cm === 150);
    expect(headY).toBeCloseTo(mark150?.y ?? 0);
  });

  it('régua de 0 a 2,5 m com rótulos a cada meio metro', () => {
    const layout = stageLayout(null, male, male);
    expect(layout.ticks).toHaveLength(26);
    expect(layout.ticks.filter((t) => t.label).map((t) => t.label)).toEqual(['0,5 m', '1 m', '1,5 m', '2 m', '2,5 m']);
    expect(layout.toScale).toBe(false);
  });

  it('o boneco gigante cabe no palco', () => {
    const layout = stageLayout(9999, male, male);
    expect(layout.avatar.top + male.top * layout.avatar.scale).toBeGreaterThanOrEqual(0);
    expect(layout.avatar.left + (male.right + 1) * layout.avatar.scale).toBeLessThanOrEqual(layout.width);
  });

  it('o quadro inteiro do boneco (armas longas, cabelo alto) cabe no palco em qualquer altura', () => {
    for (const height of [null, 0, 50, 135, 175, 250, 9999]) {
      const layout = stageLayout(height, muscular, male);
      expect(layout.avatar.top, String(height)).toBeGreaterThanOrEqual(0);
      expect(layout.avatar.left + layout.avatar.size, String(height)).toBeLessThanOrEqual(layout.width);
      expect(layout.avatar.left, String(height)).toBeGreaterThanOrEqual(layout.reference.left + (male.right + 1) * layout.reference.scale);
    }
  });
});
