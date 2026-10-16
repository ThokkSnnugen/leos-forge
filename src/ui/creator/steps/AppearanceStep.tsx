import { useState } from 'react';
import { ColorControl, FineTune, PresetGrid } from '../../avatar/AvatarControls';
import { HeightStage } from '../../avatar/HeightStage';
import { numberOrNull } from '../../format';
import { StepHeader } from '../StepHeader';
import type { StepProps } from '../types';

type Tab = 'prontas' | 'ajuste';

export function AppearanceStep({ character, update }: StepProps) {
  const { identity } = character;
  const [tab, setTab] = useState<Tab>('prontas');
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
            <button type="button" role="tab" aria-selected={tab === 'prontas'} onClick={() => setTab('prontas')}>
              Cabeças prontas
            </button>
            <button type="button" role="tab" aria-selected={tab === 'ajuste'} onClick={() => setTab('ajuste')}>
              Ajuste fino
            </button>
          </div>
          <div role="tabpanel" aria-label={tab === 'prontas' ? 'Cabeças prontas' : 'Ajuste fino'}>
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
