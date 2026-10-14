import { useCharacters } from '../store/characters';
import { ErrorBoundary } from './components/ErrorBoundary';
import { NotFound } from './components/NotFound';
import { StorageBanner } from './components/StorageBanner';
import { ThemeToggle } from './components/ThemeToggle';
import { toHash, useRoute, type Route } from './router';
import { HomeScreen } from './screens/HomeScreen';

function renderRoute(route: Route) {
  if (route.name === 'home') return <HomeScreen />;
  return <NotFound />;
}

export function App() {
  const route = useRoute();
  const backup = () => (route.name === 'home' ? undefined : useCharacters.getState().characters[route.id]);
  return (
    <div className="app">
      <header className="app-header">
        <a className="brand" href="#/">
          Montador GURPS
        </a>
        <ThemeToggle />
      </header>
      <StorageBanner />
      <main className="app-main">
        <ErrorBoundary key={toHash(route)} backup={backup}>
          {renderRoute(route)}
        </ErrorBoundary>
      </main>
    </div>
  );
}
