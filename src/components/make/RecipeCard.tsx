import { Layers, Star } from 'lucide-react';
import type { RecipeEvaluation } from '../../types/domain';
import { useAppState } from '../../context/AppStateContext';
import { VesselIcon } from '../ui/VesselIcon';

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
  const { profile, recipes, metaByRecipeId, upsertUserRecipeMeta } = useAppState();
  const { recipe, readiness, missingRequired, missingCount } = evaluation;

  const meta = metaByRecipeId.get(recipe.id);
  const isFavorite = meta?.is_favorite ?? false;
  const isOwnRecipe = recipe.author_id === profile.id;
  const showAuthor = showAuthorAlways || !isOwnRecipe;

  const altSpecCount = recipe.variant_group
    ? recipes.filter((r) => r.variant_group === recipe.variant_group).length
    : 0;

  const readinessStamp = (() => {
    if (readiness === 'ready') {
      return {
        label: 'Ready to Pour',
        bg: 'var(--status-ready-bg)',
        text: 'var(--status-ready-text)',
        border: 'var(--status-ready-border)',
      };
    }
    if (readiness === 'missing_1' && missingRequired[0]) {
      return {
        label: `Needs ${missingRequired[0].requiredLabel}`,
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
    .join(', ');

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
      className="menu-entry group flex flex-col justify-between p-5 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
      style={{ outlineColor: 'var(--accent)' }}
    >
      <div>
        {/* Top Row: Letterpress Ink Stamp + Favorite Mark */}
        <div className="flex items-start justify-between gap-2">
          <span
            className="ink-stamp inline-flex max-w-[82%] items-center truncate border px-2 py-0.5 font-semibold"
            style={{
              backgroundColor: readinessStamp.bg,
              color: readinessStamp.text,
              borderColor: readinessStamp.border,
            }}
          >
            <span className="truncate">{readinessStamp.label}</span>
          </span>

          <button
            type="button"
            onClick={handleToggleFavorite}
            aria-label={isFavorite ? `Remove ${recipe.name} from favorites` : `Favorite ${recipe.name}`}
            className="-mr-1.5 -mt-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-sm transition-opacity hover:opacity-80"
            style={{
              color: isFavorite ? 'var(--accent-bright)' : 'var(--text-muted)',
            }}
          >
            <Star className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Crisp Upright Printed Cocktail Title */}
        <div className="mt-3 flex items-center gap-2.5">
          <VesselIcon
            glassware={recipe.glassware}
            className="h-8 w-6 shrink-0"
            style={{ color: 'var(--accent)' }}
          />
          <h2
            className="font-display text-[1.35rem] font-bold leading-snug tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            {recipe.name}
          </h2>
        </div>

        {/* Alternate Spec Subtitle */}
        {recipe.variant_label && (
          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
            <span
              className="font-medium"
              style={{ color: 'var(--accent-bright)' }}
            >
              Spec: {recipe.variant_label}
            </span>
            {altSpecCount > 1 && (
              <span
                className="inline-flex items-center gap-1 rounded-sm border px-1.5 py-0.5 text-[10px]"
                style={{
                  backgroundColor: 'var(--bg-inset)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-muted)',
                }}
              >
                <Layers className="h-2.5 w-2.5" />
                {altSpecCount} specs
              </span>
            )}
          </div>
        )}

        {/* Ingredient Ledger Line */}
        <p
          className="mt-2 line-clamp-2 text-[14px] leading-snug"
          style={{ color: 'var(--text-secondary)' }}
        >
          {ingredientSummary || 'House specification'}
        </p>
      </div>

      {/* Colophon Footer: Style Notes & Attribution */}
      <div
        className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-2.5"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        <div
          className="font-caps text-[10px] tracking-[0.12em]"
          style={{ color: 'var(--text-muted)' }}
        >
          {recipe.style_tags.slice(0, 3).join(' · ') || 'House Pour'}
        </div>

        {showAuthor && (
          <span
            className="text-xs"
            style={{
              color: recipe.is_curated ? 'var(--accent-bright)' : 'var(--text-muted)',
            }}
          >
            {recipe.is_curated ? '✦ House' : `by ${recipe.author_display_name}`}
          </span>
        )}
      </div>
    </article>
  );
}
