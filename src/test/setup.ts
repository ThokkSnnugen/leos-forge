import '@testing-library/jest-dom/vitest';

// O jsdom não desenha em canvas: sem isto ele avisa "Not implemented" a cada avatar.
// Com getContext devolvendo null, o avatar mostra só a moldura com o nome acessível.
if (typeof HTMLCanvasElement !== 'undefined') {
  Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { configurable: true, value: () => null });
}
