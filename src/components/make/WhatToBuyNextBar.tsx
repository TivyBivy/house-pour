import { useState } from 'react';
import { Check, ChevronDown, ChevronUp, ShoppingBag } from 'lucide-react';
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
      className="menu-frame overflow-hidden"
      style={{ borderColor: 'var(--status-amber-border)' }}
    >
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left"
      >
        <div className="min-w-0">
          <div className="font-caps text-[10px]" style={{ color: 'var(--status-amber-text)' }}>
            ✦ Cellar Acquisition Notes · What to Buy Next
          </div>
          <p className="mt-0.5 truncate text-sm italic" style={{ color: 'var(--text-secondary)' }}>
            Acquiring {suggestions[0].label} unlocks {suggestions[0].unlocksCount}{' '}
            {suggestions[0].unlocksCount === 1 ? 'pour' : 'pours'}
          </p>
        </div>
        {expanded ? (
          <ChevronUp className="h-4 w-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
        )}
      </button>

      {expanded && (
        <div
          className="divide-y border-t px-5"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          {suggestions.slice(0, 6).map((s) => {
            const added = isInList(s);
            return (
              <div
                key={s.key}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0">
                  <div className="text-[15px]" style={{ color: 'var(--text-primary)' }}>
                    Restocking{' '}
                    <span className="font-semibold italic" style={{ color: 'var(--status-amber-text)' }}>
                      {s.label}
                    </span>{' '}
                    unlocks {s.unlocksCount}{' '}
                    {s.unlocksCount === 1 ? 'drink' : 'drinks'}
                  </div>
                  <div className="truncate text-xs italic" style={{ color: 'var(--text-muted)' }}>
                    {s.recipeNames.join(' · ')}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={added}
                  onClick={() =>
                    void addShoppingItem({ tag_id: s.tagId, custom_label: s.label })
                  }
                  className="ink-stamp inline-flex shrink-0 items-center gap-1 border px-2.5 py-1 font-semibold transition-colors disabled:opacity-75"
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
                      <Check className="h-3 w-3" />
                      Listed
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-3 w-3" />
                      + List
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
