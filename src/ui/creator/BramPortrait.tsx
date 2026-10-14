const PIXELS = [
  '....HHHHHH....',
  '...HHHHHHHH...',
  '..HHSSSSSSHH..',
  '..HSSSSSSSSH..',
  '..SSEESSEESS..',
  '..SSSSNNSSSS..',
  '..BSSSSSSSSB..',
  '..BBSMMMMSBB..',
  '..BBBBBBBBBB..',
  '...BBBBBBBB...',
  '....BBBBBB....',
  '.....BBBB.....',
];

const COLORS: Record<string, string | undefined> = {
  H: '#5b3a1e',
  S: '#e0ac69',
  E: '#2b1d0e',
  N: '#c68642',
  B: '#b5651d',
  M: '#7a3b1b',
};

/** Retrato em pixel art de Bram, o anão veterano que dá as dicas. */
export function BramPortrait({ size = 56 }: { size?: number }) {
  const width = PIXELS[0].length;
  const height = PIXELS.length;
  return (
    <svg className="bram" width={size} height={(size * height) / width} viewBox={`0 0 ${width} ${height}`} shapeRendering="crispEdges" aria-hidden="true">
      {PIXELS.flatMap((row, y) =>
        [...row].map((char, x) => {
          const fill = COLORS[char];
          return fill ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={fill} /> : null;
        }),
      )}
    </svg>
  );
}
