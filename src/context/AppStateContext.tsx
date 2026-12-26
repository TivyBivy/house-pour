import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import type {
  BarItem,
  HousePourBackup,
  PourLogEntry,
  Profile,
  Recipe,
  RecipeEvaluation,
  ShoppingListItem,
  Tag,
  ThemePreference,
  UserRecipeMeta,
} from '../types/domain';
import type {
  CreateTagInput,
  DataRepository,
  SaveBarItemInput,
  SavePourLogInput,
  SaveRecipeInput,
  UpdateTagInput,
} from '../data/repository';
import { LocalDemoRepository } from '../data/localRepository';
import { SupabaseRepository } from '../data/supabaseRepository';
import { isSupabaseConfigured, supabase } from '../data/supabaseClient';
import { buildTagIndex, type TagIndex } from '../lib/tagHierarchy';
import { evaluateRecipe } from '../lib/matchingEngine';
import { DEFAULT_EXPORT_PROMPT } from '../lib/exportFormatter';
import { useToast } from './ToastContext';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface AppStateContextValue {
  mode: 'supabase' | 'demo';
  isSupabaseConfigured: boolean;
  authUser: User | null;
  loading: boolean;
  profile: Profile;
  tags: Tag[];
  tagIndex: TagIndex;
  barItems: BarItem[];
  recipes: Recipe[];
  userRecipeMeta: UserRecipeMeta[];
  metaByRecipeId: Map<string, UserRecipeMeta>;
  shoppingList: ShoppingListItem[];
  pourLogs: PourLogEntry[];
  evaluationsByRecipeId: Map<string, RecipeEvaluation>;
  canInstallPwa: boolean;
  triggerPwaInstall: () => Promise<void>;
  // Auth
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string, displayName: string) => Promise<string>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  // Data actions
  updateProfile: (
    patch: Partial<Pick<Profile, 'display_name' | 'default_unit' | 'default_export_prompt' | 'theme'>>,
  ) => Promise<void>;
  createTag: (input: CreateTagInput) => Promise<Tag>;
  updateTag: (input: UpdateTagInput) => Promise<Tag>;
  deleteTag: (tagId: string) => Promise<void>;
  saveBarItem: (input: SaveBarItemInput) => Promise<BarItem>;
  addBarItemsBatch: (
    inputs: SaveBarItemInput[],
    restockIds?: string[],
  ) => Promise<{ added: number; restocked: number }>;
  toggleBarItemStock: (id: string, in_stock: boolean) => Promise<void>;
  deleteBarItem: (id: string) => Promise<void>;
  saveRecipe: (input: SaveRecipeInput) => Promise<Recipe>;
  deleteRecipe: (id: string) => Promise<void>;
  toggleRecipePublic: (id: string, is_public: boolean) => Promise<void>;
  toggleRecipeCurated: (id: string, is_curated: boolean) => Promise<void>;
  forkRecipe: (source: Recipe) => Promise<Recipe>;
  upsertUserRecipeMeta: (
    recipeId: string,
    patch: Partial<Pick<UserRecipeMeta, 'is_favorite' | 'private_rating' | 'private_notes'>>,
  ) => Promise<void>;
  savePourLog: (input: SavePourLogInput) => Promise<PourLogEntry>;
  togglePourLogPublic: (id: string, is_public: boolean) => Promise<void>;
  deletePourLog: (id: string) => Promise<void>;
  addShoppingItem: (input: { tag_id: string | null; custom_label: string }) => Promise<void>;
  toggleShoppingItem: (id: string, checked: boolean) => Promise<void>;
  deleteShoppingItem: (id: string) => Promise<void>;
  loadStarterClassics: () => Promise<void>;
  loadDemoBarPack: () => Promise<void>;
  importBackup: (backup: HousePourBackup, strategy: 'merge' | 'replace') => Promise<void>;
  refreshData: () => Promise<void>;
}

