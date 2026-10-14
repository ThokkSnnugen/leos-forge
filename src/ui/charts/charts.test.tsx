import { render, screen } from '@testing-library/react';
import { deriveSheet } from '../../character/derive';
import { kael } from '../../character/__fixtures__/characters';
import { AttributeDiamond } from './AttributeDiamond';
import { PointsDonut } from './PointsDonut';
import { SkillProfileHex } from './SkillProfileHex';

const sheet = deriveSheet(kael());

test('losango descreve os atributos', () => {
  render(<AttributeDiamond values={sheet.attributes} />);
  expect(screen.getByRole('img', { name: 'Atributos: ST 12, DX 13, HT 11, IQ 10' })).toBeInTheDocument();
});

test('losango desenha o fantasma da prévia', () => {
  const { container } = render(<AttributeDiamond values={sheet.attributes} ghost={{ ...sheet.attributes, ST: 13 }} />);
  expect(container.querySelector('.chart-ghost')).not.toBeNull();
});

test('hexágono descreve o perfil', () => {
  render(<SkillProfileHex profile={sheet.profile} />);
  expect(screen.getByRole('img', { name: /Corpo 4/ })).toBeInTheDocument();
});

test('rosca mostra o total e a legenda', () => {
  render(<PointsDonut points={sheet.points} />);
  expect(screen.getByRole('img', { name: /Atributos 90/ })).toBeInTheDocument();
  expect(screen.getByText('94')).toBeInTheDocument();
});
