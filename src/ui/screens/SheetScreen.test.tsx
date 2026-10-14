import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { kael } from '../../character/__fixtures__/characters';
import { useCharacters } from '../../store/characters';
import { App } from '../App';

beforeEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  useCharacters.setState({ characters: {}, order: [] });
});

describe('SheetScreen', () => {
  it('mostra a ficha e o link para editar', () => {
    const id = useCharacters.getState().addImported(kael());
    window.location.hash = `#/ficha/${id}`;
    render(<App />);
    expect(screen.getByRole('article', { name: 'Ficha de Kael' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Editar' })).toHaveAttribute('href', `#/criar/${id}/identidade`);
  });

  it('abre a janela de impressão', async () => {
    const user = userEvent.setup();
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});
    const id = useCharacters.getState().addImported(kael());
    window.location.hash = `#/ficha/${id}`;
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Imprimir / salvar PDF' }));
    expect(print).toHaveBeenCalled();
  });
});
