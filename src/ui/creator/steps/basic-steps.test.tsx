import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createCharacter } from '../../../character/factory';
import { renderStep } from '../test-utils';
import { AppearanceStep } from './AppearanceStep';
import { AttributesStep } from './AttributesStep';
import { IdentityStep } from './IdentityStep';
import { RaceStep } from './RaceStep';
import { SecondaryStep } from './SecondaryStep';

describe('IdentityStep', () => {
  it('edita nome, jogador e conceito', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(IdentityStep);
    await user.clear(screen.getByLabelText('Nome'));
    await user.type(screen.getByLabelText('Nome'), 'Kael');
    await user.type(screen.getByLabelText('Jogador'), 'Ana');
    await user.type(screen.getByLabelText('Conceito em uma frase'), 'Mercenário');
    expect(current().identity).toMatchObject({ name: 'Kael', player: 'Ana', concept: 'Mercenário' });
  });
});

describe('RaceStep', () => {
  it('mostra custo e traços e escolhe Anão', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(RaceStep);
    const anao = screen.getByRole('article', { name: 'Anão' });
    expect(within(anao).getByText('+15')).toBeInTheDocument();
    expect(within(anao).getByText('Provisório')).toBeInTheDocument();
    expect(within(anao).getByText('HT +1')).toBeInTheDocument();
    expect(within(anao).getByText('Deslocamento -1')).toBeInTheDocument();
    await user.click(within(anao).getByRole('button', { name: 'Escolher Anão' }));
    expect(current().raceId).toBe('anao');
    expect(screen.getByTestId('gasto')).toHaveTextContent('15');
    expect(within(screen.getByRole('article', { name: 'Anão' })).getByRole('button', { name: 'Escolhida' })).toBeInTheDocument();
  });
});

describe('RaceStep ao trocar de raça (revisão final)', () => {
  it('remove escolhas que passam a vir da raça', async () => {
    const user = userEvent.setup();
    const c = createCharacter();
    c.advantages = [{ id: 'robustez-1' }, { id: 'sorte' }];
    c.disadvantages = [{ id: 'teimosia' }];
    const { current } = renderStep(RaceStep, c);
    await user.click(screen.getByRole('button', { name: 'Escolher Anão' }));
    expect(current().raceId).toBe('anao');
    expect(current().advantages).toEqual([{ id: 'sorte' }]);
    expect(current().disadvantages).toEqual([]);
  });
});

describe('AppearanceStep', () => {
  it('guarda números e campo vazio vira null', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(AppearanceStep);
    await user.type(screen.getByLabelText('Altura (cm)'), '175');
    expect(current().identity.heightCm).toBe(175);
    await user.clear(screen.getByLabelText('Altura (cm)'));
    expect(current().identity.heightCm).toBeNull();
    await user.type(screen.getByLabelText('Descrição'), 'Cicatriz no queixo');
    expect(current().identity.appearanceNotes).toBe('Cicatriz no queixo');
  });
});

describe('AttributesStep', () => {
  it('sobe ST e mostra o custo', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(AttributesStep);
    await user.click(screen.getByRole('button', { name: 'Aumentar ST' }));
    await user.click(screen.getByRole('button', { name: 'Aumentar ST' }));
    expect(current().attributes.ST).toBe(12);
    expect(screen.getByTestId('gasto')).toHaveTextContent('20');
    expect(screen.getByText('+20 pts')).toBeInTheDocument();
  });

  it('mostra o valor final com o bônus racial separado', () => {
    const c = createCharacter();
    c.raceId = 'anao';
    renderStep(AttributesStep, c);
    expect(screen.getByRole('group', { name: 'HT' })).toHaveTextContent('11');
    expect(screen.getByText('+1 da raça')).toBeInTheDocument();
  });

  it('não desce abaixo de 1', () => {
    const c = createCharacter();
    c.attributes.DX = 1;
    renderStep(AttributesStep, c);
    expect(screen.getByRole('button', { name: 'Diminuir DX' })).toBeDisabled();
  });
});

describe('SecondaryStep', () => {
  it('compra PV e mostra Vel. Básica com vírgula e Esquiva', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(SecondaryStep);
    await user.click(screen.getByRole('button', { name: 'Aumentar Pontos de Vida (PV)' }));
    expect(current().secondaryDeltas.HP).toBe(1);
    expect(screen.getByTestId('gasto')).toHaveTextContent('2');
    expect(screen.getByRole('group', { name: 'Velocidade Básica' })).toHaveTextContent('5,00');
    expect(screen.getByText('Esquiva').closest('.attr-row')).toHaveTextContent('8');
  });
});
