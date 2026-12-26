import type { SupabaseClient, User } from '@supabase/supabase-js';
import type {
  BarItem,
  HousePourBackup,
  PourLogEntry,
  Profile,
  Recipe,
  RecipeIngredient,
  ShoppingListItem,
  Tag,
  UserRecipeMeta,
} from '../types/domain';
import type {
  AppSnapshot,
  CreateTagInput,
  DataRepository,
  SaveBarItemInput,
  SavePourLogInput,
  SaveRecipeInput,
  UpdateTagInput,
} from './repository';
import { DEFAULT_EXPORT_PROMPT } from '../lib/exportFormatter';
import { slugifyTag } from '../lib/tagHierarchy';
import { buildDemoBarItems } from './seedDemoBar';
import { SEED_RECIPES } from './seedRecipes';

interface RawRecipeRow {
  id: string;
  author_id: string | null;
  forked_from_id: string | null;
  variant_group: string | null;
  variant_label: string | null;
  name: string;
  style_tags: string[] | null;
  glassware: string | null;
  ice: string | null;
  instructions: string;
  creator_note: string | null;
  is_public: boolean;
  is_curated: boolean;
  is_favorite_default: boolean;
  created_at: string;
  profiles?: { display_name: string } | { display_name: string }[] | null;
  recipe_ingredients?: RecipeIngredient[] | null;
}

interface RawPourLogRow {
  id: string;
  user_id: string;
  recipe_id: string;
  body: string;
  rating: number | null;
  bottles_used: string[] | null;
  is_public: boolean;
  created_at: string;
  updated_at: string;
  profiles?: { display_name: string } | { display_name: string }[] | null;
}

