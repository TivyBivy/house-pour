import type {
  BarItem,
  HousePourBackup,
  Profile,
  Recipe,
  ShoppingListItem,
  Tag,
  UserRecipeMeta,
} from '../types/domain';
import type {
  AppSnapshot,
  CreateTagInput,
  DataRepository,
  SaveBarItemInput,
  SaveRecipeInput,
  UpdateTagInput,
} from './repository';
import { DEFAULT_EXPORT_PROMPT } from '../lib/exportFormatter';
import { slugifyTag } from '../lib/tagHierarchy';
import { buildDemoBarItems } from './seedDemoBar';
import { SEED_RECIPES } from './seedRecipes';
import { SEED_TAGS, TAG_IDS } from './seedTags';

const STORAGE_KEY = 'house-pour-demo-state-v1';
export const DEMO_USER_ID = '00000000-0000-4000-8000-00000000d3a0';

function buildInitialCommunityExtras(): Recipe[] {
  const now = '2026-12-21T20:15:00.000Z';
  return [
    {
      id: '20000000-0000-4000-8000-000000000091',
      author_id: '00000000-0000-4000-8000-00000000c001',
      author_display_name: 'Elena V.',
      forked_from_id: null,
      name: 'Bitter Kingston Daiquiri',
      style_tags: ['Sour', 'Bitter', 'Refreshing'],
      glassware: 'Chilled Coupe',
      ice: 'None (Up)',
      instructions:
        'Shake Jamaican rum, Campari, fresh lime juice, and demerara syrup hard over ice for 12 seconds. Double-strain into a chilled coupe.',
      creator_note:
        'A punchy bridge between a Daiquiri and a Jungle Bird—Smith & Cross shines here.',
      is_public: true,
      is_curated: false,
      is_favorite_default: false,
      created_at: now,
      ingredients: [
        {
          id: '30000000-0000-4000-8000-000000009101',
          recipe_id: '20000000-0000-4000-8000-000000000091',
          amount: 1.5,
          unit: 'oz',
          tag_id: TAG_IDS.JAMAICAN_RUM,
          exact_item_name: null,
          is_exact_required: false,
          substitute_tag_ids: [TAG_IDS.AGED_RUM],
          is_optional_garnish: false,
          sort_order: 0,
        },
        {
          id: '30000000-0000-4000-8000-000000009102',
          recipe_id: '20000000-0000-4000-8000-000000000091',
          amount: 0.5,
          unit: 'oz',
          tag_id: TAG_IDS.CAMPARI,
          exact_item_name: null,
          is_exact_required: false,
          substitute_tag_ids: [TAG_IDS.APEROL],
          is_optional_garnish: false,
          sort_order: 1,
        },
        {
          id: '30000000-0000-4000-8000-000000009103',
          recipe_id: '20000000-0000-4000-8000-000000000091',
          amount: 0.75,
          unit: 'oz',
          tag_id: TAG_IDS.LIME_JUICE,
          exact_item_name: null,
          is_exact_required: false,
          substitute_tag_ids: [],
          is_optional_garnish: false,
          sort_order: 2,
        },
        {
          id: '30000000-0000-4000-8000-000000009104',
          recipe_id: '20000000-0000-4000-8000-000000000091',
          amount: 0.5,
          unit: 'oz',
          tag_id: TAG_IDS.DEMERARA_SYRUP,
          exact_item_name: null,
          is_exact_required: false,
          substitute_tag_ids: [TAG_IDS.RICH_SIMPLE_SYRUP, TAG_IDS.SIMPLE_SYRUP],
          is_optional_garnish: false,
          sort_order: 3,
        },
      ],
    },
    {
      id: '20000000-0000-4000-8000-000000000092',
      author_id: '00000000-0000-4000-8000-00000000c002',
      author_display_name: 'Marcus K.',
      forked_from_id: null,
      name: 'Midnight Rye Spritz',
      style_tags: ['Highball', 'Bitter', 'Refreshing'],
      glassware: 'Collins Glass',
      ice: 'Spear or Cubes',
      instructions:
        'Build rye whiskey, sweet vermouth, and Aperol over fresh ice in a tall Collins glass. Top with cold club soda, lift gently with a barspoon, and express an orange twist.',
      creator_note: 'A taller, weeknight-friendly spin on the Boulevardier.',
      is_public: true,
      is_curated: false,
      is_favorite_default: false,
      created_at: now,
      ingredients: [
        {
          id: '30000000-0000-4000-8000-000000009201',
          recipe_id: '20000000-0000-4000-8000-000000000092',
          amount: 1.0,
          unit: 'oz',
          tag_id: TAG_IDS.RYE_WHISKEY,
          exact_item_name: null,
          is_exact_required: false,
          substitute_tag_ids: [TAG_IDS.BOURBON],
          is_optional_garnish: false,
          sort_order: 0,
        },
        {
          id: '30000000-0000-4000-8000-000000009202',
          recipe_id: '20000000-0000-4000-8000-000000000092',
          amount: 0.75,
          unit: 'oz',
          tag_id: TAG_IDS.SWEET_VERMOUTH,
          exact_item_name: null,
          is_exact_required: false,
          substitute_tag_ids: [],
          is_optional_garnish: false,
          sort_order: 1,
        },
        {
          id: '30000000-0000-4000-8000-000000009203',
          recipe_id: '20000000-0000-4000-8000-000000000092',
          amount: 0.5,
          unit: 'oz',
          tag_id: TAG_IDS.APEROL,
          exact_item_name: null,
          is_exact_required: false,
          substitute_tag_ids: [TAG_IDS.CAMPARI],
          is_optional_garnish: false,
          sort_order: 2,
        },
        {
          id: '30000000-0000-4000-8000-000000009204',
          recipe_id: '20000000-0000-4000-8000-000000000092',
          amount: 3.0,
          unit: 'oz',
          tag_id: TAG_IDS.CLUB_SODA,
          exact_item_name: null,
          is_exact_required: false,
          substitute_tag_ids: [],
          is_optional_garnish: false,
          sort_order: 3,
        },
        {
          id: '30000000-0000-4000-8000-000000009205',
          recipe_id: '20000000-0000-4000-8000-000000000092',
          amount: null,
          unit: 'garnish',
          tag_id: TAG_IDS.ORANGE_TWIST,
          exact_item_name: null,
          is_exact_required: false,
          substitute_tag_ids: [],
          is_optional_garnish: true,
          sort_order: 4,
        },
      ],
    },
  ];
}

