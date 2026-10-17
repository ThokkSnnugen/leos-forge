const LICENSE_URLS: [RegExp, string][] = [
  [/^CC0/i, 'https://creativecommons.org/publicdomain/zero/1.0/deed.pt-br'],
  [/^CC-BY-SA 4/i, 'https://creativecommons.org/licenses/by-sa/4.0/deed.pt-br'],
  [/^CC-BY-SA/i, 'https://creativecommons.org/licenses/by-sa/3.0/deed.pt-br'],
  [/^CC-BY 4/i, 'https://creativecommons.org/licenses/by/4.0/deed.pt-br'],
  [/^CC-BY/i, 'https://creativecommons.org/licenses/by/3.0/deed.pt-br'],
  [/^OGA-BY/i, 'https://static.opengameart.org/OGA-BY-3.0.txt'],
];

/** Link do texto da licença (CC0, CC-BY, CC-BY-SA, OGA-BY), ou null se não for uma licença conhecida. */
export function licenseUrl(license: string): string | null {
  return LICENSE_URLS.find(([pattern]) => pattern.test(license.trim()))?.[1] ?? null;
}

/** Pasta do arquivo no repositório do LPC, para créditos que não trazem link próprio. */
export function lpcSourceUrl(path: string): string {
  return `https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator/tree/master/spritesheets/${path}`;
}
