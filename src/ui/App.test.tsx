import { render, screen } from '@testing-library/react';
import { App } from './App';

test('renderiza o título do app', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: /montador gurps/i })).toBeInTheDocument();
});
