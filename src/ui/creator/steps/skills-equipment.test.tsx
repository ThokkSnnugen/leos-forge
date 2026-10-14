import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { kael } from '../../../character/__fixtures__/characters';
import { createCharacter } from '../../../character/factory';
import { renderStep } from '../test-utils';
import { EquipmentStep } from './EquipmentStep';
import { SkillsStep } from './SkillsStep';

describe('SkillsStep', () => {
  it('compra pontos pela tabela e mostra o NH', async () => {
    const user = userEvent.setup();
    const c = createCharacter();
    c.attributes.DX = 13;
    const { current } = renderStep(SkillsStep, c);
    const up = screen.getByRole('button', { name: 'Aumentar Espadas de Lâmina Larga' });
    await user.click(up);
    await user.click(up);
    await user.click(up);
    expect(current().skills).toEqual([{ id: 'lamina-larga', points: 4 }]);
    const row = screen.getByRole('group', { name: 'Espadas de Lâmina Larga' }).closest('.skill-row') as HTMLElement;
    expect(within(row).getByText('NH 14')).toBeInTheDocument();
    expect(within(row).getByText(/DX\+1/)).toBeInTheDocument();
  });

  it('voltar a 0 remove a perícia', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(SkillsStep);
    await user.click(screen.getByRole('button', { name: 'Aumentar Faca' }));
    await user.click(screen.getByRole('button', { name: 'Diminuir Faca' }));
    expect(current().skills).toEqual([]);
  });

  it('busca sem acento', async () => {
    const user = userEvent.setup();
    renderStep(SkillsStep);
    await user.type(screen.getByLabelText('Buscar perícia'), 'lamina');
    expect(screen.getAllByRole('group').map((g) => g.getAttribute('aria-label'))).toEqual(['Espadas de Lâmina Larga']);
  });

  it('cria, usa e remove perícia personalizada', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(SkillsStep);
    await user.type(screen.getByLabelText('Nome da perícia'), 'Rastrear');
    await user.selectOptions(screen.getByLabelText('Atributo'), 'Per');
    await user.click(screen.getByRole('button', { name: 'Adicionar perícia' }));
    const custom = current().customSkills[0];
    expect(custom).toMatchObject({ name: 'Rastrear', attr: 'Per', diff: 'M' });
    await user.click(screen.getByRole('button', { name: 'Aumentar Rastrear' }));
    expect(current().skills).toEqual([{ id: custom.id, points: 1 }]);
    await user.click(screen.getByRole('button', { name: 'Remover Rastrear' }));
    expect(current().customSkills).toEqual([]);
    expect(current().skills).toEqual([]);
  });
});

describe('EquipmentStep', () => {
  it('mostra o dano na ST atual e equipa a arma', async () => {
    const user = userEvent.setup();
    const c = createCharacter();
    c.attributes = { ST: 12, DX: 13, IQ: 10, HT: 10 };
    c.skills = [{ id: 'lamina-larga', points: 4 }];
    const { current } = renderStep(EquipmentStep, c);
    const box = screen.getByRole('checkbox', { name: 'Espada Larga' });
    expect(box.closest('.weapon-row')).toHaveTextContent('1d+3 corte');
    await user.click(box);
    expect(current().equipment.weaponIds).toEqual(['espada-larga']);
    const summary = screen.getByRole('region', { name: 'Resumo de combate' });
    expect(within(summary).getByRole('cell', { name: '14' })).toBeInTheDocument();
  });

  it('troca armadura e escudo', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(EquipmentStep);
    await user.selectOptions(screen.getByLabelText('Armadura'), 'couro');
    await user.selectOptions(screen.getByLabelText('Escudo'), 'escudo-medio');
    expect(current().equipment).toMatchObject({ armorId: 'couro', shieldId: 'escudo-medio' });
    expect(screen.getByRole('region', { name: 'Resumo de combate' })).toHaveTextContent('RD 2 (Couro)');
  });

  it('ajuste de Aparar aceita número e limpa com campo vazio', async () => {
    const user = userEvent.setup();
    const { current } = renderStep(EquipmentStep, kael());
    const input = screen.getByLabelText('Ajuste de Aparar de Espada Larga');
    await user.type(input, '1');
    expect(current().equipment.parryOverrides).toEqual({ 'espada-larga': 1 });
    await user.clear(input);
    expect(current().equipment.parryOverrides).toEqual({});
  });
});
