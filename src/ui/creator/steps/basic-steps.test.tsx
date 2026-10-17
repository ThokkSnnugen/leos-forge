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
  it('Anão não custa pontos nem traz bônus, e pode ser escolhido', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(RaceStep);
    expect(
      screen.getByText(
        'A raça muda a aparência do boneco; a estatura vem da altura que você informa em Aparência. Não custa pontos nem dá bônus: os traços você escolhe nas próximas etapas.',
      ),
    ).toBeInTheDocument();
    const anao = screen.getByRole('article', { name: 'Anão' });
    expect(within(anao).getByText('0')).toBeInTheDocument();
    expect(within(anao).queryByText('Provisório')).not.toBeInTheDocument();
    expect(within(anao).getByText('Sem modificadores: todos os pontos ficam livres.')).toBeInTheDocument();
    await user.click(within(anao).getByRole('button', { name: 'Escolher Anão' }));
    expect(current().raceId).toBe('anao');
    expect(screen.getByTestId('gasto')).toHaveTextContent('0');
    expect(within(screen.getByRole('article', { name: 'Anão' })).getByRole('button', { name: 'Escolhida' })).toBeInTheDocument();
  });
});

describe('RaceStep ao trocar de raça (revisão final)', () => {
  it('mantém as vantagens e desvantagens escolhidas: Anão não traz traços prontos', async () => {
    const user = userEvent.setup();
    const c = createCharacter();
    c.advantages = [{ id: 'robustez-1' }, { id: 'sorte' }];
    c.disadvantages = [{ id: 'teimosia' }];
    const { current } = renderStep(RaceStep, c);
    await user.click(screen.getByRole('button', { name: 'Escolher Anão' }));
    expect(current().raceId).toBe('anao');
    expect(current().advantages).toEqual([{ id: 'robustez-1' }, { id: 'sorte' }]);
    expect(current().disadvantages).toEqual([{ id: 'teimosia' }]);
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
    expect(within(grid).getAllByRole('button')).toHaveLength(32);
    expect(within(grid).getByRole('button', { name: 'Jovem de cabelo liso' })).toHaveAttribute('aria-pressed', 'true');
    await user.click(within(grid).getByRole('button', { name: 'Sábio' }));
    expect(current().avatar).toMatchObject({ presetId: 'h07', hairColor: 'white' });
    expect(within(grid).getByRole('button', { name: 'Sábio' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('Anão vê só as 18 cabeças de anão', () => {
    const c = createCharacter();
    c.raceId = 'anao';
    renderStep(AppearanceStep, c);
    expect(within(screen.getByRole('group', { name: 'Cabeças prontas' })).getAllByRole('button')).toHaveLength(18);
  });

  it('cabeça pronta feminina troca o corpo, e o corpo escolhido decide as roupas do ajuste fino', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(AppearanceStep);
    const corpo = screen.getByRole('group', { name: 'Corpo' });
    expect(within(corpo).getByRole('radio', { name: 'Masculino' })).toBeChecked();
    await user.click(within(screen.getByRole('group', { name: 'Cabeças prontas' })).getByRole('button', { name: 'Princesa' }));
    expect(current().avatar.bodyShape).toBe('feminino');
    expect(within(corpo).getByRole('radio', { name: 'Feminino' })).toBeChecked();
    await user.click(screen.getByRole('tab', { name: 'Ajuste fino' }));
    await user.selectOptions(screen.getByLabelText('Roupa de cima'), 'Vestido com faixa');
    expect(current().avatar.layers.tronco).toBe('vestido-faixa');
    await user.click(within(corpo).getByRole('radio', { name: 'Masculino' }));
    expect(current().avatar.bodyShape).toBe('masculino');
    expect(within(screen.getByLabelText('Roupa de cima')).queryByRole('option', { name: 'Vestido com faixa' })).toBeNull();
    expect(screen.getByLabelText('Roupa de cima')).toHaveValue('camisa');
  });

  it('cores do chapéu e da capa só aparecem quando o boneco usa chapéu e capa', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(AppearanceStep);
    expect(screen.queryByRole('group', { name: 'Cor do chapéu' })).toBeNull();
    expect(screen.queryByRole('group', { name: 'Cor da capa' })).toBeNull();
    await user.click(screen.getByRole('tab', { name: 'Ajuste fino' }));
    await user.selectOptions(screen.getByLabelText('Chapéu ou elmo'), 'Chapéu de bruxa');
    await user.selectOptions(screen.getByLabelText('Capa'), 'Capa');
    await user.click(within(screen.getByRole('group', { name: 'Cor do chapéu' })).getByRole('radio', { name: 'Roxo' }));
    await user.click(within(screen.getByRole('group', { name: 'Cor da capa' })).getByRole('radio', { name: 'Marinho' }));
    expect(current().avatar).toMatchObject({ hatColor: 'purple', capeColor: 'navy' });
  });

  it('ajuste fino troca peças e a cor do cabelo', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(AppearanceStep);
    await user.click(screen.getByRole('tab', { name: 'Ajuste fino' }));
    expect(screen.getByLabelText('Cabelo')).toHaveValue('cabelo-liso');
    await user.selectOptions(screen.getByLabelText('Cabelo'), 'cabelo-afro');
    await user.selectOptions(screen.getByLabelText('Barba'), 'Barba cheia');
    await user.selectOptions(screen.getByLabelText('Chapéu ou elmo'), 'Elmo nasal');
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

  it('pele, roupas e calçado ficam visíveis nas duas abas', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(AppearanceStep);
    await user.click(within(screen.getByRole('group', { name: 'Pele' })).getByRole('radio', { name: 'Bronze' }));
    await user.click(within(screen.getByRole('group', { name: 'Cor da roupa de cima' })).getByRole('radio', { name: 'Rosa' }));
    await user.click(within(screen.getByRole('group', { name: 'Cor da roupa de baixo' })).getByRole('radio', { name: 'Preto' }));
    await user.click(within(screen.getByRole('group', { name: 'Cor do calçado' })).getByRole('radio', { name: 'Vinho' }));
    expect(current().avatar).toMatchObject({ skinTone: 'bronze', clothColor: 'pink', legsColor: 'black', feetColor: 'maroon' });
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

  it('Anão começa com os mesmos atributos e sem bônus racial', () => {
    const c = createCharacter();
    c.raceId = 'anao';
    renderStep(AttributesStep, c);
    expect(screen.getByRole('group', { name: 'HT' })).toHaveTextContent('10');
    expect(screen.queryByText(/da raça/)).not.toBeInTheDocument();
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
