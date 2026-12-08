import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createCharacter } from '../../../character/factory';
import { renderStep } from '../test-utils';
import { AdvantagesStep, DisadvantagesStep } from './TraitsStep';

const cardNames = () => screen.getAllByRole('article').map((a) => a.getAttribute('aria-label'));

describe('AdvantagesStep', () => {
  it('pega e solta uma vantagem', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(AdvantagesStep);
    const card = screen.getByRole('article', { name: 'Reflexos em Combate' });
    await user.click(within(card).getByRole('button', { name: 'Pegar' }));
    expect(current().advantages).toEqual([{ id: 'reflexos-combate' }]);
    expect(screen.getByTestId('gasto')).toHaveTextContent('15');
    await user.click(within(screen.getByRole('article', { name: 'Reflexos em Combate' })).getByRole('button', { name: 'Remover' }));
    expect(current().advantages).toEqual([]);
  });

  it('filtra por busca sem acento e por categoria', async () => {
    const user = userEvent.setup();
    renderStep(AdvantagesStep);
    await user.type(screen.getByLabelText('Buscar'), 'resistencia');
    expect(cardNames()).toEqual(['Resistência a Veneno']);
    await user.clear(screen.getByLabelText('Buscar'));
    await user.click(screen.getByRole('button', { name: 'Social' }));
    expect(cardNames()).toEqual(['Rico (Confortável)', 'Rico (Abastado)']);
  });

  it('Anão escolhe Robustez como qualquer um: nada vem travado da raça', async () => {
    const user = userEvent.setup();
    const c = createCharacter();
    c.raceId = 'anao';
    const { current } = renderStep(AdvantagesStep, c);
    const card = screen.getByRole('article', { name: 'Robustez (RD Natural 1)' });
    expect(within(card).queryByText('Da raça')).not.toBeInTheDocument();
    await user.click(within(card).getByRole('button', { name: 'Pegar' }));
    expect(current().advantages).toEqual([{ id: 'robustez-1' }]);
  });

  it('vantagem personalizada exige nome e custo válido', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(AdvantagesStep);
    const submit = screen.getByRole('button', { name: 'Adicionar vantagem' });
    const costInput = screen.getByLabelText('Custo em pontos');
    await user.type(screen.getByLabelText('Nome'), 'Visão Aguçada');
    await user.type(costInput, 'abc');
    expect(submit).toBeDisabled();
    await user.clear(costInput);
    await user.type(costInput, '0');
    expect(submit).toBeDisabled();
    await user.clear(costInput);
    await user.type(costInput, '-5');
    expect(submit).toBeEnabled();
    await user.click(submit);
    expect(current().customAdvantages).toEqual([{ id: expect.any(String), name: 'Visão Aguçada', cost: 5 }]);
    await user.click(screen.getByRole('button', { name: 'Remover Visão Aguçada' }));
    expect(current().customAdvantages).toEqual([]);
  });
});

describe('DisadvantagesStep', () => {
  it('soma desvantagens e mostra o limite', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(DisadvantagesStep);
    await user.click(within(screen.getByRole('article', { name: 'Ganância' })).getByRole('button', { name: 'Pegar' }));
    expect(current().disadvantages).toEqual([{ id: 'ganancia' }]);
    expect(screen.getByText('Desvantagens: -15 de -40')).toBeInTheDocument();
    expect(screen.getByTestId('gasto')).toHaveTextContent('-15');
  });

  it('pegar outro nível de Aparência troca o anterior', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(DisadvantagesStep);
    await user.type(screen.getByLabelText('Buscar'), 'aparencia');
    expect(cardNames()).toEqual([
      'Aparência (Sem Atrativos)',
      'Aparência (Feio)',
      'Aparência (Hediondo)',
      'Aparência (Monstruoso)',
    ]);
    await user.click(within(screen.getByRole('article', { name: 'Aparência (Feio)' })).getByRole('button', { name: 'Pegar' }));
    await user.click(within(screen.getByRole('article', { name: 'Aparência (Monstruoso)' })).getByRole('button', { name: 'Pegar' }));
    expect(current().disadvantages).toEqual([{ id: 'aparencia-monstruoso' }]);
    expect(screen.getByText('Desvantagens: -20 de -40')).toBeInTheDocument();
  });

  it('desvantagem personalizada fica negativa', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(DisadvantagesStep);
    await user.type(screen.getByLabelText('Nome'), 'Fobia de Aranhas');
    await user.type(screen.getByLabelText('Custo em pontos'), '5');
    await user.click(screen.getByRole('button', { name: 'Adicionar desvantagem' }));
    expect(current().customDisadvantages[0]).toMatchObject({ name: 'Fobia de Aranhas', cost: -5 });
  });

  it('aceita até 5 peculiaridades', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(DisadvantagesStep);
    for (const quirk of ['a', 'b', 'c', 'd', 'e']) {
      await user.type(screen.getByLabelText('Nova peculiaridade'), quirk);
      await user.click(screen.getByRole('button', { name: 'Adicionar peculiaridade' }));
    }
    expect(current().quirks).toEqual(['a', 'b', 'c', 'd', 'e']);
    expect(screen.getByLabelText('Nova peculiaridade')).toBeDisabled();
    expect(screen.getByTestId('gasto')).toHaveTextContent('-5');
  });
});
