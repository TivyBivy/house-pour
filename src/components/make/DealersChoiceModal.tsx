import { Dices, Martini } from 'lucide-react';
import type { RecipeEvaluation } from '../../types/domain';
import { ModalDialog } from '../ui/ModalDialog';

interface DealersChoiceModalProps {
  open: boolean;
  evaluation: RecipeEvaluation | null;
  poolCount: number;
  onReroll: () => void;
  onOpenRecipe: (recipeId: string) => void;
  onClose: () => void;
}

export function DealersChoiceModal({
  open,
  evaluation,
  poolCount,
  onReroll,
  onOpenRecipe,
  onClose,
}: DealersChoiceModalProps) {
  if (!evaluation) return null;
  const { recipe, readiness, missingRequired } = evaluation;

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Dealer's Choice"
      subtitle={`Drawn from ${poolCount} matching ${poolCount === 1 ? 'cocktail' : 'cocktails'}`}
      footer={
        <div className="flex items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={onReroll}
            disabled={poolCount <= 1}
            className="inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors disabled:opacity-40"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            <Dices className="h-4 w-4" />
            Re-roll
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenRecipe(recipe.id);
            }}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-opacity hover:opacity-95"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-ink)',
            }}
          >
            <Martini className="h-4 w-4" />
            Pour This Drink
          </button>
        </div>
      }
    >
      <div
        className="rounded-2xl border p-5 text-center"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-strong)',
        }}
      >
        <div className="inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold"
          style={{
            backgroundColor:
              readiness === 'ready'
                ? 'var(--status-ready-bg)'
                : readiness === 'missing_1'
                  ? 'var(--status-amber-bg)'
                  : 'var(--status-muted-bg)',
            borderColor:
              readiness === 'ready'
                ? 'var(--status-ready-border)'
                : readiness === 'missing_1'
                  ? 'var(--status-amber-border)'
                  : 'var(--status-muted-border)',
            color:
              readiness === 'ready'
                ? 'var(--status-ready-text)'
                : readiness === 'missing_1'
                  ? 'var(--status-amber-text)'
                  : 'var(--status-muted-text)',
          }}
        >
          {readiness === 'ready'
            ? 'Ready to Make Now'
            : readiness === 'missing_1' && missingRequired[0]
              ? `Missing: ${missingRequired[0].requiredLabel}`
              : `Missing ${evaluation.missingCount}`}
        </div>

        <h2
          className="font-display mt-3 text-4xl font-semibold tracking-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          {recipe.name}
        </h2>

        <div className="mt-3 flex flex-wrap justify-center gap-1.5">
          {recipe.style_tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full px-2.5 py-0.5 text-xs font-medium"
              style={{
                backgroundColor: 'var(--bg-inset)',
                color: 'var(--accent-bright)',
              }}
            >
              {tag}
            </span>
          ))}
        </div>

        {recipe.creator_note && (
          <p
            className="mx-auto mt-4 max-w-md text-sm italic leading-relaxed"
            style={{ color: 'var(--text-secondary)' }}
          >
            “{recipe.creator_note}”
          </p>
        )}

        <div
          className="mt-4 flex flex-wrap justify-center gap-2 border-t pt-3 text-xs"
          style={{
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-muted)',
          }}
        >
          {evaluation.ingredientMatches
            .filter((m) => !m.ingredient.is_optional_garnish)
            .map((m) => (
              <span key={m.ingredient.id} className="rounded-md px-2 py-0.5" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                {m.requiredLabel}
              </span>
            ))}
        </div>
      </div>
    </ModalDialog>
  );
}
