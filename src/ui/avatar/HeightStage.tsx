import { SPRITES } from '../../avatar/catalog';
import { sourceBody, type AvatarSource } from '../../avatar/compose';
import { MAX_DRAW_HEIGHT_CM, MIN_DRAW_HEIGHT_CM, stageLayout } from '../../avatar/scale';
import { DEFAULT_AVATAR_COLORS } from '../../character/factory';
import { NO_PART } from '../../data/avatar';
import { formatDecimal } from '../format';
import { AvatarImage } from './AvatarImage';

/** Humano de 1,75 m sem roupa nem cabelo: vira a silhueta de comparação. */
const REFERENCE_FIGURE: AvatarSource = {
  raceId: 'humano',
  avatar: {
    presetId: null,
    layers: { cabelo: NO_PART, barba: NO_PART, tronco: NO_PART, pernas: NO_PART, pes: NO_PART },
    bodyShape: 'masculino',
    ...DEFAULT_AVATAR_COLORS,
  },
  equipment: { weaponIds: [], armorId: 'nenhuma', shieldId: 'nenhum' },
};

function caption(heightCm: number | null): string {
  if (heightCm === null) return 'Informe a altura para ver o boneco em escala ao lado de um humano de 1,75 m.';
  const typed = `${formatDecimal(heightCm / 100)} m ao lado de um humano de 1,75 m`;
  if (heightCm < MIN_DRAW_HEIGHT_CM) return `${typed} (desenhado com o mínimo de 0,50 m).`;
  if (heightCm > MAX_DRAW_HEIGHT_CM) return `${typed} (desenhado com o máximo de 2,50 m).`;
  return `${typed}.`;
}

export function HeightStage({ source, heightCm, name }: { source: AvatarSource; heightCm: number | null; name: string }) {
  const layout = stageLayout(heightCm, SPRITES.metrics[sourceBody(source)], SPRITES.metrics.male);
  return (
    <figure className="height-stage">
      <div className="height-stage-area" style={{ width: layout.width, height: layout.height }}>
        <svg className="ruler" width={layout.rulerWidth} height={layout.height} aria-hidden="true">
          {layout.ticks.map((t) => (
            <g key={t.cm}>
              <line x1={t.major ? 26 : 34} x2={layout.rulerWidth} y1={t.y} y2={t.y} />
              {t.label && (
                <text x={0} y={t.y + 4}>
                  {t.label}
                </text>
              )}
            </g>
          ))}
        </svg>
        <AvatarImage
          source={REFERENCE_FIGURE}
          label="Silhueta de um humano de 1,75 m"
          scale={layout.reference.scale}
          className="silhouette"
          style={{ position: 'absolute', left: layout.reference.left, top: layout.reference.top }}
        />
        <AvatarImage
          source={source}
          label={`${name || 'Personagem'} em escala`}
          scale={layout.avatar.scale}
          style={{ position: 'absolute', left: layout.avatar.left, top: layout.avatar.top }}
        />
        <div className="ground" style={{ top: layout.groundY }} />
      </div>
      <figcaption className="hint">{caption(heightCm)}</figcaption>
    </figure>
  );
}