const DEFAULT_PROFILE: Profile = {
  id: 'pending',
  display_name: 'Home Bartender',
  is_admin: false,
  default_unit: 'oz',
  default_export_prompt: DEFAULT_EXPORT_PROMPT,
  theme: 'dark',
};

const AppStateContext = createContext<AppStateContextValue | null>(null);

function applyThemeToDocument(theme: ThemePreference) {
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) meta.setAttribute('content', theme);
  const tc = document.querySelector('meta[name="theme-color"]');
  if (tc) tc.setAttribute('content', theme === 'light' ? '#ece0c7' : '#16120d');
  try {
    localStorage.setItem('house-pour-theme', theme);
  } catch {
    // ignore
  }
}

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const { showToast } = useToast();
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  const [loading, setLoading] = useState(true);

  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [tags, setTags] = useState<Tag[]>([]);
  const [barItems, setBarItems] = useState<BarItem[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [userRecipeMeta, setUserRecipeMeta] = useState<UserRecipeMeta[]>([]);
  const [shoppingList, setShoppingList] = useState<ShoppingListItem[]>([]);
  const [pourLogs, setPourLogs] = useState<PourLogEntry[]>([]);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  // Capture PWA beforeinstallprompt
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // Sync Supabase Auth session if configured
  useEffect(() => {
    if (!supabase) {
      setAuthReady(true);
      return;
    }

    let mounted = true;
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (mounted) {
          setSession(data.session ?? null);
          setAuthReady(true);
        }
      })
      .catch(() => {
        if (mounted) setAuthReady(true);
      });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession ?? null);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const repository: DataRepository = useMemo(() => {
    if (supabase && session?.user) {
      return new SupabaseRepository(supabase, session.user);
    }
    return new LocalDemoRepository();
  }, [session?.user]);

  const loadAll = useCallback(async () => {
    if (!authReady) return;
    setLoading(true);
    try {
      const snap = await repository.loadSnapshot();
      setProfile(snap.profile);
      setTags(snap.tags);
      setBarItems(snap.barItems);
      setRecipes(snap.recipes);
      setUserRecipeMeta(snap.userRecipeMeta);
      setShoppingList(snap.shoppingList);
      setPourLogs(snap.pourLogs);
      applyThemeToDocument(snap.profile.theme);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load bar data', 'error');
    } finally {
      setLoading(false);
    }
  }, [authReady, repository, showToast]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const tagIndex = useMemo(() => buildTagIndex(tags), [tags]);

  const metaByRecipeId = useMemo(
    () => new Map(userRecipeMeta.map((m) => [m.recipe_id, m])),
    [userRecipeMeta],
  );

  const evaluationsByRecipeId = useMemo(() => {
    const map = new Map<string, RecipeEvaluation>();
    for (const recipe of recipes) {
      map.set(recipe.id, evaluateRecipe(recipe, barItems, tagIndex));
    }
    return map;
  }, [recipes, barItems, tagIndex]);

  const triggerPwaInstall = useCallback(async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const res = await installPrompt.userChoice;
    if (res.outcome === 'accepted') {
      showToast('House Pour added to your home screen');
    }
    setInstallPrompt(null);
  }, [installPrompt, showToast]);

  // Auth methods
  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      if (!supabase) throw new Error('Supabase is not configured.');
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw new Error(error.message);
      showToast('Welcome back to House Pour');
    },
    [showToast],
  );

  const signUpWithEmail = useCallback(
    async (email: string, password: string, displayName: string): Promise<string> => {
      if (!supabase) throw new Error('Supabase is not configured.');
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { display_name: displayName.trim() || 'Bartender' } },
      });
      if (error) throw new Error(error.message);
      if (data.session) {
        showToast('Account created & signed in');
        return 'signed_in';
      }
      showToast('Check your email to confirm your account', 'info');
      return 'confirm_email';
    },
    [showToast],
  );

  const signInWithGoogle = useCallback(async () => {
    if (!supabase) throw new Error('Supabase is not configured.');
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    });
    if (error) throw new Error(error.message);
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error(error.message);
    showToast('Signed out — switched to Demo Bar', 'info');
  }, [showToast]);

  // Data operations
  const updateProfile = useCallback(
    async (
      patch: Partial<
        Pick<Profile, 'display_name' | 'default_unit' | 'default_export_prompt' | 'theme'>
      >,
    ) => {
      const updated = await repository.updateProfile(patch);
      setProfile(updated);
      if (patch.theme) applyThemeToDocument(patch.theme);
      if (patch.display_name) {
        setRecipes((prev) =>
          prev.map((r) =>
            r.author_id === updated.id ? { ...r, author_display_name: updated.display_name } : r,
          ),
        );
        setPourLogs((prev) =>
          prev.map((log) =>
            log.user_id === updated.id
              ? { ...log, author_display_name: updated.display_name }
              : log,
          ),
        );
      }
    },
    [repository],
  );

  const createTag = useCallback(
    async (input: CreateTagInput) => {
      const created = await repository.createTag(input);
      setTags((prev) => [...prev, created]);
      showToast(`Created tag "${created.name}"`);
      return created;
    },
    [repository, showToast],
  );

  const updateTag = useCallback(
    async (input: UpdateTagInput) => {
      const updated = await repository.updateTag(input);
      setTags((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      showToast(`Updated tag "${updated.name}"`);
      return updated;
    },
    [repository, showToast],
  );

  const deleteTag = useCallback(
    async (tagId: string) => {
      await repository.deleteTag(tagId);
      setTags((prev) =>
        prev
          .filter((t) => t.id !== tagId)
          .map((t) => (t.parent_id === tagId ? { ...t, parent_id: null } : t)),
      );
      setBarItems((prev) =>
        prev.map((b) => ({ ...b, tag_ids: b.tag_ids.filter((id) => id !== tagId) })),
      );
      showToast('Custom tag removed', 'info');
    },
    [repository, showToast],
  );

  const saveBarItem = useCallback(
    async (input: SaveBarItemInput) => {
      const saved = await repository.saveBarItem(input);
      setBarItems((prev) => {
        const exists = prev.some((b) => b.id === saved.id);
        return exists ? prev.map((b) => (b.id === saved.id ? saved : b)) : [saved, ...prev];
      });
      showToast(input.id ? `Updated ${saved.name}` : `Added ${saved.name} to My Bar`);
      return saved;
    },
    [repository, showToast],
  );

  const addBarItemsBatch = useCallback(
    async (inputs: SaveBarItemInput[], restockIds: string[] = []) => {
      const createdItems: BarItem[] = [];
      for (const input of inputs) {
        // Strictly additive: never pass an existing ID to overwrite
        const { id: _ignored, ...newItemInput } = input;
        const created = await repository.saveBarItem(newItemInput);
        createdItems.push(created);
      }

      const restockedItems: BarItem[] = [];
      for (const id of restockIds) {
        const updated = await repository.toggleBarItemStock(id, true);
        restockedItems.push(updated);
      }

      if (createdItems.length > 0 || restockedItems.length > 0) {
        const restockMap = new Map(restockedItems.map((i) => [i.id, i]));
        setBarItems((prev) => {
          const updatedPrev = prev.map((b) => restockMap.get(b.id) ?? b);
          return [...createdItems.reverse(), ...updatedPrev];
        });

        const parts: string[] = [];
        if (createdItems.length > 0) {
          parts.push(
            `Added ${createdItems.length} ${createdItems.length === 1 ? 'item' : 'items'} to Cellar`,
          );
        }
        if (restockedItems.length > 0) {
          parts.push(`restocked ${restockedItems.length}`);
        }
        showToast(parts.join(' · '));
      }

      return { added: createdItems.length, restocked: restockedItems.length };
    },
    [repository, showToast],
  );

  const toggleBarItemStock = useCallback(
    async (id: string, in_stock: boolean) => {
      // Optimistic toggle
      setBarItems((prev) => prev.map((b) => (b.id === id ? { ...b, in_stock } : b)));
      try {
        await repository.toggleBarItemStock(id, in_stock);
      } catch (err) {
        setBarItems((prev) => prev.map((b) => (b.id === id ? { ...b, in_stock: !in_stock } : b)));
        showToast(err instanceof Error ? err.message : 'Failed to update stock', 'error');
      }
    },
    [repository, showToast],
  );

  const deleteBarItem = useCallback(
    async (id: string) => {
      await repository.deleteBarItem(id);
      setBarItems((prev) => prev.filter((b) => b.id !== id));
      showToast('Removed from bar inventory', 'info');
    },
    [repository, showToast],
  );

  const saveRecipe = useCallback(
    async (input: SaveRecipeInput) => {
      const saved = await repository.saveRecipe(input);
      setRecipes((prev) => {
        const exists = prev.some((r) => r.id === saved.id);
        return exists ? prev.map((r) => (r.id === saved.id ? saved : r)) : [saved, ...prev];
      });
      showToast(input.id ? `Saved changes to ${saved.name}` : `Added ${saved.name}`);
      return saved;
    },
    [repository, showToast],
  );

  const deleteRecipe = useCallback(
    async (id: string) => {
      await repository.deleteRecipe(id);
      setRecipes((prev) => prev.filter((r) => r.id !== id));
      setUserRecipeMeta((prev) => prev.filter((m) => m.recipe_id !== id));
      setPourLogs((prev) => prev.filter((log) => log.recipe_id !== id));
      showToast('Recipe deleted', 'info');
    },
    [repository, showToast],
  );

  const toggleRecipePublic = useCallback(
    async (id: string, is_public: boolean) => {
      const updated = await repository.toggleRecipePublic(id, is_public);
      setRecipes((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      if (!is_public) {
        setPourLogs((prev) =>
          prev.map((log) => (log.recipe_id === id ? { ...log, is_public: false } : log)),
        );
      }
      showToast(
        is_public ? 'Shared to Community Recipes' : 'Set back to Private',
        'info',
      );
    },
    [repository, showToast],
  );

  const toggleRecipeCurated = useCallback(
    async (id: string, is_curated: boolean) => {
      const updated = await repository.toggleRecipeCurated(id, is_curated);
      setRecipes((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      showToast(
        is_curated
          ? 'Published as House Curated for everyone'
          : 'Removed from House Curated',
        is_curated ? 'success' : 'info',
      );
    },
    [repository, showToast],
  );

  const forkRecipe = useCallback(
    async (source: Recipe) => {
      const forked = await repository.forkRecipe(source);
      setRecipes((prev) => [forked, ...prev]);
      showToast(`Forked "${source.name}" to My Recipes`);
      return forked;
    },
    [repository, showToast],
  );

  const upsertUserRecipeMeta = useCallback(
    async (
      recipeId: string,
      patch: Partial<Pick<UserRecipeMeta, 'is_favorite' | 'private_rating' | 'private_notes'>>,
    ) => {
      const updated = await repository.upsertUserRecipeMeta(recipeId, patch);
      setUserRecipeMeta((prev) => {
        const exists = prev.some((m) => m.recipe_id === recipeId);
        return exists
          ? prev.map((m) => (m.recipe_id === recipeId ? updated : m))
          : [...prev, updated];
      });
    },
    [repository],
  );

  const savePourLog = useCallback(
    async (input: SavePourLogInput) => {
      const saved = await repository.savePourLog(input);
      setPourLogs((prev) => {
        const exists = prev.some((entry) => entry.id === saved.id);
        return exists
          ? prev.map((entry) => (entry.id === saved.id ? saved : entry))
          : [saved, ...prev];
      });
      showToast(
        input.id
          ? 'Updated pour note'
          : saved.is_public
            ? 'Posted to Society Pour Log'
            : 'Saved private pour note',
      );
      return saved;
    },
    [repository, showToast],
  );

  const togglePourLogPublic = useCallback(
    async (id: string, is_public: boolean) => {
      try {
        const updated = await repository.togglePourLogPublic(id, is_public);
        setPourLogs((prev) => prev.map((entry) => (entry.id === updated.id ? updated : entry)));
        showToast(
          is_public ? 'Published note to Society Pour Log' : 'Set note back to Private',
          'info',
        );
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Could not update note visibility', 'error');
        throw err;
      }
    },
    [repository, showToast],
  );

  const deletePourLog = useCallback(
    async (id: string) => {
      await repository.deletePourLog(id);
      setPourLogs((prev) => prev.filter((entry) => entry.id !== id));
      showToast('Pour note deleted', 'info');
    },
    [repository, showToast],
  );

  const addShoppingItem = useCallback(
    async (input: { tag_id: string | null; custom_label: string }) => {
      const added = await repository.addShoppingItem(input);
      setShoppingList((prev) => {
        const exists = prev.some((s) => s.id === added.id);
        return exists ? prev.map((s) => (s.id === added.id ? added : s)) : [added, ...prev];
      });
      showToast(`Added "${added.custom_label}" to Shopping List`);
    },
    [repository, showToast],
  );

  const toggleShoppingItem = useCallback(
    async (id: string, checked: boolean) => {
      setShoppingList((prev) => prev.map((s) => (s.id === id ? { ...s, checked } : s)));
      await repository.toggleShoppingItem(id, checked);
    },
    [repository],
  );

  const deleteShoppingItem = useCallback(
    async (id: string) => {
      await repository.deleteShoppingItem(id);
      setShoppingList((prev) => prev.filter((s) => s.id !== id));
    },
    [repository],
  );

  const loadStarterClassics = useCallback(async () => {
    const count = await repository.loadStarterClassics();
    await loadAll();
    showToast(
      count > 0
        ? `Added ${count} starter classic recipes to your private book`
        : 'All starter classics are already in your recipes',
      count > 0 ? 'success' : 'info',
    );
  }, [repository, loadAll, showToast]);

  const loadDemoBarPack = useCallback(async () => {
    const count = await repository.loadDemoBarPack();
    await loadAll();
    showToast(
      count > 0
        ? `Stocked ${count} demo bottles, fresh prep & infusions`
        : 'Demo bar items are already in your bar',
      count > 0 ? 'success' : 'info',
    );
  }, [repository, loadAll, showToast]);

  const importBackup = useCallback(
    async (backup: HousePourBackup, strategy: 'merge' | 'replace') => {
      const snap = await repository.importBackup(backup, strategy);
      setProfile(snap.profile);
      setTags(snap.tags);
      setBarItems(snap.barItems);
      setRecipes(snap.recipes);
      setUserRecipeMeta(snap.userRecipeMeta);
      setShoppingList(snap.shoppingList);
      setPourLogs(snap.pourLogs);
      applyThemeToDocument(snap.profile.theme);
      showToast('Backup imported successfully');
    },
    [repository, showToast],
  );

  return (
    <AppStateContext.Provider
      value={{
        mode: repository.mode,
        isSupabaseConfigured,
        authUser: session?.user ?? null,
        loading,
        profile,
        tags,
        tagIndex,
        barItems,
        recipes,
        userRecipeMeta,
        metaByRecipeId,
        shoppingList,
        pourLogs,
        evaluationsByRecipeId,
        canInstallPwa: Boolean(installPrompt),
        triggerPwaInstall,
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle,
        signOut,
        updateProfile,
        createTag,
        updateTag,
        deleteTag,
        saveBarItem,
        addBarItemsBatch,
        toggleBarItemStock,
        deleteBarItem,
        saveRecipe,
        deleteRecipe,
        toggleRecipePublic,
        toggleRecipeCurated,
        forkRecipe,
        upsertUserRecipeMeta,
        savePourLog,
        togglePourLogPublic,
        deletePourLog,
        addShoppingItem,
        toggleShoppingItem,
        deleteShoppingItem,
        loadStarterClassics,
        loadDemoBarPack,
        importBackup,
        refreshData: loadAll,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used within AppStateProvider');
  return ctx;
}
