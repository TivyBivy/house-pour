import type { Recipe, RecipeIngredient } from '../types/domain';
import { TAG_IDS } from './seedTags';

const ing = (
  id: string,
  recipe_id: string,
  sort_order: number,
  amount: number | null,
  unit: string,
  tag_id: string | null,
  opts?: Partial<RecipeIngredient>,
): RecipeIngredient => ({
  id,
  recipe_id,
  amount,
  unit,
  tag_id,
  exact_item_name: opts?.exact_item_name ?? null,
  is_exact_required: opts?.is_exact_required ?? false,
  substitute_tag_ids: opts?.substitute_tag_ids ?? [],
  is_optional_garnish: opts?.is_optional_garnish ?? false,
  sort_order,
});

interface CuratedIngredientSpec {
  amount: number | null;
  unit: string;
  tag_id: string;
  subs?: string[];
  optional?: boolean;
  exact?: string;
}

interface CuratedRecipeSpec {
  num: number;
  name: string;
  variant_group?: string;
  variant_label?: string;
  style_tags: string[];
  glassware: string;
  ice: string;
  instructions: string;
  creator_note: string;
  is_favorite_default?: boolean;
  ingredients: CuratedIngredientSpec[];
}

const NOW = '2026-12-20T18:00:00.000Z';

function buildCurated(spec: CuratedRecipeSpec): Recipe {
  const numStr = String(spec.num).padStart(4, '0');
  const recipeId = `20000000-0000-4000-8000-00000000${numStr}`;
  const ingPrefix = String(spec.num).padStart(10, '0');

  return {
    id: recipeId,
    author_id: null,
    author_display_name: 'House',
    forked_from_id: null,
    variant_group: spec.variant_group ?? null,
    variant_label: spec.variant_label ?? null,
    name: spec.name,
    style_tags: spec.style_tags,
    glassware: spec.glassware,
    ice: spec.ice,
    instructions: spec.instructions,
    creator_note: spec.creator_note,
    is_public: true,
    is_curated: true,
    is_favorite_default: spec.is_favorite_default ?? false,
    created_at: NOW,
    ingredients: spec.ingredients.map((row, idx) => {
      const seq = String(idx + 1).padStart(2, '0');
      return ing(
        `30000000-0000-4000-8000-${ingPrefix}${seq}`,
        recipeId,
        idx,
        row.amount,
        row.unit,
        row.tag_id,
        {
          substitute_tag_ids: row.subs ?? [],
          is_optional_garnish: row.optional ?? false,
          exact_item_name: row.exact ?? null,
          is_exact_required: Boolean(row.exact),
        },
      );
    }),
  };
}

