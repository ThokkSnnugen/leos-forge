import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { draven, kael } from '../../character/__fixtures__/characters';
import { deriveSheet } from '../../character/derive';
import { ReviewStep } from '../creator/steps/ReviewStep';
import { renderStep } from '../creator/test-utils';
import { SheetView } from './SheetView';

describe('SheetView', () => {
  it('mostra os números de Kael', () => {
    const c = kael();
    c.identity.age = 30;
    c.identity.heightCm = 180;
    render(<SheetView character={c} sheet={deriveSheet(c)} />);
    const sheet = screen.getByRole('article', { name: 'Ficha de Kael' });
    expect(within(sheet).getByText('Humano · Mercenário')).toBeInTheDocument();
    expect(within(sheet).getByText('30 anos · 1,80 m')).toBeInTheDocument();
    expect(within(screen.getByRole('region', { name: 'Características secundárias' })).getByText('6,00')).toBeInTheDocument();
    const attack = screen.getByRole('row', { name: /^Espada Larga/ });
    expect(attack).toHaveTextContent('1d+3 corte');
    expect(attack).toHaveTextContent('fulminante 3–4');
    expect(screen.getByRole('row', { name: /^Espadas de Lâmina Larga\s*DX\+1\s*14\s*4$/ })).toBeInTheDocument();
    expect(within(sheet).getByText('94 / 100 pts · 6 livres')).toBeInTheDocument();
  });

  it('mostra o avatar no lugar das iniciais', () => {
    const c = kael();
    render(<SheetView character={c} sheet={deriveSheet(c)} />);
    const sheet = screen.getByRole('article', { name: 'Ficha de Kael' });
    expect(within(sheet).getByRole('img', { name: 'Avatar de Kael' }).dataset.parts).toContain('arma-espada');
    expect(within(sheet).queryByText('K')).not.toBeInTheDocument();
  });
});

describe('ReviewStep', () => {
  beforeEach(() => {
    window.location.hash = '';
  });

  it('bloqueia Finalizar acima do orçamento e lista a pendência', () => {
    renderStep(ReviewStep, draven());
    expect(screen.getByRole('button', { name: 'Finalizar personagem' })).toBeDisabled();
    expect(screen.getByRole('list', { name: 'Pendências' })).toHaveTextContent('22 pontos além');
  });

  it('oferece limpar itens que não existem mais (revisão final)', async () => {
    const user = userEvent.setup();
    const c = kael();
    c.skills.push({ id: 'pericia-que-sumiu', points: 2 });
    c.equipment.weaponIds.push('arma-que-sumiu');
    const { current } = renderStep(ReviewStep, c);
    await user.click(screen.getByRole('button', { name: 'Remover itens que não existem mais' }));
    expect(current().skills).toEqual([{ id: 'lamina-larga', points: 4 }]);
    expect(current().equipment.weaponIds).toEqual(['espada-larga']);
    expect(screen.queryByRole('button', { name: 'Remover itens que não existem mais' })).not.toBeInTheDocument();
  });

  it('finaliza e abre a ficha', async () => {
    const user = userEvent.setup();
    const c = kael();
    const { current } = renderStep(ReviewStep, c);
    await user.click(screen.getByRole('button', { name: 'Finalizar personagem' }));
    expect(current().finalizedAt).not.toBeNull();
    expect(window.location.hash).toBe(`#/ficha/${c.id}`);
  });
});
