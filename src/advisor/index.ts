import { ALL_RULES } from './rules';
import type { AdvisorContext, AdvisorRule, Tip, TipKind } from './types';

const KIND_ORDER: Record<TipKind, number> = { alerta: 0, sugestao: 1, contexto: 2 };

/** Dicas da etapa atual: alertas primeiro, depois sugestões e contexto. */
export function getTips(ctx: AdvisorContext, rules: readonly AdvisorRule[] = ALL_RULES, max = 3): Tip[] {
  const tips = rules
    .filter((rule) => rule.steps === 'todas' || rule.steps.includes(ctx.step))
    .flatMap((rule) => rule.evaluate(ctx));
  return tips.sort((a, b) => KIND_ORDER[a.kind] - KIND_ORDER[b.kind]).slice(0, max);
}
