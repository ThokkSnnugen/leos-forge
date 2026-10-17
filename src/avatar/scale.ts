import type { FigureMetrics } from './types';

/** Referência da spec: um humano de 175 cm é desenhado em escala 4×. */
export const REFERENCE_HEIGHT_CM = 175;
export const REFERENCE_SCALE = 4;
/** Alturas fora desta faixa são desenhadas no limite (o campo continua com o valor digitado). */
export const MIN_DRAW_HEIGHT_CM = 50;
export const MAX_DRAW_HEIGHT_CM = 250;
/** Altura máxima da régua. */
export const RULER_MAX_CM = 250;

const FRAME = 64;
const PADDING_TOP = 12;
const PADDING_BOTTOM = 6;
const RULER_WIDTH = 48;
const GAP = 16;

export function figureHeightPx(m: FigureMetrics): number {
  return m.bottom - m.top + 1;
}

/** Pixels de tela por centímetro: o boneco de referência em 4× mede 175 cm. */
export function pixelsPerCm(reference: FigureMetrics): number {
  return (REFERENCE_SCALE * figureHeightPx(reference)) / REFERENCE_HEIGHT_CM;
}

export function clampDrawHeight(cm: number): number {
  if (!Number.isFinite(cm)) return REFERENCE_HEIGHT_CM;
  return Math.min(MAX_DRAW_HEIGHT_CM, Math.max(MIN_DRAW_HEIGHT_CM, cm));
}

/** Escala do boneco para que ele meça `heightCm` na régua. Sem altura, usa a escala de referência. */
export function avatarScale(heightCm: number | null, body: FigureMetrics, reference: FigureMetrics): number {
  if (heightCm === null) return REFERENCE_SCALE;
  return (clampDrawHeight(heightCm) * pixelsPerCm(reference)) / figureHeightPx(body);
}

export interface FigurePlacement {
  scale: number;
  /** Posição do quadro 64×64 escalado dentro do palco. */
  left: number;
  top: number;
  size: number;
}

export interface RulerTick {
  cm: number;
  y: number;
  major: boolean;
  label: string | null;
}

export interface StageLayout {
  width: number;
  height: number;
  groundY: number;
  rulerWidth: number;
  ticks: RulerTick[];
  reference: FigurePlacement;
  avatar: FigurePlacement;
  /** `false` quando a altura não foi informada e o boneco está na escala de referência. */
  toScale: boolean;
}

function meters(cm: number): string {
  const m = cm / 100;
  return `${Number.isInteger(m) ? m : m.toFixed(1).replace('.', ',')} m`;
}

/** Posiciona a régua, a silhueta de 1,75 m e o boneco com os pés na mesma linha do chão. */
export function stageLayout(heightCm: number | null, body: FigureMetrics, reference: FigureMetrics): StageLayout {
  const perCm = pixelsPerCm(reference);
  const maxScale = avatarScale(MAX_DRAW_HEIGHT_CM, body, reference);
  // O chão fica baixo o bastante para caber o quadro inteiro (armas longas, cabelo alto) até na maior altura.
  const groundY = Math.ceil(Math.max(PADDING_TOP + RULER_MAX_CM * perCm, (body.bottom + 1) * maxScale));
  const referenceLeft = RULER_WIDTH + GAP;
  const referenceWidth = (reference.right - reference.left + 1) * REFERENCE_SCALE;
  const scale = avatarScale(heightCm, body, reference);
  // O boneco entra pelo quadro inteiro de 64 px, não só pela caixa do corpo: armas e escudos saem dela.
  const avatarLeft = referenceLeft + referenceWidth + GAP;
  const ticks: RulerTick[] = [];
  for (let cm = 0; cm <= RULER_MAX_CM; cm += 10) {
    const major = cm % 50 === 0;
    ticks.push({ cm, y: groundY - cm * perCm, major, label: major && cm > 0 ? meters(cm) : null });
  }
  return {
    width: Math.ceil(avatarLeft + FRAME * scale + GAP),
    height: groundY + PADDING_BOTTOM,
    groundY,
    rulerWidth: RULER_WIDTH,
    ticks,
    reference: {
      scale: REFERENCE_SCALE,
      size: FRAME * REFERENCE_SCALE,
      left: referenceLeft - reference.left * REFERENCE_SCALE,
      top: groundY - (reference.bottom + 1) * REFERENCE_SCALE,
    },
    avatar: { scale, size: FRAME * scale, left: avatarLeft, top: groundY - (body.bottom + 1) * scale },
    toScale: heightCm !== null,
  };
}
