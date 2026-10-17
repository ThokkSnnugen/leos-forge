import { SPRITES, partsForSlot, swatchColor } from '../../avatar/catalog';
import { activePreset, colorChannelsInUse, selectedParts, sourceBody, type AvatarSource } from '../../avatar/compose';
import { applyPreset, setBodyShape, setColor, setPart, withPreset } from '../../avatar/edit';
import type { AvatarPartData, ColorChannel } from '../../avatar/types';
import type { AvatarSlot, Character, CharacterRecipe } from '../../character/types';
import {
  AVATAR_PRESETS,
  BODY_SHAPES,
  CHANNEL_MATERIAL,
  COLOR_CHOICES,
  COLOR_FIELD,
  COLOR_LABEL,
  FINE_TUNE_SLOTS,
  NO_PART,
  type AvatarPreset,
} from '../../data/avatar';
import { AvatarImage } from './AvatarImage';

interface ControlProps {
  character: Character;
  update: (recipe: CharacterRecipe) => void;
}

/** Prévia de uma cabeça pronta: sem elmo nem equipamento, para o rosto aparecer inteiro. */
function headPreview(character: Character, preset: AvatarPreset): AvatarSource {
  const avatar = withPreset(character.avatar, preset);
  return {
    raceId: character.raceId,
    avatar: { ...avatar, layers: { ...avatar.layers, elmo: NO_PART } },
    equipment: { weaponIds: [], armorId: 'nenhuma', shieldId: 'nenhum' },
  };
}

export function BodyShapeControl({ character, update }: ControlProps) {
  return (
    <fieldset className="body-shape">
      <legend>Corpo</legend>
      <div className="body-shape-options">
        {BODY_SHAPES.map((shape) => (
          <label key={shape.id} className="body-shape-option">
            <input
              type="radio"
              name="corpo"
              value={shape.id}
              checked={character.avatar.bodyShape === shape.id}
              onChange={() => update((d) => setBodyShape(d, shape.id))}
            />
            {shape.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function PresetGrid({ character, update }: ControlProps) {
  const presets = AVATAR_PRESETS.filter((p) => p.races.includes(character.raceId));
  const current = activePreset(character)?.id;
  return (
    <div className="preset-grid" role="group" aria-label="Cabeças prontas">
      {presets.map((preset) => (
        <button
          key={preset.id}
          type="button"
          className="preset-btn"
          aria-label={preset.label}
          aria-pressed={current === preset.id}
          title={preset.label}
          onClick={() => update((d) => applyPreset(d, preset))}
        >
          <AvatarImage source={headPreview(character, preset)} label={null} scale={2} crop="head" />
          <span className="preset-name">{preset.label}</span>
        </button>
      ))}
    </div>
  );
}

export function ColorPicker({
  channel,
  value,
  onChange,
}: {
  channel: ColorChannel;
  value: string;
  onChange: (variant: string) => void;
}) {
  const material = CHANNEL_MATERIAL[channel];
  return (
    <fieldset className="color-picker">
      <legend>{COLOR_LABEL[channel]}</legend>
      <div className="swatches">
        {COLOR_CHOICES[channel].map((choice) => (
          <label key={choice.id} className="swatch-option" title={choice.label}>
            <input
              type="radio"
              className="sr-only"
              name={`cor-${channel}`}
              value={choice.id}
              checked={value === choice.id}
              onChange={() => onChange(choice.id)}
            />
            <span className="swatch-color" style={{ background: swatchColor(material, choice.id) }} aria-hidden="true" />
            <span className="sr-only">{choice.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function ColorControl({ character, update, channel }: ControlProps & { channel: ColorChannel }) {
  return (
    <ColorPicker
      channel={channel}
      value={character.avatar[COLOR_FIELD[channel]]}
      onChange={(variant) => update((d) => setColor(d, channel, variant))}
    />
  );
}

function partOptions(parts: AvatarPartData[]) {
  return parts.map((part) => (
    <option key={part.id} value={part.id}>
      {part.label}
    </option>
  ));
}

/** Cores das peças que o boneco usa agora, menos a do cabelo (que fica no ajuste fino). */
export function OutfitColors({ character, update }: ControlProps) {
  return (
    <>
      {colorChannelsInUse(character)
        .filter((channel) => channel !== 'hair')
        .map((channel) => (
          <ColorControl key={channel} character={character} update={update} channel={channel} />
        ))}
    </>
  );
}

export function FineTune({ character, update }: ControlProps) {
  const current: Partial<Record<AvatarSlot, string>> = {};
  for (const { slot, partId } of selectedParts(character)) current[slot] ??= partId;
  const body = sourceBody(character);
  return (
    <div className="fine-tune">
      <div className="form-grid">
        {FINE_TUNE_SLOTS.map(({ slot, label, noneLabel }) => (
          <label key={slot} className="field">
            {label}
            <select value={current[slot] ?? NO_PART} onChange={(e) => update((d) => setPart(d, slot, e.target.value))}>
              {noneLabel && <option value={NO_PART}>{noneLabel}</option>}
              {slot === 'elmo' ? (
                <>
                  <optgroup label="Chapéus">
                    {partOptions(partsForSlot(slot, SPRITES, body).filter((p) => !p.id.startsWith('elmo-')))}
                  </optgroup>
                  <optgroup label="Elmos">
                    {partOptions(partsForSlot(slot, SPRITES, body).filter((p) => p.id.startsWith('elmo-')))}
                  </optgroup>
                </>
              ) : (
                partOptions(partsForSlot(slot, SPRITES, body))
              )}
            </select>
          </label>
        ))}
      </div>
      <ColorControl character={character} update={update} channel="hair" />
    </div>
  );
}
