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
      title="Dealer’s Choice"
      subtitle={`Drawn from ${poolCount} matching ${poolCount === 1 ? 'libation' : 'libations'}`}
      footer={
        <div className="flex items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={onReroll}
            disabled={poolCount <= 1}
            className="inline-flex items-center gap-2 rounded-sm border px-4 py-2 font-caps text-[10px] font-semibold transition-colors disabled:opacity-40"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            <Dices className="h-3.5 w-3.5" />
            Draw Again
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenRecipe(recipe.id);
            }}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-sm border px-4 py-2 font-caps text-[10px] font-semibold transition-opacity hover:opacity-95"
            style={{
              backgroundColor: 'var(--accent)',
              borderColor: 'var(--border-strong)',
              color: 'var(--accent-ink)',
            }}
          >
            <Martini className="h-3.5 w-3.5" />
            Pour This Drink
          </button>
        </div>
      }
    >
      <div className="menu-frame p-6 text-center space-y-3">
        <span
          className="ink-stamp inline-flex items-center border px-2.5 py-0.5 font-semibold"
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
            ? 'Ready to Pour'
            : readiness === 'missing_1' && missingRequired[0]
              ? `Needs ${missingRequired[0].requiredLabel}`
              : `Missing ${evaluation.missingCount}`}
        </span>

        <h2
          className="font-display text-4xl font-semibold italic tracking-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          {recipe.name}
        </h2>

        <div className="menu-rule mx-auto max-w-[160px] text-xs">✦</div>

        <div className="font-caps text-[10px]" style={{ color: 'var(--accent)' }}>
          {recipe.style_tags.join(' · ')}
        </div>

        {recipe.creator_note && (
          <p
            className="mx-auto max-w-md text-[15px] italic leading-relaxed"
            style={{ color: 'var(--text-secondary)' }}
          >
            “{recipe.creator_note}”
          </p>
        )}

        <div
          className="border-t pt-3 text-sm italic"
          style={{
            borderColor: 'var(--border-hairline)',
            color: 'var(--text-muted)',
          }}
        >
          {evaluation.ingredientMatches
            .filter((m) => !m.ingredient.is_optional_garnish)
            .map((m) => m.requiredLabel)
            .join('  ·  ')}
        </div>
      </div>
    </ModalDialog>
  );
}