function createSeededState(): AppSnapshot {
  const now = new Date().toISOString();
  const barItems: BarItem[] = buildDemoBarItems(DEMO_USER_ID).map((item, idx) => ({
    ...item,
    id: `40000000-0000-4000-8000-00000000${String(idx + 1).padStart(4, '0')}`,
    created_at: now,
  }));

  const favoriteMeta: UserRecipeMeta[] = SEED_RECIPES.filter((r) => r.is_favorite_default).map(
    (r) => ({
      user_id: DEMO_USER_ID,
      recipe_id: r.id,
      is_favorite: true,
      private_rating: 5,
      private_notes: null,
    }),
  );

  return {
    profile: {
      id: DEMO_USER_ID,
      display_name: 'Home Bartender',
      is_admin: false,
      default_unit: 'oz',
      default_export_prompt: DEFAULT_EXPORT_PROMPT,
      theme: 'dark',
    },
    tags: [...SEED_TAGS],
    barItems,
    recipes: [...SEED_RECIPES, ...buildInitialCommunityExtras()],
    userRecipeMeta: favoriteMeta,
    shoppingList: [
      {
        id: '50000000-0000-4000-8000-000000000001',
        user_id: DEMO_USER_ID,
        tag_id: TAG_IDS.AMARO_NONINO,
        custom_label: 'Amaro Nonino',
        checked: false,
        created_at: now,
      },
    ],
  };
}

function readState(): AppSnapshot {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = createSeededState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as AppSnapshot;
    // Ensure global seeded tags and curated classics stay up to date
    const existingTagIds = new Set(parsed.tags.map((t) => t.id));
    for (const seedTag of SEED_TAGS) {
      if (!existingTagIds.has(seedTag.id)) {
        parsed.tags.push(seedTag);
      }
    }
    const existingRecipeById = new Map(parsed.recipes.map((r) => [r.id, r]));
    for (const seedRec of SEED_RECIPES) {
      const ex = existingRecipeById.get(seedRec.id);
      if (!ex) {
        parsed.recipes.push(seedRec);
      } else if (ex.is_curated && seedRec.variant_group && !ex.variant_group) {
        ex.variant_group = seedRec.variant_group;
        ex.variant_label = seedRec.variant_label;
      }
    }
    return parsed;
  } catch {
    return createSeededState();
  }
}

