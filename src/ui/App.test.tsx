import { render, screen, within } from '@testing-library/react';
import { useCharacters } from '../store/characters';
import { App } from './App';

beforeEach(() => {
  window.location.hash = '';
  useCharacters.setState({ characters: {}, order: [] });
});

test('abre na lista de personagens', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: 'Seus personagens' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Montador GURPS' })).toHaveAttribute('href', '#/');
});

test('rodapé mostra o autor e o aviso de projeto não oficial', () => {
  render(<App />);
  const footer = screen.getByRole('contentinfo');
  expect(footer).toHaveTextContent('Montador GURPS, criado por Leonam. © 2026 Leonam. Todos os direitos reservados.');
  expect(footer).toHaveTextContent('Projeto de fã, não oficial');
  expect(within(footer).getByRole('link', { name: 'GURPS' })).toHaveAttribute('href', 'https://www.sjgames.com/gurps/');
});
