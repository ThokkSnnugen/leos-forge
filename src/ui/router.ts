import { useMemo, useSyncExternalStore } from 'react';
import { isStepId, type StepId } from '../character/steps';

export type Route =
  | { name: 'home' }
  | { name: 'criador'; id: string; step: StepId }
  | { name: 'ficha'; id: string }
  | { name: 'creditos' };

function safeDecode(part: string): string {
  try {
    return decodeURIComponent(part);
  } catch {
    return part;
  }
}

export function parseHash(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(safeDecode);
  if (parts[0] === 'criar' && parts[1]) {
    const step: StepId = parts[2] && isStepId(parts[2]) ? parts[2] : 'identidade';
    return { name: 'criador', id: parts[1], step };
  }
  if (parts[0] === 'ficha' && parts[1]) return { name: 'ficha', id: parts[1] };
  if (parts[0] === 'creditos') return { name: 'creditos' };
  return { name: 'home' };
}

export function toHash(route: Route): string {
  switch (route.name) {
    case 'home':
      return '#/';
    case 'criador':
      return `#/criar/${encodeURIComponent(route.id)}/${route.step}`;
    case 'ficha':
      return `#/ficha/${encodeURIComponent(route.id)}`;
    case 'creditos':
      return '#/creditos';
  }
}

export function navigate(route: Route): void {
  window.location.hash = toHash(route);
}

function subscribe(callback: () => void): () => void {
  window.addEventListener('hashchange', callback);
  return () => window.removeEventListener('hashchange', callback);
}

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash, () => '');
  return useMemo(() => parseHash(hash), [hash]);
}
