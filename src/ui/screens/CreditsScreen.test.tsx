import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CREDITS } from '../../avatar/catalog';
import { useCharacters } from '../../store/characters';
import { App } from '../App';

beforeEach(() => {
  window.location.hash = '';
  useCharacters.setState({ characters: {}, order: [] });
});

describe('Créditos', () => {
  it('o cabeçalho leva à tela de créditos', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('link', { name: 'Créditos' }));
    expect(await screen.findByRole('heading', { name: 'Créditos', level: 2 })).toBeInTheDocument();
  });

  it('lista autores, licença e links de cada peça usada', () => {
    window.location.hash = '#/creditos';
    render(<App />);
    const list = screen.getByRole('list', { name: 'Arte usada no avatar' });
    const items = within(list).getAllByRole('listitem').filter((li) => li.classList.contains('credit'));
    expect(items).toHaveLength(CREDITS.length);
    const first = CREDITS[0];
    expect(items[0]).toHaveTextContent(`Autores: ${first.authors.join(', ')}`);
    expect(items[0]).toHaveTextContent(`Licença: ${first.licenses.join(' ou ')}`);
    expect(within(items[0]).getAllByRole('link')[0]).toHaveAttribute('href', first.urls[0]);
    expect(screen.getByRole('link', { name: 'CC-BY-SA 3.0' })).toHaveAttribute('href', expect.stringContaining('by-sa/3.0'));
  });
});
