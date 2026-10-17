import { stepLabel } from '../../character/steps';
import { NO_ARCHETYPE } from '../../data/archetypes';
import { GUIDE_STEPS, findArchetype, guideItems, isGuideStep } from '../guide';
import type { AdvisorRule } from '../types';

/** Bram acompanha o estilo escolhido: o que falta nesta etapa e para onde ir depois. */
export const archetypeProgress: AdvisorRule = {
  id: 'estilo',
  steps: 'todas',
  evaluate: ({ character, step, data }) => {
    if (character.archetypeId === NO_ARCHETYPE) return [];
    const archetype = findArchetype(character.archetypeId);
    if (!archetype) {
      if (step !== 'identidade' && step !== 'atributos' && step !== 'pericias') return [];
      return [
        {
          id: 'estilo-escolher',
          kind: 'contexto',
          text: 'Não sabe por onde começar? Escolha um estilo no quadro de sugestões e eu mostro o que comprar em cada etapa.',
        },
      ];
    }
    if (!isGuideStep(step)) {
      if (step === 'revisao') return [];
      const firstPending = GUIDE_STEPS.find((s) => guideItems(character, archetype, s, data).some((item) => !item.done));
      if (!firstPending) return [];
      return [
        {
          id: `estilo-proxima-${firstPending}`,
          kind: 'contexto',
          text: `${archetype.name}: há sugestões esperando em ${stepLabel(firstPending)}.`,
          action: { label: `Ir para ${stepLabel(firstPending)}`, step: firstPending },
        },
      ];
    }
    const pending = guideItems(character, archetype, step, data).filter((item) => !item.done);
    if (pending.length > 0) {
      const names = pending.slice(0, 3).map((item) => item.label).join(', ') + (pending.length > 3 ? '…' : '');
      return [
        {
          id: `estilo-${step}`,
          kind: 'sugestao',
          text: `${archetype.name}: ${pending.length === 1 ? 'falta 1 sugestão' : `faltam ${pending.length} sugestões`} nesta etapa (${names}).`,
        },
      ];
    }
    const nextStep = GUIDE_STEPS.slice(GUIDE_STEPS.indexOf(step) + 1).find((s) =>
      guideItems(character, archetype, s, data).some((item) => !item.done),
    );
    if (!nextStep) return [];
    return [
      {
        id: `estilo-proxima-${nextStep}`,
        kind: 'contexto',
        text: `Esta etapa já está como o estilo ${archetype.name} sugere. Próximo passo: ${stepLabel(nextStep)}.`,
        action: { label: `Ir para ${stepLabel(nextStep)}`, step: nextStep },
      },
    ];
  },
};
