import { attributeCost } from '../../../rules/costs';
import { formatPercent, successChance } from '../../../rules/probability';
import { ATTR_KEYS } from '../../../rules/types';
import { usePreview } from '../../../store/preview';
import { Stepper } from '../../components/Stepper';
import { formatCost } from '../../format';
import { ATTR_INFO } from '../../labels';
import { StepHeader } from '../StepHeader';
import type { StepProps } from '../types';

export function AttributesStep({ character, sheet, update }: StepProps) {
  const setPatch = usePreview((s) => s.setPatch);
  return (
    <section className="step">
      <StepHeader
        title="Atributos"
        hint="Todos começam em 10. ST e HT custam 10 pontos por nível; DX e IQ custam 20, porque alimentam muitas perícias."
      />
      <div className="attr-list">
        {ATTR_KEYS.map((k) => {
          const purchased = character.attributes[k];
          const raceMod = sheet.race.attrMods[k] ?? 0;
          const cost = attributeCost(k, purchased);
          return (
            <div className="attr-row" key={k}>
              <div className="attr-name">
                <strong>{k}</strong> <span>{ATTR_INFO[k].name}</span>
                <small>Alimenta: {ATTR_INFO[k].feeds}</small>
              </div>
              <Stepper
                label={k}
                value={sheet.attributes[k]}
                canDecrement={purchased > 1}
                canIncrement={purchased < 20}
                onDecrement={() =>
                  update((d) => {
                    d.attributes[k] -= 1;
                  })
                }
                onIncrement={() =>
                  update((d) => {
                    d.attributes[k] += 1;
                  })
                }
                onPreviewIncrement={() =>
                  setPatch((d) => {
                    d.attributes[k] += 1;
                  })
                }
                onPreviewEnd={() => setPatch(null)}
              />
              <div className="attr-meta">
                <span className={`num cost${cost !== 0 ? ' spent' : ''}`}>{formatCost(cost)} pts</span>
                {raceMod !== 0 && <small>{formatCost(raceMod)} da raça</small>}
                <small>Teste direto: {formatPercent(successChance(sheet.attributes[k]))}</small>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
