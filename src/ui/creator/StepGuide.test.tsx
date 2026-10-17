import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { createCharacter } from '../../character/factory';
import type { StepId } from '../../character/steps';
import type { Character, CharacterRecipe } from '../../character/types';
import { usePreview } from '../../store/preview';
import { StepGuide } from './StepGuide';

function renderGuide(step: StepId, initial: Character = createCharacter()) {
  let latest = initial;
  function Harness() {
    const [character, setCharacter] = useState(initial);
    latest = character;
    const update = (recipe: CharacterRecipe) =>
      setCharacter((previous) => {
        const draft = structuredClone(previous);
        recipe(draft);
        return draft;
      });
    return <StepGuide character={character} step={step} update={update} />;
  }
  const result = render(<Harness />);
  return { ...result, current: () => latest };
}

function styled(archetypeId: string) {
  const c = createCharacter();
  c.archetypeId = archetypeId;
  return c;
}

beforeEach(() => usePreview.setState({ patch: null }));

describe('StepGuide', () => {
  it('em Identidade mostra os seis estilos e guarda a escolha', async () => {
    const user = userEvent.setup();
    const { current } = renderGuide('identidade');
    const styles = screen.getByRole('group', { name: 'Estilos' });
    expect(within(styles).getAllByRole('button')).toHaveLength(6);
    expect(screen.getByText(/aqui não existem classes/)).toBeInTheDocument();
    await user.click(within(styles).getByRole('button', { name: /Quer um porradeiro/ }));
    expect(current().archetypeId).toBe('brutamontes');
    expect(within(styles).getByRole('button', { name: /Quer um porradeiro/ })).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: 'Montar sem sugestões' }));
    expect(current().archetypeId).toBe('nenhum');
  });

  it('montar sem sugestões esconde a escolha nas etapas de compra e dá para voltar', async () => {
    const user = userEvent.setup();
    const { current } = renderGuide('pericias', styled('nenhum'));
    expect(screen.queryByRole('group', { name: 'Estilos' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Ver sugestões por estilo' }));
    expect(current().archetypeId).toBeNull();
    expect(screen.getByRole('group', { name: 'Estilos' })).toBeInTheDocument();
  });

  it('sem estilo, as etapas de compra também oferecem a escolha', () => {
    renderGuide('pericias');
    expect(screen.getByRole('group', { name: 'Estilos' })).toBeInTheDocument();
  });

  it('não aparece em Raça, Aparência e Revisão', () => {
    for (const step of ['raca', 'aparencia', 'revisao'] as const) {
      const { unmount } = renderGuide(step, styled('guerreiro'));
      expect(screen.queryByRole('region', { name: 'Sugestões' })).not.toBeInTheDocument();
      unmount();
    }
  });

  it('em Perícias explica o estilo e adiciona a perícia sugerida', async () => {
    const user = userEvent.setup();
    const { current } = renderGuide('pericias', styled('guerreiro'));
    expect(screen.getByRole('heading', { name: 'Sugestões para Guerreiro de espada e escudo' })).toBeInTheDocument();
    expect(screen.getByText(/A espada é o seu ataque/)).toBeInTheDocument();
    const list = screen.getByRole('list', { name: 'Sugestões de Perícias' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(3);
    await user.click(within(list).getByRole('button', { name: 'Adicionar Espadas de Lâmina Larga' }));
    expect(current().skills).toEqual([{ id: 'lamina-larga', points: 4 }]);
    expect(within(list).getByText('Feito')).toBeInTheDocument();
  });

  it('"Aplicar todos" compra todos os atributos sugeridos', async () => {
    const user = userEvent.setup();
    const { current } = renderGuide('atributos', styled('guerreiro'));
    expect(screen.getByText('+40 pts')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Aplicar todos' }));
    expect(current().attributes).toMatchObject({ ST: 12, DX: 12, HT: 12 });
    expect(screen.queryByRole('button', { name: 'Aplicar todos' })).not.toBeInTheDocument();
  });

  it('passar o mouse mostra a prévia e clicar limpa a prévia', async () => {
    const user = userEvent.setup();
    renderGuide('atributos', styled('guerreiro'));
    const button = screen.getByRole('button', { name: 'Aplicar DX 12' });
    await user.hover(button);
    expect(usePreview.getState().patch).not.toBeNull();
    await user.click(button);
    expect(usePreview.getState().patch).toBeNull();
  });

  it('"Equipar tudo" equipa arma, armadura e escudo', async () => {
    const user = userEvent.setup();
    const { current } = renderGuide('equipamento', styled('guerreiro'));
    await user.click(screen.getByRole('button', { name: 'Equipar tudo' }));
    expect(current().equipment).toMatchObject({ weaponIds: ['espada-larga'], armorId: 'cota-malha', shieldId: 'escudo-medio' });
  });

  it('etapa sem compras no estilo avisa que não há nada a fazer', () => {
    renderGuide('secundarias', styled('guerreiro'));
    expect(screen.getByText('Nada para comprar nesta etapa com este estilo.')).toBeInTheDocument();
  });

  it('"Trocar estilo" volta para a escolha', async () => {
    const user = userEvent.setup();
    const { current } = renderGuide('vantagens', styled('ladino'));
    await user.click(screen.getByRole('button', { name: 'Trocar estilo' }));
    expect(current().archetypeId).toBeNull();
    expect(screen.getByRole('group', { name: 'Estilos' })).toBeInTheDocument();
  });

  it('Anão vê traços típicos opcionais, com ou sem estilo', async () => {
    const user = userEvent.setup();
    const c = createCharacter();
    c.raceId = 'anao';
    const { current } = renderGuide('vantagens', c);
    expect(screen.getByRole('heading', { name: 'Típico de anão' })).toBeInTheDocument();
    const list = screen.getByRole('list', { name: 'Traços típicos da raça' });
    await user.click(within(list).getByRole('button', { name: 'Pegar Robustez (RD Natural 1)' }));
    expect(current().advantages).toEqual([{ id: 'robustez-1' }]);
  });

  it('traço já sugerido pelo estilo não se repete no bloco da raça', () => {
    const c = styled('guerreiro');
    c.raceId = 'anao';
    renderGuide('vantagens', c);
    expect(screen.getAllByRole('button', { name: 'Pegar Robustez (RD Natural 1)' })).toHaveLength(1);
    const race = screen.getByRole('list', { name: 'Traços típicos da raça' });
    expect(within(race).getAllByRole('listitem')).toHaveLength(1);
    expect(within(race).getByText('Resistência a Veneno')).toBeInTheDocument();
  });
});
