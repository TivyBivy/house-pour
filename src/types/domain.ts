export type UnitPreference = 'oz' | 'ml';
export type ThemePreference = 'dark' | 'light';

export type TagCategoryGroup =
  | 'spirits'
  | 'liqueurs_amari_vermouths'
  | 'bitters'
  | 'syrups'
  | 'fresh_prep'
  | 'infusions'
  | 'pantry_mixers';

export type BarSection = 'bottles' | 'fresh' | 'infusion';

export type DrinkStyle =
  | 'Boozy'
  | 'Light'
  | 'Sour'
  | 'Dessert'
  | 'Hot'
  | 'Refreshing'
  | 'Bitter'
  | 'Highball'
  | 'Clarified'
  | 'Batched';

export const DRINK_STYLES: DrinkStyle[] = [
  'Boozy',
  'Light',
  'Sour',
  'Dessert',
  'Hot',
  'Refreshing',
  'Bitter',
  'Highball',
  'Clarified',
  'Batched',
];

export interface Profile {
  id: string;
  display_name: string;
  is_admin: boolean;
  default_unit: UnitPreference;
  default_export_prompt: string;
  theme: ThemePreference;
  email?: string;
}

export interface Tag {
  id: string;
  user_id: string | null;
  name: string;
  slug: string;
  parent_id: string | null;
  category_group: TagCategoryGroup;
}

export interface BarItem {
  id: string;
  user_id: string;
  name: string;
  section: BarSection;
  in_stock: boolean;
  abv: number | null;
  notes: string | null;
  made_date: string | null;
  tag_ids: string[];
  created_at: string;
}

export interface RecipeIngredient {
  id: string;
  recipe_id: string;
  amount: number | null;
  unit: string;
  tag_id: string | null;
  exact_item_name: string | null;
  is_exact_required: boolean;
  substitute_tag_ids: string[];
  is_optional_garnish: boolean;
  sort_order: number;
}

export interface Recipe {
  id: string;
  author_id: string | null;
  author_display_name: string;
  forked_from_id: string | null;
  variant_group?: string | null;
  variant_label?: string | null;
  name: string;
  style_tags: string[];
  glassware: string | null;
  ice: string | null;
  instructions: string;
  creator_note: string | null;
  is_public: boolean;
  is_curated: boolean;
  is_favorite_default: boolean;
  created_at: string;
  ingredients: RecipeIngredient[];
}

export interface UserRecipeMeta {
  user_id: string;
  recipe_id: string;
  is_favorite: boolean;
  private_rating: number | null;
  private_notes: string | null;
}

export interface PourLogEntry {
  id: string;
  user_id: string;
  author_display_name: string;
  recipe_id: string;
  body: string;
  rating: number | null;
  bottles_used: string[];
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface ShoppingListItem {
  id: string;
  user_id: string;
  tag_id: string | null;
  custom_label: string;
  checked: boolean;
  created_at: string;
}

export type IngredientMatchType =
  | 'exact'
  | 'direct'
  | 'inherited'
  | 'substitute'
  | 'missing';

export interface MatchedBottle {
  item: BarItem;
  viaTagId: string | null;
  viaTagName: string | null;
  depth: number;
  isSubstitute: boolean;
  substituteTagName: string | null;
}

export interface IngredientMatchResult {
  ingredient: RecipeIngredient;
  requiredLabel: string;
  satisfied: boolean;
  matchType: IngredientMatchType;
  matchedBottles: MatchedBottle[];
  missingTagId: string | null;
}

export type RecipeReadiness = 'ready' | 'missing_1' | 'missing_many';

export interface RecipeEvaluation {
  recipe: Recipe;
  readiness: RecipeReadiness;
  missingRequired: IngredientMatchResult[];
  missingCount: number;
  ingredientMatches: IngredientMatchResult[];
}

export interface BuyNextSuggestion {
  key: string;
  tagId: string | null;
  label: string;
  unlocksCount: number;
  recipeNames: string[];
}

export type ExportCategoryKey =
  | 'base_spirits'
  | 'liqueurs_amari_vermouths'
  | 'bitters'
  | 'fresh_prep'
  | 'infusions'
  | 'pantry_mixers';

export interface ExportOptions {
  openingPrompt: string;
  categories: Record<ExportCategoryKey, boolean>;
  includeTags: boolean;
  includeNotes: boolean;
  format: 'bullets' | 'compact';
}

export type AppTab = 'make' | 'bar' | 'community' | 'profile';
export type ReadinessFilter = 'ready' | 'missing_1' | 'all';
export type RecipeSourceFilter = 'all' | 'curated' | 'community';
export type PourLogScope = 'all' | 'society' | 'mine' | 'private';

export interface HousePourBackup {
  version: 1;
  exported_at: string;
  profile?: Partial<Profile>;
  custom_tags: Tag[];
  bar_items: BarItem[];
  recipes: Recipe[];
  user_recipe_meta: UserRecipeMeta[];
  shopping_list: ShoppingListItem[];
  pour_logs?: PourLogEntry[];
}
