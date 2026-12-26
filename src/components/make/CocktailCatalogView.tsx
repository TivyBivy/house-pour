import { useMemo, useState } from 'react';
import {
  Dices,
  Feather,
  Search,
  Star,
  X,
} from 'lucide-react';
import {
  DRINK_STYLES,
  type DrinkStyle,
  type ReadinessFilter,
  type RecipeEvaluation,
  type RecipeSourceFilter,
} from '../../types/domain';
import { BASE_SPIRIT_FILTERS } from '../../data/seedTags';
import { useAppState } from '../../context/AppStateContext';
import {
  computeWhatToBuyNext,
  recipeMatchesBaseSpirits,
  recipeMatchesSearch,
} from '../../lib/matchingEngine';
import { RecipeCard } from './RecipeCard';
import { WhatToBuyNextBar } from './WhatToBuyNextBar';
import { DealersChoiceModal } from './DealersChoiceModal';

interface CocktailCatalogViewProps {
  onSelectRecipe: (recipeId: string) => void;
  onOpenExport: () => void;
  onGoToBar: () => void;
}

export function CocktailCatalogView({
  onSelectRecipe,
  onOpenExport,
  onGoToBar,
}: CocktailCatalogViewProps) {
  const {
    profile,
    recipes,
    barItems,
    tagIndex,
    metaByRecipeId,
    evaluationsByRecipeId,
    loadDemoBarPack,
  } = useAppState();

  const [search, setSearch] = useState('');
  const [readiness, setReadiness] = useState<ReadinessFilter>('all');
  const [sourceFilter, setSourceFilter] = useState<RecipeSourceFilter>('all');
  const [selectedStyles, setSelectedStyles] = useState<DrinkStyle[]>([]);
  const [selectedSpirits, setSelectedSpirits] = useState<string[]>([]);
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const [dealersChoiceOpen, setDealersChoiceOpen] = useState(false);
  const [pickedEval, setPickedEval] = useState<RecipeEvaluation | null>(null);

  const accessibleRecipes = useMemo(
    () =>
      recipes.filter((r) => r.author_id === profile.id || r.is_curated || r.is_public),
    [recipes, profile.id],
  );

  const sourceCounts = useMemo(() => {
    let curated = 0;
    let community = 0;
    for (const r of accessibleRecipes) {
      if (r.is_curated) curated += 1;
      else community += 1;
    }
    return { all: accessibleRecipes.length, curated, community };
  }, [accessibleRecipes]);

  const scopedEvaluations = useMemo(() => {
    const filteredRecipes = accessibleRecipes.filter((r) => {
      if (sourceFilter === 'curated') return r.is_curated;
      if (sourceFilter === 'community') return !r.is_curated;
      return true;
    });

    return filteredRecipes
      .map((r) => evaluationsByRecipeId.get(r.id))
      .filter((ev): ev is RecipeEvaluation => Boolean(ev));
  }, [accessibleRecipes, sourceFilter, evaluationsByRecipeId]);

  const preReadinessEvaluations = useMemo(() => {
    return scopedEvaluations.filter((ev) => {
      const meta = metaByRecipeId.get(ev.recipe.id);
      if (favoritesOnly && !meta?.is_favorite) return false;
      if (!recipeMatchesSearch(ev.recipe, search, tagIndex, meta?.private_notes)) return false;
      if (
        selectedStyles.length > 0 &&
        !selectedStyles.every((style) => ev.recipe.style_tags.includes(style))
      ) {
        return false;
      }
      if (!recipeMatchesBaseSpirits(ev.recipe, selectedSpirits, tagIndex)) return false;
      return true;
    });
  }, [
    scopedEvaluations,
    favoritesOnly,
    search,
    selectedStyles,
    selectedSpirits,
    tagIndex,
    metaByRecipeId,
  ]);

  const counts = useMemo(() => {
    let ready = 0;
    let missing1 = 0;
    for (const ev of preReadinessEvaluations) {
      if (ev.readiness === 'ready') ready += 1;
      else if (ev.readiness === 'missing_1') missing1 += 1;
    }
    return { ready, missing1, all: preReadinessEvaluations.length };
  }, [preReadinessEvaluations]);

  const visibleEvaluations = useMemo(() => {
    const list = preReadinessEvaluations.filter((ev) => {
      if (readiness === 'ready') return ev.readiness === 'ready';
      if (readiness === 'missing_1') return ev.readiness === 'missing_1';
      return true;
    });

    const rank = { ready: 0, missing_1: 1, missing_many: 2 };
    return [...list].sort((a, b) => {
      if (rank[a.readiness] !== rank[b.readiness]) {
        return rank[a.readiness] - rank[b.readiness];
      }
      const favA = metaByRecipeId.get(a.recipe.id)?.is_favorite ? 0 : 1;
      const favB = metaByRecipeId.get(b.recipe.id)?.is_favorite ? 0 : 1;
      if (favA !== favB) return favA - favB;
      return a.recipe.name.localeCompare(b.recipe.name);
    });
  }, [preReadinessEvaluations, readiness, metaByRecipeId]);

  const buyNextSuggestions = useMemo(
    () => computeWhatToBuyNext(preReadinessEvaluations),
    [preReadinessEvaluations],
  );

  const toggleStyle = (style: DrinkStyle) => {
    setSelectedStyles((prev) =>
      prev.includes(style) ? prev.filter((s) => s !== style) : [...prev, style],
    );
  };

  const toggleSpirit = (spiritId: string) => {
    setSelectedSpirits((prev) =>
      prev.includes(spiritId) ? prev.filter((id) => id !== spiritId) : [...prev, spiritId],
    );
  };

  const rollDealersChoice = () => {
    if (visibleEvaluations.length === 0) return;
    let candidate =
      visibleEvaluations[Math.floor(Math.random() * visibleEvaluations.length)];
    if (visibleEvaluations.length > 1 && pickedEval && candidate.recipe.id === pickedEval.recipe.id) {
      const others = visibleEvaluations.filter((e) => e.recipe.id !== pickedEval.recipe.id);
      candidate = others[Math.floor(Math.random() * others.length)];
    }
    setPickedEval(candidate);
    setDealersChoiceOpen(true);
  };

  const hasActiveFilters =
    search.trim().length > 0 ||
    selectedStyles.length > 0 ||
    selectedSpirits.length > 0 ||
    favoritesOnly;

  const inStockCount = barItems.filter((b) => b.in_stock).length;

  return (
    <div className="space-y-5">
      {/* Printed Cocktail Menu Masthead */}
      <header className="text-center space-y-2 pt-1 pb-2">
        <div className="menu-rule mx-auto max-w-md text-xs">
          <span className="font-caps text-[10px]" style={{ color: 'var(--accent)' }}>
            House Pour · Evening List
          </span>
        </div>

        <h1
          className="font-display text-3xl sm:text-4xl font-bold tracking-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          Tonight’s Libations
        </h1>

        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1.5">
          <button
            type="button"
            onClick={onOpenExport}
            title="Export Ingredients for AI"
            aria-label="Export Ingredients"
            className="inline-flex items-center gap-1.5 rounded-sm border px-3.5 py-1.5 font-caps text-[10px] font-semibold transition-colors hover:opacity-90"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-strong)',
              color: 'var(--accent-bright)',
            }}
          >
            <Feather className="h-3.5 w-3.5" />
            <span>Export Cellar</span>
          </button>
          <button
            type="button"
            onClick={rollDealersChoice}
            disabled={visibleEvaluations.length === 0}
            className="inline-flex items-center gap-1.5 rounded-sm border px-4 py-1.5 font-caps text-[10px] font-semibold transition-opacity hover:opacity-95 disabled:opacity-40"
            style={{
              backgroundColor: 'var(--accent)',
              borderColor: 'var(--border-strong)',
              color: 'var(--accent-ink)',
            }}
          >
            <Dices className="h-3.5 w-3.5" />
            <span>Dealer’s Choice</span>
          </button>
        </div>

        {/* Recipe Source Filter: All / House Curated / Community Made */}
        <div className="pt-2">
          <div
            role="group"
            aria-label="Filter recipes by collection"
            className="inline-flex flex-wrap items-center justify-center border-b"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            {(
              [
                { id: 'all', label: 'All Recipes', count: sourceCounts.all },
                { id: 'curated', label: 'House Curated', count: sourceCounts.curated },
                { id: 'community', label: 'Community Made', count: sourceCounts.community },
              ] as const
            ).map((opt) => {
              const active = sourceFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSourceFilter(opt.id)}
                  className="font-caps inline-flex items-center gap-1.5 px-3.5 py-2 text-[10px] font-semibold transition-colors"
                  style={{
                    color: active ? 'var(--accent-bright)' : 'var(--text-muted)',
                    borderBottom: active ? '2px solid var(--accent)' : '2px solid transparent',
                  }}
                >
                  <span>{opt.label}</span>
                  <span className="font-measure opacity-75">({opt.count})</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Sticky Ledger Search & Index Filters */}
      <div
        className="sticky top-0 z-20 -mx-4 space-y-3 border-y px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-canvas) 92%, transparent)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        {/* Ledger Search Line */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
              style={{ color: 'var(--text-muted)' }}
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search drinks, spirits, tags, or tasting notes…"
              className="w-full rounded-sm border py-2 pl-9 pr-8 text-[15px] outline-none transition-colors"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: search ? 'var(--accent)' : 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1"
                style={{ color: 'var(--text-muted)' }}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setFavoritesOnly((v) => !v)}
            aria-label="Toggle favorites only"
            aria-pressed={favoritesOnly}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border transition-colors"
            style={{
              backgroundColor: favoritesOnly ? 'var(--accent-soft)' : 'var(--bg-elevated)',
              borderColor: favoritesOnly ? 'var(--border-strong)' : 'var(--border-subtle)',
              color: favoritesOnly ? 'var(--accent-bright)' : 'var(--text-muted)',
            }}
          >
            <Star className={`h-4 w-4 ${favoritesOnly ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Readiness Index Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'ready', label: 'Can Make Now', count: counts.ready },
                { id: 'missing_1', label: 'Missing 1', count: counts.missing1 },
                { id: 'all', label: 'Full List', count: counts.all },
              ] as const
            ).map((pill) => {
              const active = readiness === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setReadiness(pill.id)}
                  className="ink-stamp inline-flex items-center gap-1.5 border px-2.5 py-1 font-semibold transition-all"
                  style={{
                    backgroundColor: active
                      ? pill.id === 'ready'
                        ? 'var(--status-ready-bg)'
                        : pill.id === 'missing_1'
                          ? 'var(--status-amber-bg)'
                          : 'var(--accent-soft)'
                      : 'var(--bg-elevated)',
                    borderColor: active
                      ? pill.id === 'ready'
                        ? 'var(--status-ready-border)'
                        : pill.id === 'missing_1'
                          ? 'var(--status-amber-border)'
                          : 'var(--border-strong)'
                      : 'var(--border-subtle)',
                    color: active
                      ? pill.id === 'ready'
                        ? 'var(--status-ready-text)'
                        : pill.id === 'missing_1'
                          ? 'var(--status-amber-text)'
                          : 'var(--accent-bright)'
                      : 'var(--text-secondary)',
                  }}
                >
                  <span>{pill.label}</span>
                  <span className="font-measure opacity-80">({pill.count})</span>
                </button>
              );
            })}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedStyles([]);
                setSelectedSpirits([]);
                setFavoritesOnly(false);
              }}
              className="text-xs underline underline-offset-4"
              style={{ color: 'var(--accent-bright)' }}
            >
              Clear index
            </button>
          )}
        </div>

        {/* Classic Menu Chapter Filter Strips */}
        <div className="space-y-1.5">
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <span
              className="font-caps shrink-0 pr-1 text-[9px]"
              style={{ color: 'var(--text-muted)' }}
            >
              Style ·
            </span>
            {DRINK_STYLES.map((style) => {
              const active = selectedStyles.includes(style);
              return (
                <button
                  key={style}
                  type="button"
                  onClick={() => toggleStyle(style)}
                  className="shrink-0 rounded-sm border px-2.5 py-0.5 text-sm transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                    borderColor: active ? 'var(--border-strong)' : 'var(--border-hairline)',
                    color: active ? 'var(--accent-bright)' : 'var(--text-secondary)',
                  }}
                >
                  {style}
                </button>
              );
            })}
          </div>

          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <span
              className="font-caps shrink-0 pr-1 text-[9px]"
              style={{ color: 'var(--text-muted)' }}
            >
              Spirit ·
            </span>
            {BASE_SPIRIT_FILTERS.map((spirit) => {
              const active = selectedSpirits.includes(spirit.id);
              return (
                <button
                  key={spirit.id}
                  type="button"
                  onClick={() => toggleSpirit(spirit.id)}
                  className="shrink-0 rounded-sm border px-2.5 py-0.5 text-sm transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                    borderColor: active ? 'var(--border-strong)' : 'var(--border-hairline)',
                    color: active ? 'var(--accent-bright)' : 'var(--text-secondary)',
                  }}
                >
                  {spirit.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Empty Cellar Notice */}
      {inStockCount === 0 && (
        <div className="menu-frame flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5">
          <div>
            <h3 className="font-display text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
              Your cellar shelf is empty
            </h3>
            <p className="mt-0.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
              Stock bottles in your Cellar or load the starter pack to see live pours matched against your bar.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => void loadDemoBarPack()}
              className="rounded-sm border px-3.5 py-2 font-caps text-[10px] font-semibold"
              style={{
                backgroundColor: 'var(--accent)',
                borderColor: 'var(--border-strong)',
                color: 'var(--accent-ink)',
              }}
            >
              Load Starter Bar
            </button>
            <button
              type="button"
              onClick={onGoToBar}
              className="rounded-sm border px-3.5 py-2 font-caps text-[10px] font-semibold"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              Open Cellar
            </button>
          </div>
        </div>
      )}

      {/* Collapsible "What to Buy Next" Cellar Slip inside Missing 1 */}
      {readiness === 'missing_1' && (
        <WhatToBuyNextBar suggestions={buyNextSuggestions} />
      )}

      {/* Cocktail Menu Listings */}
      {visibleEvaluations.length === 0 ? (
        <div className="menu-frame px-6 py-12 text-center">
          <p className="font-display text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            No libations match this selection
          </p>
          <p className="mx-auto mt-1.5 max-w-sm text-sm" style={{ color: 'var(--text-muted)' }}>
            Switch to “Missing 1” or “Full List”, or clear a style filter to peruse the full house repertoire.
          </p>
          {readiness !== 'all' && (
            <button
              type="button"
              onClick={() => setReadiness('all')}
              className="mt-4 rounded-sm border px-4 py-2 font-caps text-[10px] font-semibold"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-strong)',
                color: 'var(--accent-bright)',
              }}
            >
              View Full List ({counts.all})
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visibleEvaluations.map((ev) => (
            <RecipeCard
              key={ev.recipe.id}
              evaluation={ev}
              showAuthorAlways={sourceFilter === 'community'}
              onSelect={() => onSelectRecipe(ev.recipe.id)}
            />
          ))}
        </div>
      )}

      <DealersChoiceModal
        open={dealersChoiceOpen}
        evaluation={pickedEval}
        poolCount={visibleEvaluations.length}
        onReroll={rollDealersChoice}
        onOpenRecipe={onSelectRecipe}
        onClose={() => setDealersChoiceOpen(false)}
      />
    </div>
  );
}
