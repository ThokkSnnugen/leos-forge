import { getTips } from '../../advisor';
import type { Sheet } from '../../character/sheet-types';
import type { StepId } from '../../character/steps';
import type { Character } from '../../character/types';
import { GAME_DATA } from '../../data';
import { AvatarImage } from '../avatar/AvatarImage';
import { AttributeDiamond } from '../charts/AttributeDiamond';
import { PointsDonut } from '../charts/PointsDonut';
import { SkillProfileHex } from '../charts/SkillProfileHex';
import { AdvisorPanel } from './AdvisorPanel';
import { PointsBar } from './PointsBar';

interface Props {
  character: Character;
  sheet: Sheet;
  previewSheet: Sheet | null;
  step: StepId;
}

export function SidePanel({ character, sheet, previewSheet, step }: Props) {
  const tips = getTips({ character, sheet, step, data: GAME_DATA });
  const name = character.identity.name || 'Sem nome';
  return (
    <aside className="side-panel" aria-label="Resumo do personagem">
      <section className="panel avatar-panel" aria-label="Avatar">
        <AvatarImage source={character} label={`Avatar de ${name}`} scale={3} />
        <div>
          <strong>{name}</strong>
          <small>{sheet.race.name}</small>
        </div>
      </section>
      <PointsBar points={sheet.points} preview={previewSheet?.points ?? null} />
      <section className="panel" aria-label="Gráfico de atributos">
        <h3>Atributos</h3>
        <AttributeDiamond values={sheet.attributes} ghost={previewSheet?.attributes ?? null} />
      </section>
      <section className="panel" aria-label="Gráfico de perfil">
        <h3>Perfil de perícias</h3>
        <SkillProfileHex profile={sheet.profile} ghost={previewSheet?.profile ?? null} />
      </section>
      <section className="panel" aria-label="Gráfico de pontos">
        <h3>Para onde foram os pontos</h3>
        <PointsDonut points={sheet.points} />
      </section>
      <AdvisorPanel tips={tips} characterId={character.id} />
    </aside>
  );
}
