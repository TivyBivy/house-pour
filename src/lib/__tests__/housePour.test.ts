import { describe, expect, it } from 'vitest';
import { SEED_TAGS, TAG_IDS } from '../../data/seedTags';
import { SEED_RECIPES } from '../../data/seedRecipes';
import { buildDemoBarItems } from '../../data/seedDemoBar';
import {
  buildTagIndex,
  tagSatisfiesRequirement,
  wouldCreateTagCycle,
} from '../tagHierarchy';
import {
  computeWhatToBuyNext,
  evaluateRecipe,
} from '../matchingEngine';
import { parseRecipeText } from '../recipeParser';
import {
  DEFAULT_EXPORT_PROMPT,
  formatIngredientsExport,
} from '../exportFormatter';
import {
  calculateBatchDilution,
  convertAndFormatMeasure,
} from '../unitConversion';
import type { BarItem, ExportOptions } from '../../types/domain';

describe('Hierarchical Tag Matching Engine', () => {
  const tagIndex = buildTagIndex(SEED_TAGS);
  const demoBar: BarItem[] = buildDemoBarItems('test-user').map((b, i) => ({
    ...b,
    id: `bar-${i}`,
    created_at: '2026-12-20T00:00:00Z',
  }));

  it('inherits parent categories upward (Jamaican Rum -> Rum -> Spirit) without matching siblings', () => {
    expect(tagSatisfiesRequirement(TAG_IDS.JAMAICAN_RUM, TAG_IDS.RUM, tagIndex)).toBe(1);
    expect(tagSatisfiesRequirement(TAG_IDS.JAMAICAN_RUM, TAG_IDS.SPIRIT, tagIndex)).toBe(2);
    expect(tagSatisfiesRequirement(TAG_IDS.JAMAICAN_RUM, TAG_IDS.JAMAICAN_RUM, tagIndex)).toBe(0);
    // White Rum must NOT satisfy Jamaican Rum
    expect(tagSatisfiesRequirement(TAG_IDS.WHITE_RUM, TAG_IDS.JAMAICAN_RUM, tagIndex)).toBeNull();
  });

  it('detects tag cycles before allowing parent re-assignment', () => {
    expect(wouldCreateTagCycle(TAG_IDS.RUM, TAG_IDS.JAMAICAN_RUM, tagIndex)).toBe(true);
    expect(wouldCreateTagCycle(TAG_IDS.RUM, TAG_IDS.RUM, tagIndex)).toBe(true);
    expect(wouldCreateTagCycle(TAG_IDS.JAMAICAN_RUM, TAG_IDS.RUM, tagIndex)).toBe(false);
  });

  it('matches broad Rum calls via Smith & Cross and Foursquare Probitas with bottle transparency', () => {
    const daiquiri = SEED_RECIPES.find((r) => r.name === 'Daiquiri')!;
    const evalRes = evaluateRecipe(daiquiri, demoBar, tagIndex);
    expect(evalRes.readiness).toBe('ready');

    const rumMatch = evalRes.ingredientMatches[0];
    expect(rumMatch.satisfied).toBe(true);
    expect(rumMatch.matchType).toBe('inherited');
    const names = rumMatch.matchedBottles.map((b) => b.item.name);
    expect(names).toContain('Smith & Cross');
    expect(names).toContain('Foursquare Probitas');
  });

  it('enforces specific Jamaican Rum for Kingston Negroni (White Rum alone does NOT satisfy)', () => {
    const kingston = SEED_RECIPES.find((r) => r.name === 'Kingston Negroni')!;
    const onlyWhiteRumBar = demoBar.filter((i) => i.name !== 'Smith & Cross');

    const withSmith = evaluateRecipe(kingston, demoBar, tagIndex);
    expect(withSmith.readiness).toBe('ready');

    const withoutSmith = evaluateRecipe(kingston, onlyWhiteRumBar, tagIndex);
    expect(withoutSmith.readiness).toBe('missing_1');
    expect(withoutSmith.missingRequired[0].requiredLabel).toBe('Jamaican Rum');
  });

  it('satisfies exact infusion requirement AND general Bourbon calls via Brown Butter-Washed Bourbon', () => {
    const bbOldFashioned = SEED_RECIPES.find((r) => r.name === 'Brown Butter Old Fashioned')!;
    const boulevardier = SEED_RECIPES.find((r) => r.name === 'Boulevardier')!;

    const bbEval = evaluateRecipe(bbOldFashioned, demoBar, tagIndex);
    expect(bbEval.readiness).toBe('ready');
    expect(bbEval.ingredientMatches[0].matchType).toBe('exact');

    const blvdEval = evaluateRecipe(boulevardier, demoBar, tagIndex);
    expect(blvdEval.readiness).toBe('ready');
    expect(blvdEval.ingredientMatches[0].matchedBottles[0].item.name).toBe(
      'Brown Butter-Washed Bourbon',
    );
  });

  it('does NOT block readiness when an optional garnish (e.g. Egg White) is out of stock', () => {
    const whiskeySour = SEED_RECIPES.find((r) => r.name === 'Whiskey Sour')!;
    const evalRes = evaluateRecipe(whiskeySour, demoBar, tagIndex);
    // Egg white is out of stock in demoBar, yet Whiskey Sour must still be Ready!
    expect(evalRes.readiness).toBe('ready');
  });

  it('aggregates What to Buy Next suggestions from Missing 1 drinks', () => {
    const evals = SEED_RECIPES.map((r) => evaluateRecipe(r, demoBar, tagIndex));
    const suggestions = computeWhatToBuyNext(evals);
    const labels = suggestions.map((s) => s.label);
    expect(labels).toContain('Amaro Nonino');
    expect(labels).toContain('Maraschino Liqueur');
    expect(labels).toContain('Prosecco');
  });
});

