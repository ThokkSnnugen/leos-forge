import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { kael } from '../../character/__fixtures__/characters';
import { useCharacters } from '../../store/characters';
import { HomeScreen } from './HomeScreen';

beforeEach(() => {
  vi.restoreAllMocks();
  window.location.hash = '';
  localStorage.clear();
  useCharacters.setState({ characters: {}, order: [] });
});

const jsonFile = (content: string) => new File([content], 'personagem.json', { type: 'application/json' });

describe('HomeScreen', () => {
  it('mostra o estado vazio', () => {
    render(<HomeScreen />);
    expect(screen.getByText(/Nenhum personagem ainda/)).toBeInTheDocument();
  });

  it('cria um personagem e abre o Criador', async () => {
    const user = userEvent.setup();
    render(<HomeScreen />);
    await user.click(screen.getByRole('button', { name: 'Novo personagem' }));
    const [id] = useCharacters.getState().order;
    expect(window.location.hash).toBe(`#/criar/${id}/identidade`);
  });

  it('lista personagens com pontos e status', () => {
    const id = useCharacters.getState().addImported(kael());
    render(<HomeScreen />);
    expect(screen.getByRole('heading', { name: 'Kael' })).toBeInTheDocument();
    expect(screen.getByText('94 / 100 pts')).toBeInTheDocument();
    expect(screen.getByText('Rascunho')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ficha' })).toHaveAttribute('href', `#/ficha/${id}`);
    expect(screen.getByRole('img', { name: 'Avatar de Kael' })).toBeInTheDocument();
  });

  it('mostra o erro de um arquivo inválido sem criar nada', async () => {
    const user = userEvent.setup();
    render(<HomeScreen />);
    await user.upload(screen.getByLabelText('Importar arquivo'), jsonFile('{oops'));
    expect(await screen.findByRole('alert')).toHaveTextContent('O arquivo não é um JSON válido.');
    expect(useCharacters.getState().order).toEqual([]);
  });

  it('importa um arquivo do gerador antigo', async () => {
    const user = userEvent.setup();
    render(<HomeScreen />);
    await user.upload(
      screen.getByLabelText('Importar arquivo'),
      jsonFile(JSON.stringify({ name: 'Velho Kael', attrs: { ST: 12 }, sec: {} })),
    );
    expect(await screen.findByRole('status')).toHaveTextContent('Velho Kael importado do gerador antigo.');
    expect(useCharacters.getState().order).toHaveLength(1);
  });

  it('aceita arquivo .txt e JSON colado (revisão final)', async () => {
    const user = userEvent.setup();
    render(<HomeScreen />);
    expect(screen.getByLabelText('Importar arquivo')).toHaveAttribute('accept', expect.stringContaining('.txt'));
    await user.click(screen.getByText('Colar JSON'));
    await user.click(screen.getByLabelText('JSON do personagem'));
    await user.paste(JSON.stringify({ name: 'Colado', attrs: { ST: 11 }, sec: {} }));
    await user.click(screen.getByRole('button', { name: 'Importar texto' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Colado importado do gerador antigo.');
    expect(useCharacters.getState().order).toHaveLength(1);
  });

  it('duplica', async () => {
    const user = userEvent.setup();
    useCharacters.getState().addImported(kael());
    render(<HomeScreen />);
    await user.click(screen.getByRole('button', { name: 'Duplicar' }));
    expect(screen.getByRole('heading', { name: 'Kael (cópia)' })).toBeInTheDocument();
  });

  it('só exclui depois de confirmar', async () => {
    const user = userEvent.setup();
    useCharacters.getState().addImported(kael());
    const confirm = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);
    render(<HomeScreen />);
    await user.click(screen.getByRole('button', { name: 'Excluir' }));
    expect(useCharacters.getState().order).toHaveLength(1);
    await user.click(screen.getByRole('button', { name: 'Excluir' }));
    expect(useCharacters.getState().order).toHaveLength(0);
    expect(confirm).toHaveBeenCalledWith('Excluir Kael? Isso não pode ser desfeito.');
  });
});
