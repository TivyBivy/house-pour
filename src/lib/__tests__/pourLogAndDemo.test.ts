import { beforeEach, describe, expect, it } from 'vitest';
import { LocalDemoRepository } from '../../data/localRepository';
import { SEED_RECIPES } from '../../data/seedRecipes';

class MemoryStorage implements Storage {
  private store = new Map<string, string>();
  get length() {
    return this.store.size;
  }
  clear() {
    this.store.clear();
  }
  getItem(key: string) {
    return this.store.has(key) ? this.store.get(key)! : null;
  }
  key(index: number) {
    return Array.from(this.store.keys())[index] ?? null;
  }
  removeItem(key: string) {
    this.store.delete(key);
  }
  setItem(key: string, value: string) {
    this.store.set(key, value);
  }
}

describe('LocalDemoRepository integrity & Pour Log', () => {
  beforeEach(() => {
    Object.defineProperty(globalThis, 'localStorage', {
      value: new MemoryStorage(),
      configurable: true,
      writable: true,
    });
  });

  it('loads all curated and demo community recipes with zero duplicate IDs', async () => {
    const repo = new LocalDemoRepository();
    const snap = await repo.loadSnapshot();

    const ids = snap.recipes.map((r) => r.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);

    const names = new Set(snap.recipes.map((r) => r.name));
    expect(names.has('Saturn')).toBe(true);
    expect(names.has('Bijou')).toBe(true);
    expect(names.has('Bitter Kingston Daiquiri')).toBe(true);
    expect(names.has('Midnight Rye Spritz')).toBe(true);
    expect(snap.recipes.length).toBe(SEED_RECIPES.length + 2);
  });

  it('repairs legacy localStorage demo recipe ID collisions on load', async () => {
    const repo = new LocalDemoRepository();
    const initial = await repo.loadSnapshot();

    // Simulate a legacy state where Bitter Kingston Daiquiri collided with ...0091
    const legacy = {
      ...initial,
      recipes: initial.recipes
        .filter((r) => r.name !== 'Saturn')
        .map((r) =>
          r.name === 'Bitter Kingston Daiquiri'
            ? { ...r, id: '20000000-0000-4000-8000-000000000091' }
            : r,
        ),
    };
    localStorage.setItem('house-pour-demo-state-v1', JSON.stringify(legacy));

    const repaired = await repo.loadSnapshot();
    const ids = repaired.recipes.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(repaired.recipes.some((r) => r.name === 'Saturn')).toBe(true);
    expect(repaired.recipes.some((r) => r.name === 'Bitter Kingston Daiquiri')).toBe(true);
  });

  it('creates, updates visibility, and deletes pour logs linked to a cocktail', async () => {
    const repo = new LocalDemoRepository();
    const snap = await repo.loadSnapshot();
    const manhattan = snap.recipes.find((r) => r.name === 'Manhattan')!;

    const created = await repo.savePourLog({
      recipe_id: manhattan.id,
      body: 'Great balance with 2 dashes Angostura.',
      rating: 5,
      bottles_used: ['Rittenhouse Rye BiB'],
      is_public: false,
    });
    expect(created.is_public).toBe(false);
    expect(created.recipe_id).toBe(manhattan.id);

    const published = await repo.togglePourLogPublic(created.id, true);
    expect(published.is_public).toBe(true);

    await repo.deletePourLog(created.id);
    const after = await repo.loadSnapshot();
    expect(after.pourLogs.some((l) => l.id === created.id)).toBe(false);
  });

  it('prevents publishing a public pour note on a private recipe', async () => {
    const repo = new LocalDemoRepository();
    const privateRecipe = await repo.saveRecipe({
      name: 'Secret House Test',
      style_tags: ['Boozy'],
      glassware: 'Coupe',
      ice: 'None (Up)',
      instructions: 'Stir and strain.',
      creator_note: null,
      is_public: false,
      ingredients: [],
    });

    await expect(
      repo.savePourLog({
        recipe_id: privateRecipe.id,
        body: 'Should not publish while recipe is private.',
        rating: 4,
        bottles_used: [],
        is_public: true,
      }),
    ).rejects.toThrow(/Publish this recipe first/i);

    const privateLog = await repo.savePourLog({
      recipe_id: privateRecipe.id,
      body: 'Private tasting note works fine.',
      rating: 4,
      bottles_used: [],
      is_public: false,
    });
    expect(privateLog.is_public).toBe(false);
  });
});
