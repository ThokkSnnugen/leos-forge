/**
 * Recorta do repositório LPC as camadas listadas em scripts/lpc/manifest.ts e gera:
 * - public/assets/lpc/**.png       quadros 64×64 "parado, de frente"
 * - src/data/avatar-sprites.json   peças, camadas por corpo e medidas do boneco
 * - src/data/avatar-palettes.json  paletas de troca de cor
 * - src/data/avatar-credits.json   autores, licenças e links (tela Créditos)
 *
 * Uso: npm run lpc   (o repositório fica em .cache/lpc-repo; outro lugar: LPC_REPO=<pasta>)
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { PNG } from 'pngjs';
import type {
  AvatarCredit,
  AvatarPartData,
  BodyType,
  FigureMetrics,
  PaletteIndex,
  PaletteMaterial,
  SpriteIndex,
  SpriteLayer,
  SpriteRecolor,
} from '../src/avatar/types.ts';
import {
  FRAME,
  acceptedLicenses,
  cropFrontFrame,
  listLayers,
  mergeBounds,
  opaqueBounds,
  outputFileFor,
  pickCredit,
  recolorsOf,
  resolveBasePath,
  walkSpritePath,
  type CreditDef,
  type SheetDefinition,
} from './lpc/lib.ts';
import { BODY_CHAINS, BODY_TYPES, DEFAULT_ROLES, MATERIALS, METRICS_PARTS, PARTS } from './lpc/manifest.ts';

const REPO = process.env.LPC_REPO ?? '.cache/lpc-repo';
const PUBLIC_DIR = 'public';
const ASSET_DIR = join(PUBLIC_DIR, 'assets', 'lpc');
const DATA_DIR = join('src', 'data');

if (!existsSync(join(REPO, 'sheet_definitions'))) {
  console.error(`Repositório LPC não encontrado em ${REPO}. Clone com:`);
  console.error(
    '  git clone --depth 1 --filter=blob:none --sparse https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator.git .cache/lpc-repo',
  );
  console.error('  git -C .cache/lpc-repo sparse-checkout set sheet_definitions palette_definitions');
  process.exit(1);
}

const errors: string[] = [];
const warnings: string[] = [];

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, 'utf8')) as T;
}

function writeJson(path: string, value: unknown): void {
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`);
}

interface PlannedLayer {
  spritePath: string;
  z: number;
  recolor: SpriteRecolor[];
}

const tracked = new Set(
  execFileSync('git', ['-C', REPO, 'ls-files', 'spritesheets'], { encoding: 'utf8', maxBuffer: 1 << 28 }).split('\n'),
);
const paletteBase = new Map<PaletteMaterial, string>(
  MATERIALS.map((m) => [m, readJson<{ base: string }>(join(REPO, 'palette_definitions', m, `meta_${m}.json`)).base]),
);

// 1. Decide quais imagens cada peça usa em cada corpo.
const planned = new Map<string, Partial<Record<BodyType, PlannedLayer[]>>>();
const creditUses = new Map<string, { credit: CreditDef; labels: Set<string> }>();

for (const part of PARTS) {
  const perBody: Partial<Record<BodyType, PlannedLayer[]>> = {};
  for (const source of part.sources) {
    const def = readJson<SheetDefinition>(join(REPO, 'sheet_definitions', source.definition));
    const recolor: SpriteRecolor[] = [];
    for (const r of recolorsOf(def)) {
      const material = r.material as PaletteMaterial;
      if (!MATERIALS.includes(material)) {
        warnings.push(`${part.id}: material "${r.material}" ignorado`);
        continue;
      }
      const role = part.tint?.[material] ?? DEFAULT_ROLES[material];
      if (role) recolor.push({ material, base: r.base ?? paletteBase.get(material)!, role });
    }
    for (const body of BODY_TYPES) {
      for (const layer of listLayers(def)) {
        const resolved = resolveBasePath(layer, BODY_CHAINS[body]);
        if (!resolved) continue;
        let spritePath: string;
        try {
          spritePath = walkSpritePath(resolved.basePath, def, source.variant);
        } catch (error) {
          errors.push(`${part.id}: ${(error as Error).message}`);
          continue;
        }
        if (!tracked.has(spritePath)) {
          warnings.push(`${part.id} (${body}): ${spritePath} não existe no LPC`);
          continue;
        }
        const credit = pickCredit(def.credits ?? [], spritePath);
        if (!credit) {
          errors.push(`${part.id}: sem crédito para ${spritePath}`);
          continue;
        }
        if (acceptedLicenses(credit.licenses).length === 0) {
          errors.push(`${part.id}: ${spritePath} só tem licenças não aceitas (${credit.licenses.join(', ')})`);
          continue;
        }
        (perBody[body] ??= []).push({ spritePath, z: layer.zPos, recolor });
        const use = creditUses.get(spritePath) ?? { credit, labels: new Set<string>() };
        use.labels.add(part.label);
        creditUses.set(spritePath, use);
      }
    }
  }
  planned.set(part.id, perBody);
}

// 2. Traz só as imagens necessárias para a cópia de trabalho do clone parcial.
const needed = [...creditUses.keys()].sort();
for (let i = 0; i < needed.length; i += 40) {
  execFileSync('git', ['-C', REPO, 'sparse-checkout', 'add', '--skip-checks', ...needed.slice(i, i + 40)], { stdio: 'inherit' });
}

// 3. Recorta o quadro de frente; quadros vazios (ex.: parte de trás de uma arma) não viram arquivo.
rmSync(ASSET_DIR, { recursive: true, force: true });
const frames = new Map<string, PNG>();
for (const spritePath of needed) {
  try {
    const frame = cropFrontFrame(PNG.sync.read(readFileSync(join(REPO, spritePath))));
    if (!opaqueBounds(frame)) continue;
    const out = join(PUBLIC_DIR, outputFileFor(spritePath));
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, PNG.sync.write(frame));
    frames.set(spritePath, frame);
  } catch (error) {
    errors.push(`${spritePath}: ${(error as Error).message}`);
  }
}

// 4. Índice de peças.
const parts: AvatarPartData[] = PARTS.map((part) => {
  const layers: Partial<Record<BodyType, SpriteLayer[]>> = {};
  for (const body of BODY_TYPES) {
    const kept = (planned.get(part.id)?.[body] ?? [])
      .filter((l) => frames.has(l.spritePath))
      .map((l) => ({ file: outputFileFor(l.spritePath), z: l.z, recolor: l.recolor }));
    if (kept.length > 0) layers[body] = kept;
    else if (body === 'male') errors.push(`${part.id}: nenhuma camada desenhada para o corpo male`);
    else warnings.push(`${part.id}: sem desenho para o corpo ${body}`);
  }
  return { id: part.id, slot: part.slot, label: part.label, layers };
});

// 5. Medidas do boneco (corpo + cabeça) para a régua de altura.
const metrics = {} as Record<BodyType, FigureMetrics>;
for (const body of BODY_TYPES) {
  let box: FigureMetrics | null = null;
  for (const id of METRICS_PARTS) {
    for (const layer of planned.get(id)?.[body] ?? []) {
      const frame = frames.get(layer.spritePath);
      box = mergeBounds(box, frame ? opaqueBounds(frame) : null);
    }
  }
  if (!box) {
    errors.push(`sem medidas para o corpo ${body}`);
    box = { top: 0, bottom: FRAME - 1, left: 0, right: FRAME - 1 };
  }
  metrics[body] = box;
}

// 6. Paletas (versão ulpc de cada material).
const palettes = Object.fromEntries(
  MATERIALS.map((m) => [
    m,
    { base: paletteBase.get(m)!, variants: readJson<Record<string, string[]>>(join(REPO, 'palette_definitions', m, `${m}_ulpc.json`)) },
  ]),
) as PaletteIndex;

// 7. Créditos agrupados pela pasta de origem.
const creditMap = new Map<string, AvatarCredit>();
for (const [spritePath, { credit, labels }] of creditUses) {
  if (!frames.has(spritePath)) continue;
  const path = credit.file.replace(/\/+$/, '');
  const entry = creditMap.get(path) ?? {
    path,
    authors: [...credit.authors],
    licenses: acceptedLicenses(credit.licenses),
    urls: [...credit.urls],
    notes: credit.notes ?? '',
    usedBy: [],
  };
  for (const label of labels) if (!entry.usedBy.includes(label)) entry.usedBy.push(label);
  creditMap.set(path, entry);
}
const credits = [...creditMap.values()]
  .sort((a, b) => a.path.localeCompare(b.path))
  .map((c) => ({ ...c, usedBy: [...c.usedBy].sort((a, b) => a.localeCompare(b, 'pt-BR')) }));

const index: SpriteIndex = { frame: FRAME, metrics, parts };
writeJson(join(DATA_DIR, 'avatar-sprites.json'), index);
writeJson(join(DATA_DIR, 'avatar-palettes.json'), palettes);
writeJson(join(DATA_DIR, 'avatar-credits.json'), credits);

for (const w of warnings) console.warn(`aviso: ${w}`);
for (const e of errors) console.error(`erro: ${e}`);
console.log(`${parts.length} peças, ${frames.size} quadros, ${credits.length} créditos, ${warnings.length} avisos, ${errors.length} erros.`);
if (errors.length > 0) process.exitCode = 1;
