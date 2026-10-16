import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { composeAvatar, type AvatarSource, type ComposedLayer } from '../../avatar/compose';
import { canRenderAvatars, layersKey, renderAvatar } from '../../avatar/render';
import './avatar.css';

/** Desenha as camadas fora da tela e devolve o PNG; null enquanto desenha ou sem canvas. */
export function useAvatarImage(layers: readonly ComposedLayer[]): string | null {
  const key = layersKey(layers);
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!canRenderAvatars()) return;
    let alive = true;
    void renderAvatar(layers).then((next) => {
      if (alive) setUrl(next);
    });
    return () => {
      alive = false;
    };
    // A chave representa as camadas; `layers` muda de identidade a cada render.
  }, [key]);
  return url;
}

/** Faixa do quadro 64×64 que mostra rosto, cabelo e barba. */
const HEAD_CROP = { top: 8, height: 32 };

interface AvatarImageProps {
  source: AvatarSource;
  /** Nome lido pelo leitor de tela; null = decorativo. */
  label: string | null;
  scale?: number;
  crop?: 'full' | 'head';
  className?: string;
  style?: CSSProperties;
}

export function AvatarImage({ source, label, scale = 2, crop = 'full', className, style }: AvatarImageProps) {
  const layers = useMemo(() => composeAvatar(source), [source]);
  const url = useAvatarImage(layers);
  const size = 64 * scale;
  const height = crop === 'head' ? HEAD_CROP.height * scale : size;
  const parts = [...new Set(layers.map((l) => l.partId))].join(' ');
  return (
    <span
      className={['avatar-image', className].filter(Boolean).join(' ')}
      role={label === null ? undefined : 'img'}
      aria-label={label ?? undefined}
      aria-hidden={label === null ? true : undefined}
      data-parts={parts}
      style={{ ...style, width: size, height }}
    >
      {url && (
        <img
          src={url}
          alt=""
          width={size}
          height={size}
          style={crop === 'head' ? { marginTop: -HEAD_CROP.top * scale } : undefined}
        />
      )}
    </span>
  );
}
