import type { RecipeIngredient, Tag } from '../types/domain';

export interface ParsedIngredientDraft {
  rawLine: string;
  amount: number | null;
  unit: string;
  tag_id: string | null;
  exact_item_name: string | null;
  is_exact_required: boolean;
  substitute_tag_ids: string[];
  is_optional_garnish: boolean;
  matchedTagName: string | null;
  confidence: 'high' | 'medium' | 'unmatched';
}

const UNICODE_FRACTIONS: Record<string, string> = {
  '⅛': ' 1/8',
  '¼': ' 1/4',
  '⅓': ' 1/3',
  '⅜': ' 3/8',
  '½': ' 1/2',
  '⅝': ' 5/8',
  '⅔': ' 2/3',
  '¾': ' 3/4',
  '⅞': ' 7/8',
};

const ALIAS_TO_SLUG: Record<string, string> = {
  angostura: 'aromatic-bitters',
  'angostura bitters': 'aromatic-bitters',
  'ango': 'aromatic-bitters',
  'peychauds': 'peychauds-bitters',
  "peychaud's": 'peychauds-bitters',
  'orange bitter': 'orange-bitters',
  'walnut bitters': 'walnut-bitters',
  'bourbon whiskey': 'bourbon',
  'rye': 'rye-whiskey',
  'london dry': 'london-dry-gin',
  'old tom': 'old-tom-gin',
  'blanco': 'blanco-tequila',
  'reposado': 'reposado-tequila',
  'anejo': 'anejo-tequila',
  'añejo': 'anejo-tequila',
  'light rum': 'white-rum',
  'silver rum': 'white-rum',
  'carpano': 'sweet-vermouth',
  'carpano antica': 'sweet-vermouth',
  'cocchi': 'sweet-vermouth',
  'cocchi di torino': 'sweet-vermouth',
  'dolin rouge': 'sweet-vermouth',
  'dolin dry': 'dry-vermouth',
  'maraschino': 'maraschino-liqueur',
  'luxardo maraschino': 'maraschino-liqueur',
  'nonino': 'amaro-nonino',
  'montenegro': 'amaro-montenegro',
  'triple sec': 'orange-liqueur',
  'curacao': 'dry-curacao',
  'curaçao': 'dry-curacao',
  'st germain': 'elderflower-liqueur',
  'st-germain': 'elderflower-liqueur',
  'kahlua': 'coffee-liqueur',
  'mr black': 'coffee-liqueur',
  'chartreuse': 'green-chartreuse',
  'benedictine': 'benedictine',
  'simple': 'simple-syrup',
  'rich simple': 'rich-simple-syrup',
  'demerara': 'demerara-syrup',
  'honey': 'honey-syrup',
  'maple': 'maple-syrup',
  'lemon': 'lemon-juice',
  'fresh lemon': 'lemon-juice',
  'fresh lemon juice': 'lemon-juice',
  'lime': 'lime-juice',
  'fresh lime': 'lime-juice',
  'fresh lime juice': 'lime-juice',
  'grapefruit': 'grapefruit-juice',
  'orange': 'orange-juice',
  'soda': 'club-soda',
  'soda water': 'club-soda',
  'sparkling water': 'club-soda',
  'tonic': 'tonic-water',
  'espresso': 'espresso',
  'mint': 'mint',
  'mint sprig': 'mint',
  'orange peel': 'orange-twist',
  'expressed orange peel': 'orange-twist',
  'lemon peel': 'lemon-twist',
  'cherry': 'luxardo-cherry',
  'brandied cherry': 'luxardo-cherry',
  'boiling water': 'hot-water',
  'absinthe': 'absinthe',
  'herbsaint': 'absinthe',
  'averna': 'averna',
  'suze': 'gentian-liqueur',
  'gentian': 'gentian-liqueur',
  'falernum': 'falernum',
  'velvet falernum': 'falernum',
  'agave': 'agave-syrup',
  'agave nectar': 'agave-syrup',
  'agave syrup': 'agave-syrup',
  'ginger syrup': 'ginger-syrup',
  'raspberry syrup': 'raspberry-syrup',
  'amontillado': 'amontillado-sherry',
  'oloroso': 'oloroso-sherry',
  'fino': 'dry-sherry',
  'fino sherry': 'dry-sherry',
  'dry sherry': 'dry-sherry',
  'champagne': 'champagne',
  'sparkling wine': 'sparkling-wine',
  'cava': 'sparkling-wine',
  'nutmeg': 'nutmeg',
  'olive': 'cocktail-olive',
  'olives': 'cocktail-olive',
  'whole egg': 'whole-egg',
  'egg': 'whole-egg',
  'milk': 'whole-milk',
  'whole milk': 'whole-milk',
  'peach brandy': 'peach-brandy',
  'aquavit': 'aquavit',
  'creme de violette': 'creme-de-violette',
  'crème de violette': 'creme-de-violette',
  'violette': 'creme-de-violette',
  'creme de mure': 'creme-de-mure',
  'crème de mûre': 'creme-de-mure',
  'cream of coconut': 'cream-of-coconut',
  'coco lopez': 'cream-of-coconut',
  'red wine': 'dry-red-wine',
  'black tea': 'black-tea',
  'peach bitters': 'peach-bitters',
};

