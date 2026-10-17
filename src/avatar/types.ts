import type { AvatarSlot } from '../character/types';

/** Tipos de corpo do LPC que o app usa. */
export type BodyType = 'male' | 'muscular' | 'teen' | 'female';

/** Materiais de paleta do LPC (pasta `palette_definitions/<material>`). */
export type PaletteMaterial = 'body' | 'hair' | 'cloth' | 'metal' | 'wood' | 'eye';

/** Cor que o jogador escolhe na Aparência. */
export type ColorChannel = 'skin' | 'hair' | 'cloth' | 'legs' | 'feet' | 'hat' | 'cape';

/** De onde vem a cor-alvo de uma troca de paleta: uma escolha do jogador ou uma variante fixa. */
export type ColorRole = ColorChannel | `fixed:${string}`;

export interface SpriteRecolor {
  material: PaletteMaterial;
  /** Variante em que o PNG foi desenhado (ex.: `light` para pele). */
  base: string;
  role: ColorRole;
}

export interface SpriteLayer {
  /** Caminho relativo à raiz publicada, ex.: `assets/lpc/hair/plain/adult.png`. */
  file: string;
  /** Ordem de desenho do LPC (`zPos`): menor fica atrás. */
  z: number;
  recolor: SpriteRecolor[];
  /**
   * Peças que o LPC desenha em várias cores prontas (vestidos, chapéus): um arquivo por cor.
   * A cor escolhida no canal decide o arquivo; `file` fica como reserva.
   */
  colors?: { channel: ColorChannel; files: Record<string, string> };
}

export interface AvatarPartData {
  id: string;
  slot: AvatarSlot;
  label: string;
  layers: Partial<Record<BodyType, SpriteLayer[]>>;
}

/** Caixa do boneco (corpo + cabeça) dentro do quadro 64×64, em pixels, inclusiva. */
export interface FigureMetrics {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export interface SpriteIndex {
  frame: number;
  metrics: Record<BodyType, FigureMetrics>;
  parts: AvatarPartData[];
}

export interface PaletteSet {
  base: string;
  variants: Record<string, string[]>;
}

export type PaletteIndex = Record<PaletteMaterial, PaletteSet>;

export interface AvatarCredit {
  /** Pasta do LPC a que o crédito se refere, ex.: `body/bodies/male`. */
  path: string;
  authors: string[];
  licenses: string[];
  urls: string[];
  notes: string;
  /** Rótulos das peças do app que usam esses arquivos. */
  usedBy: string[];
}
