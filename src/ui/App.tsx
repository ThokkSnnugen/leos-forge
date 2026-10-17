import { useCharacters } from '../store/characters';
import { APP_NAME, AUTHOR, COPYRIGHT, GURPS_URL } from './about';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StorageBanner } from './components/StorageBanner';
import { ThemeToggle } from './components/ThemeToggle';
import { CreatorScreen } from './creator/CreatorScreen';
import { toHash, useRoute, type Route } from './router';
import { CreditsScreen } from './screens/CreditsScreen';
import { HomeScreen } from './screens/HomeScreen';
import { SheetScreen } from './screens/SheetScreen';

function renderRoute(route: Route) {
  switch (route.name) {
    case 'home':
      return <HomeScreen />;
    case 'criador':
      return <CreatorScreen id={route.id} step={route.step} />;
    case 'ficha':
      return <SheetScreen id={route.id} />;
    case 'creditos':
      return <CreditsScreen />;
  }
}

export function App() {
  const route = useRoute();
  const backup = () => ('id' in route ? useCharacters.getState().characters[route.id] : undefined);
  return (
    <div className="app">
      <header className="app-header">
        <a className="brand" href="#/">
          {APP_NAME}
        </a>
        <nav className="app-nav" aria-label="Geral">
          <a href={toHash({ name: 'creditos' })}>Créditos</a>
          <ThemeToggle />
        </nav>
      </header>
      <StorageBanner />
      <main className="app-main">
        <ErrorBoundary key={toHash(route)} backup={backup}>
          {renderRoute(route)}
        </ErrorBoundary>
      </main>
      <footer className="app-footer">
        <p>
          {APP_NAME}, criado por {AUTHOR}. {COPYRIGHT}
        </p>
        <p>
          <a href={GURPS_URL} target="_blank" rel="noreferrer">
            GURPS
          </a>{' '}
          é marca registrada da Steve Jackson Games. Projeto de fã, não oficial, sem vínculo com a Steve Jackson Games e
          não aprovado por ela.
        </p>
      </footer>
    </div>
  );
}
