import { useState } from 'react';
import { Check, ChevronDown, ChevronUp, ShoppingBag, Sparkles } from 'lucide-react';
import type { BuyNextSuggestion } from '../../types/domain';
import { useAppState } from '../../context/AppStateContext';

interface WhatToBuyNextBarProps {
  suggestions: BuyNextSuggestion[];
}

export function WhatToBuyNextBar({ suggestions }: WhatToBuyNextBarProps) {
  const { shoppingList, addShoppingItem } = useAppState();
  const [expanded, setExpanded] = useState(true);

  if (suggestions.length === 0) return null;

  const isInList = (s: BuyNextSuggestion) =>
    shoppingList.some(
      (item) =>
        !item.checked &&
        ((s.tagId && item.tag_id === s.tagId) ||
          item.custom_label.toLowerCase() === s.label.toLowerCase()),
    );

  return (
    <section
      className="rounded-2xl border overflow-hidden"
      style={{
        backgroundColor: 'var(--bg-elevated)',
        borderColor: 'var(--status-amber-border)',
      }}
    >
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
            style={{
              backgroundColor: 'var(--status-amber-bg)',
              color: 'var(--status-amber-text)',
            }}
          >
            <Sparkles className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              What to Buy Next
            </h3>
            <p className="truncate text-xs" style={{ color: 'var(--text-muted)' }}>
              Restocking {suggestions[0].label} unlocks {suggestions[0].unlocksCount}{' '}
              {suggestions[0].unlocksCount === 1 ? 'drink' : 'drinks'}
            </p>
          </div>
        </div>
        {expanded ? (
          <ChevronUp className="h-4 w-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
        )}
      </button>

      {expanded && (
        <div
          className="divide-y border-t px-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {suggestions.slice(0, 6).map((s) => {
            const added = isInList(s);
            return (
              <div
                key={s.key}
                className="flex items-center justify-between gap-3 py-2.5"
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                    Restocking{' '}
                    <span style={{ color: 'var(--status-amber-text)' }}>{s.label}</span>{' '}
                    unlocks {s.unlocksCount}{' '}
                    {s.unlocksCount === 1 ? 'drink' : 'drinks'}
                  </div>
                  <div className="truncate text-xs" style={{ color: 'var(--text-muted)' }}>
                    {s.recipeNames.join(', ')}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={added}
                  onClick={() =>
                    void addShoppingItem({ tag_id: s.tagId, custom_label: s.label })
                  }
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-70"
                  style={{
                    backgroundColor: added ? 'var(--status-ready-bg)' : 'var(--bg-surface)',
                    borderColor: added
                      ? 'var(--status-ready-border)'
                      : 'var(--border-strong)',
                    color: added ? 'var(--status-ready-text)' : 'var(--accent-bright)',
                  }}
                >
                  {added ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      On List
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-3.5 w-3.5" />
                      Add to List
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
