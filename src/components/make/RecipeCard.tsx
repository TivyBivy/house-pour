import { Star, Sparkles } from 'lucide-react';
import type { RecipeEvaluation } from '../../types/domain';
import { useAppState } from '../../context/AppStateContext';

interface RecipeCardProps {
  evaluation: RecipeEvaluation;
  showAuthorAlways?: boolean;
  onSelect: () => void;
}

export function RecipeCard({
  evaluation,
  showAuthorAlways = false,
  onSelect,
}: RecipeCardProps) {
  const { profile, metaByRecipeId, upsertUserRecipeMeta } = useAppState();
  const { recipe, readiness, missingRequired, missingCount } = evaluation;

  const meta = metaByRecipeId.get(recipe.id);
  const isFavorite = meta?.is_favorite ?? false;
  const isOwnRecipe = recipe.author_id === profile.id;
  const showAuthor = showAuthorAlways || !isOwnRecipe;

  const readinessPill = (() => {
    if (readiness === 'ready') {
      return {
        label: 'Ready',
        bg: 'var(--status-ready-bg)',
        text: 'var(--status-ready-text)',
        border: 'var(--status-ready-border)',
      };
    }
    if (readiness === 'missing_1' && missingRequired[0]) {
      return {
        label: `Missing: ${missingRequired[0].requiredLabel}`,
        bg: 'var(--status-amber-bg)',
        text: 'var(--status-amber-text)',
        border: 'var(--status-amber-border)',
      };
    }
    return {
      label: `Missing ${missingCount}`,
      bg: 'var(--status-muted-bg)',
      text: 'var(--status-muted-text)',
      border: 'var(--status-muted-border)',
    };
  })();

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    void upsertUserRecipeMeta(recipe.id, { is_favorite: !isFavorite });
  };

  const ingredientSummary = evaluation.ingredientMatches
    .filter((m) => !m.ingredient.is_optional_garnish)
    .slice(0, 4)
    .map((m) => m.requiredLabel)
    .join(' · ');

  return (
    <article
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      role="button"
      tabIndex={0}
      className="surface-card group relative flex flex-col justify-between rounded-2xl p-4 text-left transition-all duration-150 hover:-translate-y-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
      style={{
        outlineColor: 'var(--accent)',
      }}
    >
      <div>
        {/* Top Row: Status Pill + Favorite Star */}
        <div className="flex items-start justify-between gap-2">
          <span
            className="inline-flex max-w-[82%] items-center truncate rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide"
            style={{
              backgroundColor: readinessPill.bg,
              color: readinessPill.text,
              borderColor: readinessPill.border,
            }}
          >
            <span className="truncate">{readinessPill.label}</span>
          </span>

          <button
            type="button"
            onClick={handleToggleFavorite}
            aria-label={isFavorite ? `Remove ${recipe.name} from favorites` : `Favorite ${recipe.name}`}
            className="-mr-1 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-white/5"
            style={{
              color: isFavorite ? 'var(--accent-bright)' : 'var(--text-muted)',
            }}
          >
            <Star className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Cocktail Name */}
        <h2
          className="font-display mt-2.5 text-[1.45rem] font-semibold leading-tight tracking-tight transition-colors"
          style={{ color: 'var(--text-primary)' }}
        >
          {recipe.name}
        </h2>

        {/* Subtle Ingredient Line */}
        <p
          className="mt-1 line-clamp-1 text-xs"
          style={{ color: 'var(--text-secondary)' }}
        >
          {ingredientSummary || 'Custom spec'}
        </p>
      </div>

      {/* Footer: Style Chips + Community Author Pill */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="flex flex-wrap items-center gap-1.5">
          {recipe.style_tags.slice(0, 3).map((style) => (
            <span
              key={style}
              className="rounded-md px-2 py-0.5 text-[11px] font-medium"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-secondary)',
              }}
            >
              {style}
            </span>
          ))}
        </div>

        {showAuthor && (
          <span
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium tracking-wide"
            style={{
              backgroundColor: recipe.is_curated ? 'var(--accent-soft)' : 'var(--bg-inset)',
              color: recipe.is_curated ? 'var(--accent-bright)' : 'var(--text-muted)',
            }}
          >
            {recipe.is_curated && <Sparkles className="h-2.5 w-2.5" />}
            {recipe.is_curated ? 'House' : `by ${recipe.author_display_name}`}
          </span>
        )}
      </div>
    </article>
  );
}
