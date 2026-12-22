import type { RecipeIngredient, UnitPreference } from '../types/domain';

const ML_PER_OZ = 29.5735;

const FRACTION_MAP: [number, string][] = [
  [0.125, '⅛'],
  [0.25, '¼'],
  [0.333, '⅓'],
  [0.375, '⅜'],
  [0.5, '½'],
  [0.667, '⅔'],
  [0.75, '¾'],
  [0.875, '⅞'],
];

export function formatOzAmount(value: number): string {
  const whole = Math.floor(value + 1e-6);
  const rem = value - whole;

  if (rem < 0.04) return String(whole);
  if (rem > 0.96) return String(whole + 1);

  for (const [target, glyph] of FRACTION_MAP) {
    if (Math.abs(rem - target) < 0.045) {
      return whole > 0 ? `${whole}${glyph}` : glyph;
    }
  }

  return Number(value.toFixed(2)).toString();
}

export function formatMlAmount(value: number): string {
  if (value >= 10) return String(Math.round(value));
  return Number(value.toFixed(1)).toString();
}

export function convertAndFormatMeasure(
  amount: number | null,
  unit: string,
  scale: number,
  targetUnit: UnitPreference,
): string {
  const normUnit = unit.trim().toLowerCase();
  if (amount === null || amount === 0) {
    if (normUnit === 'garnish') return 'Garnish';
    return unit || '';
  }

  const scaled = amount * scale;

  if (normUnit === 'oz' || normUnit === 'fl oz') {
    if (targetUnit === 'ml') {
      const ml = scaled * ML_PER_OZ;
      // Round to clean 2.5 ml or 1 ml bar pour increments
      const rounded = ml >= 15 ? Math.round(ml / 2.5) * 2.5 : Math.round(ml);
      return `${formatMlAmount(rounded)} ml`;
    }
    return `${formatOzAmount(scaled)} oz`;
  }

  if (normUnit === 'ml') {
    if (targetUnit === 'oz') {
      const oz = scaled / ML_PER_OZ;
      return `${formatOzAmount(oz)} oz`;
    }
    return `${formatMlAmount(scaled)} ml`;
  }

  if (normUnit === 'cl') {
    const ml = scaled * 10;
    if (targetUnit === 'oz') {
      return `${formatOzAmount(ml / ML_PER_OZ)} oz`;
    }
    return `${formatMlAmount(ml)} ml`;
  }

  // Non-volume units: dashes, drops, barspoons, sprigs, wedges, etc.
  const roundedCount =
    Math.abs(scaled - Math.round(scaled)) < 0.05
      ? String(Math.round(scaled))
      : Number(scaled.toFixed(1)).toString();

  if (normUnit === 'dash' || normUnit === 'dashes') {
    return `${roundedCount} ${Number(roundedCount) === 1 ? 'dash' : 'dashes'}`;
  }
  if (normUnit === 'drop' || normUnit === 'drops') {
    return `${roundedCount} ${Number(roundedCount) === 1 ? 'drop' : 'drops'}`;
  }

  return `${roundedCount} ${unit}`.trim();
}

/**
 * Estimates total liquid volume in oz across volume-based recipe ingredients
 * and returns recommended stirred batch dilution water (default 22%).
 */
export function calculateBatchDilution(
  ingredients: RecipeIngredient[],
  scale: number,
  dilutionRatio = 0.22,
  targetUnit: UnitPreference = 'oz',
): { totalLiquidOz: number; waterAmountFormatted: string; waterOz: number } {
  let totalOz = 0;

  for (const ing of ingredients) {
    if (ing.amount === null || ing.is_optional_garnish) continue;
    const u = ing.unit.trim().toLowerCase();
    if (u === 'oz' || u === 'fl oz') {
      totalOz += ing.amount * scale;
    } else if (u === 'ml') {
      totalOz += (ing.amount * scale) / ML_PER_OZ;
    } else if (u === 'cl') {
      totalOz += (ing.amount * 10 * scale) / ML_PER_OZ;
    }
  }

  const waterOz = totalOz * dilutionRatio;
  const waterAmountFormatted =
    targetUnit === 'ml'
      ? `${Math.round(waterOz * ML_PER_OZ)} ml`
      : `${formatOzAmount(waterOz)} oz`;

  return {
    totalLiquidOz: totalOz,
    waterOz,
    waterAmountFormatted,
  };
}
