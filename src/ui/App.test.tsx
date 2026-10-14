import { render, screen } from '@testing-library/react';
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
