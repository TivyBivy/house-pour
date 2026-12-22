import type {
  BarItem,
  BuyNextSuggestion,
  IngredientMatchResult,
  MatchedBottle,
  Recipe,
  RecipeEvaluation,
  RecipeIngredient,
} from '../types/domain';
import { tagSatisfiesRequirement, type TagIndex } from './tagHierarchy';

function normalizeName(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

function findMatchingBottlesForTag(
  requiredTagId: string,
  inStockItems: BarItem[],
  tagIndex: TagIndex,
  isSubstitute: boolean,
  substituteTagName: string | null,
): MatchedBottle[] {
  const matches: MatchedBottle[] = [];

  for (const item of inStockItems) {
    let bestDepth: number | null = null;
    let bestViaTagId: string | null = null;

    for (const bottleTagId of item.tag_ids) {
      const depth = tagSatisfiesRequirement(bottleTagId, requiredTagId, tagIndex);
      if (depth !== null && (bestDepth === null || depth < bestDepth)) {
        bestDepth = depth;
        bestViaTagId = bottleTagId;
      }
    }

    if (bestDepth !== null && bestViaTagId) {
      const viaTag = tagIndex.byId.get(bestViaTagId);
      matches.push({
        item,
        viaTagId: bestViaTagId,
        viaTagName: viaTag?.name ?? null,
        depth: bestDepth,
        isSubstitute,
        substituteTagName,
      });
    }
  }

  matches.sort((a, b) => {
    if (a.depth !== b.depth) return a.depth - b.depth;
    return a.item.name.localeCompare(b.item.name);
  });

  return matches;
}

export function matchIngredient(
  ingredient: RecipeIngredient,
  inStockItems: BarItem[],
  tagIndex: TagIndex,
): IngredientMatchResult {
  const primaryTag = ingredient.tag_id ? tagIndex.byId.get(ingredient.tag_id) : undefined;
  const requiredLabel =
    ingredient.is_exact_required && ingredient.exact_item_name
      ? ingredient.exact_item_name
      : primaryTag?.name ?? ingredient.exact_item_name ?? 'Unspecified ingredient';

  // 1. Exact bottle or infusion requirement
  if (ingredient.is_exact_required && ingredient.exact_item_name) {
    const target = normalizeName(ingredient.exact_item_name);
    const exactMatches: MatchedBottle[] = inStockItems
      .filter((item) => {
        const norm = normalizeName(item.name);
        return norm === target || norm.includes(target) || target.includes(norm);
      })
      .map((item) => ({
        item,
        viaTagId: ingredient.tag_id,
        viaTagName: primaryTag?.name ?? 'Exact Match',
        depth: 0,
        isSubstitute: false,
        substituteTagName: null,
      }))
      .sort((a, b) => a.item.name.localeCompare(b.item.name));

    if (exactMatches.length > 0) {
      return {
        ingredient,
        requiredLabel,
        satisfied: true,
        matchType: 'exact',
        matchedBottles: exactMatches,
        missingTagId: null,
      };
    }

    // Check substitutes if exact item is missing
    const subMatches: MatchedBottle[] = [];
    const seenIds = new Set<string>();
    for (const subTagId of ingredient.substitute_tag_ids) {
      const subTagName = tagIndex.byId.get(subTagId)?.name ?? 'Substitute';
      const found = findMatchingBottlesForTag(subTagId, inStockItems, tagIndex, true, subTagName);
      for (const m of found) {
        if (!seenIds.has(m.item.id)) {
          seenIds.add(m.item.id);
          subMatches.push(m);
        }
      }
    }

    if (subMatches.length > 0) {
      return {
        ingredient,
        requiredLabel,
        satisfied: true,
        matchType: 'substitute',
        matchedBottles: subMatches,
        missingTagId: null,
      };
    }

    return {
      ingredient,
      requiredLabel,
      satisfied: false,
      matchType: 'missing',
      matchedBottles: [],
      missingTagId: ingredient.tag_id,
    };
  }

  // 2. Standard hierarchical tag match
  if (ingredient.tag_id) {
    const directOrInherited = findMatchingBottlesForTag(
      ingredient.tag_id,
      inStockItems,
      tagIndex,
      false,
      null,
    );

    if (directOrInherited.length > 0) {
      const hasDirect = directOrInherited.some((m) => m.depth === 0);
      return {
        ingredient,
        requiredLabel,
        satisfied: true,
        matchType: hasDirect ? 'direct' : 'inherited',
        matchedBottles: directOrInherited,
        missingTagId: null,
      };
    }
  } else if (ingredient.exact_item_name) {
    // Fallback name match when no tag_id was attached
    const target = normalizeName(ingredient.exact_item_name);
    const nameMatches: MatchedBottle[] = inStockItems
      .filter((item) => normalizeName(item.name).includes(target))
      .map((item) => ({
        item,
        viaTagId: null,
        viaTagName: null,
        depth: 0,
        isSubstitute: false,
        substituteTagName: null,
      }));
    if (nameMatches.length > 0) {
      return {
        ingredient,
        requiredLabel,
        satisfied: true,
        matchType: 'exact',
        matchedBottles: nameMatches,
        missingTagId: null,
      };
    }
  }

  // 3. Accepted substitute tags (also evaluated recursively via hierarchy)
  if (ingredient.substitute_tag_ids.length > 0) {
    const subMatches: MatchedBottle[] = [];
    const seenIds = new Set<string>();
    for (const subTagId of ingredient.substitute_tag_ids) {
      const subTagName = tagIndex.byId.get(subTagId)?.name ?? 'Substitute';
      const found = findMatchingBottlesForTag(subTagId, inStockItems, tagIndex, true, subTagName);
      for (const m of found) {
        if (!seenIds.has(m.item.id)) {
          seenIds.add(m.item.id);
          subMatches.push(m);
        }
      }
    }

    if (subMatches.length > 0) {
      return {
        ingredient,
        requiredLabel,
        satisfied: true,
        matchType: 'substitute',
        matchedBottles: subMatches,
        missingTagId: null,
      };
    }
  }

  return {
    ingredient,
    requiredLabel,
    satisfied: false,
    matchType: 'missing',
    matchedBottles: [],
    missingTagId: ingredient.tag_id,
  };
}

export function evaluateRecipe(
  recipe: Recipe,
  barItems: BarItem[],
  tagIndex: TagIndex,
): RecipeEvaluation {
  const inStockItems = barItems.filter((item) => item.in_stock);
  const sortedIngredients = [...recipe.ingredients].sort((a, b) => a.sort_order - b.sort_order);

  const ingredientMatches = sortedIngredients.map((ing) =>
    matchIngredient(ing, inStockItems, tagIndex),
  );

  // Optional / Garnish items NEVER block readiness
  const missingRequired = ingredientMatches.filter(
    (m) => !m.satisfied && !m.ingredient.is_optional_garnish,
  );
  const missingCount = missingRequired.length;

  const readiness =
    missingCount === 0 ? 'ready' : missingCount === 1 ? 'missing_1' : 'missing_many';

  return {
    recipe,
    readiness,
    missingRequired,
    missingCount,
    ingredientMatches,
  };
}

export function computeWhatToBuyNext(evaluations: RecipeEvaluation[]): BuyNextSuggestion[] {
  const grouped = new Map<string, BuyNextSuggestion>();

  for (const ev of evaluations) {
    if (ev.readiness !== 'missing_1' || ev.missingRequired.length !== 1) continue;
    const miss = ev.missingRequired[0];
    const key = miss.ingredient.is_exact_required && miss.ingredient.exact_item_name
      ? `exact:${normalizeName(miss.ingredient.exact_item_name)}`
      : miss.missingTagId
        ? `tag:${miss.missingTagId}`
        : `label:${normalizeName(miss.requiredLabel)}`;

    const existing = grouped.get(key);
    if (existing) {
      existing.unlocksCount += 1;
      existing.recipeNames.push(ev.recipe.name);
    } else {
      grouped.set(key, {
        key,
        tagId: miss.ingredient.is_exact_required ? null : miss.missingTagId,
        label: miss.requiredLabel,
        unlocksCount: 1,
        recipeNames: [ev.recipe.name],
      });
    }
  }

  return Array.from(grouped.values()).sort((a, b) => {
    if (b.unlocksCount !== a.unlocksCount) return b.unlocksCount - a.unlocksCount;
    return a.label.localeCompare(b.label);
  });
}

export function recipeMatchesBaseSpirits(
  recipe: Recipe,
  selectedSpiritTagIds: string[],
  tagIndex: TagIndex,
): boolean {
  if (selectedSpiritTagIds.length === 0) return true;
  return recipe.ingredients.some((ing) => {
    if (!ing.tag_id) return false;
    return selectedSpiritTagIds.some(
      (spiritId) => tagSatisfiesRequirement(ing.tag_id!, spiritId, tagIndex) !== null,
    );
  });
}

export function recipeMatchesSearch(
  recipe: Recipe,
  query: string,
  tagIndex: TagIndex,
  privateNotes?: string | null,
): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;

  if (recipe.name.toLowerCase().includes(q)) return true;
  if (recipe.creator_note?.toLowerCase().includes(q)) return true;
  if (recipe.instructions.toLowerCase().includes(q)) return true;
  if (recipe.glassware?.toLowerCase().includes(q)) return true;
  if (privateNotes?.toLowerCase().includes(q)) return true;
  if (recipe.style_tags.some((s) => s.toLowerCase().includes(q))) return true;

  for (const ing of recipe.ingredients) {
    if (ing.exact_item_name?.toLowerCase().includes(q)) return true;
    if (ing.tag_id) {
      const ancestors = tagIndex.ancestorDistances.get(ing.tag_id);
      if (ancestors) {
        for (const ancId of ancestors.keys()) {
          const t = tagIndex.byId.get(ancId);
          if (t && t.name.toLowerCase().includes(q)) return true;
        }
      }
    }
  }

  return false;
}
