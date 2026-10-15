import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { kael } from '../../character/__fixtures__/characters';
import { downloadText } from '../../export/json';
import { useStorageStatus } from '../../store/storage';
import { ErrorBoundary } from './ErrorBoundary';
import { StorageBanner } from './StorageBanner';

vi.mock('../../export/json', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../export/json')>();
  return { ...actual, downloadText: vi.fn() };
});

function Bomb(): never {
  throw new Error('Kaboom');
}

describe('ErrorBoundary', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('mostra o erro e exporta o backup do personagem', async () => {
    const user = userEvent.setup();
    const c = kael();
    render(
      <ErrorBoundary backup={() => c}>
        <Bomb />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Kaboom');
    await user.click(screen.getByRole('button', { name: 'Exportar backup' }));
    expect(downloadText).toHaveBeenCalledWith('Kael.gurps.json', expect.stringContaining('"Kael"'));
  });

  it('sem personagem não oferece backup', () => {
    render(
      <ErrorBoundary>
        <Bomb />
      </ErrorBoundary>,
    );
    expect(screen.queryByRole('button', { name: 'Exportar backup' })).not.toBeInTheDocument();
  });
});

describe('StorageBanner', () => {
  it('aparece quando o navegador não salva', () => {
    useStorageStatus.setState({ failed: true, rejected: 0 });
    render(<StorageBanner />);
    expect(screen.getByRole('alert')).toHaveTextContent('não está salvando');
  });

  it('avisa personagens corrompidos', () => {
    useStorageStatus.setState({ failed: false, rejected: 2 });
    render(<StorageBanner />);
    expect(screen.getByRole('alert')).toHaveTextContent('2 personagens salvos estavam corrompidos');
  });

  it('avisa dados ilegíveis guardados em cópia (revisão final)', () => {
    useStorageStatus.setState({ failed: false, rejected: 0, corrupted: true });
    render(<StorageBanner />);
    expect(screen.getByRole('alert')).toHaveTextContent('estavam ilegíveis');
  });

  it('some quando está tudo bem', () => {
    useStorageStatus.setState({ failed: false, rejected: 0, corrupted: false });
    const { container } = render(<StorageBanner />);
    expect(container).toBeEmptyDOMElement();
  });
});
