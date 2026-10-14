export type Theme = 'dark' | 'light';

const THEME_KEY = 'gurps-tema';

export function readTheme(): Theme {
  try {
    return globalThis.localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  try {
    globalThis.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Sem armazenamento: o tema vale só nesta visita.
  }
}