describe('Deterministic Quick Paste & Parse', () => {
  it('parses slash-separated messy cocktail specs into tagged rows', () => {
    const parsed = parseRecipeText(
      '2 oz bourbon / 1 oz sweet vermouth / 2 dashes angostura / orange peel garnish',
      SEED_TAGS,
    );
    expect(parsed).toHaveLength(4);
    expect(parsed[0]).toMatchObject({ amount: 2, unit: 'oz', tag_id: TAG_IDS.BOURBON });
    expect(parsed[1]).toMatchObject({ amount: 1, unit: 'oz', tag_id: TAG_IDS.SWEET_VERMOUTH });
    expect(parsed[2]).toMatchObject({ amount: 2, unit: 'dashes', tag_id: TAG_IDS.AROMATIC_BITTERS });
    expect(parsed[3]).toMatchObject({ is_optional_garnish: true, tag_id: TAG_IDS.ORANGE_TWIST });
  });
});

describe('Export Ingredients Formatter & Unit Conversion', () => {
  const tagIndex = buildTagIndex(SEED_TAGS);
  const demoBar: BarItem[] = buildDemoBarItems('test-user').map((b, i) => ({
    ...b,
    id: `bar-${i}`,
    created_at: '2026-12-20T00:00:00Z',
  }));

  it('formats bullet and compact exports with optional bottle tags & notes', () => {
    const opts: ExportOptions = {
      openingPrompt: DEFAULT_EXPORT_PROMPT,
      categories: {
        base_spirits: true,
        liqueurs_amari_vermouths: false,
        bitters: false,
        fresh_prep: false,
        infusions: true,
        pantry_mixers: false,
      },
      includeTags: true,
      includeNotes: false,
      format: 'bullets',
    };

    const output = formatIngredientsExport(demoBar, opts, tagIndex);
    expect(output).toContain(DEFAULT_EXPORT_PROMPT);
    expect(output).toContain('- Smith & Cross [Jamaican Rum, Overproof Rum]');
    expect(output).toContain('- Brown Butter-Washed Bourbon [Bourbon, Fat-Washed]');
    expect(output).not.toContain('Campari');
  });

  it('converts oz to ml and calculates 22% stirred batch dilution', () => {
    expect(convertAndFormatMeasure(0.75, 'oz', 1, 'oz')).toBe('¾ oz');
    expect(convertAndFormatMeasure(2, 'oz', 1, 'ml')).toBe('60 ml');
    const negroni = SEED_RECIPES.find((r) => r.name === 'Negroni')!;
    const batch = calculateBatchDilution(negroni.ingredients, 4, 0.22, 'oz');
    expect(batch.totalLiquidOz).toBeCloseTo(12, 2);
    expect(batch.waterOz).toBeCloseTo(2.64, 2);
  });
});
