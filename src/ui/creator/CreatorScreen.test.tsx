import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { draven, kael } from '../../character/__fixtures__/characters';
import { useCharacters } from '../../store/characters';
import { usePreview } from '../../store/preview';
import { App } from '../App';

beforeEach(() => {
  localStorage.clear();
  useCharacters.setState({ characters: {}, order: [] });
  usePreview.setState({ patch: null });
  window.location.hash = '';
});

function openCreator(id: string, step = 'identidade') {
  window.location.hash = `#/criar/${id}/${step}`;
  return render(<App />);
}

describe('CreatorScreen', () => {
  it('navega entre etapas pelos botões', async () => {
    const user = userEvent.setup();
    const id = useCharacters.getState().createCharacter();
    openCreator(id);
    expect(screen.getByRole('heading', { name: 'Quem é seu personagem?' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Raça →' }));
    expect(await screen.findByRole('heading', { name: 'Escolha a raça' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '← Identidade' }));
    expect(await screen.findByRole('heading', { name: 'Quem é seu personagem?' })).toBeInTheDocument();
  });

  it('salva a edição no store e atualiza o painel de pontos', async () => {
    const user = userEvent.setup();
    const id = useCharacters.getState().createCharacter();
    openCreator(id, 'atributos');
    await user.click(screen.getByRole('button', { name: 'Aumentar ST' }));
    expect(useCharacters.getState().characters[id].attributes.ST).toBe(11);
    expect(within(screen.getByRole('region', { name: 'Pontos' })).getByText('90')).toBeInTheDocument();
  });

  it('mostra a prévia ao passar o mouse no +', async () => {
    const user = userEvent.setup();
    const id = useCharacters.getState().createCharacter();
    openCreator(id, 'atributos');
    const plus = screen.getByRole('button', { name: 'Aumentar DX' });
    await user.hover(plus);
    expect(screen.getByText('Prévia: -20 → sobrariam 80')).toBeInTheDocument();
    await user.unhover(plus);
    expect(screen.queryByText(/Prévia/)).not.toBeInTheDocument();
  });

  it('assistente mostra o alerta e a trilha marca a etapa', () => {
    const id = useCharacters.getState().addImported(draven());
    openCreator(id, 'atributos');
    const advisor = screen.getByRole('region', { name: 'Assistente' });
    expect(within(advisor).getByText(/Você passou 22 pontos/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Atributos \(tem alerta\)/ })).toHaveAttribute('aria-current', 'step');
  });

  it('Revisão bloqueia Finalizar acima do orçamento', () => {
    const id = useCharacters.getState().addImported(draven());
    openCreator(id, 'revisao');
    expect(screen.getByRole('button', { name: 'Finalizar personagem' })).toBeDisabled();
  });

  it('finaliza e abre a ficha', async () => {
    const user = userEvent.setup();
    const id = useCharacters.getState().addImported(kael());
    openCreator(id, 'revisao');
    await user.click(screen.getByRole('button', { name: 'Finalizar personagem' }));
    expect(await screen.findByRole('button', { name: 'Imprimir / salvar PDF' })).toBeInTheDocument();
    expect(useCharacters.getState().characters[id].finalizedAt).not.toBeNull();
  });

  it('painel lateral mostra o avatar com o equipamento', async () => {
    const user = userEvent.setup();
    const id = useCharacters.getState().addImported(kael());
    openCreator(id, 'equipamento');
    const panel = screen.getByRole('region', { name: 'Avatar' });
    const avatar = within(panel).getByRole('img', { name: 'Avatar de Kael' });
    expect(avatar.dataset.parts).toContain('arma-espada');
    expect(avatar.dataset.parts).toContain('armadura-couro');
    await user.selectOptions(screen.getByLabelText('Escudo'), 'escudo-medio');
    expect(within(panel).getByRole('img', { name: 'Avatar de Kael' }).dataset.parts).toContain('escudo-heater');
  });

  it('sugestões por estilo acompanham as etapas e aplicam no personagem', async () => {
    const user = userEvent.setup();
    const id = useCharacters.getState().createCharacter();
    openCreator(id);
    const guide = screen.getByRole('region', { name: 'Sugestões' });
    await user.click(within(guide).getByRole('button', { name: /Prefere acertar os inimigos de longe/ }));
    expect(useCharacters.getState().characters[id].archetypeId).toBe('atirador');
    await user.click(screen.getByRole('link', { name: /Perícias/ }));
    const skills = await screen.findByRole('list', { name: 'Sugestões de Perícias' });
    await user.click(within(skills).getByRole('button', { name: 'Adicionar Arco' }));
    expect(useCharacters.getState().characters[id].skills).toEqual([{ id: 'arco', points: 8 }]);
    expect(within(screen.getByRole('region', { name: 'Assistente' })).getByText(/Atirador: faltam 3 sugestões/)).toBeInTheDocument();
  });

  it('personagem inexistente mostra aviso', () => {
    openCreator('nao-existe');
    expect(screen.getByRole('heading', { name: 'Personagem não encontrado.' })).toBeInTheDocument();
  });
});
