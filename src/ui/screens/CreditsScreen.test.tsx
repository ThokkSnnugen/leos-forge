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

  it('abre com a autoria do projeto e o aviso sobre GURPS', () => {
    window.location.hash = '#/creditos';
    render(<App />);
    const authorship = screen.getByRole('region', { name: 'Autoria' });
    expect(authorship).toHaveTextContent("O Leo's Forge é um projeto de Leonam.");
    expect(authorship).toHaveTextContent('© 2026 Leonam. Todos os direitos reservados.');
    expect(authorship).toHaveTextContent('não é aprovado pela Steve Jackson Games');
  });

  it('credita as fontes de letra embutidas no app', () => {
    window.location.hash = '#/creditos';
    render(<App />);
    const fonts = screen.getByRole('region', { name: 'Fontes de letra' });
    for (const name of ['Pixelify Sans', 'Inter', 'JetBrains Mono']) expect(fonts).toHaveTextContent(name);
    expect(within(fonts).getByRole('link', { name: 'SIL Open Font License 1.1' })).toHaveAttribute('href', 'https://openfontlicense.org');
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
    expect(within(items[0]).getByRole('link', { name: first.urls[0] })).toHaveAttribute('href', first.urls[0]);
    expect(screen.getAllByRole('link', { name: 'CC-BY-SA 3.0' })[0]).toHaveAttribute('href', expect.stringContaining('by-sa/3.0'));
  });

  it('mostra cada link uma vez só, mesmo quando o LPC repete o endereço', () => {
    window.location.hash = '#/creditos';
    render(<App />);
    const credit = CREDITS.find((c) => new Set(c.urls).size < c.urls.length);
    expect(credit).toBeDefined();
    const item = screen.getByText(credit!.path).closest('li');
    expect(within(item!).getAllByRole('link', { name: /^https?:/ })).toHaveLength(new Set(credit!.urls).size);
  });

  it('cada licença é um link e crédito sem link aponta para o repositório do LPC', () => {
    window.location.hash = '#/creditos';
    render(<App />);
    expect(screen.getAllByRole('link', { name: 'CC-BY 4.0' })[0]).toHaveAttribute('href', expect.stringContaining('/by/4.0/'));
    const credit = CREDITS.find((c) => c.urls.length === 0);
    expect(credit).toBeDefined();
    const item = screen.getByText(credit!.path).closest('li');
    expect(within(item!).getByRole('link', { name: 'Arquivos no repositório do LPC' })).toHaveAttribute(
      'href',
      expect.stringContaining(credit!.path),
    );
  });
});