const EXPANDED_SPECS: CuratedRecipeSpec[] = [
  // =========================================================================
  // CLASSIC PILLARS & ALTERNATE SPECS
  // =========================================================================
  {
    num: 13,
    name: 'Manhattan',
    variant_group: 'manhattan',
    variant_label: 'Classic 2:1 Rye',
    style_tags: ['Boozy'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Combine rye whiskey, sweet vermouth, and aromatic bitters in a mixing glass with ice. Stir smoothly for 25–30 seconds until silky and deeply chilled. Strain into a chilled coupe and garnish with a brandied cherry.',
    creator_note:
      'The modern gold-standard 2:1 ratio. Bottled-in-bond rye cuts cleanly through rich Italian sweet vermouth.',
    is_favorite_default: true,
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.RYE_WHISKEY, subs: [TAG_IDS.BOURBON] },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.SWEET_VERMOUTH },
      { amount: 2, unit: 'dashes', tag_id: TAG_IDS.AROMATIC_BITTERS },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LUXARDO_CHERRY, optional: true },
    ],
  },
  {
    num: 14,
    name: 'Manhattan (1884 Vintage)',
    variant_group: 'manhattan',
    variant_label: '1884 Wondrich (1:1 + Curaçao)',
    style_tags: ['Boozy'],
    glassware: 'Nick & Nora',
    ice: 'None (Up)',
    instructions:
      'Stir equal parts rye whiskey and sweet vermouth with dry curaçao and aromatic bitters over cracked ice for 25 seconds. Strain into a chilled cocktail glass and express a lemon peel over the surface.',
    creator_note:
      'Historical 1884 spec documented by David Wondrich in Imbibe!—softer, lower-proof, and lifted by dry orange curaçao and lemon oils.',
    ingredients: [
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.RYE_WHISKEY, subs: [TAG_IDS.BOURBON] },
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.SWEET_VERMOUTH },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.DRY_CURACAO, subs: [TAG_IDS.ORANGE_LIQUEUR] },
      { amount: 2, unit: 'dashes', tag_id: TAG_IDS.AROMATIC_BITTERS },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LEMON_TWIST, optional: true },
    ],
  },
  {
    num: 15,
    name: 'Perfect Manhattan',
    variant_group: 'manhattan',
    variant_label: 'Perfect (Split Vermouth)',
    style_tags: ['Boozy'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Stir rye whiskey, sweet vermouth, dry vermouth, and aromatic bitters over ice for 25–30 seconds. Strain into a chilled coupe and garnish with a lemon twist or brandied cherry.',
    creator_note:
      'Splitting sweet and dry vermouth trims sweetness and lets spicy rye aromatics take center stage.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.RYE_WHISKEY, subs: [TAG_IDS.BOURBON] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.SWEET_VERMOUTH },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.DRY_VERMOUTH },
      { amount: 2, unit: 'dashes', tag_id: TAG_IDS.AROMATIC_BITTERS },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LEMON_TWIST, optional: true },
    ],
  },
  {
    num: 16,
    name: 'Black Manhattan',
    style_tags: ['Boozy', 'Bitter'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Stir rye whiskey, Averna amaro, aromatic bitters, and orange bitters over ice for 25–30 seconds. Strain into a chilled coupe and garnish with a brandied cherry.',
    creator_note:
      'Created by Todd Smith at Bourbon & Branch (2005). Sicilian Averna replaces vermouth with dark caramel, cola, and bitter herbs.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.RYE_WHISKEY, subs: [TAG_IDS.BOURBON] },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.AVERNA },
      { amount: 1, unit: 'dash', tag_id: TAG_IDS.AROMATIC_BITTERS },
      { amount: 1, unit: 'dash', tag_id: TAG_IDS.ORANGE_BITTERS },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LUXARDO_CHERRY, optional: true },
    ],
  },
  {
    num: 17,
    name: 'Dry Martini',
    variant_group: 'martini',
    variant_label: 'Classic 2:1',
    style_tags: ['Boozy'],
    glassware: 'Nick & Nora',
    ice: 'None (Up)',
    instructions:
      'Combine gin, dry vermouth, and orange bitters in a mixing glass packed with cold ice. Stir for 30 seconds until razor-cold and glossy. Strain into a frozen Nick & Nora and express a lemon twist (or garnish with olives).',
    creator_note:
      'The balanced 2:1 classic—fresh, cold dry vermouth brings floral depth and silky texture rather than getting in the way.',
    is_favorite_default: true,
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.LONDON_DRY_GIN, subs: [TAG_IDS.GIN] },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.DRY_VERMOUTH },
      { amount: 2, unit: 'dashes', tag_id: TAG_IDS.ORANGE_BITTERS, optional: true },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LEMON_TWIST, optional: true },
    ],
  },
  {
    num: 18,
    name: '50/50 Martini',
    variant_group: 'martini',
    variant_label: '50/50 Split',
    style_tags: ['Boozy', 'Light'],
    glassware: 'Nick & Nora',
    ice: 'None (Up)',
    instructions:
      'Stir equal parts gin and crisp dry vermouth with orange bitters over plenty of ice for 25–30 seconds. Strain into a chilled glass and express a lemon twist.',
    creator_note:
      'An aromatic, lower-proof aperitivo Martini that showcases a freshly opened bottle of Dolin or Noilly Prat Dry.',
    ingredients: [
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.GIN },
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.DRY_VERMOUTH },
      { amount: 2, unit: 'dashes', tag_id: TAG_IDS.ORANGE_BITTERS },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LEMON_TWIST, optional: true },
    ],
  },
  {
    num: 19,
    name: 'Dry Martini (5:1)',
    variant_group: 'martini',
    variant_label: 'Dry 5:1',
    style_tags: ['Boozy'],
    glassware: 'Martini Glass',
    ice: 'None (Up)',
    instructions:
      'Stir gin, dry vermouth, and optional orange bitters over very cold ice for 30–35 seconds until frosty. Strain into a chilled glass and garnish with a skewered olive or expressed lemon peel.',
    creator_note:
      'Crisp, brisk, and unapologetically gin-forward. Keep your glassware in the freezer for best results.',
    ingredients: [
      { amount: 2.5, unit: 'oz', tag_id: TAG_IDS.LONDON_DRY_GIN, subs: [TAG_IDS.GIN] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.DRY_VERMOUTH },
      { amount: 1, unit: 'dash', tag_id: TAG_IDS.ORANGE_BITTERS, optional: true },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.COCKTAIL_OLIVE, optional: true },
    ],
  },
  {
    num: 20,
    name: 'Last Word',
    style_tags: ['Sour', 'Boozy', 'Refreshing'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Combine equal parts gin, Green Chartreuse, maraschino liqueur, and fresh lime juice in a shaker with ice. Shake hard for 12–15 seconds and double-strain into a chilled coupe.',
    creator_note:
      'Born at the Detroit Athletic Club circa 1915 and revived by Murray Stenson in Seattle. Herbal, tart, and magically balanced.',
    is_favorite_default: true,
    ingredients: [
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.GIN },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.GREEN_CHARTREUSE },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.MARASCHINO_LIQUEUR },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE },
    ],
  },
  {
    num: 21,
    name: 'Hemingway Daiquiri',
    variant_group: 'daiquiri',
    variant_label: 'Hemingway (Grapefruit & Maraschino)',
    style_tags: ['Sour', 'Refreshing'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Shake white rum, fresh lime juice, fresh grapefruit juice, maraschino liqueur, and a touch of simple syrup vigorously with ice for 12–15 seconds. Double-strain into a chilled coupe.',
    creator_note:
      'Inspired by the Papa Doble at El Floridita in Havana—bright citrus with a dry, nutty maraschino finish.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.WHITE_RUM, subs: [TAG_IDS.RUM] },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.GRAPEFRUIT_JUICE },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.MARASCHINO_LIQUEUR },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.SIMPLE_SYRUP, subs: [TAG_IDS.RICH_SIMPLE_SYRUP], optional: true },
    ],
  },
  {
    num: 22,
    name: 'Nuclear Daiquiri',
    variant_group: 'daiquiri',
    variant_label: 'Nuclear (Overproof & Chartreuse)',
    style_tags: ['Sour', 'Boozy'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Shake overproof Jamaican rum, Green Chartreuse, fresh lime juice, and falernum briskly with ice for 12–15 seconds. Double-strain into a chilled coupe.',
    creator_note:
      'Created by Gregor de Gruyther at Lab Bar in London (2005). High-proof rum and alpine Chartreuse collide with spiced lime falernum.',
    ingredients: [
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.OVERPROOF_RUM, subs: [TAG_IDS.JAMAICAN_RUM] },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.GREEN_CHARTREUSE },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.FALERNUM },
    ],
  },
  {
    num: 23,
    name: '1806 Whiskey Cocktail',
    variant_group: 'old-fashioned',
    variant_label: '1806 Wondrich Original',
    style_tags: ['Boozy'],
    glassware: 'Rocks Glass',
    ice: 'Large Clear Cube',
    instructions:
      'Combine whiskey, rich simple syrup, aromatic bitters, and an optional barspoon of dry curaçao in a rocks glass with ice (or stir briefly in a mixing glass). Express a lemon peel over the top.',
    creator_note:
      'The earliest printed definition of a "cocktail" (The Balance, 1806), explored by David Wondrich in Imbibe!—spirits, sugar, water, and bitters, brightened with lemon oil.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.RYE_WHISKEY, subs: [TAG_IDS.WHISKEY] },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.RICH_SIMPLE_SYRUP, subs: [TAG_IDS.SIMPLE_SYRUP, TAG_IDS.DEMERARA_SYRUP] },
      { amount: 2, unit: 'dashes', tag_id: TAG_IDS.AROMATIC_BITTERS },
      { amount: 1, unit: 'barspoon', tag_id: TAG_IDS.DRY_CURACAO, optional: true },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LEMON_TWIST, optional: true },
    ],
  },
  {
    num: 24,
    name: 'Oaxaca Old Fashioned',
    variant_group: 'old-fashioned',
    variant_label: 'Oaxaca (Tequila & Mezcal)',
    style_tags: ['Boozy'],
    glassware: 'Double Rocks',
    ice: 'Large Clear Cube',
    instructions:
      'Stir reposado tequila, smoky mezcal, agave syrup, and aromatic bitters over ice for 25 seconds. Strain over a large clear cube and express a flamed or fresh orange twist.',
    creator_note:
      'Phil Ward’s 2007 Death & Co milestone—the drink that introduced split-base agave cocktails to modern bars.',
    ingredients: [
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.REPOSADO_TEQUILA, subs: [TAG_IDS.TEQUILA] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.MEZCAL },
      { amount: 1, unit: 'barspoon', tag_id: TAG_IDS.AGAVE_SYRUP, subs: [TAG_IDS.RICH_SIMPLE_SYRUP] },
      { amount: 2, unit: 'dashes', tag_id: TAG_IDS.AROMATIC_BITTERS },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.ORANGE_TWIST, optional: true },
    ],
  },
  {
    num: 25,
    name: 'Margarita',
    variant_group: 'margarita',
    variant_label: 'Classic Triple Sec',
    style_tags: ['Sour', 'Refreshing'],
    glassware: 'Rocks Glass (Salted Rim)',
    ice: 'Standard Cubes',
    instructions:
      'Shake blanco tequila, Cointreau or dry curaçao, fresh lime juice, and an optional touch of agave syrup with plenty of ice for 12 seconds. Strain over fresh ice in a half-salted rocks glass and garnish with a lime wheel.',
    creator_note:
      'Crisp citrus and bright orange liqueur. Add a barspoon of agave if your limes are especially tart.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.BLANCO_TEQUILA, subs: [TAG_IDS.TEQUILA] },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.COINTREAU, subs: [TAG_IDS.ORANGE_LIQUEUR, TAG_IDS.DRY_CURACAO] },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.AGAVE_SYRUP, subs: [TAG_IDS.SIMPLE_SYRUP], optional: true },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LIME_WHEEL, optional: true },
    ],
  },
  {
    num: 26,
    name: 'Tommy’s Margarita',
    variant_group: 'margarita',
    variant_label: 'Tommy’s (Agave)',
    style_tags: ['Sour', 'Refreshing'],
    glassware: 'Rocks Glass',
    ice: 'Standard Cubes',
    instructions:
      'Combine 100% agave tequila, fresh lime juice, and agave syrup in a shaker with ice. Shake hard for 12–15 seconds and strain over fresh ice (salt rim optional). Garnish with a lime wheel.',
    creator_note:
      'Julio Bermejo’s San Francisco classic from Tommy’s Mexican Restaurant. Dropping orange liqueur puts pure agave terroir front and center.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.BLANCO_TEQUILA, subs: [TAG_IDS.REPOSADO_TEQUILA, TAG_IDS.TEQUILA] },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.AGAVE_SYRUP },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LIME_WHEEL, optional: true },
    ],
  },
  {
    num: 27,
    name: 'Sazerac',
    variant_group: 'sazerac',
    variant_label: 'Classic Rye',
    style_tags: ['Boozy'],
    glassware: 'Chilled Rocks Glass',
    ice: 'None (Neat)',
    instructions:
      'Chill a rocks glass, then coat the inside with an absinthe rinse and discard excess. In a mixing glass, stir rye whiskey, demerara syrup, Peychaud’s bitters, and aromatic bitters over ice for 25 seconds. Strain neat into the rinsed glass and express a lemon peel (discard or rest on rim).',
    creator_note:
      'New Orleans’ official cocktail—anise perfume, peppery rye, and vibrant red Peychaud’s spice.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.RYE_WHISKEY },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.DEMERARA_SYRUP, subs: [TAG_IDS.RICH_SIMPLE_SYRUP, TAG_IDS.SIMPLE_SYRUP] },
      { amount: 3, unit: 'dashes', tag_id: TAG_IDS.PEYCHAUDS_BITTERS },
      { amount: 1, unit: 'dash', tag_id: TAG_IDS.AROMATIC_BITTERS, optional: true },
      { amount: 1, unit: 'rinse', tag_id: TAG_IDS.ABSINTHE },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LEMON_TWIST, optional: true },
    ],
  },
  {
    num: 28,
    name: 'Sazerac (1850s Cognac & Rye)',
    variant_group: 'sazerac',
    variant_label: '1850s Wondrich Split-Base',
    style_tags: ['Boozy'],
    glassware: 'Chilled Rocks Glass',
    ice: 'None (Neat)',
    instructions:
      'Rinse a chilled rocks glass with absinthe and shake out the excess. Stir equal parts Cognac and rye whiskey with rich simple syrup and Peychaud’s bitters over ice for 25 seconds. Strain neat into the glass and express a fresh lemon peel.',
    creator_note:
      'Before phylloxera struck French vineyards, the original Sazerac was poured with Cognac; this David Wondrich–inspired split marries lush grape brandy with dry American rye.',
    ingredients: [
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.COGNAC },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.RYE_WHISKEY },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.RICH_SIMPLE_SYRUP, subs: [TAG_IDS.DEMERARA_SYRUP, TAG_IDS.SIMPLE_SYRUP] },
      { amount: 4, unit: 'dashes', tag_id: TAG_IDS.PEYCHAUDS_BITTERS },
      { amount: 1, unit: 'rinse', tag_id: TAG_IDS.ABSINTHE },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LEMON_TWIST, optional: true },
    ],
  },
  {
    num: 29,
    name: 'Negroni (1.5 : 1 : 1)',
    variant_group: 'negroni',
    variant_label: '1.5:1:1 Spirit-Forward',
    style_tags: ['Boozy', 'Bitter'],
    glassware: 'Rocks Glass',
    ice: 'Large Clear Cube',
    instructions:
      'Stir gin, Campari, and sweet vermouth over ice for 25 seconds until chilled and integrated. Strain over a large clear cube and express a wide swath of orange peel.',
    creator_note:
      'A drier, more juniper-driven ratio popularized by modern craft bars when using rich vermouths like Carpano Antica.',
    ingredients: [
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.LONDON_DRY_GIN, subs: [TAG_IDS.GIN] },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.CAMPARI },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.SWEET_VERMOUTH },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.ORANGE_TWIST, optional: true },
    ],
  },
  {
    num: 30,
    name: 'White Negroni',
    variant_group: 'negroni',
    variant_label: 'White (Suze & Lillet)',
    style_tags: ['Boozy', 'Bitter'],
    glassware: 'Rocks Glass',
    ice: 'Large Clear Cube',
    instructions:
      'Stir gin, Lillet Blanc (or Cocchi Americano), and Suze gentian liqueur over ice for 25 seconds. Strain over a large clear rock and express a lemon twist.',
    creator_note:
      'Created by Wayne Collins in 2001—bright, earthy alpine gentian root and floral wine aperitif in place of Campari and red vermouth.',
    ingredients: [
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.GIN },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.LILLET, subs: [TAG_IDS.COCCHI_AMERICANO, TAG_IDS.BLANC_VERMOUTH] },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.GENTIAN_LIQUEUR },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LEMON_TWIST, optional: true },
    ],
  },
  {
    num: 31,
    name: 'New York Sour',
    variant_group: 'whiskey-sour',
    variant_label: 'New York (Red Wine Float)',
    style_tags: ['Sour', 'Refreshing'],
    glassware: 'Rocks Glass',
    ice: 'Large Clear Cube',
    instructions:
      'Shake rye or bourbon, fresh lemon juice, and simple syrup vigorously with ice and strain over a large cube in a rocks glass. Slowly pour dry red wine over the back of a barspoon so it floats in a ruby band on top.',
    creator_note:
      'Dating back to the 1880s (originally the Continental Sour), a dry, tannic red wine float adds aromatic fruit and structure to a classic sour.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.RYE_WHISKEY, subs: [TAG_IDS.BOURBON] },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LEMON_JUICE },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.SIMPLE_SYRUP, subs: [TAG_IDS.RICH_SIMPLE_SYRUP] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.DRY_RED_WINE },
    ],
  },
  {
    num: 32,
    name: 'Mai Tai (1944 Trader Vic)',
    style_tags: ['Sour', 'Refreshing', 'Boozy'],
    glassware: 'Double Rocks',
    ice: 'Crushed / Pebble Ice',
    instructions:
      'Shake aged rum, fresh lime juice, dry curaçao, orgeat, and demerara syrup with crushed ice for 10 seconds. Dump unstrained into a double rocks glass, top with extra crushed ice, and garnish with a spent lime shell and a plush mint bouquet.',
    creator_note:
      'Trader Vic’s original 1944 formula—no pineapple or grenadine, just great aged/Jamaican rum, toasted almond orgeat, curaçao, and fresh lime.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.AGED_RUM, subs: [TAG_IDS.JAMAICAN_RUM, TAG_IDS.RUM] },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.DRY_CURACAO, subs: [TAG_IDS.ORANGE_LIQUEUR] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.ORGEAT },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.DEMERARA_SYRUP, subs: [TAG_IDS.RICH_SIMPLE_SYRUP] },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.MINT, optional: true },
    ],
  },
  {
    num: 33,
    name: 'Vieux Carré',
    style_tags: ['Boozy'],
    glassware: 'Rocks Glass',
    ice: 'Large Clear Cube',
    instructions:
      'Stir rye whiskey, Cognac, sweet vermouth, Bénédictine, Peychaud’s bitters, and aromatic bitters over ice for 25–30 seconds. Strain over a large rock and express a lemon twist.',
    creator_note:
      'Walter Bergeron’s 1938 Carousel Bar masterpiece in New Orleans—a lush meeting of French Cognac, American rye, and spiced herbal Bénédictine.',
    ingredients: [
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.RYE_WHISKEY },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.COGNAC },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.SWEET_VERMOUTH },
      { amount: 1, unit: 'barspoon', tag_id: TAG_IDS.BENEDICTINE },
      { amount: 2, unit: 'dashes', tag_id: TAG_IDS.PEYCHAUDS_BITTERS },
      { amount: 2, unit: 'dashes', tag_id: TAG_IDS.AROMATIC_BITTERS },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LEMON_TWIST, optional: true },
    ],
  },
  {
    num: 34,
    name: 'Corpse Reviver No. 2',
    style_tags: ['Sour', 'Refreshing'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Rinse a chilled coupe with absinthe. Shake equal parts gin, Cointreau, Lillet Blanc (or Cocchi Americano), and fresh lemon juice vigorously with ice for 12–15 seconds. Double-strain into the rinsed coupe.',
    creator_note:
      'Harry Craddock’s Savoy Cocktail Book (1930) classic: "Four of these taken in swift succession will unrevive the corpse again."',
    ingredients: [
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.GIN },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.COINTREAU, subs: [TAG_IDS.ORANGE_LIQUEUR, TAG_IDS.DRY_CURACAO] },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LILLET, subs: [TAG_IDS.COCCHI_AMERICANO] },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LEMON_JUICE },
      { amount: 1, unit: 'rinse', tag_id: TAG_IDS.ABSINTHE },
    ],
  },
  {
    num: 35,
    name: 'Sidecar',
    style_tags: ['Sour', 'Boozy'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Shake Cognac, Cointreau or dry curaçao, fresh lemon juice, and an optional touch of simple syrup vigorously with ice for 12–15 seconds. Double-strain into a chilled (optionally half-sugar-rimmed) coupe and express an orange peel.',
    creator_note:
      'The quintessential 1920s brandy sour. Use VSOP Cognac for warmth that stands up to bright lemon.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.COGNAC, subs: [TAG_IDS.BRANDY] },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.COINTREAU, subs: [TAG_IDS.DRY_CURACAO, TAG_IDS.ORANGE_LIQUEUR] },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LEMON_JUICE },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.SIMPLE_SYRUP, optional: true },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.ORANGE_TWIST, optional: true },
    ],
  },
  {
    num: 36,
    name: 'Aviation',
    style_tags: ['Sour', 'Refreshing'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Shake gin, maraschino liqueur, crème de violette, and fresh lemon juice hard with ice for 12–15 seconds. Double-strain into a chilled coupe and drop in a brandied cherry.',
    creator_note:
      'Hugo Ensslin’s 1916 sky-blue classic. Keep the crème de violette measured lightly so floral notes stay delicate rather than soapy.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.GIN },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.MARASCHINO_LIQUEUR },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.CREME_DE_VIOLETTE },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LEMON_JUICE },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LUXARDO_CHERRY, optional: true },
    ],
  },
  {
    num: 37,
    name: 'Bee’s Knees',
    style_tags: ['Sour', 'Refreshing'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Shake gin, fresh lemon juice, and honey syrup vigorously with ice for 12–15 seconds. Double-strain into a chilled coupe and express a lemon peel.',
    creator_note:
      'Prohibition-era simplicity at its best—floral wildflower honey softens juniper and brightens lemon.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.GIN },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LEMON_JUICE },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.HONEY_SYRUP },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LEMON_TWIST, optional: true },
    ],
  },
  {
    num: 38,
    name: 'Gold Rush',
    style_tags: ['Sour', 'Refreshing'],
    glassware: 'Rocks Glass',
    ice: 'Large Clear Cube',
    instructions:
      'Shake bourbon, fresh lemon juice, and honey syrup vigorously with ice for 12–15 seconds. Strain over a large clear rock in a chilled rocks glass.',
    creator_note:
      'Created by T.J. Siegal at Milk & Honey (2001). Essentially a bourbon Bee’s Knees—three ingredients, endless crowd appeal.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.BOURBON },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LEMON_JUICE },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.HONEY_SYRUP },
    ],
  },
  {
    num: 39,
    name: 'Gimlet',
    style_tags: ['Sour', 'Refreshing'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Shake gin, fresh lime juice, and simple syrup hard with ice for 12–15 seconds. Double-strain into a chilled coupe and garnish with a lime wheel.',
    creator_note:
      'Swap lime juice and simple for 0.75–1 oz house lime cordial whenever you have a batch prepped.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.GIN },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.SIMPLE_SYRUP, subs: [TAG_IDS.RICH_SIMPLE_SYRUP] },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LIME_WHEEL, optional: true },
    ],
  },
  {
    num: 40,
    name: 'Tom Collins',
    style_tags: ['Highball', 'Refreshing', 'Sour', 'Light'],
    glassware: 'Collins Glass',
    ice: 'Ice Spears / Cubes',
    instructions:
      'Shake gin, fresh lemon juice, and simple syrup briefly with ice. Strain into an ice-filled Collins glass, top with chilled club soda, give one gentle lift, and garnish with a lemon twist and cherry.',
    creator_note:
      'Traditionally poured with lightly sweetened Old Tom gin, though any London Dry makes a crisp, quenching tall pour.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.OLD_TOM_GIN, subs: [TAG_IDS.GIN] },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LEMON_JUICE },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.SIMPLE_SYRUP, subs: [TAG_IDS.RICH_SIMPLE_SYRUP] },
      { amount: 3.0, unit: 'oz', tag_id: TAG_IDS.CLUB_SODA },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LEMON_TWIST, optional: true },
    ],
  },
  {
    num: 41,
    name: 'Mint Julep',
    style_tags: ['Boozy', 'Refreshing'],
    glassware: 'Julep Cup',
    ice: 'Crushed / Pebble Ice',
    instructions:
      'Gently press 8–10 fresh mint leaves with simple syrup in the bottom of a julep cup to release oils without shredding. Add bourbon, pack with crushed ice, and swizzle until the cup frosts outside. Crown with a dome of crushed ice and a generous slapped mint bouquet.',
    creator_note:
      'A high-proof 100+ proof bourbon holds its oak and spice cleanly as the crushed ice melts.',
    ingredients: [
      { amount: 2.5, unit: 'oz', tag_id: TAG_IDS.BOURBON },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.SIMPLE_SYRUP, subs: [TAG_IDS.DEMERARA_SYRUP, TAG_IDS.RICH_SIMPLE_SYRUP] },
      { amount: null, unit: 'sprigs', tag_id: TAG_IDS.MINT },
    ],
  },
  {
    num: 42,
    name: 'Mojito',
    style_tags: ['Highball', 'Refreshing', 'Light'],
    glassware: 'Collins Glass',
    ice: 'Crushed / Standard Cubes',
    instructions:
      'Gently press fresh mint leaves with simple syrup and lime juice in a Collins glass. Add white rum and ice, stir to chill, top with club soda, and garnish with a bright mint sprig.',
    creator_note:
      'Never pulverize the mint—gentle pressing extracts sweet aromatic oils without grassy bitterness.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.WHITE_RUM, subs: [TAG_IDS.RUM] },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.SIMPLE_SYRUP, subs: [TAG_IDS.RICH_SIMPLE_SYRUP] },
      { amount: null, unit: 'sprigs', tag_id: TAG_IDS.MINT },
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.CLUB_SODA },
    ],
  },
  {
    num: 43,
    name: 'Dark ’n’ Stormy',
    style_tags: ['Highball', 'Refreshing'],
    glassware: 'Highball Glass',
    ice: 'Standard Cubes',
    instructions:
      'Fill a highball glass with ice, add fresh lime juice and spicy ginger beer, then float dark rum slowly over the top. Garnish with a lime wheel.',
    creator_note:
      'A pungent, spicy ginger beer paired with molasses-rich dark or Demerara rum makes all the difference.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.DARK_RUM, subs: [TAG_IDS.DEMERARA_RUM, TAG_IDS.JAMAICAN_RUM] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE },
      { amount: 4.0, unit: 'oz', tag_id: TAG_IDS.GINGER_BEER },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LIME_WHEEL, optional: true },
    ],
  },
  {
    num: 44,
    name: 'Moscow Mule',
    style_tags: ['Highball', 'Refreshing', 'Light'],
    glassware: 'Copper Mug / Highball',
    ice: 'Standard Cubes',
    instructions:
      'Build vodka and fresh lime juice over plenty of ice in a chilled copper mug or highball glass. Top with cold ginger beer, stir gently, and garnish with a lime wheel and mint sprig.',
    creator_note:
      'Created in 1941 at the Cock ’n’ Bull in Los Angeles. Use fiery ginger beer and freshly squeezed lime.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.VODKA },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE },
      { amount: 4.0, unit: 'oz', tag_id: TAG_IDS.GINGER_BEER },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LIME_WHEEL, optional: true },
    ],
  },
  {
    num: 45,
    name: 'Paloma',
    style_tags: ['Highball', 'Refreshing', 'Light'],
    glassware: 'Collins Glass (Salted Rim)',
    ice: 'Standard Cubes',
    instructions:
      'Combine blanco tequila, fresh grapefruit juice, fresh lime juice, and agave syrup in an ice-filled Collins glass (pinch of salt optional). Top with cold club soda and give one gentle stir.',
    creator_note:
      'Mexico’s beloved everyday agave highball—fresh ruby grapefruit and mineral soda beat bottled grapefruit soda every time.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.BLANCO_TEQUILA, subs: [TAG_IDS.REPOSADO_TEQUILA, TAG_IDS.TEQUILA] },
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.GRAPEFRUIT_JUICE },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.AGAVE_SYRUP, subs: [TAG_IDS.SIMPLE_SYRUP] },
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.CLUB_SODA },
    ],
  },
  {
    num: 46,
    name: 'Pisco Sour',
    style_tags: ['Sour', 'Refreshing'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Combine pisco, fresh lime juice, simple syrup, and egg white in a shaker. Dry shake vigorously without ice for 12 seconds, then add ice and shake hard for 12 seconds. Double-strain into a chilled coupe and dot aromatic bitters across the foam.',
    creator_note:
      'Peru’s aromatic grape-brandy sour. Swirling 3 drops of Angostura across the white cap balances the egg white aroma.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.PISCO },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE, subs: [TAG_IDS.LEMON_JUICE] },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.SIMPLE_SYRUP, subs: [TAG_IDS.RICH_SIMPLE_SYRUP] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.EGG_WHITE },
      { amount: 3, unit: 'dashes', tag_id: TAG_IDS.AROMATIC_BITTERS, optional: true },
    ],
  },
  {
    num: 47,
    name: 'Clover Club',
    style_tags: ['Sour', 'Refreshing'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Combine gin, fresh lemon juice, raspberry syrup, dry vermouth, and egg white in a tin. Dry shake hard for 10 seconds, then shake with ice for 12 seconds. Double-strain into a chilled coupe.',
    creator_note:
      'Pre-Prohibition Philadelphia club classic—a splash of dry vermouth keeps the raspberry-and-egg-white sour crisp and sophisticated.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.GIN },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LEMON_JUICE },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.RASPBERRY_SYRUP, subs: [TAG_IDS.GRENADINE] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.DRY_VERMOUTH },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.EGG_WHITE, optional: true },
    ],
  },
  {
    num: 48,
    name: 'Vesper',
    style_tags: ['Boozy'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Stir (or shake briskly, if honoring 007) London Dry gin, vodka, and Cocchi Americano over plenty of cold ice until icy cold. Strain into a frozen coupe and express a wide swath of lemon peel.',
    creator_note:
      'Ian Fleming’s Casino Royale (1953) spec. Cocchi Americano matches the quinine-bitter profile of original Kina Lillet far closer than modern Lillet Blanc.',
    ingredients: [
      { amount: 2.25, unit: 'oz', tag_id: TAG_IDS.LONDON_DRY_GIN, subs: [TAG_IDS.GIN] },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.VODKA },
      { amount: 0.375, unit: 'oz', tag_id: TAG_IDS.COCCHI_AMERICANO, subs: [TAG_IDS.LILLET] },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LEMON_TWIST, optional: true },
    ],
  },
  {
    num: 49,
    name: 'Jungle Bird',
    style_tags: ['Bitter', 'Refreshing', 'Sour'],
    glassware: 'Double Rocks',
    ice: 'Large Clear Cube',
    instructions:
      'Shake Jamaican or dark rum, Campari, fresh pineapple juice, lime juice, and demerara syrup hard with ice for 12–15 seconds to froth the pineapple. Strain over a large rock or fresh ice.',
    creator_note:
      'Created in 1978 at the Aviary Bar in Kuala Lumpur—one of the very few tropical tiki classics built around bitter Italian Campari.',
    ingredients: [
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.JAMAICAN_RUM, subs: [TAG_IDS.DARK_RUM, TAG_IDS.RUM] },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.CAMPARI },
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.PINEAPPLE_JUICE },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.DEMERARA_SYRUP, subs: [TAG_IDS.SIMPLE_SYRUP, TAG_IDS.RICH_SIMPLE_SYRUP] },
    ],
  },
  {
    num: 50,
    name: 'Painkiller',
    style_tags: ['Dessert', 'Refreshing'],
    glassware: 'Double Rocks / Tiki Mug',
    ice: 'Crushed Ice',
    instructions:
      'Shake dark rum, pineapple juice, orange juice, and cream of coconut vigorously with ice for 12 seconds. Strain into a glass packed with crushed ice and grate plenty of fresh nutmeg over the top.',
    creator_note:
      'Born at the Soggy Dollar Bar in the British Virgin Islands (1970s). Freshly grated nutmeg is essential to the aroma.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.DARK_RUM, subs: [TAG_IDS.AGED_RUM, TAG_IDS.RUM] },
      { amount: 4.0, unit: 'oz', tag_id: TAG_IDS.PINEAPPLE_JUICE },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.ORANGE_JUICE },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.CREAM_OF_COCONUT },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.NUTMEG, optional: true },
    ],
  },
  {
    num: 51,
    name: 'French 75',
    style_tags: ['Light', 'Refreshing', 'Sour'],
    glassware: 'Champagne Flute / Coupe',
    ice: 'None (Up)',
    instructions:
      'Shake gin (or Cognac), fresh lemon juice, and simple syrup with ice for 10 seconds. Strain into a chilled flute, top with dry Champagne, and garnish with a long lemon twist.',
    creator_note:
      'Named for the French 75mm field gun in WWI—deceptively brisk, bubbly, and celebratory.',
    ingredients: [
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.GIN, subs: [TAG_IDS.COGNAC] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.LEMON_JUICE },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.SIMPLE_SYRUP, subs: [TAG_IDS.RICH_SIMPLE_SYRUP] },
      { amount: 3.0, unit: 'oz', tag_id: TAG_IDS.CHAMPAGNE, subs: [TAG_IDS.SPARKLING_WINE, TAG_IDS.PROSECCO] },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LEMON_TWIST, optional: true },
    ],
  },
  {
    num: 52,
    name: 'Bramble',
    style_tags: ['Sour', 'Refreshing'],
    glassware: 'Rocks Glass',
    ice: 'Crushed Ice',
    instructions:
      'Shake gin, fresh lemon juice, and simple syrup with ice and strain into a rocks glass packed with crushed ice. Drizzle crème de mûre slowly over the top so it bleeds through the ice, and garnish with fresh berries and lemon.',
    creator_note:
      'Dick Bradsell’s 1984 London modern classic (also creator of the Espresso Martini).',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.GIN },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LEMON_JUICE },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.SIMPLE_SYRUP, subs: [TAG_IDS.RICH_SIMPLE_SYRUP] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.CREME_DE_MURE },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.FRESH_BERRIES, optional: true },
    ],
  },
  {
    num: 53,
    name: 'Hanky Panky',
    style_tags: ['Boozy', 'Bitter'],
    glassware: 'Nick & Nora',
    ice: 'None (Up)',
    instructions:
      'Stir equal parts gin and sweet vermouth with Fernet-Branca over ice for 25–30 seconds. Strain into a chilled Nick & Nora and express an orange peel.',
    creator_note:
      'Ada Coleman’s legendary Savoy Hotel creation—a small dose of mentholated Fernet transforms a sweet Martini into pure magic.',
    ingredients: [
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.GIN },
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.SWEET_VERMOUTH },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.FERNET },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.ORANGE_TWIST, optional: true },
    ],
  },
  {
    num: 54,
    name: 'Toronto',
    style_tags: ['Boozy', 'Bitter'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Stir rye whiskey, Fernet, demerara syrup, and aromatic bitters over ice for 25–30 seconds. Strain into a chilled coupe (or over a large cube) and express an orange twist.',
    creator_note:
      'First published in 1922 as the Fernet Cocktail—a dark, minty-bitter cousin of the Old Fashioned.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.RYE_WHISKEY },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.FERNET },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.DEMERARA_SYRUP, subs: [TAG_IDS.SIMPLE_SYRUP, TAG_IDS.RICH_SIMPLE_SYRUP] },
      { amount: 2, unit: 'dashes', tag_id: TAG_IDS.AROMATIC_BITTERS },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.ORANGE_TWIST, optional: true },
    ],
  },

  // =========================================================================
  // JEFFREY MORGENTHALER CLASSICS
  // =========================================================================
  {
    num: 55,
    name: 'Jeffrey Morgenthaler’s Tequila & Sherry Egg Nog',
    variant_group: 'eggnog',
    variant_label: 'Morgenthaler (Tequila & Sherry)',
    style_tags: ['Dessert', 'Batched', 'Boozy'],
    glassware: 'Chilled Coupe / Punch Cup',
    ice: 'None (Up)',
    instructions:
      'For a single serving, dry shake the whole egg, agave syrup, añejo tequila, Amontillado sherry, whole milk, and heavy cream for 15 seconds until frothy, then add ice and shake hard for 12–15 seconds. Double-strain into a chilled glass and finish with plenty of freshly grated nutmeg. For a holiday batch, scale to 8x–12x in a blender and chill thoroughly.',
    creator_note:
      'Jeffrey Morgenthaler’s famous Clyde Common Egg Nog—nutty Amontillado sherry and oaky añejo tequila transform egg nog into something unforgettable.',
    is_favorite_default: true,
    ingredients: [
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.ANEJO_TEQUILA, subs: [TAG_IDS.REPOSADO_TEQUILA] },
      { amount: 1.25, unit: 'oz', tag_id: TAG_IDS.AMONTILLADO_SHERRY, subs: [TAG_IDS.OLOROSO_SHERRY, TAG_IDS.SHERRY] },
      { amount: 1, unit: 'whole', tag_id: TAG_IDS.WHOLE_EGG },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.AGAVE_SYRUP, subs: [TAG_IDS.RICH_SIMPLE_SYRUP, TAG_IDS.SIMPLE_SYRUP] },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.WHOLE_MILK },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.HEAVY_CREAM },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.NUTMEG, optional: true },
    ],
  },
  {
    num: 56,
    name: 'Amaretto Sour (Morgenthaler Spec)',
    variant_group: 'amaretto-sour',
    variant_label: 'Morgenthaler (Cask Bourbon)',
    style_tags: ['Sour', 'Dessert'],
    glassware: 'Rocks Glass',
    ice: 'Large Clear Cube',
    instructions:
      'Combine amaretto, cask-strength or high-rye bourbon, fresh lemon juice, rich simple syrup, and egg white in a shaker. Dry shake 10 seconds, then shake hard with ice for 12–15 seconds. Strain over fresh ice and garnish with a lemon twist and brandied cherries.',
    creator_note:
      'Jeffrey Morgenthaler’s 2012 redemption of the Amaretto Sour—anchoring sweet almond liqueur with high-proof bourbon makes it bold, balanced, and velvety.',
    ingredients: [
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.AMARETTO },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.HIGH_RYE_BOURBON, subs: [TAG_IDS.BOURBON] },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.LEMON_JUICE },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.RICH_SIMPLE_SYRUP, subs: [TAG_IDS.SIMPLE_SYRUP] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.EGG_WHITE, optional: true },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LUXARDO_CHERRY, optional: true },
    ],
  },

  // =========================================================================
  // SAM ROSS & MODERN CLASSICS (plus Paper Plane above)
  // =========================================================================
  {
    num: 57,
    name: 'Penicillin',
    style_tags: ['Sour', 'Refreshing'],
    glassware: 'Double Rocks',
    ice: 'Large Clear Cube',
    instructions:
      'Shake blended Scotch, fresh lemon juice, honey syrup, and ginger syrup hard with ice for 12–15 seconds. Strain over a large clear cube, then slowly float Islay single malt Scotch across the top so its peat smoke hits the nose first.',
    creator_note:
      'Sam Ross’s 2005 Milk & Honey landmark—one of the defining modern classics of the 21st century.',
    is_favorite_default: true,
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.BLENDED_SCOTCH, subs: [TAG_IDS.SCOTCH] },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LEMON_JUICE },
      { amount: 0.375, unit: 'oz', tag_id: TAG_IDS.HONEY_SYRUP },
      { amount: 0.375, unit: 'oz', tag_id: TAG_IDS.GINGER_SYRUP },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.ISLAY_SCOTCH, subs: [TAG_IDS.PEATED_SCOTCH] },
    ],
  },
  {
    num: 58,
    name: 'Left Hand',
    style_tags: ['Boozy', 'Bitter'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Stir bourbon, sweet vermouth, Campari, and chocolate/mole bitters over ice for 25–30 seconds until silky and cold. Strain into a chilled coupe and garnish with a brandied cherry.',
    creator_note:
      'Sam Ross’s darker, cocktail-glass riff on the Boulevardier—chocolate mole bitters and a tighter 2:1:1 proportion give it an unmistakably brooding finish.',
    ingredients: [
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.BOURBON },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.SWEET_VERMOUTH },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.CAMPARI },
      { amount: 2, unit: 'dashes', tag_id: TAG_IDS.MOLE_BITTERS },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LUXARDO_CHERRY, optional: true },
    ],
  },
  {
    num: 59,
    name: 'Little Giuseppe',
    style_tags: ['Light', 'Bitter', 'Refreshing'],
    glassware: 'Rocks Glass',
    ice: 'Large Clear Cube',
    instructions:
      'Stir Cynar, sweet vermouth, a squeeze of fresh lemon juice, and orange bitters over ice for 20 seconds. Strain over a large clear cube and express a lemon twist.',
    creator_note:
      'Sam Ross’s low-ABV Attaboy favorite—a brilliant, earthy aperitivo built on artichoke amaro that drinks far bigger than its proof.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.CYNAR },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.SWEET_VERMOUTH },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.LEMON_JUICE },
      { amount: 4, unit: 'dashes', tag_id: TAG_IDS.ORANGE_BITTERS },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LEMON_TWIST, optional: true },
    ],
  },
  {
    num: 60,
    name: 'Vieux Mot',
    style_tags: ['Sour', 'Refreshing', 'Light'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Shake gin, fresh lemon juice, elderflower liqueur, and simple syrup vigorously with ice for 12 seconds. Double-strain into a chilled coupe and express a lemon peel.',
    creator_note:
      'Sam Ross’s floral, citrus-bright riff on the French 75 without the bubbles—crisp St-Germain elderflower meets dry gin.',
    ingredients: [
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.GIN },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LEMON_JUICE },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.ELDERFLOWER_LIQUEUR },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.SIMPLE_SYRUP, subs: [TAG_IDS.RICH_SIMPLE_SYRUP] },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LEMON_TWIST, optional: true },
    ],
  },
  {
    num: 61,
    name: 'Naked & Famous',
    style_tags: ['Sour', 'Bitter', 'Refreshing'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Shake equal parts mezcal, Yellow Chartreuse, Aperol, and fresh lime juice hard with ice for 12–15 seconds. Double-strain into a chilled coupe.',
    creator_note:
      'Joaquín Simó’s 2011 Death & Co modern classic—described by its creator as the lovechild of a Last Word and a Paper Plane.',
    ingredients: [
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.MEZCAL },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.YELLOW_CHARTREUSE },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.APEROL },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE },
    ],
  },
  {
    num: 62,
    name: 'Division Bell',
    style_tags: ['Sour', 'Bitter', 'Refreshing'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Shake mezcal, Aperol, maraschino liqueur, and fresh lime juice vigorously with ice for 12–15 seconds. Double-strain into a chilled coupe.',
    creator_note:
      'Phil Ward’s 2009 Mayahuel creation—smoky agave and bittersweet orange aperitivo tethered by dry maraschino.',
    ingredients: [
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.MEZCAL },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.APEROL },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.MARASCHINO_LIQUEUR },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE },
    ],
  },
  {
    num: 63,
    name: 'Final Ward',
    style_tags: ['Sour', 'Boozy'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Shake equal parts rye whiskey, Green Chartreuse, maraschino liqueur, and fresh lemon juice hard with ice for 12–15 seconds. Double-strain into a chilled coupe.',
    creator_note:
      'Phil Ward’s 2007 Pegu Club Last Word riff—swapping gin and lime for spicy rye whiskey and lemon.',
    ingredients: [
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.RYE_WHISKEY },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.GREEN_CHARTREUSE },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.MARASCHINO_LIQUEUR },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LEMON_JUICE },
    ],
  },
  {
    num: 64,
    name: 'Trident',
    style_tags: ['Boozy', 'Bitter'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Stir equal parts aquavit, dry sherry, and Cynar with peach bitters over ice for 25 seconds. Strain into a chilled coupe and express a lemon twist.',
    creator_note:
      'Robert Hess’s savory, botanical modern Negroni cousin—caraway, dry nutty sherry, earthy Cynar, and a whisper of ripe peach.',
    ingredients: [
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.AQUAVIT },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.DRY_SHERRY, subs: [TAG_IDS.SHERRY] },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.CYNAR },
      { amount: 2, unit: 'dashes', tag_id: TAG_IDS.PEACH_BITTERS },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LEMON_TWIST, optional: true },
    ],
  },
  {
    num: 65,
    name: 'Siesta',
    style_tags: ['Sour', 'Bitter', 'Refreshing'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Shake blanco tequila, Campari, fresh lime juice, fresh grapefruit juice, and simple syrup vigorously with ice for 12–15 seconds. Double-strain into a chilled coupe.',
    creator_note:
      'Katie Stipe’s 2006 Flatiron Lounge modern classic—like a Hemingway Daiquiri rebuilt with tequila and ruby-bitter Campari.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.BLANCO_TEQUILA, subs: [TAG_IDS.TEQUILA] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.CAMPARI },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.GRAPEFRUIT_JUICE },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.SIMPLE_SYRUP, subs: [TAG_IDS.AGAVE_SYRUP] },
    ],
  },
  {
    num: 66,
    name: 'Industry Sour',
    style_tags: ['Sour', 'Bitter'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Shake equal parts Fernet-Branca, Green Chartreuse, fresh lime juice, and simple syrup hard with ice for 12–15 seconds. Double-strain into a chilled coupe.',
    creator_note:
      'Ted Kilgore’s bartender handshake in sour form—surprisingly bright, herbaceous, and impossible to put down.',
    ingredients: [
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.FERNET },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.GREEN_CHARTREUSE },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.SIMPLE_SYRUP, subs: [TAG_IDS.RICH_SIMPLE_SYRUP] },
    ],
  },

  // =========================================================================
  // DAVID WONDRICH HISTORICAL CLASSICS (Imbibe! & Punch)
  // =========================================================================
  {
    num: 67,
    name: 'Improved Whiskey Cocktail',
    style_tags: ['Boozy'],
    glassware: 'Rocks Glass',
    ice: 'Large Clear Cube',
    instructions:
      'Stir rye whiskey, maraschino liqueur, rich simple syrup, aromatic bitters, and a rinse/barspoon of absinthe over ice for 25 seconds. Strain over a large clear rock and express a lemon peel.',
    creator_note:
      'Jerry Thomas’s 1876 "Improved" style championed by David Wondrich in Imbibe!—an Old Fashioned elevated with absinthe and maraschino.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.RYE_WHISKEY, subs: [TAG_IDS.WHISKEY] },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.MARASCHINO_LIQUEUR },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.RICH_SIMPLE_SYRUP, subs: [TAG_IDS.SIMPLE_SYRUP, TAG_IDS.DEMERARA_SYRUP] },
      { amount: 2, unit: 'dashes', tag_id: TAG_IDS.AROMATIC_BITTERS },
      { amount: 1, unit: 'rinse', tag_id: TAG_IDS.ABSINTHE },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LEMON_TWIST, optional: true },
    ],
  },
  {
    num: 68,
    name: 'Fancy Brandy Cocktail',
    style_tags: ['Boozy'],
    glassware: 'Nick & Nora',
    ice: 'None (Up)',
    instructions:
      'Stir Cognac, dry curaçao, rich simple syrup, and aromatic bitters over ice for 25 seconds. Strain into a chilled cocktail glass and express a lemon peel.',
    creator_note:
      'From Jerry Thomas’s 1862 Bar-Tender’s Guide via David Wondrich’s Imbibe!—the lush 19th-century predecessor to the Sidecar and Old Fashioned.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.COGNAC, subs: [TAG_IDS.BRANDY] },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.DRY_CURACAO, subs: [TAG_IDS.ORANGE_LIQUEUR] },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.RICH_SIMPLE_SYRUP, subs: [TAG_IDS.SIMPLE_SYRUP] },
      { amount: 2, unit: 'dashes', tag_id: TAG_IDS.AROMATIC_BITTERS },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LEMON_TWIST, optional: true },
    ],
  },
  {
    num: 69,
    name: 'Japanese Cocktail',
    style_tags: ['Boozy'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Stir Cognac, toasted almond orgeat, and aromatic bitters over plenty of ice for 25 seconds. Strain into a chilled coupe and express a fresh lemon twist.',
    creator_note:
      'Created by Jerry Thomas in 1860 for the first Japanese diplomatic mission to New York, and revived by David Wondrich in Imbibe!.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.COGNAC, subs: [TAG_IDS.BRANDY] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.ORGEAT },
      { amount: 2, unit: 'dashes', tag_id: TAG_IDS.AROMATIC_BITTERS },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LEMON_TWIST, optional: true },
    ],
  },
  {
    num: 70,
    name: 'Brandy Crusta',
    style_tags: ['Sour', 'Boozy'],
    glassware: 'Sugar-Rimmed Wine / Coupe',
    ice: 'None (Up)',
    instructions:
      'Sugar-rim a chilled small wine glass or coupe and curl a whole spiral of lemon peel inside the rim. Shake Cognac, dry curaçao, fresh lemon juice, maraschino liqueur, and aromatic bitters hard with ice and double-strain inside the peel.',
    creator_note:
      'Invented by Joseph Santini in 1850s New Orleans and celebrated in Wondrich’s Imbibe!—the ancestor of the Sidecar and Margarita.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.COGNAC, subs: [TAG_IDS.BRANDY] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.DRY_CURACAO, subs: [TAG_IDS.ORANGE_LIQUEUR, TAG_IDS.COINTREAU] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.LEMON_JUICE },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.MARASCHINO_LIQUEUR },
      { amount: 2, unit: 'dashes', tag_id: TAG_IDS.AROMATIC_BITTERS },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LEMON_TWIST, optional: true },
    ],
  },
  {
    num: 71,
    name: 'Sherry Cobbler',
    style_tags: ['Light', 'Refreshing'],
    glassware: 'Goblet / Highball',
    ice: 'Crushed Ice',
    instructions:
      'Shake Amontillado sherry, rich simple syrup, and fresh orange juice (or muddled orange wheels) briefly with ice. Strain into a glass packed with crushed ice and garnish lavishly with seasonal berries and a mint sprig.',
    creator_note:
      'America’s first mega-hit mixed drink of the 1830s—the drink that popularized the drinking straw and crushed ice, documented extensively by David Wondrich.',
    ingredients: [
      { amount: 3.0, unit: 'oz', tag_id: TAG_IDS.AMONTILLADO_SHERRY, subs: [TAG_IDS.SHERRY, TAG_IDS.OLOROSO_SHERRY] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.RICH_SIMPLE_SYRUP, subs: [TAG_IDS.SIMPLE_SYRUP] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.ORANGE_JUICE },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.FRESH_BERRIES, optional: true },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.MINT, optional: true },
    ],
  },
  {
    num: 72,
    name: 'Philadelphia Fish House Punch',
    style_tags: ['Batched', 'Refreshing', 'Sour'],
    glassware: 'Punch Cup / Rocks Glass',
    ice: 'Large Clear Cube',
    instructions:
      'Combine Jamaican rum, Cognac, peach brandy, fresh lemon juice, demerara syrup (or oleo-saccharum), and chilled black tea. Stir thoroughly with ice, strain over a large ice block, and dust with freshly grated nutmeg. Scale to 8x+ for a true punch bowl.',
    creator_note:
      'Dating to 1732 at Philadelphia’s State in Schuylkill fishing club and featured in David Wondrich’s Punch—deceptively smooth and historic.',
    ingredients: [
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.JAMAICAN_RUM, subs: [TAG_IDS.AGED_RUM, TAG_IDS.RUM] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.COGNAC, subs: [TAG_IDS.BRANDY] },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.PEACH_BRANDY },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LEMON_JUICE },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.DEMERARA_SYRUP, subs: [TAG_IDS.RICH_SIMPLE_SYRUP, TAG_IDS.SIMPLE_SYRUP] },
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.BLACK_TEA },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.NUTMEG, optional: true },
    ],
  },
  {
    num: 73,
    name: 'Champagne Cocktail',
    style_tags: ['Light', 'Refreshing'],
    glassware: 'Champagne Flute',
    ice: 'None (Up)',
    instructions:
      'Place demerara syrup (or a bitters-soaked sugar cube) and aromatic bitters in the bottom of a chilled flute. Slowly top with crisp, cold Champagne and express a fresh lemon twist over the effervescence.',
    creator_note:
      'Featured in Jerry Thomas’s 1862 guide and David Wondrich’s Imbibe!—effortless elegance where bitters and sugar turn sparkling wine into a true cocktail.',
    ingredients: [
      { amount: 4.0, unit: 'oz', tag_id: TAG_IDS.CHAMPAGNE, subs: [TAG_IDS.SPARKLING_WINE, TAG_IDS.PROSECCO] },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.DEMERARA_SYRUP, subs: [TAG_IDS.SIMPLE_SYRUP] },
      { amount: 3, unit: 'dashes', tag_id: TAG_IDS.AROMATIC_BITTERS },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LEMON_TWIST, optional: true },
    ],
  },
  {
    num: 74,
    name: 'Turf Club',
    style_tags: ['Boozy'],
    glassware: 'Nick & Nora',
    ice: 'None (Up)',
    instructions:
      'Stir Old Tom (or London Dry) gin, dry vermouth, maraschino liqueur, orange bitters, and a rinse/dash of absinthe over ice for 25–30 seconds. Strain into a chilled Nick & Nora and express a lemon twist.',
    creator_note:
      'Gilded Age 1884 classic excavated by David Wondrich in Imbibe!—an aromatic, faintly anise-kissed ancestor of the Dry Martini.',
    ingredients: [
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.OLD_TOM_GIN, subs: [TAG_IDS.GIN] },
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.DRY_VERMOUTH },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.MARASCHINO_LIQUEUR },
      { amount: 2, unit: 'dashes', tag_id: TAG_IDS.ORANGE_BITTERS },
      { amount: 1, unit: 'rinse', tag_id: TAG_IDS.ABSINTHE },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LEMON_TWIST, optional: true },
    ],
  },
  {
    num: 75,
    name: 'Bamboo',
    style_tags: ['Light', 'Refreshing'],
    glassware: 'Nick & Nora',
    ice: 'None (Up)',
    instructions:
      'Stir equal parts dry sherry and dry vermouth with orange bitters and aromatic bitters over plenty of cold ice for 25 seconds. Strain into a chilled glass and express a lemon twist.',
    creator_note:
      'Created by Louis Eppinger at Yokohama’s Grand Hotel in the 1890s and praised by David Wondrich as the ultimate low-ABV aperitif cocktail.',
    ingredients: [
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.DRY_SHERRY, subs: [TAG_IDS.AMONTILLADO_SHERRY, TAG_IDS.SHERRY] },
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.DRY_VERMOUTH },
      { amount: 2, unit: 'dashes', tag_id: TAG_IDS.ORANGE_BITTERS },
      { amount: 1, unit: 'dash', tag_id: TAG_IDS.AROMATIC_BITTERS },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LEMON_TWIST, optional: true },
    ],
  },
  {
    num: 76,
    name: 'Adonis',
    style_tags: ['Light', 'Refreshing'],
    glassware: 'Nick & Nora',
    ice: 'None (Up)',
    instructions:
      'Stir equal parts dry or Amontillado sherry and sweet vermouth with orange bitters over ice for 25 seconds. Strain into a chilled Nick & Nora and express an orange peel.',
    creator_note:
      'Named for the hit 1884 Broadway burlesque at the Waldorf-Astoria and spotlighted in Imbibe!—the Manhattan’s graceful, low-proof sibling.',
    ingredients: [
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.DRY_SHERRY, subs: [TAG_IDS.AMONTILLADO_SHERRY, TAG_IDS.SHERRY] },
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.SWEET_VERMOUTH },
      { amount: 2, unit: 'dashes', tag_id: TAG_IDS.ORANGE_BITTERS },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.ORANGE_TWIST, optional: true },
    ],
  },
  {
    num: 77,
    name: 'Knickerbocker',
    style_tags: ['Sour', 'Refreshing'],
    glassware: 'Rocks Glass',
    ice: 'Crushed Ice',
    instructions:
      'Shake aged rum, dry curaçao, fresh lime juice, and raspberry syrup vigorously with ice. Strain into a rocks glass packed with crushed ice and crown with fresh berries.',
    creator_note:
      'Jerry Thomas’s 1862 tropical-meets-New-York gem from David Wondrich’s Imbibe!—an 1850s predecessor to the Mai Tai.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.AGED_RUM, subs: [TAG_IDS.RUM] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.DRY_CURACAO, subs: [TAG_IDS.ORANGE_LIQUEUR] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.RASPBERRY_SYRUP },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.FRESH_BERRIES, optional: true },
    ],
  },

  // =========================================================================
  // ESSENTIAL CANON EXPANSION — WHISKEY
  // =========================================================================
  {
    num: 78,
    name: 'Rob Roy',
    style_tags: ['Boozy'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Stir blended Scotch, sweet vermouth, and aromatic bitters in a mixing glass with ice for 25–30 seconds until velvety and well chilled. Strain into a chilled coupe and garnish with a brandied cherry.',
    creator_note:
      'Created in 1894 at the Waldorf Hotel in Manhattan to honor the Broadway operetta Rob Roy—essentially a Scotch Manhattan with warm malt depth.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.BLENDED_SCOTCH, subs: [TAG_IDS.SCOTCH] },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.SWEET_VERMOUTH },
      { amount: 2, unit: 'dashes', tag_id: TAG_IDS.AROMATIC_BITTERS },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LUXARDO_CHERRY, optional: true },
    ],
  },
  {
    num: 79,
    name: 'Blood and Sand',
    style_tags: ['Boozy', 'Refreshing'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Combine blended Scotch, cherry liqueur, sweet vermouth, and fresh orange juice in a shaker with ice. Shake briskly for 12 seconds, double-strain into a chilled coupe, and express an orange twist.',
    creator_note:
      'Named for Rudolph Valentino’s 1922 bullfighting film and immortalized in The Savoy Cocktail Book. Freshly squeezed blood orange juice shines when in season.',
    ingredients: [
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.BLENDED_SCOTCH, subs: [TAG_IDS.SCOTCH] },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.CHERRY_LIQUEUR },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.SWEET_VERMOUTH },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.ORANGE_JUICE },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.ORANGE_TWIST, optional: true },
    ],
  },
  {
    num: 80,
    name: 'Rusty Nail',
    style_tags: ['Boozy'],
    glassware: 'Rocks Glass',
    ice: 'Large Clear Cube',
    instructions:
      'Pour blended Scotch and Drambuie into a rocks glass over a large clear ice cube. Stir gently for 15–20 seconds to chill and marry the honeyed heather spices, then express a lemon twist.',
    creator_note:
      'A mid-century New York nightcap favorite—dial the Drambuie up or down to tune sweetness against smoky or malty Scotch.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.BLENDED_SCOTCH, subs: [TAG_IDS.SCOTCH] },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.DRAMBUIE },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LEMON_TWIST, optional: true },
    ],
  },
  {
    num: 81,
    name: 'Irish Coffee',
    style_tags: ['Hot', 'Dessert'],
    glassware: 'Pre-Warmed Irish Coffee Mug',
    ice: 'None (Hot)',
    instructions:
      'Warm a stemmed glass mug with hot water, then discard. Stir Irish whiskey, demerara syrup, and freshly brewed hot coffee together. Gently float lightly whipped (still pourable) cold heavy cream over the back of a spoon—sip the hot coffee through the cool cream.',
    creator_note:
      'Perfected by Joe Sheridan in Foynes and made world-famous at San Francisco’s Buena Vista Café. Never stir the cream cap into the coffee.',
    ingredients: [
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.IRISH_WHISKEY, subs: [TAG_IDS.WHISKEY] },
      { amount: 4.0, unit: 'oz', tag_id: TAG_IDS.BREWED_COFFEE },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.DEMERARA_SYRUP, subs: [TAG_IDS.RICH_SIMPLE_SYRUP, TAG_IDS.SIMPLE_SYRUP] },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.HEAVY_CREAM },
    ],
  },
  {
    num: 82,
    name: 'Revolver',
    style_tags: ['Boozy'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Stir bourbon, coffee liqueur, and orange bitters with ice in a mixing glass for 25 seconds. Strain into a chilled coupe and garnish with a flamed orange peel.',
    creator_note:
      'Created by Jon Santer in San Francisco in 2003—a sleek, spirit-forward Manhattan riff where dark roast coffee replaces sweet vermouth.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.BOURBON, subs: [TAG_IDS.HIGH_RYE_BOURBON, TAG_IDS.RYE_WHISKEY] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.COFFEE_LIQUEUR },
      { amount: 2, unit: 'dashes', tag_id: TAG_IDS.ORANGE_BITTERS },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.ORANGE_TWIST, optional: true },
    ],
  },
  {
    num: 83,
    name: 'Brown Derby',
    style_tags: ['Sour', 'Refreshing'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Combine bourbon, fresh grapefruit juice, and honey syrup in a shaker with plenty of ice. Shake hard for 12–15 seconds until frothy and cold, then double-strain into a chilled coupe.',
    creator_note:
      'Born in 1930s Hollywood at the Vendôme Club and named after the iconic hat-shaped Brown Derby diner. Ruby grapefruit and floral honey make bourbon sing.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.BOURBON },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.GRAPEFRUIT_JUICE },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.HONEY_SYRUP },
    ],
  },
  {
    num: 84,
    name: 'Lion’s Tail',
    style_tags: ['Sour', 'Boozy'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Shake bourbon, allspice dram, fresh lime juice, simple syrup, and aromatic bitters vigorously with ice for 12 seconds. Double-strain into a chilled coupe.',
    creator_note:
      'First printed in the 1937 Café Royal Cocktail Book—a striking Prohibition-era whiskey sour lifted by Jamaican pimento (allspice) warmth and fresh lime.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.BOURBON, subs: [TAG_IDS.RYE_WHISKEY] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.ALLSPICE_DRAM },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.SIMPLE_SYRUP, subs: [TAG_IDS.RICH_SIMPLE_SYRUP, TAG_IDS.DEMERARA_SYRUP] },
      { amount: 2, unit: 'dashes', tag_id: TAG_IDS.AROMATIC_BITTERS },
    ],
  },
  {
    num: 85,
    name: 'Whiskey Highball',
    style_tags: ['Highball', 'Refreshing', 'Light'],
    glassware: 'Highball Glass',
    ice: 'Spear / Standard Cubes',
    instructions:
      'Chill a tall highball glass and fill it completely with clear ice. Pour in cold whisky, stir briefly to chill, then tilt the glass and slowly pour very cold club soda down the side. Give one single gentle upward lift with a barspoon and express a lemon twist.',
    creator_note:
      'Elevated to an art form in Japanese cocktail bars—ice-cold glass, razor-sharp carbonation, and minimal agitation preserve every bubble.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.JAPANESE_WHISKY, subs: [TAG_IDS.BLENDED_SCOTCH, TAG_IDS.BOURBON, TAG_IDS.WHISKEY] },
      { amount: 4.0, unit: 'oz', tag_id: TAG_IDS.CLUB_SODA },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LEMON_TWIST, optional: true },
    ],
  },

  // =========================================================================
  // ESSENTIAL CANON EXPANSION — GIN
  // =========================================================================
  {
    num: 86,
    name: 'Gin & Tonic',
    style_tags: ['Highball', 'Refreshing', 'Bitter', 'Light'],
    glassware: 'Highball Glass',
    ice: 'Standard Cubes',
    instructions:
      'Fill a chilled highball glass to the brim with large ice cubes. Pour London dry gin over the ice, top with cold crisp tonic water, give one gentle lift, and garnish with a fresh lime wheel or wedge.',
    creator_note:
      'Simple perfection when the tonic is freshly opened and fridge-cold. A 1:2 gin-to-tonic ratio keeps botanicals bright and quinine crisp.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.LONDON_DRY_GIN, subs: [TAG_IDS.GIN] },
      { amount: 4.0, unit: 'oz', tag_id: TAG_IDS.TONIC_WATER },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LIME_WHEEL, optional: true },
    ],
  },
  {
    num: 87,
    name: 'Gin Fizz',
    style_tags: ['Highball', 'Sour', 'Refreshing'],
    glassware: 'Collins Glass',
    ice: 'None (Served Up with Soda)',
    instructions:
      'Combine gin, fresh lemon juice, simple syrup, and optional egg white (for a Silver Fizz) in a shaker. Dry shake 10 seconds if using egg white, then shake hard with ice for 12 seconds. Strain into an un-iced chilled Collins glass and top with cold club soda.',
    creator_note:
      'Unlike a Tom Collins, a true 19th-century Fizz is shaken, strained neat without ice, and topped with crisp soda so it drinks fast and effervescent.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.LONDON_DRY_GIN, subs: [TAG_IDS.OLD_TOM_GIN, TAG_IDS.GIN] },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.LEMON_JUICE },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.SIMPLE_SYRUP, subs: [TAG_IDS.RICH_SIMPLE_SYRUP] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.EGG_WHITE, optional: true },
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.CLUB_SODA },
    ],
  },
  {
    num: 88,
    name: 'Ramos Gin Fizz',
    style_tags: ['Sour', 'Dessert', 'Refreshing'],
    glassware: 'Collins Glass',
    ice: 'None (Soufflé Foam)',
    instructions:
      'Add gin, lemon juice, lime juice, simple syrup, heavy cream, egg white, and orange flower water to a shaker. Dry shake vigorously for 20–30 seconds, add ice and shake hard for 1–2 minutes until silky and deeply emulsified. Strain into a chilled Collins glass, rest 1 minute, then slowly pour cold club soda down the center to lift the meringue collar above the rim.',
    creator_note:
      'Henry C. Ramos’s 1888 New Orleans masterpiece—drinks like an airy orange-blossom creamsicle cloud.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.OLD_TOM_GIN, subs: [TAG_IDS.LONDON_DRY_GIN, TAG_IDS.GIN] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.LEMON_JUICE },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.SIMPLE_SYRUP, subs: [TAG_IDS.RICH_SIMPLE_SYRUP] },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.HEAVY_CREAM },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.EGG_WHITE },
      { amount: 3, unit: 'drops', tag_id: TAG_IDS.ORANGE_FLOWER_WATER },
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.CLUB_SODA },
    ],
  },
  {
    num: 89,
    name: 'Southside',
    style_tags: ['Sour', 'Refreshing'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Combine gin, fresh lime juice, simple syrup, and fresh mint leaves in a shaker tin. Add plenty of ice and shake vigorously for 12 seconds—the ice naturally bruises the mint. Double-strain into a chilled coupe and float a crisp mint leaf.',
    creator_note:
      'Think of it as a shaken gin Mojito served up—or a mint-lifted Gimlet. Legend ties it to New York’s 21 Club and Chicago’s South Side.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.LONDON_DRY_GIN, subs: [TAG_IDS.GIN] },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.SIMPLE_SYRUP, subs: [TAG_IDS.RICH_SIMPLE_SYRUP] },
      { amount: 8, unit: 'leaves', tag_id: TAG_IDS.MINT },
    ],
  },
  {
    num: 90,
    name: 'White Lady',
    style_tags: ['Sour', 'Refreshing'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Combine gin, Cointreau, fresh lemon juice, simple syrup, and optional egg white in a shaker. Dry shake 10 seconds if using egg white, then shake hard with ice for 12 seconds. Double-strain into a chilled coupe and express a lemon twist.',
    creator_note:
      'Harry MacElhone’s 1920s Paris creation at Harry’s New York Bar—effectively a gin Sidecar with silky citrus snap.',
    ingredients: [
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.LONDON_DRY_GIN, subs: [TAG_IDS.GIN] },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.COINTREAU, subs: [TAG_IDS.DRY_CURACAO, TAG_IDS.ORANGE_LIQUEUR] },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LEMON_JUICE },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.SIMPLE_SYRUP, subs: [TAG_IDS.RICH_SIMPLE_SYRUP] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.EGG_WHITE, optional: true },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LEMON_TWIST, optional: true },
    ],
  },
  {
    num: 91,
    name: 'Saturn',
    style_tags: ['Sour', 'Refreshing'],
    glassware: 'Double Rocks',
    ice: 'Crushed / Pebble Ice',
    instructions:
      'Combine gin, fresh lemon juice, passion fruit syrup, orgeat, and falernum in a shaker with crushed ice (or flash-blend briefly). Whip-shake for 10 seconds and dump unstrained into a double rocks glass, topping with fresh crushed ice.',
    creator_note:
      'Popo Galsini’s 1967 IBA championship winner—one of the all-time great gin-based tiki cocktails, bright with passion fruit, almond, and warm clove.',
    ingredients: [
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.LONDON_DRY_GIN, subs: [TAG_IDS.GIN] },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LEMON_JUICE },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.PASSION_FRUIT_SYRUP },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.ORGEAT },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.FALERNUM },
    ],
  },
  {
    num: 92,
    name: 'Bijou',
    style_tags: ['Boozy'],
    glassware: 'Nick & Nora',
    ice: 'None (Up)',
    instructions:
      'Stir London dry gin, sweet vermouth, Green Chartreuse, and orange bitters over ice for 25–30 seconds until crystalline and deeply chilled. Strain into a chilled Nick & Nora and garnish with a cherry or lemon twist.',
    creator_note:
      'Harry Johnson’s 1890s “jewel” cocktail—diamond (gin), emerald (Chartreuse), and ruby (sweet vermouth)—modernized slightly from equal parts so the gin stays crisp.',
    ingredients: [
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.LONDON_DRY_GIN, subs: [TAG_IDS.PLYMOUTH_GIN, TAG_IDS.GIN] },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.SWEET_VERMOUTH },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.GREEN_CHARTREUSE },
      { amount: 2, unit: 'dashes', tag_id: TAG_IDS.ORANGE_BITTERS },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LUXARDO_CHERRY, optional: true },
    ],
  },
  {
    num: 93,
    name: 'Singapore Sling',
    style_tags: ['Highball', 'Refreshing', 'Sour'],
    glassware: 'Collins Glass',
    ice: 'Standard Cubes',
    instructions:
      'Combine gin, cherry liqueur, Cointreau, Bénédictine, pineapple juice, fresh lime juice, grenadine, and aromatic bitters in a shaker with ice. Shake briskly for 12 seconds until frothy, strain into an ice-filled Collins glass, and garnish with a cherry.',
    creator_note:
      'Raffles Hotel’s famed early-1900s house spec—complex herbal Bénédictine and tart cherry Heering keep the tropical pineapple balanced.',
    ingredients: [
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.LONDON_DRY_GIN, subs: [TAG_IDS.GIN] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.CHERRY_LIQUEUR },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.COINTREAU, subs: [TAG_IDS.DRY_CURACAO, TAG_IDS.ORANGE_LIQUEUR] },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.BENEDICTINE },
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.PINEAPPLE_JUICE },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.GRENADINE },
      { amount: 1, unit: 'dash', tag_id: TAG_IDS.AROMATIC_BITTERS },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LUXARDO_CHERRY, optional: true },
    ],
  },
  {
    num: 94,
    name: 'Gin Basil Smash',
    style_tags: ['Sour', 'Refreshing'],
    glassware: 'Rocks Glass',
    ice: 'Large Clear Cube',
    instructions:
      'Muddle a generous handful of fresh sweet basil leaves firmly with fresh lemon juice and simple syrup in a shaker tin. Add gin and plenty of ice, shake hard for 12 seconds to draw out vivid emerald color, and double-strain over fresh ice in a rocks glass.',
    creator_note:
      'Invented by Jörg Meyer at Le Lion in Hamburg in 2008—vibrant, garden-green, and irresistibly aromatic.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.LONDON_DRY_GIN, subs: [TAG_IDS.GIN] },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LEMON_JUICE },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.SIMPLE_SYRUP, subs: [TAG_IDS.RICH_SIMPLE_SYRUP] },
      { amount: 10, unit: 'leaves', tag_id: TAG_IDS.BASIL },
    ],
  },

  // =========================================================================
  // ESSENTIAL CANON EXPANSION — RUM & CANE SPIRITS
  // =========================================================================
  {
    num: 95,
    name: 'Piña Colada',
    style_tags: ['Dessert', 'Refreshing'],
    glassware: 'Goblet / Hurricane',
    ice: 'Crushed / Blended Ice',
    instructions:
      'Combine white or lightly aged rum, cream of coconut, pineapple juice, and a squeeze of fresh lime juice with crushed ice in a shaker (or blend briefly with 1 cup crushed ice until slushy). Pour into a chilled goblet and garnish with a cherry or pineapple frond.',
    creator_note:
      'San Juan’s national drink—adding ½ oz of fresh lime juice keeps the lush coconut and pineapple bright rather than cloying.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.WHITE_RUM, subs: [TAG_IDS.AGED_RUM, TAG_IDS.RUM] },
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.CREAM_OF_COCONUT },
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.PINEAPPLE_JUICE },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LUXARDO_CHERRY, optional: true },
    ],
  },
  {
    num: 96,
    name: 'Cuba Libre',
    style_tags: ['Highball', 'Refreshing'],
    glassware: 'Highball Glass',
    ice: 'Standard Cubes',
    instructions:
      'Fill a highball glass with ice. Squeeze fresh lime juice over the ice, add rum, top with cold cola, stir gently once, and garnish with a lime wheel.',
    creator_note:
      'Fresh lime juice is what separates a true Cuba Libre from a plain Rum & Coke—it cuts the cola’s sweetness and wakes up the rum.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.WHITE_RUM, subs: [TAG_IDS.AGED_RUM, TAG_IDS.RUM] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE },
      { amount: 4.0, unit: 'oz', tag_id: TAG_IDS.COLA },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LIME_WHEEL, optional: true },
    ],
  },
  {
    num: 97,
    name: 'Zombie',
    style_tags: ['Boozy', 'Sour', 'Refreshing'],
    glassware: 'Tiki Mug / Collins',
    ice: 'Crushed / Pebble Ice',
    instructions:
      'Combine Jamaican rum, aged rum, overproof rum, lime juice, grapefruit juice, cinnamon syrup, falernum, grenadine, aromatic bitters, and absinthe with crushed ice in a tin. Whip-shake hard (or flash-blend 5 seconds), pour unstrained into a tall tiki mug or Collins glass, top with crushed ice, and crown with a mint bouquet.',
    creator_note:
      'Don the Beachcomber’s legendary 1934 three-rum powerhouse (limit two per guest!). Donn’s Mix is grapefruit juice + cinnamon syrup.',
    ingredients: [
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.JAMAICAN_RUM, subs: [TAG_IDS.AGED_RUM] },
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.AGED_RUM, subs: [TAG_IDS.DEMERARA_RUM, TAG_IDS.RUM] },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.OVERPROOF_RUM },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.GRAPEFRUIT_JUICE },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.CINNAMON_SYRUP },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.FALERNUM },
      { amount: 0.125, unit: 'oz', tag_id: TAG_IDS.GRENADINE },
      { amount: 2, unit: 'dashes', tag_id: TAG_IDS.AROMATIC_BITTERS },
      { amount: 6, unit: 'drops', tag_id: TAG_IDS.ABSINTHE },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.MINT, optional: true },
    ],
  },
  {
    num: 98,
    name: 'Hurricane',
    style_tags: ['Sour', 'Refreshing'],
    glassware: 'Goblet / Hurricane',
    ice: 'Crushed / Standard Cubes',
    instructions:
      'Shake dark or Jamaican rum, fresh lemon juice, and passion fruit syrup vigorously with ice for 12 seconds. Strain into a chilled goblet or hurricane glass filled with fresh ice and garnish with an orange twist and cherry.',
    creator_note:
      'Pat O’Brien’s 1940s New Orleans classic restored to its real three-ingredient glory—no neon-red mix, just bold rum, tart lemon, and lush passion fruit.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.DARK_RUM, subs: [TAG_IDS.JAMAICAN_RUM, TAG_IDS.AGED_RUM] },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.LEMON_JUICE },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.PASSION_FRUIT_SYRUP },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.ORANGE_TWIST, optional: true },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LUXARDO_CHERRY, optional: true },
    ],
  },
  {
    num: 99,
    name: 'Caipirinha',
    style_tags: ['Sour', 'Refreshing'],
    glassware: 'Rocks Glass',
    ice: 'Crushed / Standard Cubes',
    instructions:
      'Muddle half a lime cut into wedges with rich simple syrup (or 2 tsp superfine sugar) in a rocks glass to release both juice and aromatic peel oils. Pour in cachaça, fill with cracked ice, and stir briskly from the bottom up.',
    creator_note:
      'Brazil’s national cocktail—unaged sugarcane cachaça brings grassy, tropical snap that pairs effortlessly with bright muddled lime.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.CACHACA },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.RICH_SIMPLE_SYRUP, subs: [TAG_IDS.CANE_SYRUP, TAG_IDS.SIMPLE_SYRUP] },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LIME_WHEEL, optional: true },
    ],
  },
  {
    num: 100,
    name: 'Ti’ Punch',
    style_tags: ['Boozy', 'Refreshing'],
    glassware: 'Rocks Glass',
    ice: 'None (Neat or 1 Cube)',
    instructions:
      'Squeeze a coin-sized lime disc (peel with a touch of flesh) into a small rocks glass and drop it in. Add cane syrup, stir briefly with a swizzle stick or spoon, pour in rhum agricole, and stir again. Traditionally served neat at room temperature or with a single ice cube.',
    creator_note:
      'The daily ritual of Martinique and Guadeloupe—“chacun prépare sa propre mort” (each prepares their own). Fresh-pressed cane-juice rhum agricole is essential.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.RHUM_AGRICOLE },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.CANE_SYRUP, subs: [TAG_IDS.RICH_SIMPLE_SYRUP, TAG_IDS.DEMERARA_SYRUP, TAG_IDS.SIMPLE_SYRUP] },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE },
    ],
  },
  {
    num: 101,
    name: 'Planter’s Punch',
    style_tags: ['Sour', 'Refreshing', 'Boozy'],
    glassware: 'Collins Glass',
    ice: 'Crushed / Pebble Ice',
    instructions:
      'Combine Jamaican rum, fresh lime juice, demerara syrup, allspice dram, and aromatic bitters in a shaker with ice. Shake hard for 10 seconds, strain into a Collins glass packed with crushed ice, and garnish with a generous mint sprig.',
    creator_note:
      'Guided by the old Caribbean rhyme—“one of sour, two of sweet, three of strong, four of weak”—this Smuggler’s Cove-inspired spec balances funky Jamaican rum with pimento spice.',
    ingredients: [
      { amount: 3.0, unit: 'oz', tag_id: TAG_IDS.JAMAICAN_RUM, subs: [TAG_IDS.DARK_RUM, TAG_IDS.AGED_RUM] },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.DEMERARA_SYRUP, subs: [TAG_IDS.RICH_SIMPLE_SYRUP, TAG_IDS.SIMPLE_SYRUP] },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.ALLSPICE_DRAM },
      { amount: 2, unit: 'dashes', tag_id: TAG_IDS.AROMATIC_BITTERS },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.MINT, optional: true },
    ],
  },
  {
    num: 102,
    name: 'El Presidente',
    style_tags: ['Boozy'],
    glassware: 'Nick & Nora',
    ice: 'None (Up)',
    instructions:
      'Stir lightly aged or white rum, blanc vermouth, dry curaçao, and a barspoon of real pomegranate grenadine over ice for 25 seconds. Strain into a chilled Nick & Nora and express an orange peel.',
    creator_note:
      'Havana’s glamorous 1920s aristocrat—floral blanc vermouth (like Dolin Blanc or Comoz) gives it the authentic golden-pink elegance.',
    ingredients: [
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.WHITE_RUM, subs: [TAG_IDS.AGED_RUM, TAG_IDS.RUM] },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.BLANC_VERMOUTH, subs: [TAG_IDS.DRY_VERMOUTH] },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.DRY_CURACAO, subs: [TAG_IDS.ORANGE_LIQUEUR] },
      { amount: 0.125, unit: 'oz', tag_id: TAG_IDS.GRENADINE },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.ORANGE_TWIST, optional: true },
    ],
  },
  {
    num: 103,
    name: 'Corn ’n’ Oil',
    style_tags: ['Boozy', 'Refreshing'],
    glassware: 'Rocks Glass',
    ice: 'Crushed / Standard Cubes',
    instructions:
      'Pour falernum and optional fresh lime juice into a rocks glass packed with crushed ice. Float rich dark or aged Barbados rum over the top, dash generously with aromatic bitters, stir gently before sipping, and garnish with a lime wheel.',
    creator_note:
      'A quintessential Barbadian rum-shop classic—clove-spiced falernum and dark molasses-aged rum swirl together like its namesake.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.DARK_RUM, subs: [TAG_IDS.AGED_RUM, TAG_IDS.DEMERARA_RUM] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.FALERNUM },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE, optional: true },
      { amount: 3, unit: 'dashes', tag_id: TAG_IDS.AROMATIC_BITTERS },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LIME_WHEEL, optional: true },
    ],
  },
  {
    num: 104,
    name: 'Hotel Nacional Special',
    style_tags: ['Sour', 'Refreshing'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Combine white or lightly aged Cuban-style rum, apricot liqueur, fresh pineapple juice, fresh lime juice, and simple syrup in a shaker with ice. Shake hard for 12–15 seconds until frothy and double-strain into a chilled coupe.',
    creator_note:
      'Created in 1930s Havana at the iconic Hotel Nacional—silky pineapple foam meets orchard-ripe apricot and crisp lime.',
    ingredients: [
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.WHITE_RUM, subs: [TAG_IDS.AGED_RUM, TAG_IDS.RUM] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.APRICOT_LIQUEUR },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.PINEAPPLE_JUICE },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.SIMPLE_SYRUP, subs: [TAG_IDS.RICH_SIMPLE_SYRUP] },
    ],
  },
  {
    num: 105,
    name: 'Queen’s Park Swizzle',
    style_tags: ['Sour', 'Refreshing'],
    glassware: 'Collins Glass',
    ice: 'Crushed / Pebble Ice',
    instructions:
      'Gently press fresh mint leaves with demerara syrup and fresh lime juice in the bottom of a Collins glass. Add Demerara rum, pack tightly with crushed ice, and swizzle rapidly until the outside of the glass frosts. Top with more crushed ice, float 4–6 dashes of aromatic bitters on top, and garnish with a mint sprig.',
    creator_note:
      'Trinidad’s grand 1920s swizzle from the Queen’s Park Hotel—often called the Mojito’s richer, spice-crowned big sibling.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.DEMERARA_RUM, subs: [TAG_IDS.DARK_RUM, TAG_IDS.AGED_RUM] },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.DEMERARA_SYRUP, subs: [TAG_IDS.RICH_SIMPLE_SYRUP, TAG_IDS.SIMPLE_SYRUP] },
      { amount: 8, unit: 'leaves', tag_id: TAG_IDS.MINT },
      { amount: 4, unit: 'dashes', tag_id: TAG_IDS.AROMATIC_BITTERS },
    ],
  },
  {
    num: 106,
    name: 'Navy Grog',
    style_tags: ['Boozy', 'Sour', 'Refreshing'],
    glassware: 'Double Rocks / Tiki Mug',
    ice: 'Crushed / Ice Cone',
    instructions:
      'Combine Jamaican rum, Demerara rum, white rum, fresh lime juice, grapefruit juice, honey syrup, and allspice dram in a shaker with ice. Shake hard (or flash-blend with crushed ice) and strain into a double rocks glass packed with crushed ice. Garnish with a mint sprig.',
    creator_note:
      'Don the Beachcomber’s 1941 three-rum salute to the Royal Navy—layered rum complexity lifted by tart grapefruit, floral honey, and pimento.',
    ingredients: [
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.JAMAICAN_RUM, subs: [TAG_IDS.AGED_RUM] },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.DEMERARA_RUM, subs: [TAG_IDS.DARK_RUM] },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.WHITE_RUM, subs: [TAG_IDS.RUM] },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.GRAPEFRUIT_JUICE },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.HONEY_SYRUP },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.ALLSPICE_DRAM, optional: true },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.MINT, optional: true },
    ],
  },

  // =========================================================================
  // ESSENTIAL CANON EXPANSION — AGAVE (TEQUILA & MEZCAL)
  // =========================================================================
  {
    num: 107,
    name: 'Tequila Sunrise',
    style_tags: ['Highball', 'Refreshing', 'Light'],
    glassware: 'Highball Glass',
    ice: 'Standard Cubes',
    instructions:
      'Fill a highball glass with ice, pour in blanco tequila and freshly squeezed orange juice, and stir to chill. Slowly pour grenadine down the inside edge of the glass so it sinks and blooms upward into a crimson-to-gold gradient. Garnish with a cherry and orange twist.',
    creator_note:
      'Reborn in the 1970s at Sausalito’s Trident bar—freshly squeezed orange juice and real pomegranate grenadine transform it from diner nostalgia into a genuine treat.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.BLANCO_TEQUILA, subs: [TAG_IDS.TEQUILA] },
      { amount: 4.0, unit: 'oz', tag_id: TAG_IDS.ORANGE_JUICE },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.GRENADINE },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.ORANGE_TWIST, optional: true },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LUXARDO_CHERRY, optional: true },
    ],
  },
  {
    num: 108,
    name: 'Ranch Water',
    style_tags: ['Highball', 'Refreshing', 'Light'],
    glassware: 'Highball Glass',
    ice: 'Standard Cubes',
    instructions:
      'Fill a tall highball glass with ice. Pour in blanco tequila and freshly squeezed lime juice, then top with ice-cold sparkling mineral water (Topo Chico is the West Texas standard). Give one brief lift and garnish with a lime wheel.',
    creator_note:
      'West Texas’s bone-dry desert cooler—zero added sugar, maximum mineral fizz, and bright agave character.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.BLANCO_TEQUILA, subs: [TAG_IDS.REPOSADO_TEQUILA, TAG_IDS.TEQUILA] },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE },
      { amount: 4.0, unit: 'oz', tag_id: TAG_IDS.CLUB_SODA },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LIME_WHEEL, optional: true },
    ],
  },
  {
    num: 109,
    name: 'El Diablo',
    style_tags: ['Highball', 'Refreshing'],
    glassware: 'Collins Glass',
    ice: 'Standard Cubes',
    instructions:
      'Shake reposado tequila, crème de cassis, and fresh lime juice briefly with ice (or build directly over ice in a Collins glass). Strain over fresh ice, top with spicy ginger beer, and garnish with a lime wheel.',
    creator_note:
      'Trader Vic’s 1946 tequila-and-blackcurrant buck—deep berry richness collides with earthy agave and fiery ginger.',
    ingredients: [
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.REPOSADO_TEQUILA, subs: [TAG_IDS.BLANCO_TEQUILA, TAG_IDS.TEQUILA] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.CREME_DE_CASSIS },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE },
      { amount: 3.0, unit: 'oz', tag_id: TAG_IDS.GINGER_BEER },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LIME_WHEEL, optional: true },
    ],
  },
  {
    num: 110,
    name: 'Mexican Firing Squad',
    style_tags: ['Sour', 'Refreshing'],
    glassware: 'Rocks Glass',
    ice: 'Standard Cubes',
    instructions:
      'Combine blanco tequila, fresh lime juice, real pomegranate grenadine, and a bold hand of aromatic bitters in a shaker with ice. Shake briskly for 12 seconds, strain over fresh ice in a rocks glass, and garnish with a lime wheel.',
    creator_note:
      'Recorded by Charles H. Baker Jr. in 1937 at Mexico City’s La Cucaracha bar—tart pomegranate and clove-heavy Angostura make this a cousin of the Margarita.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.BLANCO_TEQUILA, subs: [TAG_IDS.REPOSADO_TEQUILA, TAG_IDS.TEQUILA] },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.GRENADINE },
      { amount: 4, unit: 'dashes', tag_id: TAG_IDS.AROMATIC_BITTERS },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LIME_WHEEL, optional: true },
    ],
  },
  {
    num: 111,
    name: 'Rosita',
    style_tags: ['Boozy', 'Bitter'],
    glassware: 'Rocks Glass',
    ice: 'Large Clear Cube',
    instructions:
      'Stir reposado tequila, sweet vermouth, dry vermouth, Campari, and a dash of aromatic bitters in a mixing glass with ice for 25 seconds. Strain over a large ice cube and express a lemon twist.',
    creator_note:
      'A split-vermouth agave Negroni first published in Gary Regan’s The Joy of Mixology—the dry vermouth keeps the bitter Campari crisp against oak-kissed tequila.',
    ingredients: [
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.REPOSADO_TEQUILA, subs: [TAG_IDS.BLANCO_TEQUILA, TAG_IDS.TEQUILA] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.SWEET_VERMOUTH },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.DRY_VERMOUTH },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.CAMPARI },
      { amount: 1, unit: 'dash', tag_id: TAG_IDS.AROMATIC_BITTERS },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LEMON_TWIST, optional: true },
    ],
  },

  // =========================================================================
  // ESSENTIAL CANON EXPANSION — BRANDY & COGNAC
  // =========================================================================
  {
    num: 112,
    name: 'Brandy Alexander',
    style_tags: ['Dessert'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Combine Cognac, dark crème de cacao, and heavy cream in a shaker with plenty of ice. Shake vigorously for 15 seconds until frothy and silky cold, strain into a chilled coupe, and dust with freshly grated nutmeg.',
    creator_note:
      'Evolved from the earlier gin Alexander in the 1920s—velvety dark chocolate, warm grape brandy, and fresh nutmeg make it the archetypal after-dinner drink.',
    ingredients: [
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.COGNAC, subs: [TAG_IDS.BRANDY] },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.CREME_DE_CACAO },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.HEAVY_CREAM },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.NUTMEG, optional: true },
    ],
  },
  {
    num: 113,
    name: 'Stinger',
    style_tags: ['Boozy', 'Dessert'],
    glassware: 'Rocks Glass',
    ice: 'Crushed Ice',
    instructions:
      'Combine Cognac and white crème de menthe in a shaker with ice. Shake briskly for 10 seconds (or stir for a silkier texture) and strain over finely crushed ice in a rocks glass. Garnish with a fresh mint sprig.',
    creator_note:
      'A glittering Gilded Age New York digestif—cool peppermint lifts rich oak-aged Cognac into a crisp nightcap.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.COGNAC, subs: [TAG_IDS.BRANDY] },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.CREME_DE_MENTHE },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.MINT, optional: true },
    ],
  },
  {
    num: 114,
    name: 'Between the Sheets',
    style_tags: ['Sour', 'Boozy'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Combine Cognac, white rum, Cointreau, and fresh lemon juice in a shaker with ice. Shake hard for 12 seconds, double-strain into a chilled coupe, and express a lemon twist.',
    creator_note:
      'Credited to Harry MacElhone in 1930s Paris—a punchier, rum-split variation on the Sidecar that stays dry and luminous.',
    ingredients: [
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.COGNAC, subs: [TAG_IDS.BRANDY] },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.WHITE_RUM, subs: [TAG_IDS.AGED_RUM] },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.COINTREAU, subs: [TAG_IDS.DRY_CURACAO, TAG_IDS.ORANGE_LIQUEUR] },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LEMON_JUICE },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LEMON_TWIST, optional: true },
    ],
  },
  {
    num: 115,
    name: 'Champs-Élysées',
    style_tags: ['Sour', 'Boozy'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Combine Cognac, Green Chartreuse, fresh lemon juice, simple syrup, and aromatic bitters in a shaker with ice. Shake vigorously for 12–15 seconds, double-strain into a chilled coupe, and garnish with a lemon twist.',
    creator_note:
      'A 1920s Parisian Sidecar cousin from The Savoy Cocktail Book—alpine Green Chartreuse replaces triple sec for a wildly aromatic finish.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.COGNAC, subs: [TAG_IDS.BRANDY] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.GREEN_CHARTREUSE },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LEMON_JUICE },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.SIMPLE_SYRUP, subs: [TAG_IDS.RICH_SIMPLE_SYRUP] },
      { amount: 2, unit: 'dashes', tag_id: TAG_IDS.AROMATIC_BITTERS },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LEMON_TWIST, optional: true },
    ],
  },

  // =========================================================================
  // ESSENTIAL CANON EXPANSION — VODKA
  // =========================================================================
  {
    num: 116,
    name: 'Cosmopolitan',
    style_tags: ['Sour', 'Refreshing'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Combine vodka (citrus vodka if on hand), Cointreau, cranberry juice, and fresh lime juice in a shaker with ice. Shake hard for 12 seconds until ice-cold, double-strain into a chilled coupe, and express a flamed or fresh orange twist.',
    creator_note:
      'Toby Cecchini’s 1988 Odeon spec rescued the Cosmo—just enough cranberry to blush it coral-pink while staying crisp and tart.',
    ingredients: [
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.VODKA },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.COINTREAU, subs: [TAG_IDS.ORANGE_LIQUEUR] },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.CRANBERRY_JUICE },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.ORANGE_TWIST, optional: true },
    ],
  },
  {
    num: 117,
    name: 'Bloody Mary',
    style_tags: ['Highball', 'Refreshing'],
    glassware: 'Collins Glass',
    ice: 'Standard Cubes',
    instructions:
      'Combine vodka, tomato juice, fresh lemon juice, Worcestershire sauce, hot sauce, optional prepared horseradish, plus a pinch of celery salt and cracked black pepper in a shaker with ice. Roll gently back and forth between tins 4–5 times (don’t foam it), strain into an ice-filled Collins glass, and garnish with olives and a lime wheel.',
    creator_note:
      'Rolling instead of hard-shaking keeps the tomato body lush and velvety without aerating it.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.VODKA },
      { amount: 4.0, unit: 'oz', tag_id: TAG_IDS.TOMATO_JUICE },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.LEMON_JUICE },
      { amount: 4, unit: 'dashes', tag_id: TAG_IDS.WORCESTERSHIRE_SAUCE },
      { amount: 3, unit: 'dashes', tag_id: TAG_IDS.HOT_SAUCE },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.HORSERADISH, optional: true },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.COCKTAIL_OLIVE, optional: true },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LIME_WHEEL, optional: true },
    ],
  },
  {
    num: 118,
    name: 'White Russian',
    style_tags: ['Dessert', 'Boozy'],
    glassware: 'Rocks Glass',
    ice: 'Large Clear Cube',
    instructions:
      'Pour vodka and coffee liqueur into a rocks glass over fresh ice and stir to chill. Slowly float heavy cream over the back of a barspoon to create a marbled swirl (or lightly whip the cream first for a velvety cap).',
    creator_note:
      'A creamy 1960s evolution of the Black Russian, forever immortalized by The Dude. Using a bold, less-syrupy coffee liqueur keeps it balanced.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.VODKA },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.COFFEE_LIQUEUR },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.HEAVY_CREAM },
    ],
  },
  {
    num: 119,
    name: 'Pornstar Martini',
    style_tags: ['Sour', 'Dessert', 'Refreshing'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up + Bubbles Sidecar)',
    instructions:
      'Combine vodka, passion fruit liqueur, passion fruit syrup, fresh lime juice, and vanilla syrup in a shaker with ice. Shake hard for 15 seconds until richly frothy, double-strain into a chilled coupe, and serve alongside a chilled 2 oz sidecar of Prosecco or Champagne.',
    creator_note:
      'Douglas Ankrah’s 2002 London modern classic—sip the sparkling wine between sips of the tart passion-fruit cocktail, or pour it straight in.',
    ingredients: [
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.VODKA },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.PASSION_FRUIT_LIQUEUR },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.PASSION_FRUIT_SYRUP },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.VANILLA_SYRUP, subs: [TAG_IDS.SIMPLE_SYRUP] },
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.PROSECCO, subs: [TAG_IDS.SPARKLING_WINE, TAG_IDS.CHAMPAGNE] },
    ],
  },
  {
    num: 120,
    name: 'Lemon Drop',
    style_tags: ['Sour', 'Refreshing'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Optional: rim half a chilled coupe with superfine sugar. Combine vodka, Cointreau, fresh lemon juice, and simple syrup in a shaker with ice. Shake vigorously for 12–15 seconds, double-strain into the chilled coupe, and express a lemon twist.',
    creator_note:
      'Invented by Norman Jay Hobday at Henry Africa’s in 1970s San Francisco—done properly with fresh lemon and dry orange liqueur, it’s simply a crisp vodka Sidecar.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.VODKA },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.COINTREAU, subs: [TAG_IDS.ORANGE_LIQUEUR] },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LEMON_JUICE },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.SIMPLE_SYRUP, subs: [TAG_IDS.RICH_SIMPLE_SYRUP] },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LEMON_TWIST, optional: true },
    ],
  },

  // =========================================================================
  // ESSENTIAL CANON EXPANSION — APERITIVO, SPARKLING & OTHER
  // =========================================================================
  {
    num: 121,
    name: 'Americano',
    style_tags: ['Highball', 'Bitter', 'Light', 'Refreshing'],
    glassware: 'Highball Glass',
    ice: 'Standard Cubes',
    instructions:
      'Fill a highball glass with ice. Pour in equal parts Campari and sweet vermouth, top with crisp cold club soda, give one gentle lift, and express an orange twist.',
    creator_note:
      'First served at Gaspare Campari’s Milan café in the 1860s as the Milano-Torino with soda—the low-ABV forefather of the Negroni.',
    ingredients: [
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.CAMPARI },
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.SWEET_VERMOUTH },
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.CLUB_SODA },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.ORANGE_TWIST, optional: true },
    ],
  },
  {
    num: 122,
    name: 'Bellini',
    style_tags: ['Light', 'Refreshing'],
    glassware: 'Champagne Flute',
    ice: 'None (Chilled)',
    instructions:
      'Spoon chilled white peach purée into the bottom of a cold Champagne flute. Slowly top with well-chilled Prosecco, pausing to let the foam settle, and give one gentle turn with a barspoon.',
    creator_note:
      'Giuseppe Cipriani’s 1948 Venice original at Harry’s Bar, named for Renaissance painter Giovanni Bellini’s warm rosy palette.',
    ingredients: [
      { amount: 4.0, unit: 'oz', tag_id: TAG_IDS.PROSECCO, subs: [TAG_IDS.SPARKLING_WINE, TAG_IDS.CHAMPAGNE] },
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.PEACH_PUREE },
    ],
  },
  {
    num: 123,
    name: 'Mimosa',
    style_tags: ['Light', 'Refreshing'],
    glassware: 'Champagne Flute',
    ice: 'None (Chilled)',
    instructions:
      'Pour well-chilled dry Champagne or sparkling wine halfway up a cold flute, then gently top with freshly squeezed, strained cold orange juice. No stirring needed.',
    creator_note:
      'Created at the Ritz Paris in 1925—dry brut bubbles and freshly squeezed chilled orange juice keep it lively rather than syrupy.',
    ingredients: [
      { amount: 3.0, unit: 'oz', tag_id: TAG_IDS.CHAMPAGNE, subs: [TAG_IDS.SPARKLING_WINE, TAG_IDS.PROSECCO] },
      { amount: 3.0, unit: 'oz', tag_id: TAG_IDS.ORANGE_JUICE },
    ],
  },
  {
    num: 124,
    name: 'Kir Royale',
    style_tags: ['Light', 'Refreshing'],
    glassware: 'Champagne Flute',
    ice: 'None (Chilled)',
    instructions:
      'Pour chilled crème de cassis into the bottom of a cold Champagne flute. Slowly top with dry Champagne so the blackcurrant liqueur naturally blooms upward, and express a lemon twist.',
    creator_note:
      'The celebratory sparkling cousin of Burgundy’s classic white-wine Kir—a jewel-toned, effortless aperitif.',
    ingredients: [
      { amount: 4.5, unit: 'oz', tag_id: TAG_IDS.CHAMPAGNE, subs: [TAG_IDS.SPARKLING_WINE, TAG_IDS.PROSECCO] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.CREME_DE_CASSIS },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LEMON_TWIST, optional: true },
    ],
  },
  {
    num: 125,
    name: 'Pimm’s Cup',
    style_tags: ['Highball', 'Light', 'Refreshing'],
    glassware: 'Highball Glass',
    ice: 'Standard Cubes',
    instructions:
      'Tuck ribbons of fresh cucumber, berries, and mint against the inside of a tall highball glass filled with ice. Pour in Pimm’s No. 1 and fresh lemon juice, top with chilled ginger ale (or ginger beer/lemonade), and stir gently once.',
    creator_note:
      'Wimbledon’s quintessential summer garden refresher—spiced gin-based Pimm’s No. 1 drinks effortlessly low-proof and crisp.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.PIMMS_NO_1 },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.LEMON_JUICE },
      { amount: 3.0, unit: 'oz', tag_id: TAG_IDS.GINGER_ALE, subs: [TAG_IDS.GINGER_BEER, TAG_IDS.CLUB_SODA] },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.CUCUMBER, optional: true },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.MINT, optional: true },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.FRESH_BERRIES, optional: true },
    ],
  },
  {
    num: 126,
    name: 'Amaretto Sour',
    variant_group: 'amaretto-sour',
    variant_label: 'Classic (No Whiskey)',
    style_tags: ['Sour', 'Dessert'],
    glassware: 'Rocks Glass',
    ice: 'Large Clear Cube',
    instructions:
      'Combine amaretto, fresh lemon juice, simple syrup, and optional egg white in a shaker. Dry shake 10 seconds if using egg white, then shake vigorously with ice for 12 seconds. Strain over fresh ice in a rocks glass, dot with optional aromatic bitters, and garnish with a brandied cherry.',
    creator_note:
      'The classic 1970s pure-amaretto spec—softer, lower-ABV, and bright with toasted almond and fresh lemon. Compare with the Morgenthaler Spec for a bolder whiskey-spiked version.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.AMARETTO },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.LEMON_JUICE },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.SIMPLE_SYRUP, subs: [TAG_IDS.RICH_SIMPLE_SYRUP] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.EGG_WHITE, optional: true },
      { amount: 2, unit: 'dashes', tag_id: TAG_IDS.AROMATIC_BITTERS, optional: true },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LUXARDO_CHERRY, optional: true },
    ],
  },
  {
    num: 127,
    name: 'Chartreuse Swizzle',
    style_tags: ['Sour', 'Refreshing'],
    glassware: 'Collins Glass',
    ice: 'Crushed / Pebble Ice',
    instructions:
      'Combine Green Chartreuse, fresh pineapple juice, fresh lime juice, and falernum in a Collins glass. Pack three-quarters full with crushed ice, swizzle rapidly until frosted, top with a dome of crushed ice, and garnish with a plush mint sprig and freshly grated nutmeg.',
    creator_note:
      'Marcovaldo Dionysos’s 2002 San Francisco masterpiece—one of the rarest feats in mixology, putting high-proof Green Chartreuse center stage in a tropical refresher.',
    ingredients: [
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.GREEN_CHARTREUSE },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.PINEAPPLE_JUICE },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.LIME_JUICE },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.FALERNUM },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.MINT, optional: true },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.NUTMEG, optional: true },
    ],
  },

  // =========================================================================
  // EGGNOGS (WONDRICH & MORGENTHALER)
  // =========================================================================
  {
    num: 128,
    name: 'Baltimore Eggnog (Wondrich Batch)',
    variant_group: 'eggnog',
    variant_label: 'Baltimore (Wondrich Batch · 12–15)',
    style_tags: ['Dessert', 'Batched', 'Boozy'],
    glassware: 'Punch Cup / Chilled Coupe',
    ice: 'None (Chilled)',
    instructions:
      'Separate 12 eggs (save whites if you prefer a lighter folded finish, or use yolks alone for classic velvet richness). Beat yolks with rich simple syrup (or ½ cup superfine sugar) and ½ tsp grated nutmeg until pale and thick. Slowly beat in Cognac, Jamaican rum, and Madeira—letting the spirits cook and mellow the eggs. Stir in whole milk and heavy cream (optionally fold in stiffly beaten egg whites just before serving). Chill at least 4 hours (or age in the fridge for days), ladle into chilled punch cups, and grate fresh nutmeg over each serving. Serves 12–15.',
    creator_note:
      'David Wondrich’s Imbibe! revival of Jerry Thomas’s 1862 Maryland punch-bowl masterpiece—the nutty, oxidized Madeira beside VSOP Cognac and Jamaican rum makes it regal and complex.',
    ingredients: [
      { amount: 8.0, unit: 'oz', tag_id: TAG_IDS.COGNAC, subs: [TAG_IDS.BRANDY] },
      { amount: 4.0, unit: 'oz', tag_id: TAG_IDS.JAMAICAN_RUM, subs: [TAG_IDS.AGED_RUM, TAG_IDS.DARK_RUM] },
      { amount: 4.0, unit: 'oz', tag_id: TAG_IDS.MADEIRA },
      { amount: 12, unit: 'whole', tag_id: TAG_IDS.WHOLE_EGG },
      { amount: 4.0, unit: 'oz', tag_id: TAG_IDS.RICH_SIMPLE_SYRUP, subs: [TAG_IDS.SIMPLE_SYRUP, TAG_IDS.DEMERARA_SYRUP] },
      { amount: 32.0, unit: 'oz', tag_id: TAG_IDS.WHOLE_MILK },
      { amount: 16.0, unit: 'oz', tag_id: TAG_IDS.HEAVY_CREAM },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.NUTMEG, optional: true },
    ],
  },
  {
    num: 129,
    name: 'Baltimore Eggnog (Single Serve)',
    variant_group: 'eggnog',
    variant_label: 'Baltimore (Single Serve)',
    style_tags: ['Dessert', 'Boozy'],
    glassware: 'Punch Cup / Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Combine Cognac, Jamaican rum, Madeira, whole egg (or yolk only for extra richness), rich simple syrup, whole milk, and heavy cream in a shaker tin. Dry shake vigorously without ice for 15 seconds until frothy and emulsified, then add ice and shake hard for 12–15 seconds. Double-strain into a chilled punch cup or coupe and finish with freshly grated nutmeg.',
    creator_note:
      'A faithful single-cocktail scaling of David Wondrich’s Baltimore Eggnog—lets you enjoy the Cognac, Jamaican rum, and Madeira triad on demand without committing to a punch bowl.',
    ingredients: [
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.COGNAC, subs: [TAG_IDS.BRANDY] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.JAMAICAN_RUM, subs: [TAG_IDS.AGED_RUM, TAG_IDS.DARK_RUM] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.MADEIRA },
      { amount: 1, unit: 'whole', tag_id: TAG_IDS.WHOLE_EGG },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.RICH_SIMPLE_SYRUP, subs: [TAG_IDS.SIMPLE_SYRUP, TAG_IDS.DEMERARA_SYRUP] },
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.WHOLE_MILK },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.HEAVY_CREAM },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.NUTMEG, optional: true },
    ],
  },
  {
    num: 130,
    name: 'Jeffrey Morgenthaler’s Original Egg Nog',
    variant_group: 'eggnog',
    variant_label: 'Morgenthaler (Brandy & Spiced Rum)',
    style_tags: ['Dessert', 'Batched', 'Boozy'],
    glassware: 'Chilled Coupe / Punch Cup',
    ice: 'None (Up)',
    instructions:
      'For Morgenthaler’s signature blender method (or a hard dry-shake + wet-shake for a single glass), beat the whole egg until smooth, slowly add rich simple syrup (or 1.5 oz by volume superfine sugar per egg), then blend in brandy, spiced rum, whole milk, and heavy cream until silky. Chill thoroughly, pour into a chilled coupe or punch cup, and top with freshly grated nutmeg. Easily scales 2x–12x in a blender.',
    creator_note:
      'Jeffrey Morgenthaler’s iconic 2009 base Egg Nog—no separating eggs, no cooking custard, just a velvety blender emulsion of brandy, spiced rum, whole egg, milk, and cream.',
    is_favorite_default: true,
    ingredients: [
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.BRANDY, subs: [TAG_IDS.COGNAC, TAG_IDS.BOURBON] },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.SPICED_RUM, subs: [TAG_IDS.AGED_RUM, TAG_IDS.DARK_RUM] },
      { amount: 1, unit: 'whole', tag_id: TAG_IDS.WHOLE_EGG },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.RICH_SIMPLE_SYRUP, subs: [TAG_IDS.SIMPLE_SYRUP, TAG_IDS.DEMERARA_SYRUP] },
      { amount: 3.0, unit: 'oz', tag_id: TAG_IDS.WHOLE_MILK },
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.HEAVY_CREAM },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.NUTMEG, optional: true },
    ],
  },

  // =========================================================================
  // HOT COCKTAILS
  // =========================================================================
  {
    num: 131,
    name: 'Hot Buttered Rum',
    style_tags: ['Hot', 'Dessert', 'Boozy'],
    glassware: 'Pre-Warmed Mug',
    ice: 'None (Hot)',
    instructions:
      'Pre-warm a heatproof mug with boiling water, then discard. Add softened unsalted butter, demerara syrup, allspice dram, and dark rum to the mug. Top with freshly boiled hot water and stir briskly until the butter melts into a rich, aromatic emulsion. Garnish with freshly grated nutmeg and an optional cinnamon stick.',
    creator_note:
      'Colonial New England’s fireside winter warmer—using allspice dram and demerara syrup delivers spiced batter depth in seconds.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.DARK_RUM, subs: [TAG_IDS.AGED_RUM, TAG_IDS.DEMERARA_RUM] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.UNSALTED_BUTTER },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.DEMERARA_SYRUP, subs: [TAG_IDS.RICH_SIMPLE_SYRUP, TAG_IDS.MAPLE_SYRUP] },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.ALLSPICE_DRAM },
      { amount: 4.0, unit: 'oz', tag_id: TAG_IDS.HOT_WATER },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.NUTMEG, optional: true },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.CINNAMON_STICK, optional: true },
    ],
  },
  {
    num: 132,
    name: 'Tom and Jerry',
    style_tags: ['Hot', 'Dessert', 'Boozy'],
    glassware: 'Pre-Warmed Mug',
    ice: 'None (Hot)',
    instructions:
      'Separate the egg: whip the white to stiff peaks and beat the yolk with rich simple syrup and optional allspice dram until pale, then gently fold the white into the yolk to form a pillowy batter. Spoon the batter into a pre-warmed mug, add Cognac and Jamaican rum, and slowly stir in steaming-hot whole milk (or hot water) so the foam rises to a cloud-like cap. Grate fresh nutmeg on top.',
    creator_note:
      'Jerry Thomas’s signature winter showstopper from 1862—think of it as hot, spiced, soufflé-topped eggnog.',
    ingredients: [
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.COGNAC, subs: [TAG_IDS.BRANDY] },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.JAMAICAN_RUM, subs: [TAG_IDS.DARK_RUM, TAG_IDS.AGED_RUM] },
      { amount: 1, unit: 'whole', tag_id: TAG_IDS.WHOLE_EGG },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.RICH_SIMPLE_SYRUP, subs: [TAG_IDS.DEMERARA_SYRUP, TAG_IDS.SIMPLE_SYRUP] },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.ALLSPICE_DRAM, optional: true },
      { amount: 4.0, unit: 'oz', tag_id: TAG_IDS.WHOLE_MILK, subs: [TAG_IDS.HOT_WATER] },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.NUTMEG, optional: true },
    ],
  },
  {
    num: 133,
    name: 'Blue Blazer',
    style_tags: ['Hot', 'Boozy'],
    glassware: 'Pre-Warmed Mug',
    ice: 'None (Hot)',
    instructions:
      'Pre-warm two metal tankards or heatproof mugs with boiling water, then empty them. Add cask-strength or blended Scotch and demerara syrup to one mug, and boiling water to the other. Safely ignite the Scotch (or skip flaming and simply combine hot), then pour the liquid back and forth in a steady stream 3–4 times to aerate and caramelize the edges. Extinguish by covering briefly, pour into a warm mug, and express a lemon twist.',
    creator_note:
      'Jerry Thomas’s legendary 1850s San Francisco flaming-Scotch spectacle, celebrated in David Wondrich’s Imbibe!—velvety, smoky, and dramatic.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.BLENDED_SCOTCH, subs: [TAG_IDS.PEATED_SCOTCH, TAG_IDS.SCOTCH] },
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.HOT_WATER },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.DEMERARA_SYRUP, subs: [TAG_IDS.RICH_SIMPLE_SYRUP, TAG_IDS.SIMPLE_SYRUP] },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LEMON_TWIST, optional: true },
    ],
  },
  {
    num: 134,
    name: 'Mulled Wine (Glühwein)',
    style_tags: ['Hot', 'Light'],
    glassware: 'Pre-Warmed Mug',
    ice: 'None (Hot)',
    instructions:
      'Gently warm dry red wine, cinnamon syrup, optional allspice dram, and a splash of fresh orange juice in a small saucepan over low heat until steaming—never let it boil, or the alcohol and aromatics will cook off. Remove from heat, stir in Cognac (or orange liqueur), pour into a pre-warmed mug, and garnish with an orange twist and cinnamon stick.',
    creator_note:
      'European winter market comfort in a single-serve spec—easily multiplied by 5 for a full bottle of Merlot, Grenache, or Syrah.',
    ingredients: [
      { amount: 5.0, unit: 'oz', tag_id: TAG_IDS.DRY_RED_WINE },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.COGNAC, subs: [TAG_IDS.BRANDY, TAG_IDS.ORANGE_LIQUEUR] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.CINNAMON_SYRUP, subs: [TAG_IDS.HONEY_SYRUP, TAG_IDS.DEMERARA_SYRUP] },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.ALLSPICE_DRAM, optional: true },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.ORANGE_JUICE, optional: true },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.ORANGE_TWIST, optional: true },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.CINNAMON_STICK, optional: true },
    ],
  },
  {
    num: 135,
    name: 'Hot Spiced Apple Cider',
    style_tags: ['Hot', 'Refreshing', 'Light'],
    glassware: 'Pre-Warmed Mug',
    ice: 'None (Hot)',
    instructions:
      'Heat fresh unfiltered apple cider in a small pot (or kettle) until piping hot. Pour Applejack, maple syrup, fresh lemon juice, and aromatic bitters into a pre-warmed mug, top with the hot cider, stir gently, and garnish with a cinnamon stick.',
    creator_note:
      'Crisp orchard cider fortified with bonded Applejack (or bourbon)—a touch of fresh lemon juice keeps the sweet cider lively and bright.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.APPLEJACK, subs: [TAG_IDS.BOURBON, TAG_IDS.AGED_RUM, TAG_IDS.BRANDY] },
      { amount: 4.5, unit: 'oz', tag_id: TAG_IDS.APPLE_CIDER },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.MAPLE_SYRUP, subs: [TAG_IDS.CINNAMON_SYRUP, TAG_IDS.HONEY_SYRUP] },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.LEMON_JUICE },
      { amount: 2, unit: 'dashes', tag_id: TAG_IDS.AROMATIC_BITTERS },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.CINNAMON_STICK, optional: true },
    ],
  },
  {
    num: 136,
    name: 'Hot Gin Punch',
    style_tags: ['Hot', 'Boozy'],
    glassware: 'Pre-Warmed Mug',
    ice: 'None (Hot)',
    instructions:
      'Combine Old Tom gin, Madeira, fresh lemon juice, rich simple syrup, and optional pineapple juice in a pre-warmed mug. Top with freshly boiled hot water, stir gently to meld the aromatics, and express a wide swath of lemon peel over the steam.',
    creator_note:
      'Charles Dickens’s favorite Victorian winter punch, resurrected by David Wondrich—warm botanicals and nutty Madeira turn gin into an unexpected cold-weather revelation.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.OLD_TOM_GIN, subs: [TAG_IDS.LONDON_DRY_GIN, TAG_IDS.GIN] },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.MADEIRA, subs: [TAG_IDS.OLOROSO_SHERRY, TAG_IDS.AMONTILLADO_SHERRY] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.LEMON_JUICE },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.RICH_SIMPLE_SYRUP, subs: [TAG_IDS.HONEY_SYRUP, TAG_IDS.SIMPLE_SYRUP] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.PINEAPPLE_JUICE, optional: true },
      { amount: 3.0, unit: 'oz', tag_id: TAG_IDS.HOT_WATER },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.LEMON_TWIST, optional: true },
    ],
  },

  // =========================================================================
  // FLIPS (WHOLE-EGG COCKTAILS)
  // =========================================================================
  {
    num: 137,
    name: 'Brandy Flip',
    style_tags: ['Dessert', 'Boozy'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Combine Cognac, a whole egg, and demerara syrup in a shaker tin. Dry shake vigorously without ice for 15 seconds to fully emulsify the yolk and white, then add ice and shake hard for 12–15 seconds until deeply chilled and frothy. Double-strain into a chilled coupe and grate fresh nutmeg across the foam.',
    creator_note:
      'The archetypal 1870s cold Flip from Jerry Thomas—no cream needed, as the whole egg creates a custard-like richness all on its own.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.COGNAC, subs: [TAG_IDS.BRANDY] },
      { amount: 1, unit: 'whole', tag_id: TAG_IDS.WHOLE_EGG },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.DEMERARA_SYRUP, subs: [TAG_IDS.RICH_SIMPLE_SYRUP, TAG_IDS.SIMPLE_SYRUP] },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.NUTMEG, optional: true },
    ],
  },
  {
    num: 138,
    name: 'Coffee Cocktail',
    style_tags: ['Dessert', 'Boozy'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Add Port, Cognac, a whole egg, and rich simple syrup to a shaker tin. Dry shake hard for 15 seconds without ice, then shake vigorously with plenty of ice for 15 seconds until velvety. Double-strain into a chilled coupe and finish with freshly grated nutmeg.',
    creator_note:
      'Jerry Thomas’s beloved 1880s trickster—contains zero coffee! It earned its name because ruby/tawny Port, Cognac, and whole egg shake into the exact color and texture of rich café au lait.',
    ingredients: [
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.PORT },
      { amount: 1.0, unit: 'oz', tag_id: TAG_IDS.COGNAC, subs: [TAG_IDS.BRANDY] },
      { amount: 1, unit: 'whole', tag_id: TAG_IDS.WHOLE_EGG },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.RICH_SIMPLE_SYRUP, subs: [TAG_IDS.DEMERARA_SYRUP, TAG_IDS.SIMPLE_SYRUP] },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.NUTMEG, optional: true },
    ],
  },
  {
    num: 139,
    name: 'Sherry Flip',
    style_tags: ['Dessert', 'Light'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Combine Oloroso or Amontillado sherry, a whole egg, and demerara syrup in a shaker. Dry shake vigorously for 15 seconds, then add ice and shake hard for 12–15 seconds. Double-strain into a chilled coupe and dust generously with freshly grated nutmeg.',
    creator_note:
      'Low-ABV, toasted-hazelnut decadence—oxidized Oloroso sherry and whole egg taste like liquid crème brûlée.',
    ingredients: [
      { amount: 2.5, unit: 'oz', tag_id: TAG_IDS.OLOROSO_SHERRY, subs: [TAG_IDS.AMONTILLADO_SHERRY, TAG_IDS.SHERRY] },
      { amount: 1, unit: 'whole', tag_id: TAG_IDS.WHOLE_EGG },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.DEMERARA_SYRUP, subs: [TAG_IDS.RICH_SIMPLE_SYRUP, TAG_IDS.SIMPLE_SYRUP] },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.NUTMEG, optional: true },
    ],
  },
  {
    num: 140,
    name: 'New York Flip',
    style_tags: ['Dessert', 'Boozy'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Combine bourbon (or rye), Port, heavy cream, demerara syrup, and a whole egg in a shaker. Dry shake vigorously for 15 seconds without ice, then add ice and shake hard for 15 seconds until pillowy and ice-cold. Double-strain into a chilled coupe and grate fresh nutmeg over the top.',
    creator_note:
      'A lush late-19th-century Manhattan nightcap—richer than a standard flip thanks to a touch of heavy cream and dark berry Port.',
    ingredients: [
      { amount: 1.5, unit: 'oz', tag_id: TAG_IDS.BOURBON, subs: [TAG_IDS.RYE_WHISKEY] },
      { amount: 0.75, unit: 'oz', tag_id: TAG_IDS.PORT },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.HEAVY_CREAM },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.DEMERARA_SYRUP, subs: [TAG_IDS.RICH_SIMPLE_SYRUP, TAG_IDS.SIMPLE_SYRUP] },
      { amount: 1, unit: 'whole', tag_id: TAG_IDS.WHOLE_EGG },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.NUTMEG, optional: true },
    ],
  },
  {
    num: 141,
    name: 'Rum Flip',
    style_tags: ['Dessert', 'Boozy'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Add Demerara or dark rum, a whole egg, demerara syrup, and optional aromatic bitters to a shaker tin. Dry shake hard for 15 seconds, then shake vigorously with ice for 12–15 seconds. Double-strain into a chilled coupe and finish with freshly grated nutmeg.',
    creator_note:
      'Deep, burnt-sugar Demerara rum makes one of the most satisfying flips in the canon—pure spiced-custard warmth in a coupe.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.DEMERARA_RUM, subs: [TAG_IDS.DARK_RUM, TAG_IDS.JAMAICAN_RUM, TAG_IDS.AGED_RUM] },
      { amount: 1, unit: 'whole', tag_id: TAG_IDS.WHOLE_EGG },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.DEMERARA_SYRUP, subs: [TAG_IDS.RICH_SIMPLE_SYRUP, TAG_IDS.SIMPLE_SYRUP] },
      { amount: 1, unit: 'dash', tag_id: TAG_IDS.AROMATIC_BITTERS, optional: true },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.NUTMEG, optional: true },
    ],
  },
  {
    num: 142,
    name: 'Amaro Flip',
    style_tags: ['Dessert', 'Bitter', 'Boozy'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Combine Averna (or another dark herbal amaro), rye whiskey, a whole egg, and demerara syrup in a shaker. Dry shake vigorously for 15 seconds, then add ice and shake hard for 15 seconds until thick and frothy. Double-strain into a chilled coupe and dust with freshly grated nutmeg.',
    creator_note:
      'A modern craft-bar favorite—whole egg softens the bittersweet cola, caramel, and baking-spice botanicals of Sicilian amaro into a silky digestif.',
    ingredients: [
      { amount: 2.0, unit: 'oz', tag_id: TAG_IDS.AVERNA, subs: [TAG_IDS.CYNAR, TAG_IDS.AMARO_MONTENEGRO, TAG_IDS.AMARO] },
      { amount: 0.5, unit: 'oz', tag_id: TAG_IDS.RYE_WHISKEY, subs: [TAG_IDS.BOURBON] },
      { amount: 1, unit: 'whole', tag_id: TAG_IDS.WHOLE_EGG },
      { amount: 0.25, unit: 'oz', tag_id: TAG_IDS.DEMERARA_SYRUP, subs: [TAG_IDS.RICH_SIMPLE_SYRUP, TAG_IDS.SIMPLE_SYRUP] },
      { amount: null, unit: 'garnish', tag_id: TAG_IDS.NUTMEG, optional: true },
    ],
  },
];

