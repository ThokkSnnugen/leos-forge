import { PROFILE_AXES, PROFILE_SHORT_LABEL, type ProfileAxis } from '../../data/types';
import { polarPoint, radarPolygon, toPath } from './geometry';

const SIZE = 260;
const C = SIZE / 2;
const R = 80;

interface Props {
  profile: Record<ProfileAxis, number>;
  ghost?: Record<ProfileAxis, number> | null;
}

/** Hexágono dos pontos gastos em cada perfil de perícia: mostra a "classe" surgindo. */
export function SkillProfileHex({ profile, ghost }: Props) {
  const all = [...PROFILE_AXES.map((a) => profile[a]), ...(ghost ? PROFILE_AXES.map((a) => ghost[a]) : [])];
  const max = Math.max(20, ...all);
  const shape = (p: Record<ProfileAxis, number>) => toPath(radarPolygon(PROFILE_AXES.map((a) => p[a]), 0, max, C, C, R));
  const label = `Perfil de perícias: ${PROFILE_AXES.map((a) => `${PROFILE_SHORT_LABEL[a]} ${profile[a]}`).join(', ')}`;
  return (
    <svg className="chart" viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={label}>
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <path key={f} className="chart-ring" d={toPath(PROFILE_AXES.map((_, i) => polarPoint(C, C, R * f, i, PROFILE_AXES.length)))} />
      ))}
      {PROFILE_AXES.map((a, i) => {
        const p = polarPoint(C, C, R, i, PROFILE_AXES.length);
        return <line key={a} className="chart-axis" x1={C} y1={C} x2={p.x} y2={p.y} />;
      })}
      {ghost && <path className="chart-ghost" d={shape(ghost)} />}
      <path className="chart-shape" d={shape(profile)} />
      {PROFILE_AXES.map((a, i) => {
        const p = polarPoint(C, C, R + 26, i, PROFILE_AXES.length);
        return (
          <text key={a} className="chart-label" x={p.x} y={p.y} textAnchor="middle" dominantBaseline="middle">
            {PROFILE_SHORT_LABEL[a]} {profile[a]}
          </text>
        );
      })}
    </svg>
  );
}
