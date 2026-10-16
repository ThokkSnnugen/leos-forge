import { useId, useState, type KeyboardEvent } from 'react';
import { ColorControl, FineTune, PresetGrid } from '../../avatar/AvatarControls';
import { HeightStage } from '../../avatar/HeightStage';
import { numberOrNull } from '../../format';
import { StepHeader } from '../StepHeader';
import type { StepProps } from '../types';

type Tab = 'prontas' | 'ajuste';

const TABS: { id: Tab; label: string }[] = [
  { id: 'prontas', label: 'Cabeças prontas' },
  { id: 'ajuste', label: 'Ajuste fino' },
];

export function AppearanceStep({ character, update }: StepProps) {
  const { identity } = character;
  const [tab, setTab] = useState<Tab>('prontas');
  const baseId = useId();
  const tabId = (t: Tab) => `${baseId}-aba-${t}`;
  const panelId = `${baseId}-painel`;
  // Com duas abas, ← e → alternam entre elas e levam o foco junto.
  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const next: Tab = tab === 'prontas' ? 'ajuste' : 'prontas';
    setTab(next);
    document.getElementById(tabId(next))?.focus();
  };
  return (
    <section className="step">
      <StepHeader
        title="Aparência"
        hint="Escolha uma cabeça pronta ou ajuste peça por peça. Armadura, arma e escudo do Equipamento aparecem sozinhos no boneco."
      />
      <div className="appearance">
        <HeightStage source={character} heightCm={identity.heightCm} name={identity.name} />
        <div className="appearance-controls">
          <div className="tabs" role="tablist" aria-label="Modo de escolha">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                id={tabId(t.id)}
                aria-selected={tab === t.id}
                aria-controls={panelId}
                tabIndex={tab === t.id ? 0 : -1}
                onClick={() => setTab(t.id)}
                onKeyDown={onTabKey}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div role="tabpanel" id={panelId} aria-labelledby={tabId(tab)}>
            {tab === 'prontas' ? (
              <PresetGrid character={character} update={update} />
            ) : (
              <FineTune character={character} update={update} />
            )}
          </div>
          <ColorControl character={character} update={update} channel="skin" />
          <ColorControl character={character} update={update} channel="cloth" />
          <ColorControl character={character} update={update} channel="legs" />
        </div>
      </div>
      <div className="form-grid">
        <label className="field">
          Idade
          <input
            type="number"
            min={0}
            value={identity.age ?? ''}
            onChange={(e) =>
              update((d) => {
                d.identity.age = numberOrNull(e.target.value);
              })
            }
          />
        </label>
        <label className="field">
          Altura (cm)
          <input
            type="number"
            min={0}
            value={identity.heightCm ?? ''}
            onChange={(e) =>
              update((d) => {
                d.identity.heightCm = numberOrNull(e.target.value);
              })
            }
          />
        </label>
        <label className="field">
          Peso (kg)
          <input
            type="number"
            min={0}
            value={identity.weightKg ?? ''}
            onChange={(e) =>
              update((d) => {
                d.identity.weightKg = numberOrNull(e.target.value);
              })
            }
          />
        </label>
        <label className="field field-wide">
          Descrição
          <textarea
            rows={3}
            placeholder="cicatrizes, tatuagens, jeito de falar..."
            value={identity.appearanceNotes}
            onChange={(e) =>
              update((d) => {
                d.identity.appearanceNotes = e.target.value;
              })
            }
          />
        </label>
      </div>
    </section>
  );
}
