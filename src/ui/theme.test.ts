import css from './theme.css?raw';

function block(selector: string): string {
  const start = css.indexOf(selector);
  return css.slice(start, css.indexOf('}', start));
}

function token(source: string, name: string): string {
  const match = source.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!match) throw new Error(`token ${name} não encontrado`);
  return match[1];
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe.each([
  ['escuro', ":root[data-theme='dark']"],
  ['claro', ":root[data-theme='light']"],
])('tema %s (revisão final)', (_name, selector) => {
  const source = block(selector);
  it.each(['--muted', '--faint'])('%s tem contraste AA sobre os painéis', (name) => {
    const color = token(source, name);
    expect(contrast(color, token(source, '--panel'))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(color, token(source, '--panel-2'))).toBeGreaterThanOrEqual(4.5);
  });
});
