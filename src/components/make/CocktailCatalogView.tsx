import { useMemo, useState } from 'react';
import {
  Dices,
  Search,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import {
  DRINK_STYLES,
  type DrinkStyle,
  type ReadinessFilter,
  type RecipeEvaluation,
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
  mode: 'make' | 'community';
  onSelectRecipe: (recipeId: string) => void;
  onOpenExport: () => void;
  onGoToBar: () => void;
}

export function CocktailCatalogView({
  mode,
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
  const [selectedStyles, setSelectedStyles] = useState<DrinkStyle[]>([]);
  const [selectedSpirits, setSelectedSpirits] = useState<string[]>([]);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [communityScope, setCommunityScope] = useState<'curated' | 'all'>('curated');

  // Dealer's Choice modal state
  const [dealersChoiceOpen, setDealersChoiceOpen] = useState(false);
  const [pickedEval, setPickedEval] = useState<RecipeEvaluation | null>(null);

  // Scoped base recipe pool for Make vs Community
  const scopedEvaluations = useMemo(() => {
    const filteredRecipes = recipes.filter((r) => {
      if (mode === 'community') {
        if (!r.is_public) return false;
        if (communityScope === 'curated') return r.is_curated;
        return true;
      }
      // Make tab: user's private recipes + curated/public recipes so new users never face an empty screen
      return r.author_id === profile.id || r.is_curated || r.is_public;
    });

    return filteredRecipes
      .map((r) => evaluationsByRecipeId.get(r.id))
      .filter((ev): ev is RecipeEvaluation => Boolean(ev));
  }, [recipes, mode, communityScope, profile.id, evaluationsByRecipeId]);

  // Apply search, style, spirit, and favorites filters BEFORE readiness counts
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

    // Sort: Ready first, then Missing 1, then Missing 2+, with Favorites prioritized within each tier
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
    <div className="space-y-4">
      {/* Header */}
      <header className="flex items-end justify-between gap-3">
        <div>
          <p
            className="text-[11px] font-semibold uppercase tracking-[0.2em]"
            style={{ color: 'var(--accent)' }}
          >
            {mode === 'make' ? 'House Pour · Tonight’s Menu' : 'Community · Evaluated Against Your Bar'}
          </p>
          <h1
            className="font-display mt-0.5 text-3xl sm:text-4xl font-semibold tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            {mode === 'make' ? 'What Are We Making?' : 'Community Pour List'}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {mode === 'make' && (
            <button
              type="button"
              onClick={onOpenExport}
              title="Export Ingredients for AI"
              aria-label="Export Ingredients"
              className="flex h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors hover:opacity-90"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-strong)',
                color: 'var(--accent-bright)',
              }}
            >
              <Sparkles className="h-4 w-4" />
              <span className="hidden sm:inline">Export</span>
            </button>
          )}
          <button
            type="button"
            onClick={rollDealersChoice}
            disabled={visibleEvaluations.length === 0}
            className="flex h-10 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition-opacity hover:opacity-95 disabled:opacity-40"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-ink)',
            }}
          >
            <Dices className="h-4 w-4" />
            <span>Dealer’s Choice</span>
          </button>
        </div>
      </header>

      {/* Community Scope Toggle */}
      {mode === 'community' && (
        <div
          className="inline-flex rounded-xl border p-1"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {(
            [
              { id: 'curated', label: 'House Curated' },
              { id: 'all', label: 'All Community' },
            ] as const
          ).map((opt) => {
            const active = communityScope === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setCommunityScope(opt.id)}
                className="rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all"
                style={{
                  backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                  color: active ? 'var(--accent-bright)' : 'var(--text-secondary)',
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Sticky Search + Readiness Strip */}
      <div
        className="sticky top-0 z-20 -mx-4 space-y-2.5 border-b px-4 py-3 backdrop-blur-xl sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-canvas) 88%, transparent)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
              style={{ color: 'var(--text-muted)' }}
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search drinks, bottles, tags, or tasting notes..."
              className="w-full rounded-xl border py-2.5 pl-10 pr-9 text-sm outline-none transition-colors"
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
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1"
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
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors"
            style={{
              backgroundColor: favoritesOnly ? 'var(--accent-soft)' : 'var(--bg-elevated)',
              borderColor: favoritesOnly ? 'var(--border-strong)' : 'var(--border-subtle)',
              color: favoritesOnly ? 'var(--accent-bright)' : 'var(--text-muted)',
            }}
          >
            <Star className={`h-4 w-4 ${favoritesOnly ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Readiness Toggle Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {(
              [
                { id: 'ready', label: 'Can Make Now', count: counts.ready },
                { id: 'missing_1', label: 'Missing 1', count: counts.missing1 },
                { id: 'all', label: 'All', count: counts.all },
              ] as const
            ).map((pill) => {
              const active = readiness === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setReadiness(pill.id)}
                  className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all"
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
                  <span className="font-measure text-[11px] opacity-80">{pill.count}</span>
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
              className="text-xs font-medium underline underline-offset-2"
              style={{ color: 'var(--accent-bright)' }}
            >
              Reset filters
            </button>
          )}
        </div>

        {/* Scrollable Drink Style & Base Spirit Chips */}
        <div className="space-y-1.5">
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <span
              className="shrink-0 pr-1 text-[10px] font-semibold uppercase tracking-widest"
              style={{ color: 'var(--text-muted)' }}
            >
              Style
            </span>
            {DRINK_STYLES.map((style) => {
              const active = selectedStyles.includes(style);
              return (
                <button
                  key={style}
                  type="button"
                  onClick={() => toggleStyle(style)}
                  className="shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-elevated)',
                    borderColor: active ? 'var(--border-strong)' : 'var(--border-subtle)',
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
              className="shrink-0 pr-1 text-[10px] font-semibold uppercase tracking-widest"
              style={{ color: 'var(--text-muted)' }}
            >
              Base
            </span>
            {BASE_SPIRIT_FILTERS.map((spirit) => {
              const active = selectedSpirits.includes(spirit.id);
              return (
                <button
                  key={spirit.id}
                  type="button"
                  onClick={() => toggleSpirit(spirit.id)}
                  className="shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-elevated)',
                    borderColor: active ? 'var(--border-strong)' : 'var(--border-subtle)',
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

      {/* Empty Bar Nudge (e.g. brand-new Supabase account) */}
      {inStockCount === 0 && (
        <div
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border p-4"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-strong)',
          }}
        >
          <div>
            <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              Your bar shelf is empty
            </h3>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
              Stock bottles in My Bar or load the starter Demo Bar Pack to see live hierarchical matching right away.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => void loadDemoBarPack()}
              className="rounded-xl px-3.5 py-2 text-xs font-semibold"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              Load Demo Bar Pack
            </button>
            <button
              type="button"
              onClick={onGoToBar}
              className="rounded-xl border px-3.5 py-2 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              Open My Bar
            </button>
          </div>
        </div>
      )}

      {/* Collapsible "What to Buy Next" Insight Bar inside Missing 1 */}
      {readiness === 'missing_1' && (
        <WhatToBuyNextBar suggestions={buyNextSuggestions} />
      )}

      {/* Recipe Grid */}
      {visibleEvaluations.length === 0 ? (
        <div
          className="surface-card rounded-2xl px-6 py-12 text-center"
        >
          <p className="font-display text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
            No cocktails match these filters
          </p>
          <p className="mx-auto mt-1.5 max-w-sm text-sm" style={{ color: 'var(--text-muted)' }}>
            Try switching to “Missing 1” or “All”, or clear a style/spirit filter to explore more pours.
          </p>
          {readiness !== 'all' && (
            <button
              type="button"
              onClick={() => setReadiness('all')}
              className="mt-4 rounded-full border px-4 py-2 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-strong)',
                color: 'var(--accent-bright)',
              }}
            >
              Show All Recipes ({counts.all})
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
          {visibleEvaluations.map((ev) => (
            <RecipeCard
              key={ev.recipe.id}
              evaluation={ev}
              showAuthorAlways={mode === 'community'}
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
