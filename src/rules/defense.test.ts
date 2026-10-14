import { basicMove, basicSpeed, blockValue, dodge, parryValue } from './defense';

describe('Velocidade Básica e Deslocamento', () => {
  it('Kael: (13 + 11) ÷ 4 = 6,00', () => expect(basicSpeed(13, 11, 0)).toBe(6));
  it('Draven: (15 + 10) ÷ 4 = 6,25', () => expect(basicSpeed(15, 10, 0)).toBe(6.25));
  it('cada nível comprado soma 0,25', () => expect(basicSpeed(10, 10, 1)).toBe(5.25));
  it('Deslocamento descarta a fração', () => {
    expect(basicMove(6.25, 0)).toBe(6);
    expect(basicMove(5.75, -1)).toBe(4);
  });
});

describe('defesas ativas', () => {
  it('Esquiva = Vel. Básica sem fração + 3', () => {
    expect(dodge(6.25)).toBe(9);
    expect(dodge(5.75)).toBe(8);
  });
  it('Aparar = 3 + NH÷2 + ajuste da arma', () => {
    expect(parryValue(14, 0)).toBe(10);
    expect(parryValue(16, -1)).toBe(10);
    expect(parryValue(13, 0)).toBe(9);
  });
  it('Bloqueio = 3 + NH÷2 + ajuste do escudo', () => {
    expect(blockValue(12, 1)).toBe(10);
  });
});
