import { render, screen } from '@testing-library/react';
import { kael } from '../../character/__fixtures__/characters';
import { createCharacter } from '../../character/factory';
import { AvatarImage } from './AvatarImage';
import { HeightStage } from './HeightStage';

describe('AvatarImage', () => {
  it('tem nome acessível e lista as peças desenhadas', () => {
    render(<AvatarImage source={kael()} label="Avatar de Kael" scale={2} />);
    const img = screen.getByRole('img', { name: 'Avatar de Kael' });
    expect(img).toHaveStyle({ width: '128px', height: '128px' });
    expect(img.dataset.parts?.split(' ')).toEqual(
      expect.arrayContaining(['corpo', 'cabeca-homem', 'armadura-couro', 'arma-espada']),
    );
  });

  it('sem canvas (jsdom) mostra só a moldura, sem imagem quebrada', () => {
    render(<AvatarImage source={createCharacter()} label="Avatar" />);
    expect(screen.getByRole('img', { name: 'Avatar' }).querySelector('img')).toBeNull();
  });

  it('recorte de cabeça fica com metade da altura; decorativo some do leitor de tela', () => {
    const { container } = render(<AvatarImage source={createCharacter()} label={null} scale={2} crop="head" />);
    const span = container.querySelector('.avatar-image');
    expect(span).toHaveAttribute('aria-hidden', 'true');
    expect(span).toHaveStyle({ width: '128px', height: '64px' });
    expect(screen.queryByRole('img')).toBeNull();
  });
});

describe('HeightStage', () => {
  it('mostra a silhueta de referência e o boneco em escala', () => {
    render(<HeightStage source={kael()} heightCm={180} name="Kael" />);
    expect(screen.getByRole('img', { name: 'Silhueta de um humano de 1,75 m' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Kael em escala' })).toBeInTheDocument();
    expect(screen.getByText('1,80 m ao lado de um humano de 1,75 m.')).toBeInTheDocument();
  });

  it('sem altura pede para informar; altura absurda avisa o limite', () => {
    const { rerender } = render(<HeightStage source={kael()} heightCm={null} name="Kael" />);
    expect(screen.getByText(/Informe a altura/)).toBeInTheDocument();
    rerender(<HeightStage source={kael()} heightCm={900} name="Kael" />);
    expect(screen.getByText('9,00 m ao lado de um humano de 1,75 m (desenhado com o máximo de 2,50 m).')).toBeInTheDocument();
  });
});
