export function basicSpeed(dx: number, ht: number, speedQuarters: number): number {
  return (dx + ht) / 4 + speedQuarters * 0.25;
}

export function basicMove(speed: number, moveDelta: number): number {
  return Math.floor(speed) + moveDelta;
}

export function dodge(speed: number): number {
  return Math.floor(speed) + 3;
}

export function parryValue(skillLevel: number, parryMod: number): number {
  return 3 + Math.floor(skillLevel / 2) + parryMod;
}

export function blockValue(skillLevel: number, blockMod: number): number {
  return 3 + Math.floor(skillLevel / 2) + blockMod;
}