function mapRawPourLog(row: RawPourLogRow): PourLogEntry {
  const profileObj = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
  return {
    id: row.id,
    user_id: row.user_id,
    author_display_name: profileObj?.display_name || 'Bartender',
    recipe_id: row.recipe_id,
    body: row.body,
    rating: row.rating !== null && row.rating !== undefined ? Number(row.rating) : null,
    bottles_used: row.bottles_used ?? [],
    is_public: row.is_public,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function mapRawRecipe(row: RawRecipeRow): Recipe {
  const profileObj = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
  const authorName =
    row.is_curated && !row.author_id
      ? 'House'
      : profileObj?.display_name || (row.is_curated ? 'House' : 'Bartender');

  return {
    id: row.id,
    author_id: row.author_id,
    author_display_name: authorName,
    forked_from_id: row.forked_from_id,
    variant_group: row.variant_group ?? null,
    variant_label: row.variant_label ?? null,
    name: row.name,
    style_tags: row.style_tags ?? [],
    glassware: row.glassware,
    ice: row.ice,
    instructions: row.instructions ?? '',
    creator_note: row.creator_note,
    is_public: row.is_public,
    is_curated: row.is_curated,
    is_favorite_default: row.is_favorite_default,
    created_at: row.created_at,
    ingredients: [...(row.recipe_ingredients ?? [])]
      .map((i) => ({
        ...i,
        amount: i.amount !== null && i.amount !== undefined ? Number(i.amount) : null,
        substitute_tag_ids: i.substitute_tag_ids ?? [],
      }))
      .sort((a, b) => a.sort_order - b.sort_order),
  };
}

export class SupabaseRepository implements DataRepository {
  mode: 'supabase' = 'supabase';
  private client: SupabaseClient;
  private user: User;

  constructor(client: SupabaseClient, user: User) {
    this.client = client;
    this.user = user;
  }

  private async ensureProfile(): Promise<Profile> {
    const { data, error } = await this.client
      .from('profiles')
      .select('id, display_name, is_admin, default_unit, default_export_prompt, theme')
      .eq('id', this.user.id)
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (data) {
      return { ...(data as Profile), email: this.user.email };
    }

    const fallbackName =
      (this.user.user_metadata?.display_name as string | undefined) ||
      this.user.email?.split('@')[0] ||
      'Bartender';

    const { data: created, error: insertErr } = await this.client
      .from('profiles')
      .insert({
        id: this.user.id,
        display_name: fallbackName.slice(0, 60),
        default_unit: 'oz',
        default_export_prompt: DEFAULT_EXPORT_PROMPT,
        theme: 'dark',
      })
      .select('id, display_name, is_admin, default_unit, default_export_prompt, theme')
      .single();

    if (insertErr) throw new Error(insertErr.message);
    return { ...(created as Profile), email: this.user.email };
  }

  async loadSnapshot(): Promise<AppSnapshot> {
    const profile = await this.ensureProfile();

    const [tagsRes, barRes, recipesRes, metaRes, shoppingRes, pourLogsRes] = await Promise.all([
      this.client
        .from('tags')
        .select('id, user_id, name, slug, parent_id, category_group')
        .order('name'),
      this.client
        .from('bar_items')
        .select('id, user_id, name, section, in_stock, abv, notes, made_date, tag_ids, created_at')
        .eq('user_id', this.user.id)
        .order('created_at', { ascending: false }),
      this.client
        .from('recipes')
        .select(
          `
          id, author_id, forked_from_id, variant_group, variant_label, name, style_tags, glassware, ice,
          instructions, creator_note, is_public, is_curated, is_favorite_default, created_at,
          profiles ( display_name ),
          recipe_ingredients (
            id, recipe_id, amount, unit, tag_id, exact_item_name,
            is_exact_required, substitute_tag_ids, is_optional_garnish, sort_order
          )
        `,
        )
        .order('created_at', { ascending: false }),
      this.client
        .from('user_recipe_meta')
        .select('user_id, recipe_id, is_favorite, private_rating, private_notes')
        .eq('user_id', this.user.id),
      this.client
        .from('shopping_list_items')
        .select('id, user_id, tag_id, custom_label, checked, created_at')
        .eq('user_id', this.user.id)
        .order('created_at', { ascending: false }),
      this.client
        .from('pour_logs')
        .select(
          `
          id, user_id, recipe_id, body, rating, bottles_used, is_public, created_at, updated_at,
          profiles ( display_name )
        `,
        )
        .order('created_at', { ascending: false }),
    ]);

    if (tagsRes.error) throw new Error(tagsRes.error.message);
    if (barRes.error) throw new Error(barRes.error.message);
    if (recipesRes.error) throw new Error(recipesRes.error.message);
    if (metaRes.error) throw new Error(metaRes.error.message);
    if (shoppingRes.error) throw new Error(shoppingRes.error.message);
    if (pourLogsRes.error) throw new Error(pourLogsRes.error.message);

    const barItems: BarItem[] = (barRes.data ?? []).map((row) => ({
      ...row,
      abv: row.abv !== null && row.abv !== undefined ? Number(row.abv) : null,
      tag_ids: row.tag_ids ?? [],
    })) as BarItem[];

    const recipes: Recipe[] = ((recipesRes.data ?? []) as unknown as RawRecipeRow[]).map(
      mapRawRecipe,
    );

    const pourLogs: PourLogEntry[] = (
      (pourLogsRes.data ?? []) as unknown as RawPourLogRow[]
    ).map(mapRawPourLog);

    return {
      profile,
      tags: (tagsRes.data ?? []) as Tag[],
      barItems,
      recipes,
      userRecipeMeta: (metaRes.data ?? []) as UserRecipeMeta[],
      shoppingList: (shoppingRes.data ?? []) as ShoppingListItem[],
      pourLogs,
    };
  }

  async updateProfile(
    patch: Partial<Pick<Profile, 'display_name' | 'default_unit' | 'default_export_prompt' | 'theme'>>,
  ): Promise<Profile> {
    const { data, error } = await this.client
      .from('profiles')
      .update(patch)
      .eq('id', this.user.id)
      .select('id, display_name, is_admin, default_unit, default_export_prompt, theme')
      .single();

    if (error) throw new Error(error.message);
    return { ...(data as Profile), email: this.user.email };
  }

  async createTag(input: CreateTagInput): Promise<Tag> {
    const slug = `${slugifyTag(input.name)}-${Math.random().toString(36).slice(2, 6)}`;
    const { data, error } = await this.client
      .from('tags')
      .insert({
        user_id: this.user.id,
        name: input.name.trim(),
        slug,
        parent_id: input.parent_id,
        category_group: input.category_group,
      })
      .select('id, user_id, name, slug, parent_id, category_group')
      .single();

    if (error) throw new Error(error.message);
    return data as Tag;
  }

  async updateTag(input: UpdateTagInput): Promise<Tag> {
    const { data, error } = await this.client
      .from('tags')
      .update({
        name: input.name.trim(),
        parent_id: input.parent_id,
        category_group: input.category_group,
      })
      .eq('id', input.id)
      .eq('user_id', this.user.id)
      .select('id, user_id, name, slug, parent_id, category_group')
      .single();

    if (error) throw new Error(error.message);
    return data as Tag;
  }

  async deleteTag(tagId: string): Promise<void> {
    const { error } = await this.client
      .from('tags')
      .delete()
      .eq('id', tagId)
      .eq('user_id', this.user.id);
    if (error) throw new Error(error.message);
  }

  async saveBarItem(input: SaveBarItemInput): Promise<BarItem> {
    const payload = {
      user_id: this.user.id,
      name: input.name.trim(),
      section: input.section,
      in_stock: input.in_stock,
      abv: input.abv,
      notes: input.notes?.trim() || null,
      made_date: input.made_date || null,
      tag_ids: input.tag_ids,
    };

    const query = input.id
      ? this.client
          .from('bar_items')
          .update(payload)
          .eq('id', input.id)
          .eq('user_id', this.user.id)
      : this.client.from('bar_items').insert(payload);

    const { data, error } = await query
      .select('id, user_id, name, section, in_stock, abv, notes, made_date, tag_ids, created_at')
      .single();

    if (error) throw new Error(error.message);
    return {
      ...(data as BarItem),
      abv: data.abv !== null && data.abv !== undefined ? Number(data.abv) : null,
      tag_ids: data.tag_ids ?? [],
    };
  }

  async toggleBarItemStock(id: string, in_stock: boolean): Promise<BarItem> {
    const { data, error } = await this.client
      .from('bar_items')
      .update({ in_stock })
      .eq('id', id)
      .eq('user_id', this.user.id)
      .select('id, user_id, name, section, in_stock, abv, notes, made_date, tag_ids, created_at')
      .single();

    if (error) throw new Error(error.message);
    return {
      ...(data as BarItem),
      abv: data.abv !== null && data.abv !== undefined ? Number(data.abv) : null,
      tag_ids: data.tag_ids ?? [],
    };
  }

  async deleteBarItem(id: string): Promise<void> {
    const { error } = await this.client
      .from('bar_items')
      .delete()
      .eq('id', id)
      .eq('user_id', this.user.id);
    if (error) throw new Error(error.message);
  }

  private async fetchRecipeById(recipeId: string): Promise<Recipe> {
    const { data, error } = await this.client
      .from('recipes')
      .select(
        `
        id, author_id, forked_from_id, variant_group, variant_label, name, style_tags, glassware, ice,
        instructions, creator_note, is_public, is_curated, is_favorite_default, created_at,
        profiles ( display_name ),
        recipe_ingredients (
          id, recipe_id, amount, unit, tag_id, exact_item_name,
          is_exact_required, substitute_tag_ids, is_optional_garnish, sort_order
        )
      `,
      )
      .eq('id', recipeId)
      .single();

    if (error) throw new Error(error.message);
    return mapRawRecipe(data as unknown as RawRecipeRow);
  }

  async saveRecipe(input: SaveRecipeInput): Promise<Recipe> {
    const isCurated = Boolean(input.is_curated);
    const isPublic = isCurated ? true : input.is_public;
    const baseFields = {
      name: input.name.trim(),
      variant_group: input.variant_group?.trim() || null,
      variant_label: input.variant_label?.trim() || null,
      style_tags: input.style_tags,
      glassware: input.glassware?.trim() || null,
      ice: input.ice?.trim() || null,
      instructions: input.instructions.trim(),
      creator_note: input.creator_note?.trim() || null,
      is_public: isPublic,
      ...(input.is_curated !== undefined ? { is_curated: isCurated } : {}),
    };

    let recipeId = input.id;
    if (recipeId) {
      // RLS enforces author_id = auth.uid() OR private.is_admin()
      const { error: updErr } = await this.client
        .from('recipes')
        .update(baseFields)
        .eq('id', recipeId);
      if (updErr) throw new Error(updErr.message);

      const { error: delIngErr } = await this.client
        .from('recipe_ingredients')
        .delete()
        .eq('recipe_id', recipeId);
      if (delIngErr) throw new Error(delIngErr.message);
    } else {
      const { data: created, error: insErr } = await this.client
        .from('recipes')
        .insert({
          author_id: this.user.id,
          ...baseFields,
          is_curated: isCurated,
        })
        .select('id')
        .single();
      if (insErr) throw new Error(insErr.message);
      recipeId = created.id as string;
    }

    if (input.ingredients.length > 0) {
      const rows = input.ingredients.map((ing, idx) => ({
        recipe_id: recipeId!,
        amount: ing.amount,
        unit: ing.unit || 'oz',
        tag_id: ing.tag_id,
        exact_item_name: ing.exact_item_name?.trim() || null,
        is_exact_required: ing.is_exact_required,
        substitute_tag_ids: ing.substitute_tag_ids ?? [],
        is_optional_garnish: ing.is_optional_garnish,
        sort_order: idx,
      }));
      const { error: ingErr } = await this.client.from('recipe_ingredients').insert(rows);
      if (ingErr) throw new Error(ingErr.message);
    }

    return this.fetchRecipeById(recipeId!);
  }

  async deleteRecipe(id: string): Promise<void> {
    // RLS enforces author_id = auth.uid() OR private.is_admin()
    const { error } = await this.client
      .from('recipes')
      .delete()
      .eq('id', id);
    if (error) throw new Error(error.message);
  }

  async toggleRecipePublic(id: string, is_public: boolean): Promise<Recipe> {
    const patch = is_public ? { is_public: true } : { is_public: false, is_curated: false };
    const { error } = await this.client
      .from('recipes')
      .update(patch)
      .eq('id', id);
    if (error) throw new Error(error.message);
    return this.fetchRecipeById(id);
  }

  async toggleRecipeCurated(id: string, is_curated: boolean): Promise<Recipe> {
    const patch = is_curated ? { is_curated: true, is_public: true } : { is_curated: false };
    const { error } = await this.client
      .from('recipes')
      .update(patch)
      .eq('id', id);
    if (error) throw new Error(error.message);
    return this.fetchRecipeById(id);
  }

  async forkRecipe(source: Recipe): Promise<Recipe> {
    const { data: created, error } = await this.client
      .from('recipes')
      .insert({
        author_id: this.user.id,
        forked_from_id: source.id,
        variant_group: source.variant_group ?? null,
        variant_label: source.variant_label ? `${source.variant_label} (My Riff)` : 'My Riff',
        name: source.name,
        style_tags: source.style_tags,
        glassware: source.glassware,
        ice: source.ice,
        instructions: source.instructions,
        creator_note: source.creator_note,
        is_public: false,
        is_curated: false,
      })
      .select('id')
      .single();

    if (error) throw new Error(error.message);
    const newId = created.id as string;

    if (source.ingredients.length > 0) {
      const rows = source.ingredients.map((ing, idx) => ({
        recipe_id: newId,
        amount: ing.amount,
        unit: ing.unit,
        tag_id: ing.tag_id,
        exact_item_name: ing.exact_item_name,
        is_exact_required: ing.is_exact_required,
        substitute_tag_ids: ing.substitute_tag_ids ?? [],
        is_optional_garnish: ing.is_optional_garnish,
        sort_order: idx,
      }));
      const { error: ingErr } = await this.client.from('recipe_ingredients').insert(rows);
      if (ingErr) throw new Error(ingErr.message);
    }

    return this.fetchRecipeById(newId);
  }

  async upsertUserRecipeMeta(
    recipeId: string,
    patch: Partial<Pick<UserRecipeMeta, 'is_favorite' | 'private_rating' | 'private_notes'>>,
  ): Promise<UserRecipeMeta> {
    const { data: existing } = await this.client
      .from('user_recipe_meta')
      .select('user_id, recipe_id, is_favorite, private_rating, private_notes')
      .eq('user_id', this.user.id)
      .eq('recipe_id', recipeId)
      .maybeSingle();

    const payload = {
      user_id: this.user.id,
      recipe_id: recipeId,
      is_favorite: patch.is_favorite ?? existing?.is_favorite ?? false,
      private_rating:
        patch.private_rating !== undefined
          ? patch.private_rating
          : existing?.private_rating ?? null,
      private_notes:
        patch.private_notes !== undefined
          ? patch.private_notes
          : existing?.private_notes ?? null,
    };

    const { data, error } = await this.client
      .from('user_recipe_meta')
      .upsert(payload, { onConflict: 'user_id,recipe_id' })
      .select('user_id, recipe_id, is_favorite, private_rating, private_notes')
      .single();

    if (error) throw new Error(error.message);
    return data as UserRecipeMeta;
  }

  async savePourLog(input: SavePourLogInput): Promise<PourLogEntry> {
    const trimmedBody = input.body.trim();
    if (!trimmedBody) throw new Error('Please write a tasting note before saving.');

    const cleanedBottles = Array.from(
      new Set(input.bottles_used.map((b) => b.trim()).filter(Boolean)),
    );

    const selectClause = `
      id, user_id, recipe_id, body, rating, bottles_used, is_public, created_at, updated_at,
      profiles ( display_name )
    `;

    if (input.id) {
      const { data, error } = await this.client
        .from('pour_logs')
        .update({
          body: trimmedBody,
          rating: input.rating,
          bottles_used: cleanedBottles,
          is_public: input.is_public,
        })
        .eq('id', input.id)
        .eq('user_id', this.user.id)
        .select(selectClause)
        .single();

      if (error) throw new Error(error.message);
      return mapRawPourLog(data as unknown as RawPourLogRow);
    }

    const { data, error } = await this.client
      .from('pour_logs')
      .insert({
        user_id: this.user.id,
        recipe_id: input.recipe_id,
        body: trimmedBody,
        rating: input.rating,
        bottles_used: cleanedBottles,
        is_public: input.is_public,
      })
      .select(selectClause)
      .single();

    if (error) throw new Error(error.message);
    return mapRawPourLog(data as unknown as RawPourLogRow);
  }

  async togglePourLogPublic(id: string, is_public: boolean): Promise<PourLogEntry> {
    const { data, error } = await this.client
      .from('pour_logs')
      .update({ is_public })
      .eq('id', id)
      .eq('user_id', this.user.id)
      .select(
        `
        id, user_id, recipe_id, body, rating, bottles_used, is_public, created_at, updated_at,
        profiles ( display_name )
      `,
      )
      .single();

    if (error) throw new Error(error.message);
    return mapRawPourLog(data as unknown as RawPourLogRow);
  }

  async deletePourLog(id: string): Promise<void> {
    const { error } = await this.client.from('pour_logs').delete().eq('id', id);
    if (error) throw new Error(error.message);
  }

  async addShoppingItem(input: {
    tag_id: string | null;
    custom_label: string;
  }): Promise<ShoppingListItem> {
    const { data, error } = await this.client
      .from('shopping_list_items')
      .insert({
        user_id: this.user.id,
        tag_id: input.tag_id,
        custom_label: input.custom_label.trim(),
        checked: false,
      })
      .select('id, user_id, tag_id, custom_label, checked, created_at')
      .single();

    if (error) throw new Error(error.message);
    return data as ShoppingListItem;
  }

  async toggleShoppingItem(id: string, checked: boolean): Promise<ShoppingListItem> {
    const { data, error } = await this.client
      .from('shopping_list_items')
      .update({ checked })
      .eq('id', id)
      .eq('user_id', this.user.id)
      .select('id, user_id, tag_id, custom_label, checked, created_at')
      .single();

    if (error) throw new Error(error.message);
    return data as ShoppingListItem;
  }

  async deleteShoppingItem(id: string): Promise<void> {
    const { error } = await this.client
      .from('shopping_list_items')
      .delete()
      .eq('id', id)
      .eq('user_id', this.user.id);
    if (error) throw new Error(error.message);
  }

  async loadStarterClassics(): Promise<number> {
    const { data: existing } = await this.client
      .from('recipes')
      .select('name')
      .eq('author_id', this.user.id);

    const existingNames = new Set((existing ?? []).map((r) => String(r.name).toLowerCase()));
    let added = 0;

    for (const seed of SEED_RECIPES) {
      if (existingNames.has(seed.name.toLowerCase())) continue;
      await this.forkRecipe(seed);
      added += 1;
    }

    return added;
  }

  async loadDemoBarPack(): Promise<number> {
    const { data: existing } = await this.client
      .from('bar_items')
      .select('name')
      .eq('user_id', this.user.id);

    const existingNames = new Set((existing ?? []).map((b) => String(b.name).toLowerCase()));
    const toInsert = buildDemoBarItems(this.user.id).filter(
      (item) => !existingNames.has(item.name.toLowerCase()),
    );

    if (toInsert.length === 0) return 0;

    const { error } = await this.client.from('bar_items').insert(toInsert);
    if (error) throw new Error(error.message);
    return toInsert.length;
  }

  async importBackup(
    backup: HousePourBackup,
    strategy: 'merge' | 'replace',
  ): Promise<AppSnapshot> {
    if (strategy === 'replace') {
      await Promise.all([
        this.client.from('bar_items').delete().eq('user_id', this.user.id),
        this.client.from('recipes').delete().eq('author_id', this.user.id),
        this.client.from('shopping_list_items').delete().eq('user_id', this.user.id),
      ]);
    }

    // Insert custom tags
    const tagIdMap = new Map<string, string>();
    for (const tag of backup.custom_tags) {
      const created = await this.createTag({
        name: tag.name,
        parent_id: tag.parent_id ? tagIdMap.get(tag.parent_id) ?? tag.parent_id : null,
        category_group: tag.category_group,
      });
      tagIdMap.set(tag.id, created.id);
    }

    if (backup.bar_items.length > 0) {
      const rows = backup.bar_items.map((item) => ({
        user_id: this.user.id,
        name: item.name,
        section: item.section,
        in_stock: item.in_stock,
        abv: item.abv,
        notes: item.notes,
        made_date: item.made_date,
        tag_ids: (item.tag_ids ?? []).map((id) => tagIdMap.get(id) ?? id),
      }));
      await this.client.from('bar_items').insert(rows);
    }

    for (const rec of backup.recipes) {
      await this.saveRecipe({
        name: rec.name,
        style_tags: rec.style_tags ?? [],
        glassware: rec.glassware,
        ice: rec.ice,
        instructions: rec.instructions,
        creator_note: rec.creator_note,
        is_public: false,
        ingredients: (rec.ingredients ?? []).map((ing, idx) => ({
          amount: ing.amount,
          unit: ing.unit,
          tag_id: ing.tag_id ? tagIdMap.get(ing.tag_id) ?? ing.tag_id : null,
          exact_item_name: ing.exact_item_name,
          is_exact_required: ing.is_exact_required,
          substitute_tag_ids: (ing.substitute_tag_ids ?? []).map((id) => tagIdMap.get(id) ?? id),
          is_optional_garnish: ing.is_optional_garnish,
          sort_order: idx,
        })),
      });
    }

    if (backup.shopping_list.length > 0) {
      await this.client.from('shopping_list_items').insert(
        backup.shopping_list.map((s) => ({
          user_id: this.user.id,
          tag_id: s.tag_id ? tagIdMap.get(s.tag_id) ?? s.tag_id : null,
          custom_label: s.custom_label,
          checked: s.checked,
        })),
      );
    }

    return this.loadSnapshot();
  }
}
