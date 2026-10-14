import { Component, type ErrorInfo, type ReactNode } from 'react';
import type { Character } from '../../character/types';
import { characterFileName, downloadText, serializeCharacter } from '../../export/json';

interface Props {
  children: ReactNode;
  backup?: () => Character | undefined;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Erro na tela', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    const character = this.props.backup?.();
    return (
      <section className="panel error-panel" role="alert">
        <h2>Algo deu errado nesta tela</h2>
        <p>{this.state.error.message}</p>
        <div className="toolbar" style={{ justifyContent: 'center' }}>
          {character && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => downloadText(characterFileName(character), serializeCharacter(character))}
            >
              Exportar backup
            </button>
          )}
          <a className="btn" href="#/">
            Voltar ao início
          </a>
        </div>
      </section>
    );
  }
}
