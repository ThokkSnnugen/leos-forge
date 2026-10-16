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

describe('RaceStep com avatar', () => {
  it('mostra a prévia do boneco de cada raça', () => {
    renderStep(RaceStep);
    expect(screen.getByRole('img', { name: 'Prévia: Humano' }).dataset.parts).toContain('cabelo-liso');
    expect(screen.getByRole('img', { name: 'Prévia: Anão' }).dataset.parts).toContain('barba-cheia');
  });

  it('ao virar Anão, troca a cabeça pronta humana pela padrão do Anão', async () => {
    const user = userEvent.setup();
    const c = createCharacter();
    c.avatar.presetId = 'h04';
    c.avatar.layers = { elmo: 'elmo-nasal' };
    const { current } = renderStep(RaceStep, c);
    await user.click(screen.getByRole('button', { name: 'Escolher Anão' }));
    expect(current().avatar.presetId).toBeNull();
    expect(current().avatar.layers).toEqual({ elmo: 'elmo-nasal' });
  });
});

describe('AppearanceStep', () => {
  it('escolhe uma cabeça pronta da raça', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(AppearanceStep);
    const grid = screen.getByRole('group', { name: 'Cabeças prontas' });
    expect(within(grid).getAllByRole('button')).toHaveLength(24);
    expect(within(grid).getByRole('button', { name: 'Jovem de cabelo liso' })).toHaveAttribute('aria-pressed', 'true');
    await user.click(within(grid).getByRole('button', { name: 'Sábio' }));
    expect(current().avatar).toMatchObject({ presetId: 'h07', hairColor: 'white' });
    expect(within(grid).getByRole('button', { name: 'Sábio' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('Anão vê só as 12 cabeças com barba', () => {
    const c = createCharacter();
    c.raceId = 'anao';
    renderStep(AppearanceStep, c);
    expect(within(screen.getByRole('group', { name: 'Cabeças prontas' })).getAllByRole('button')).toHaveLength(12);
  });

  it('ajuste fino troca peças e a cor do cabelo', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(AppearanceStep);
    await user.click(screen.getByRole('tab', { name: 'Ajuste fino' }));
    expect(screen.getByLabelText('Cabelo')).toHaveValue('cabelo-liso');
    await user.selectOptions(screen.getByLabelText('Cabelo'), 'cabelo-afro');
    await user.selectOptions(screen.getByLabelText('Barba'), 'Barba cheia');
    await user.selectOptions(screen.getByLabelText('Elmo'), 'Elmo nasal');
    await user.click(within(screen.getByRole('group', { name: 'Cabelo e barba' })).getByRole('radio', { name: 'Ruivo' }));
    expect(current().avatar.layers).toEqual({ cabelo: 'cabelo-afro', barba: 'barba-cheia', elmo: 'elmo-nasal' });
    expect(current().avatar.hairColor).toBe('ginger');
    await user.selectOptions(screen.getByLabelText('Barba'), 'Sem barba');
    expect(current().avatar.layers.barba).toBe('nenhum');
  });

  it('abas seguem o padrão de teclado: setas trocam a aba e o painel tem o nome dela', async () => {
    const user = userEvent.setup();
    renderStep(AppearanceStep);
    const prontas = screen.getByRole('tab', { name: 'Cabeças prontas' });
    expect(prontas).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('tab', { name: 'Ajuste fino' })).toHaveAttribute('tabindex', '-1');
    expect(screen.getByRole('tabpanel', { name: 'Cabeças prontas' })).toBeInTheDocument();
    prontas.focus();
    await user.keyboard('{ArrowRight}');
    const ajuste = screen.getByRole('tab', { name: 'Ajuste fino' });
    expect(ajuste).toHaveAttribute('aria-selected', 'true');
    expect(ajuste).toHaveFocus();
    expect(screen.getByRole('tabpanel', { name: 'Ajuste fino' })).toBeInTheDocument();
  });

  it('pele, camisa e calça ficam visíveis nas duas abas', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(AppearanceStep);
    await user.click(within(screen.getByRole('group', { name: 'Pele' })).getByRole('radio', { name: 'Bronze' }));
    await user.click(within(screen.getByRole('group', { name: 'Camisa' })).getByRole('radio', { name: 'Azul' }));
    await user.click(within(screen.getByRole('group', { name: 'Calça' })).getByRole('radio', { name: 'Preto' }));
    expect(current().avatar).toMatchObject({ skinTone: 'bronze', clothColor: 'blue', legsColor: 'black' });
    expect(within(screen.getByRole('group', { name: 'Pele' })).getByRole('radio', { name: 'Bronze' })).toBeChecked();
  });

  it('a altura digitada atualiza o boneco na régua', async () => {
    const user = userEvent.setup();
    renderStep(AppearanceStep);
    expect(screen.getByText(/Informe a altura/)).toBeInTheDocument();
    await user.type(screen.getByLabelText('Altura (cm)'), '160');
    expect(screen.getByText('1,60 m ao lado de um humano de 1,75 m.')).toBeInTheDocument();
  });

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
