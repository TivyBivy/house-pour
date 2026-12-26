import type {
  BarItem,
  BarSection,
  HousePourBackup,
  PourLogEntry,
  Profile,
  Recipe,
  RecipeIngredient,
  ShoppingListItem,
  Tag,
  TagCategoryGroup,
  UserRecipeMeta,
} from '../types/domain';

export interface AppSnapshot {
  profile: Profile;
  tags: Tag[];
  barItems: BarItem[];
  recipes: Recipe[];
  userRecipeMeta: UserRecipeMeta[];
  shoppingList: ShoppingListItem[];
  pourLogs: PourLogEntry[];
}

export interface CreateTagInput {
  name: string;
  parent_id: string | null;
  category_group: TagCategoryGroup;
}

export interface UpdateTagInput {
  id: string;
  name: string;
  parent_id: string | null;
  category_group: TagCategoryGroup;
}

export interface SaveBarItemInput {
  id?: string;
  name: string;
  section: BarSection;
  in_stock: boolean;
  abv: number | null;
  notes: string | null;
  made_date: string | null;
  tag_ids: string[];
}

export interface SaveRecipeInput {
  id?: string;
  name: string;
  variant_group?: string | null;
  variant_label?: string | null;
  style_tags: string[];
  glassware: string | null;
  ice: string | null;
  instructions: string;
  creator_note: string | null;
  is_public: boolean;
  is_curated?: boolean;
  ingredients: Omit<RecipeIngredient, 'id' | 'recipe_id'>[];
}

export interface SavePourLogInput {
  id?: string;
  recipe_id: string;
  body: string;
  rating: number | null;
  bottles_used: string[];
  is_public: boolean;
}

export interface DataRepository {
  mode: 'supabase' | 'demo';
  loadSnapshot(): Promise<AppSnapshot>;
  updateProfile(patch: Partial<Pick<Profile, 'display_name' | 'default_unit' | 'default_export_prompt' | 'theme'>>): Promise<Profile>;
  createTag(input: CreateTagInput): Promise<Tag>;
  updateTag(input: UpdateTagInput): Promise<Tag>;
  deleteTag(tagId: string): Promise<void>;
  saveBarItem(input: SaveBarItemInput): Promise<BarItem>;
  toggleBarItemStock(id: string, in_stock: boolean): Promise<BarItem>;
  deleteBarItem(id: string): Promise<void>;
  saveRecipe(input: SaveRecipeInput): Promise<Recipe>;
  deleteRecipe(id: string): Promise<void>;
  toggleRecipePublic(id: string, is_public: boolean): Promise<Recipe>;
  toggleRecipeCurated(id: string, is_curated: boolean): Promise<Recipe>;
  forkRecipe(source: Recipe): Promise<Recipe>;
  upsertUserRecipeMeta(
    recipeId: string,
    patch: Partial<Pick<UserRecipeMeta, 'is_favorite' | 'private_rating' | 'private_notes'>>,
  ): Promise<UserRecipeMeta>;
  savePourLog(input: SavePourLogInput): Promise<PourLogEntry>;
  togglePourLogPublic(id: string, is_public: boolean): Promise<PourLogEntry>;
  deletePourLog(id: string): Promise<void>;
  addShoppingItem(input: { tag_id: string | null; custom_label: string }): Promise<ShoppingListItem>;
  toggleShoppingItem(id: string, checked: boolean): Promise<ShoppingListItem>;
  deleteShoppingItem(id: string): Promise<void>;
  loadStarterClassics(): Promise<number>;
  loadDemoBarPack(): Promise<number>;
  importBackup(backup: HousePourBackup, strategy: 'merge' | 'replace'): Promise<AppSnapshot>;
}
