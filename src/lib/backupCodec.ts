import type {
  BarItem,
  HousePourBackup,
  Profile,
  Recipe,
  ShoppingListItem,
  Tag,
  UserRecipeMeta,
} from '../types/domain';

export function serializeBackup(params: {
  profile: Profile;
  tags: Tag[];
  barItems: BarItem[];
  recipes: Recipe[];
  userRecipeMeta: UserRecipeMeta[];
  shoppingList: ShoppingListItem[];
}): string {
  const payload: HousePourBackup = {
    version: 1,
    exported_at: new Date().toISOString(),
    profile: {
      display_name: params.profile.display_name,
      default_unit: params.profile.default_unit,
      default_export_prompt: params.profile.default_export_prompt,
      theme: params.profile.theme,
    },
    custom_tags: params.tags.filter((t) => t.user_id !== null),
    bar_items: params.barItems,
    recipes: params.recipes.filter((r) => !r.is_curated),
    user_recipe_meta: params.userRecipeMeta,
    shopping_list: params.shoppingList,
  };

  return JSON.stringify(payload, null, 2);
}

export function parseBackupJson(raw: string): HousePourBackup {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('Invalid JSON file. Please check the file contents and try again.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Backup JSON must be an object.');
  }

  const obj = parsed as Record<string, unknown>;

  const custom_tags = Array.isArray(obj.custom_tags) ? (obj.custom_tags as Tag[]) : [];
  const bar_items = Array.isArray(obj.bar_items) ? (obj.bar_items as BarItem[]) : [];
  const recipes = Array.isArray(obj.recipes) ? (obj.recipes as Recipe[]) : [];
  const user_recipe_meta = Array.isArray(obj.user_recipe_meta)
    ? (obj.user_recipe_meta as UserRecipeMeta[])
    : [];
  const shopping_list = Array.isArray(obj.shopping_list)
    ? (obj.shopping_list as ShoppingListItem[])
    : [];

  if (
    custom_tags.length === 0 &&
    bar_items.length === 0 &&
    recipes.length === 0 &&
    shopping_list.length === 0
  ) {
    throw new Error(
      'No recognizable House Pour data found (expected recipes, bar_items, custom_tags, or shopping_list).',
    );
  }

  return {
    version: 1,
    exported_at: typeof obj.exported_at === 'string' ? obj.exported_at : new Date().toISOString(),
    profile: obj.profile && typeof obj.profile === 'object' ? (obj.profile as Partial<Profile>) : undefined,
    custom_tags,
    bar_items,
    recipes,
    user_recipe_meta,
    shopping_list,
  };
}
