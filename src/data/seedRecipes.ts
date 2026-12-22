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
  const ingPrefix = String(spec.num).padStart(2, '0');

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
        `30000000-0000-4000-8000-00000000${ingPrefix}${seq}`,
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