const UNIT_ALIASES: Record<string, string> = {
  oz: 'oz',
  ounce: 'oz',
  ounces: 'oz',
  'fl oz': 'oz',
  ml: 'ml',
  milliliter: 'ml',
  milliliters: 'ml',
  cl: 'cl',
  dash: 'dash',
  dashes: 'dashes',
  drop: 'drop',
  drops: 'drops',
  barspoon: 'barspoon',
  barspoons: 'barspoons',
  bsp: 'barspoon',
  tsp: 'tsp',
  teaspoon: 'tsp',
  tbsp: 'tbsp',
  tablespoon: 'tbsp',
  part: 'part',
  parts: 'parts',
  sprig: 'sprig',
  sprigs: 'sprigs',
  twist: 'garnish',
  peel: 'garnish',
  wheel: 'garnish',
  wedge: 'garnish',
  garnish: 'garnish',
  rinse: 'rinse',
  top: 'top',
  splash: 'splash',
};

function parseQuantity(raw: string): number | null {
  let normalized = raw.trim();
  for (const [glyph, replacement] of Object.entries(UNICODE_FRACTIONS)) {
    normalized = normalized.replaceAll(glyph, replacement);
  }
  normalized = normalized.replace(/\s+/g, ' ').trim();
  if (!normalized) return null;

  // Mixed number e.g. "1 1/2"
  const mixed = normalized.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (mixed) {
    const denom = Number(mixed[3]);
    if (denom > 0) return Number(mixed[1]) + Number(mixed[2]) / denom;
  }

  // Simple fraction e.g. "3/4"
  const frac = normalized.match(/^(\d+)\/(\d+)$/);
  if (frac) {
    const denom = Number(frac[2]);
    if (denom > 0) return Number(frac[1]) / denom;
  }

  const num = Number(normalized);
  return Number.isFinite(num) ? num : null;
}

