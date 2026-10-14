import { useCharacters } from '../store/characters';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StorageBanner } from './components/StorageBanner';
import { ThemeToggle } from './components/ThemeToggle';
import { CreatorScreen } from './creator/CreatorScreen';
import { toHash, useRoute, type Route } from './router';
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
  }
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