export const SEED_RECIPES: Recipe[] = [
  {
    id: '20000000-0000-4000-8000-000000000001',
    author_id: null,
    author_display_name: 'House',
    forked_from_id: null,
    variant_group: 'negroni',
    variant_label: 'Kingston (Jamaican Rum)',
    name: 'Kingston Negroni',
    style_tags: ['Boozy', 'Bitter'],
    glassware: 'Double Rocks',
    ice: 'Large Clear Cube',
    instructions:
      'Combine Jamaican rum, Campari, and sweet vermouth in a mixing glass with plenty of ice. Stir steadily for 25–30 seconds until silky and well-chilled. Strain over a large clear cube and express an orange peel over the surface.',
    creator_note:
      "Joaquín Simó's funk-forward classic. High-ester overproof Jamaican rum stands toe-to-toe with Campari and rich vermouth.",
    is_public: true,
    is_curated: true,
    is_favorite_default: true,
    created_at: NOW,
    ingredients: [
      ing('30000000-0000-4000-8000-000000000101', '20000000-0000-4000-8000-000000000001', 0, 1.0, 'oz', TAG_IDS.JAMAICAN_RUM),
      ing('30000000-0000-4000-8000-000000000102', '20000000-0000-4000-8000-000000000001', 1, 1.0, 'oz', TAG_IDS.CAMPARI),
      ing('30000000-0000-4000-8000-000000000103', '20000000-0000-4000-8000-000000000001', 2, 1.0, 'oz', TAG_IDS.SWEET_VERMOUTH),
      ing('30000000-0000-4000-8000-000000000104', '20000000-0000-4000-8000-000000000001', 3, null, 'garnish', TAG_IDS.ORANGE_TWIST, { is_optional_garnish: true }),
    ],
  },
  {
    id: '20000000-0000-4000-8000-000000000002',
    author_id: null,
    author_display_name: 'House',
    forked_from_id: null,
    variant_group: 'daiquiri',
    variant_label: 'Classic 2:3/4:3/4',
    name: 'Daiquiri',
    style_tags: ['Sour', 'Refreshing'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Add rum, fresh lime juice, and simple syrup to a shaking tin with ice. Shake hard for 12–15 seconds until the tin is frosty. Double-strain into a chilled coupe.',
    creator_note:
      'Calls broadly for Rum—try a crisp white or lightly aged blend like Probitas, or split with a funky Jamaican bottle.',
    is_public: true,
    is_curated: true,
    is_favorite_default: true,
    created_at: NOW,
    ingredients: [
      ing('30000000-0000-4000-8000-000000000201', '20000000-0000-4000-8000-000000000002', 0, 2.0, 'oz', TAG_IDS.RUM),
      ing('30000000-0000-4000-8000-000000000202', '20000000-0000-4000-8000-000000000002', 1, 0.75, 'oz', TAG_IDS.LIME_JUICE),
      ing('30000000-0000-4000-8000-000000000203', '20000000-0000-4000-8000-000000000002', 2, 0.75, 'oz', TAG_IDS.SIMPLE_SYRUP, {
        substitute_tag_ids: [TAG_IDS.RICH_SIMPLE_SYRUP, TAG_IDS.DEMERARA_SYRUP],
      }),
      ing('30000000-0000-4000-8000-000000000204', '20000000-0000-4000-8000-000000000002', 3, null, 'garnish', TAG_IDS.LIME_WHEEL, { is_optional_garnish: true }),
    ],
  },
  {
    id: '20000000-0000-4000-8000-000000000003',
    author_id: null,
    author_display_name: 'House',
    forked_from_id: null,
    variant_group: 'old-fashioned',
    variant_label: 'Classic Demerara',
    name: 'Old Fashioned',
    style_tags: ['Boozy'],
    glassware: 'Double Rocks',
    ice: 'Large Clear Cube',
    instructions:
      'Add syrup and bitters to a mixing glass or directly in a rocks glass, add whiskey and ice, and stir until chilled and properly diluted (about 20–25 seconds). Express an orange peel over the drink.',
    creator_note:
      'Demerara syrup adds dark caramel depth; rich simple syrup works seamlessly as a substitute.',
    is_public: true,
    is_curated: true,
    is_favorite_default: true,
    created_at: NOW,
    ingredients: [
      ing('30000000-0000-4000-8000-000000000301', '20000000-0000-4000-8000-000000000003', 0, 2.0, 'oz', TAG_IDS.WHISKEY),
      ing('30000000-0000-4000-8000-000000000302', '20000000-0000-4000-8000-000000000003', 1, 0.25, 'oz', TAG_IDS.DEMERARA_SYRUP, {
        substitute_tag_ids: [TAG_IDS.RICH_SIMPLE_SYRUP, TAG_IDS.SIMPLE_SYRUP],
      }),
      ing('30000000-0000-4000-8000-000000000303', '20000000-0000-4000-8000-000000000003', 2, 2, 'dashes', TAG_IDS.AROMATIC_BITTERS),
      ing('30000000-0000-4000-8000-000000000304', '20000000-0000-4000-8000-000000000003', 3, null, 'garnish', TAG_IDS.ORANGE_TWIST, { is_optional_garnish: true }),
    ],
  },
  {
    id: '20000000-0000-4000-8000-000000000004',
    author_id: null,
    author_display_name: 'House',
    forked_from_id: null,
    variant_group: 'old-fashioned',
    variant_label: 'Brown Butter Fat-Wash',
    name: 'Brown Butter Old Fashioned',
    style_tags: ['Boozy', 'Dessert'],
    glassware: 'Double Rocks',
    ice: 'Large Clear Cube',
    instructions:
      'Stir brown butter-washed bourbon, maple or demerara syrup, and aromatic + walnut bitters over ice for 25 seconds. Strain over a large clear cube and garnish with expressed orange oil.',
    creator_note:
      'Requires a house brown butter-washed bourbon infusion for toasted hazelnut richness and velvety mouthfeel.',
    is_public: true,
    is_curated: true,
    is_favorite_default: false,
    created_at: NOW,
    ingredients: [
      ing('30000000-0000-4000-8000-000000000401', '20000000-0000-4000-8000-000000000004', 0, 2.0, 'oz', TAG_IDS.FAT_WASHED, {
        exact_item_name: 'Brown Butter-Washed Bourbon',
        is_exact_required: true,
      }),
      ing('30000000-0000-4000-8000-000000000402', '20000000-0000-4000-8000-000000000004', 1, 0.25, 'oz', TAG_IDS.DEMERARA_SYRUP, {
        substitute_tag_ids: [TAG_IDS.MAPLE_SYRUP, TAG_IDS.RICH_SIMPLE_SYRUP],
      }),
      ing('30000000-0000-4000-8000-000000000403', '20000000-0000-4000-8000-000000000004', 2, 2, 'dashes', TAG_IDS.AROMATIC_BITTERS),
      ing('30000000-0000-4000-8000-000000000404', '20000000-0000-4000-8000-000000000004', 3, 1, 'dash', TAG_IDS.WALNUT_BITTERS, { is_optional_garnish: true }),
      ing('30000000-0000-4000-8000-000000000405', '20000000-0000-4000-8000-000000000004', 4, null, 'garnish', TAG_IDS.ORANGE_TWIST, { is_optional_garnish: true }),
    ],
  },
  {
    id: '20000000-0000-4000-8000-000000000005',
    author_id: null,
    author_display_name: 'House',
    forked_from_id: null,
    variant_group: null,
    variant_label: null,
    name: 'Boulevardier',
    style_tags: ['Boozy', 'Bitter'],
    glassware: 'Double Rocks',
    ice: 'Large Clear Cube',
    instructions:
      'Stir whiskey, sweet vermouth, and Campari over ice for 25–30 seconds until cold and cohesive. Strain over a large cube and express an orange twist.',
    creator_note:
      "A slightly spirit-forward 1.5 : 1 : 1 ratio keeps bourbon or rye in the driver's seat.",
    is_public: true,
    is_curated: true,
    is_favorite_default: false,
    created_at: NOW,
    ingredients: [
      ing('30000000-0000-4000-8000-000000000501', '20000000-0000-4000-8000-000000000005', 0, 1.5, 'oz', TAG_IDS.BOURBON, {
        substitute_tag_ids: [TAG_IDS.RYE_WHISKEY],
      }),
      ing('30000000-0000-4000-8000-000000000502', '20000000-0000-4000-8000-000000000005', 1, 1.0, 'oz', TAG_IDS.SWEET_VERMOUTH),
      ing('30000000-0000-4000-8000-000000000503', '20000000-0000-4000-8000-000000000005', 2, 1.0, 'oz', TAG_IDS.CAMPARI),
      ing('30000000-0000-4000-8000-000000000504', '20000000-0000-4000-8000-000000000005', 3, null, 'garnish', TAG_IDS.ORANGE_TWIST, { is_optional_garnish: true }),
    ],
  },
  {
    id: '20000000-0000-4000-8000-000000000006',
    author_id: null,
    author_display_name: 'House',
    forked_from_id: null,
    variant_group: 'negroni',
    variant_label: 'Classic 1:1:1',
    name: 'Negroni',
    style_tags: ['Boozy', 'Bitter'],
    glassware: 'Rocks Glass',
    ice: 'Large Clear Cube',
    instructions:
      'Stir equal parts gin, Campari, and sweet vermouth over ice for 20–25 seconds. Strain over a large rock and express a wide swath of orange peel.',
    creator_note:
      "Equal parts, timeless balance. London Dry shines with crisp juniper against Campari's bitterness.",
    is_public: true,
    is_curated: true,
    is_favorite_default: false,
    created_at: NOW,
    ingredients: [
      ing('30000000-0000-4000-8000-000000000601', '20000000-0000-4000-8000-000000000006', 0, 1.0, 'oz', TAG_IDS.GIN),
      ing('30000000-0000-4000-8000-000000000602', '20000000-0000-4000-8000-000000000006', 1, 1.0, 'oz', TAG_IDS.CAMPARI),
      ing('30000000-0000-4000-8000-000000000603', '20000000-0000-4000-8000-000000000006', 2, 1.0, 'oz', TAG_IDS.SWEET_VERMOUTH),
      ing('30000000-0000-4000-8000-000000000604', '20000000-0000-4000-8000-000000000006', 3, null, 'garnish', TAG_IDS.ORANGE_TWIST, { is_optional_garnish: true }),
    ],
  },
  {
    id: '20000000-0000-4000-8000-000000000007',
    author_id: null,
    author_display_name: 'House',
    forked_from_id: null,
    variant_group: null,
    variant_label: null,
    name: 'Martinez',
    style_tags: ['Boozy'],
    glassware: 'Nick & Nora',
    ice: 'None (Up)',
    instructions:
      'Stir gin, sweet vermouth, maraschino liqueur, and orange bitters over ice for 25–30 seconds. Strain into a chilled Nick & Nora and express a lemon twist.',
    creator_note:
      'The bridge between the Manhattan and Martini. Old Tom gin is traditional, though any botanical gin works beautifully.',
    is_public: true,
    is_curated: true,
    is_favorite_default: false,
    created_at: NOW,
    ingredients: [
      ing('30000000-0000-4000-8000-000000000701', '20000000-0000-4000-8000-000000000007', 0, 1.5, 'oz', TAG_IDS.GIN),
      ing('30000000-0000-4000-8000-000000000702', '20000000-0000-4000-8000-000000000007', 1, 1.5, 'oz', TAG_IDS.SWEET_VERMOUTH),
      ing('30000000-0000-4000-8000-000000000703', '20000000-0000-4000-8000-000000000007', 2, 0.25, 'oz', TAG_IDS.MARASCHINO_LIQUEUR),
      ing('30000000-0000-4000-8000-000000000704', '20000000-0000-4000-8000-000000000007', 3, 2, 'dashes', TAG_IDS.ORANGE_BITTERS),
      ing('30000000-0000-4000-8000-000000000705', '20000000-0000-4000-8000-000000000007', 4, null, 'garnish', TAG_IDS.LEMON_TWIST, { is_optional_garnish: true }),
    ],
  },
  {
    id: '20000000-0000-4000-8000-000000000008',
    author_id: null,
    author_display_name: 'House',
    forked_from_id: null,
    variant_group: null,
    variant_label: null,
    name: 'Paper Plane',
    style_tags: ['Sour', 'Bitter', 'Refreshing'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Combine equal parts bourbon, Aperol, Amaro Nonino, and fresh lemon juice in a shaker with ice. Shake briskly for 12–15 seconds and double-strain into a chilled coupe.',
    creator_note:
      "Sam Ross's modern classic—bright, bittersweet, and effortless to memorize.",
    is_public: true,
    is_curated: true,
    is_favorite_default: false,
    created_at: NOW,
    ingredients: [
      ing('30000000-0000-4000-8000-000000000801', '20000000-0000-4000-8000-000000000008', 0, 0.75, 'oz', TAG_IDS.BOURBON),
      ing('30000000-0000-4000-8000-000000000802', '20000000-0000-4000-8000-000000000008', 1, 0.75, 'oz', TAG_IDS.APEROL),
      ing('30000000-0000-4000-8000-000000000803', '20000000-0000-4000-8000-000000000008', 2, 0.75, 'oz', TAG_IDS.AMARO_NONINO),
      ing('30000000-0000-4000-8000-000000000804', '20000000-0000-4000-8000-000000000008', 3, 0.75, 'oz', TAG_IDS.LEMON_JUICE),
    ],
  },
  {
    id: '20000000-0000-4000-8000-000000000009',
    author_id: null,
    author_display_name: 'House',
    forked_from_id: null,
    variant_group: 'whiskey-sour',
    variant_label: 'Classic (Egg White Optional)',
    name: 'Whiskey Sour',
    style_tags: ['Sour', 'Refreshing'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Combine bourbon, fresh lemon juice, simple syrup, and optional egg white. Dry shake without ice for 10 seconds to emulsify, then add ice and shake hard for 12 seconds. Double-strain and dot aromatic bitters on the foam.',
    creator_note:
      'Skip the egg white for a brisker sour on rocks, or keep it for a plush velvet cap.',
    is_public: true,
    is_curated: true,
    is_favorite_default: false,
    created_at: NOW,
    ingredients: [
      ing('30000000-0000-4000-8000-000000000901', '20000000-0000-4000-8000-000000000009', 0, 2.0, 'oz', TAG_IDS.BOURBON, {
        substitute_tag_ids: [TAG_IDS.RYE_WHISKEY],
      }),
      ing('30000000-0000-4000-8000-000000000902', '20000000-0000-4000-8000-000000000009', 1, 0.75, 'oz', TAG_IDS.LEMON_JUICE),
      ing('30000000-0000-4000-8000-000000000903', '20000000-0000-4000-8000-000000000009', 2, 0.75, 'oz', TAG_IDS.SIMPLE_SYRUP, {
        substitute_tag_ids: [TAG_IDS.RICH_SIMPLE_SYRUP, TAG_IDS.DEMERARA_SYRUP],
      }),
      ing('30000000-0000-4000-8000-000000000904', '20000000-0000-4000-8000-000000000009', 3, 0.5, 'oz', TAG_IDS.EGG_WHITE, { is_optional_garnish: true }),
      ing('30000000-0000-4000-8000-000000000905', '20000000-0000-4000-8000-000000000009', 4, 2, 'dashes', TAG_IDS.AROMATIC_BITTERS, { is_optional_garnish: true }),
    ],
  },
  {
    id: '20000000-0000-4000-8000-000000000010',
    author_id: null,
    author_display_name: 'House',
    forked_from_id: null,
    variant_group: null,
    variant_label: null,
    name: 'Aperol Spritz',
    style_tags: ['Light', 'Refreshing', 'Highball', 'Bitter'],
    glassware: 'Wine Glass',
    ice: 'Standard Cubes',
    instructions:
      'Fill a large wine glass with plenty of ice. Pour Prosecco first, followed by Aperol, and finish with a splash of club soda. Give one gentle lift with a barspoon and garnish with an orange slice or twist.',
    creator_note: '3-2-1 Venetian ratio. Low-ABV and aperitivo-ready.',
    is_public: true,
    is_curated: true,
    is_favorite_default: false,
    created_at: NOW,
    ingredients: [
      ing('30000000-0000-4000-8000-000000001001', '20000000-0000-4000-8000-000000000010', 0, 3.0, 'oz', TAG_IDS.PROSECCO),
      ing('30000000-0000-4000-8000-000000001002', '20000000-0000-4000-8000-000000000010', 1, 2.0, 'oz', TAG_IDS.APEROL),
      ing('30000000-0000-4000-8000-000000001003', '20000000-0000-4000-8000-000000000010', 2, 1.0, 'oz', TAG_IDS.CLUB_SODA),
      ing('30000000-0000-4000-8000-000000001004', '20000000-0000-4000-8000-000000000010', 3, null, 'garnish', TAG_IDS.ORANGE_TWIST, { is_optional_garnish: true }),
    ],
  },
  {
    id: '20000000-0000-4000-8000-000000000011',
    author_id: null,
    author_display_name: 'House',
    forked_from_id: null,
    variant_group: null,
    variant_label: null,
    name: 'Hot Toddy',
    style_tags: ['Hot', 'Light'],
    glassware: 'Pre-Warmed Mug',
    ice: 'None (Hot)',
    instructions:
      'Warm a heatproof mug with hot water, then discard. Add whiskey, honey syrup, and fresh lemon juice, top with hot water, and stir gently. Garnish with a lemon twist and optional cinnamon stick.',
    creator_note:
      'Works equally well with bourbon, rye, blended Scotch, or Irish whiskey.',
    is_public: true,
    is_curated: true,
    is_favorite_default: false,
    created_at: NOW,
    ingredients: [
      ing('30000000-0000-4000-8000-000000001101', '20000000-0000-4000-8000-000000000011', 0, 2.0, 'oz', TAG_IDS.WHISKEY),
      ing('30000000-0000-4000-8000-000000001102', '20000000-0000-4000-8000-000000000011', 1, 0.75, 'oz', TAG_IDS.HONEY_SYRUP, {
        substitute_tag_ids: [TAG_IDS.MAPLE_SYRUP],
      }),
      ing('30000000-0000-4000-8000-000000001103', '20000000-0000-4000-8000-000000000011', 2, 0.5, 'oz', TAG_IDS.LEMON_JUICE),
      ing('30000000-0000-4000-8000-000000001104', '20000000-0000-4000-8000-000000000011', 3, 4.0, 'oz', TAG_IDS.HOT_WATER),
      ing('30000000-0000-4000-8000-000000001105', '20000000-0000-4000-8000-000000000011', 4, null, 'garnish', TAG_IDS.LEMON_TWIST, { is_optional_garnish: true }),
      ing('30000000-0000-4000-8000-000000001106', '20000000-0000-4000-8000-000000000011', 5, null, 'garnish', TAG_IDS.CINNAMON_STICK, { is_optional_garnish: true }),
    ],
  },
  {
    id: '20000000-0000-4000-8000-000000000012',
    author_id: null,
    author_display_name: 'House',
    forked_from_id: null,
    variant_group: null,
    variant_label: null,
    name: 'Espresso Martini',
    style_tags: ['Dessert', 'Boozy'],
    glassware: 'Chilled Coupe',
    ice: 'None (Up)',
    instructions:
      'Add vodka, coffee liqueur, freshly pulled (slightly cooled) espresso, and rich simple syrup to a tin with ice. Shake vigorously for 15 seconds to build a dense crema. Double-strain into a chilled coupe and float 3 coffee beans.',
    creator_note:
      'Fresh espresso with crema is the secret to the glossy foam cap.',
    is_public: true,
    is_curated: true,
    is_favorite_default: false,
    created_at: NOW,
    ingredients: [
      ing('30000000-0000-4000-8000-000000001201', '20000000-0000-4000-8000-000000000012', 0, 1.5, 'oz', TAG_IDS.VODKA),
      ing('30000000-0000-4000-8000-000000001202', '20000000-0000-4000-8000-000000000012', 1, 0.75, 'oz', TAG_IDS.COFFEE_LIQUEUR),
      ing('30000000-0000-4000-8000-000000001203', '20000000-0000-4000-8000-000000000012', 2, 1.0, 'oz', TAG_IDS.ESPRESSO),
      ing('30000000-0000-4000-8000-000000001204', '20000000-0000-4000-8000-000000000012', 3, 0.25, 'oz', TAG_IDS.RICH_SIMPLE_SYRUP, {
        substitute_tag_ids: [TAG_IDS.SIMPLE_SYRUP, TAG_IDS.DEMERARA_SYRUP],
      }),
      ing('30000000-0000-4000-8000-000000001205', '20000000-0000-4000-8000-000000000012', 4, null, 'garnish', TAG_IDS.COFFEE_BEANS, { is_optional_garnish: true }),
    ],
  },
  ...EXPANDED_SPECS.map(buildCurated),
];
