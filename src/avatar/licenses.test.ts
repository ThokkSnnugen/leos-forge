import { CREDITS } from './catalog';
import { licenseUrl, lpcSourceUrl } from './licenses';

describe('licenças', () => {
  it('toda licença usada nos créditos tem link', () => {
    for (const credit of CREDITS) {
      for (const license of credit.licenses) expect(licenseUrl(license), `${credit.path}: ${license}`).not.toBeNull();
    }
  });

  it('escolhe a versão certa', () => {
    expect(licenseUrl('CC-BY 4.0')).toContain('/by/4.0/');
    expect(licenseUrl('CC-BY-SA 3.0+')).toContain('/by-sa/3.0/');
    expect(licenseUrl('OGA-BY-3.0')).toContain('OGA-BY-3.0');
    expect(licenseUrl('CC0')).toContain('/zero/1.0/');
    expect(licenseUrl('GPL 3.0')).toBeNull();
  });

  it('aponta a pasta do arquivo no repositório do LPC', () => {
    expect(lpcSourceUrl('head/heads/human/male_small')).toBe(
      'https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator/tree/master/spritesheets/head/heads/human/male_small',
    );
  });
});