function normalizePhrase(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function findBestTagMatch(
  phrase: string,
  tags: Tag[],
): { tag: Tag; confidence: 'high' | 'medium' } | null {
  const clean = normalizePhrase(phrase)
    .replace(/^(freshly squeezed|fresh|chilled|cold|hot|optional|garnish:?|for garnish)\s+/g, '')
    .replace(/\s+(for garnish|optional|to taste)$/g, '')
    .trim();

  if (!clean) return null;

  const bySlug = new Map(tags.map((t) => [t.slug, t]));

  // 1. Direct alias match
  const aliasSlug = ALIAS_TO_SLUG[clean];
  if (aliasSlug && bySlug.has(aliasSlug)) {
    return { tag: bySlug.get(aliasSlug)!, confidence: 'high' };
  }

  // 2. Exact tag name match
  const exactTag = tags.find((t) => normalizePhrase(t.name) === clean);
  if (exactTag) return { tag: exactTag, confidence: 'high' };

  // 3. Longest substring match against aliases or tag names
  let bestTag: Tag | null = null;
  let bestLen = 0;

  for (const [alias, slug] of Object.entries(ALIAS_TO_SLUG)) {
    if (clean.includes(alias) && alias.length > bestLen) {
      const candidate = bySlug.get(slug);
      if (candidate) {
        bestTag = candidate;
        bestLen = alias.length;
      }
    }
  }

  for (const tag of tags) {
    const normName = normalizePhrase(tag.name);
    if (normName.length >= 3 && (clean.includes(normName) || normName.includes(clean))) {
      const score = clean.includes(normName) ? normName.length : clean.length - 0.5;
      if (score > bestLen) {
        bestTag = tag;
        bestLen = score;
      }
    }
  }

  if (bestTag) {
    return { tag: bestTag, confidence: bestLen >= clean.length * 0.7 ? 'high' : 'medium' };
  }

  return null;
}

/**
 * Deterministic local parser for pasted cocktail recipes.
 * Supports newline-separated lines OR slash-separated specs such as:
 * "2 oz bourbon / 1 oz sweet vermouth / 2 dashes angostura"
 */
export function parseRecipeText(rawText: string, tags: Tag[]): ParsedIngredientDraft[] {
  const lines = rawText
    .replace(/\r\n/g, '\n')
    .split(/\n/)
    .flatMap((line) => {
      // Split on " / " only when it separates ingredients (not fractions like "1/2")
      return line.split(/\s+\/\s+|\s*[•·|]\s*/);
    })
    .map((line) => line.replace(/^[-*•\d.)]+\s+(?=[0-9⅛¼⅓⅜½⅝⅔¾⅞a-zA-Z])/, (m) => {
      // Keep leading quantities like "2 oz bourbon" intact, only strip bullet markers like "- " or "* "
      return /^[-*•]\s+/.test(m) ? '' : m;
    }).trim())
    .filter((line) => line.length > 0);

  const drafts: ParsedIngredientDraft[] = [];

  for (const rawLine of lines) {
    const isOptional =
      /\b(optional|garnish|twist|peel|wedge|wheel|cherry|sprig|beans)\b/i.test(rawLine);

    // Match optional leading quantity + optional unit + ingredient name
    const qtyUnitRegex =
      /^((?:\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?|[⅛¼⅓⅜½⅝⅔¾⅞])(?:\s*[⅛¼⅓⅜½⅝⅔¾⅞])?)\s*(fl\s*oz|oz|ounces?|ml|milliliters?|cl|dashes?|drops?|barspoons?|bsp|tsps?|teaspoons?|tbsps?|tablespoons?|parts?|sprigs?|rinse|splash|top)?\.?\s+(?:of\s+)?(.+)$/i;

    const match = rawLine.match(qtyUnitRegex);
    let amount: number | null = null;
    let unit = isOptional ? 'garnish' : 'oz';
    let ingredientPhrase = rawLine;

    if (match) {
      amount = parseQuantity(match[1]);
      const rawUnit = match[2]?.toLowerCase().replace(/\s+/g, ' ');
      unit = rawUnit ? UNIT_ALIASES[rawUnit] ?? rawUnit : isOptional ? 'garnish' : 'oz';
      ingredientPhrase = match[3].trim();
    } else if (/^garnish\s*:?\s*/i.test(rawLine)) {
      unit = 'garnish';
      ingredientPhrase = rawLine.replace(/^garnish\s*:?\s*/i, '').trim();
    } else if (/^top\s+(?:with\s+)?/i.test(rawLine)) {
      unit = 'top';
      ingredientPhrase = rawLine.replace(/^top\s+(?:with\s+)?/i, '').trim();
    } else if (/^rinse\s+(?:of\s+|with\s+)?/i.test(rawLine)) {
      unit = 'rinse';
      ingredientPhrase = rawLine.replace(/^rinse\s+(?:of\s+|with\s+)?/i, '').trim();
    }

    const cleanedLabel = ingredientPhrase
      .replace(/\s*\((?:optional|for garnish|garnish)\)\s*/gi, '')
      .trim();

    const tagMatch = findBestTagMatch(cleanedLabel, tags);

    drafts.push({
      rawLine,
      amount,
      unit,
      tag_id: tagMatch?.tag.id ?? null,
      exact_item_name: tagMatch ? null : cleanedLabel || rawLine,
      is_exact_required: false,
      substitute_tag_ids: [],
      is_optional_garnish: isOptional,
      matchedTagName: tagMatch?.tag.name ?? null,
      confidence: tagMatch ? tagMatch.confidence : 'unmatched',
    });
  }

  return drafts;
}

export function draftsToRecipeIngredients(
  drafts: ParsedIngredientDraft[],
  recipeId: string,
): RecipeIngredient[] {
  return drafts.map((d, idx) => ({
    id: crypto.randomUUID(),
    recipe_id: recipeId,
    amount: d.amount,
    unit: d.unit,
    tag_id: d.tag_id,
    exact_item_name: d.exact_item_name,
    is_exact_required: d.is_exact_required,
    substitute_tag_ids: d.substitute_tag_ids,
    is_optional_garnish: d.is_optional_garnish,
    sort_order: idx,
  }));
}