function writeState(state: AppSnapshot): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export class LocalDemoRepository implements DataRepository {
  mode: 'demo' = 'demo';

  async loadSnapshot(): Promise<AppSnapshot> {
    return readState();
  }

  async updateProfile(
    patch: Partial<Pick<Profile, 'display_name' | 'default_unit' | 'default_export_prompt' | 'theme'>>,
  ): Promise<Profile> {
    const state = readState();
    state.profile = { ...state.profile, ...patch };
    // Sync display name on recipes authored by demo user
    if (patch.display_name) {
      state.recipes = state.recipes.map((r) =>
        r.author_id === state.profile.id ? { ...r, author_display_name: patch.display_name! } : r,
      );
    }
    writeState(state);
    return state.profile;
  }

  async createTag(input: CreateTagInput): Promise<Tag> {
    const state = readState();
    const baseSlug = slugifyTag(input.name);
    let slug = baseSlug;
    let counter = 2;
    while (state.tags.some((t) => t.user_id === state.profile.id && t.slug === slug)) {
      slug = `${baseSlug}-${counter++}`;
    }
    const tag: Tag = {
      id: crypto.randomUUID(),
      user_id: state.profile.id,
      name: input.name.trim(),
      slug,
      parent_id: input.parent_id,
      category_group: input.category_group,
    };
    state.tags.push(tag);
    writeState(state);
    return tag;
  }

  async updateTag(input: UpdateTagInput): Promise<Tag> {
    const state = readState();
    const idx = state.tags.findIndex((t) => t.id === input.id && t.user_id === state.profile.id);
    if (idx === -1) throw new Error('Custom tag not found.');
    const updated: Tag = {
      ...state.tags[idx],
      name: input.name.trim(),
      slug: slugifyTag(input.name),
      parent_id: input.parent_id,
      category_group: input.category_group,
    };
    state.tags[idx] = updated;
    writeState(state);
    return updated;
  }

  async deleteTag(tagId: string): Promise<void> {
    const state = readState();
    state.tags = state.tags
      .filter((t) => !(t.id === tagId && t.user_id === state.profile.id))
      .map((t) => (t.parent_id === tagId ? { ...t, parent_id: null } : t));
    state.barItems = state.barItems.map((b) => ({
      ...b,
      tag_ids: b.tag_ids.filter((id) => id !== tagId),
    }));
    writeState(state);
  }

  async saveBarItem(input: SaveBarItemInput): Promise<BarItem> {
    const state = readState();
    if (input.id) {
      const idx = state.barItems.findIndex((b) => b.id === input.id);
      if (idx !== -1) {
        const updated: BarItem = {
          ...state.barItems[idx],
          name: input.name.trim(),
          section: input.section,
          in_stock: input.in_stock,
          abv: input.abv,
          notes: input.notes?.trim() || null,
          made_date: input.made_date || null,
          tag_ids: input.tag_ids,
        };
        state.barItems[idx] = updated;
        writeState(state);
        return updated;
      }
    }

    const created: BarItem = {
      id: crypto.randomUUID(),
      user_id: state.profile.id,
      name: input.name.trim(),
      section: input.section,
      in_stock: input.in_stock,
      abv: input.abv,
      notes: input.notes?.trim() || null,
      made_date: input.made_date || null,
      tag_ids: input.tag_ids,
      created_at: new Date().toISOString(),
    };
    state.barItems.unshift(created);
    writeState(state);
    return created;
  }

  async toggleBarItemStock(id: string, in_stock: boolean): Promise<BarItem> {
    const state = readState();
    const item = state.barItems.find((b) => b.id === id);
    if (!item) throw new Error('Bar item not found.');
    item.in_stock = in_stock;
    writeState(state);
    return { ...item };
  }

  async deleteBarItem(id: string): Promise<void> {
    const state = readState();
    state.barItems = state.barItems.filter((b) => b.id !== id);
    writeState(state);
  }

  async saveRecipe(input: SaveRecipeInput): Promise<Recipe> {
    const state = readState();
    const recipeId = input.id ?? crypto.randomUUID();

    const ingredients = input.ingredients.map((ing, idx) => ({
      ...ing,
      id: crypto.randomUUID(),
      recipe_id: recipeId,
      sort_order: idx,
    }));

    const isCurated = Boolean(input.is_curated);
    const isPublic = isCurated ? true : input.is_public;

    if (input.id) {
      const idx = state.recipes.findIndex((r) => r.id === input.id);
      if (idx !== -1) {
        const updated: Recipe = {
          ...state.recipes[idx],
          name: input.name.trim(),
          variant_group: input.variant_group?.trim() || null,
          variant_label: input.variant_label?.trim() || null,
          style_tags: input.style_tags,
          glassware: input.glassware?.trim() || null,
          ice: input.ice?.trim() || null,
          instructions: input.instructions.trim(),
          creator_note: input.creator_note?.trim() || null,
          is_public: isPublic,
          is_curated:
            input.is_curated !== undefined ? isCurated : state.recipes[idx].is_curated,
          ingredients,
        };
        state.recipes[idx] = updated;
        writeState(state);
        return updated;
      }
    }

    const created: Recipe = {
      id: recipeId,
      author_id: state.profile.id,
      author_display_name: state.profile.display_name,
      forked_from_id: null,
      variant_group: input.variant_group?.trim() || null,
      variant_label: input.variant_label?.trim() || null,
      name: input.name.trim(),
      style_tags: input.style_tags,
      glassware: input.glassware?.trim() || null,
      ice: input.ice?.trim() || null,
      instructions: input.instructions.trim(),
      creator_note: input.creator_note?.trim() || null,
      is_public: isPublic,
      is_curated: isCurated,
      is_favorite_default: false,
      created_at: new Date().toISOString(),
      ingredients,
    };
    state.recipes.unshift(created);
    writeState(state);
    return created;
  }

  async deleteRecipe(id: string): Promise<void> {
    const state = readState();
    state.recipes = state.recipes.filter((r) => r.id !== id);
    state.userRecipeMeta = state.userRecipeMeta.filter((m) => m.recipe_id !== id);
    writeState(state);
  }

  async toggleRecipePublic(id: string, is_public: boolean): Promise<Recipe> {
    const state = readState();
    const recipe = state.recipes.find((r) => r.id === id);
    if (!recipe) throw new Error('Recipe not found.');
    recipe.is_public = is_public;
    if (!is_public) recipe.is_curated = false;
    writeState(state);
    return { ...recipe };
  }

  async toggleRecipeCurated(id: string, is_curated: boolean): Promise<Recipe> {
    const state = readState();
    const recipe = state.recipes.find((r) => r.id === id);
    if (!recipe) throw new Error('Recipe not found.');
    recipe.is_curated = is_curated;
    if (is_curated) recipe.is_public = true;
    writeState(state);
    return { ...recipe };
  }

  async forkRecipe(source: Recipe): Promise<Recipe> {
    const state = readState();
    const newId = crypto.randomUUID();
    const forked: Recipe = {
      ...source,
      id: newId,
      author_id: state.profile.id,
      author_display_name: state.profile.display_name,
      forked_from_id: source.id,
      is_public: false,
      is_curated: false,
      created_at: new Date().toISOString(),
      ingredients: source.ingredients.map((ing, idx) => ({
        ...ing,
        id: crypto.randomUUID(),
        recipe_id: newId,
        sort_order: idx,
      })),
    };
    state.recipes.unshift(forked);
    writeState(state);
    return forked;
  }

  async upsertUserRecipeMeta(
    recipeId: string,
    patch: Partial<Pick<UserRecipeMeta, 'is_favorite' | 'private_rating' | 'private_notes'>>,
  ): Promise<UserRecipeMeta> {
    const state = readState();
    const idx = state.userRecipeMeta.findIndex((m) => m.recipe_id === recipeId);
    if (idx !== -1) {
      const updated = { ...state.userRecipeMeta[idx], ...patch };
      state.userRecipeMeta[idx] = updated;
      writeState(state);
      return updated;
    }
    const created: UserRecipeMeta = {
      user_id: state.profile.id,
      recipe_id: recipeId,
      is_favorite: patch.is_favorite ?? false,
      private_rating: patch.private_rating ?? null,
      private_notes: patch.private_notes ?? null,
    };
    state.userRecipeMeta.push(created);
    writeState(state);
    return created;
  }

  async addShoppingItem(input: {
    tag_id: string | null;
    custom_label: string;
  }): Promise<ShoppingListItem> {
    const state = readState();
    const existing = state.shoppingList.find(
      (i) =>
        (input.tag_id && i.tag_id === input.tag_id) ||
        i.custom_label.toLowerCase() === input.custom_label.trim().toLowerCase(),
    );
    if (existing) {
      existing.checked = false;
      writeState(state);
      return { ...existing };
    }
    const item: ShoppingListItem = {
      id: crypto.randomUUID(),
      user_id: state.profile.id,
      tag_id: input.tag_id,
      custom_label: input.custom_label.trim(),
      checked: false,
      created_at: new Date().toISOString(),
    };
    state.shoppingList.unshift(item);
    writeState(state);
    return item;
  }

  async toggleShoppingItem(id: string, checked: boolean): Promise<ShoppingListItem> {
    const state = readState();
    const item = state.shoppingList.find((i) => i.id === id);
    if (!item) throw new Error('Shopping list item not found.');
    item.checked = checked;
    writeState(state);
    return { ...item };
  }

  async deleteShoppingItem(id: string): Promise<void> {
    const state = readState();
    state.shoppingList = state.shoppingList.filter((i) => i.id !== id);
    writeState(state);
  }

  async loadStarterClassics(): Promise<number> {
    const state = readState();
    const existingNames = new Set(
      state.recipes
        .filter((r) => r.author_id === state.profile.id)
        .map((r) => r.name.toLowerCase()),
    );
    let added = 0;
    for (const seed of SEED_RECIPES) {
      if (existingNames.has(seed.name.toLowerCase())) continue;
      const newId = crypto.randomUUID();
      state.recipes.push({
        ...seed,
        id: newId,
        author_id: state.profile.id,
        author_display_name: state.profile.display_name,
        forked_from_id: seed.id,
        is_public: false,
        is_curated: false,
        created_at: new Date().toISOString(),
        ingredients: seed.ingredients.map((ing, idx) => ({
          ...ing,
          id: crypto.randomUUID(),
          recipe_id: newId,
          sort_order: idx,
        })),
      });
      added += 1;
    }
    writeState(state);
    return added;
  }

  async loadDemoBarPack(): Promise<number> {
    const state = readState();
    const existingNames = new Set(state.barItems.map((b) => b.name.toLowerCase()));
    let added = 0;
    const now = new Date().toISOString();
    for (const demo of buildDemoBarItems(state.profile.id)) {
      if (existingNames.has(demo.name.toLowerCase())) continue;
      state.barItems.push({
        ...demo,
        id: crypto.randomUUID(),
        created_at: now,
      });
      added += 1;
    }
    writeState(state);
    return added;
  }

  async importBackup(
    backup: HousePourBackup,
    strategy: 'merge' | 'replace',
  ): Promise<AppSnapshot> {
    const state = readState();

    if (strategy === 'replace') {
      state.tags = [...SEED_TAGS];
      state.barItems = [];
      state.recipes = [...SEED_RECIPES];
      state.userRecipeMeta = [];
      state.shoppingList = [];
    }

    if (backup.profile) {
      state.profile = {
        ...state.profile,
        display_name: backup.profile.display_name ?? state.profile.display_name,
        default_unit: backup.profile.default_unit ?? state.profile.default_unit,
        default_export_prompt:
          backup.profile.default_export_prompt ?? state.profile.default_export_prompt,
        theme: backup.profile.theme ?? state.profile.theme,
      };
    }

    const tagIds = new Set(state.tags.map((t) => t.id));
    for (const customTag of backup.custom_tags) {
      if (!tagIds.has(customTag.id)) {
        state.tags.push({ ...customTag, user_id: state.profile.id });
        tagIds.add(customTag.id);
      }
    }

    const barIds = new Set(state.barItems.map((b) => b.id));
    for (const item of backup.bar_items) {
      if (!barIds.has(item.id)) {
        state.barItems.push({ ...item, user_id: state.profile.id });
        barIds.add(item.id);
      }
    }

    const recipeIds = new Set(state.recipes.map((r) => r.id));
    for (const rec of backup.recipes) {
      if (!recipeIds.has(rec.id)) {
        state.recipes.push({
          ...rec,
          author_id: state.profile.id,
          author_display_name: state.profile.display_name,
          is_curated: false,
        });
        recipeIds.add(rec.id);
      }
    }

    const metaMap = new Map(state.userRecipeMeta.map((m) => [m.recipe_id, m]));
    for (const meta of backup.user_recipe_meta) {
      metaMap.set(meta.recipe_id, { ...meta, user_id: state.profile.id });
    }
    state.userRecipeMeta = Array.from(metaMap.values());

    const shopIds = new Set(state.shoppingList.map((s) => s.id));
    for (const shop of backup.shopping_list) {
      if (!shopIds.has(shop.id)) {
        state.shoppingList.push({ ...shop, user_id: state.profile.id });
        shopIds.add(shop.id);
      }
    }

    writeState(state);
    return state;
  }
}
