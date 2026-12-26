import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Globe,
  Lock,
  Martini,
  Pencil,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import type { PourLogEntry, PourLogScope } from '../../types/domain';
import { useAppState } from '../../context/AppStateContext';
import { formatPourDate } from '../../lib/dateFormat';
import { VesselIcon } from '../ui/VesselIcon';

interface PourLogViewProps {
  onSelectRecipe: (recipeId: string) => void;
  onGoToMenu: () => void;
}

export function PourLogView({ onSelectRecipe, onGoToMenu }: PourLogViewProps) {
  const {
    profile,
    recipes,
    pourLogs,
    evaluationsByRecipeId,
    savePourLog,
    togglePourLogPublic,
    deletePourLog,
  } = useAppState();

  const [scope, setScope] = useState<PourLogScope>('all');
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editBody, setEditBody] = useState('');
  const [editRating, setEditRating] = useState<number | null>(null);
  const [editPublic, setEditPublic] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const recipeById = useMemo(
    () => new Map(recipes.map((r) => [r.id, r])),
    [recipes],
  );

  // Only include logs whose recipe is currently accessible
  const accessibleLogs = useMemo(
    () =>
      pourLogs
        .filter((log) => recipeById.has(log.recipe_id))
        .sort((a, b) => b.created_at.localeCompare(a.created_at)),
    [pourLogs, recipeById],
  );

  const scopeCounts = useMemo(() => {
    let society = 0;
    let mine = 0;
    let priv = 0;
    for (const log of accessibleLogs) {
      if (log.is_public) society += 1;
      if (log.user_id === profile.id) {
        mine += 1;
        if (!log.is_public) priv += 1;
      }
    }
    return {
      all: accessibleLogs.length,
      society,
      mine,
      private: priv,
    };
  }, [accessibleLogs, profile.id]);

  const visibleLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return accessibleLogs.filter((log) => {
      if (scope === 'society' && !log.is_public) return false;
      if (scope === 'mine' && log.user_id !== profile.id) return false;
      if (scope === 'private' && (log.user_id !== profile.id || log.is_public)) return false;

      if (!q) return true;
      const recipe = recipeById.get(log.recipe_id);
      const haystack = [
        recipe?.name ?? '',
        recipe?.variant_label ?? '',
        log.author_display_name,
        log.body,
        ...log.bottles_used,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [accessibleLogs, scope, search, profile.id, recipeById]);

  const startEdit = (entry: PourLogEntry) => {
    const recipe = recipeById.get(entry.recipe_id);
    setEditingId(entry.id);
    setEditBody(entry.body);
    setEditRating(entry.rating);
    setEditPublic(entry.is_public && Boolean(recipe?.is_public));
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditBody('');
    setEditRating(null);
    setEditPublic(false);
  };

  const handleSaveEdit = async (e: React.FormEvent, entry: PourLogEntry) => {
    e.preventDefault();
    if (!editBody.trim()) return;
    const recipe = recipeById.get(entry.recipe_id);
    setSavingEdit(true);
    try {
      await savePourLog({
        id: entry.id,
        recipe_id: entry.recipe_id,
        body: editBody.trim(),
        rating: editRating,
        bottles_used: entry.bottles_used,
        is_public: recipe?.is_public ? editPublic : false,
      });
      cancelEdit();
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Printed Pour Log Masthead */}
      <header className="space-y-2 pt-1 pb-2 text-center">
        <div className="menu-rule mx-auto max-w-md text-xs">
          <span className="font-caps text-[10px]" style={{ color: 'var(--accent)' }}>
            The Society · Tasting Journal
          </span>
        </div>

        <h1
          className="font-display text-3xl font-bold tracking-tight sm:text-4xl"
          style={{ color: 'var(--text-primary)' }}
        >
          Pour Log
        </h1>

        <p className="mx-auto max-w-md text-sm" style={{ color: 'var(--text-secondary)' }}>
          Tasting notes, bottle pairings, and tweaks from the society and your private cellar ledger.
          To log a new pour, open any cocktail on the Menu.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={onGoToMenu}
            className="inline-flex items-center gap-1.5 rounded-sm border px-4 py-1.5 font-caps text-[10px] font-semibold transition-opacity hover:opacity-95"
            style={{
              backgroundColor: 'var(--accent)',
              borderColor: 'var(--border-strong)',
              color: 'var(--accent-ink)',
            }}
          >
            <Martini className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Open Menu to Log a Pour</span>
          </button>
        </div>

        {/* Visibility Scope Tabs */}
        <div className="pt-2">
          <div
            role="group"
            aria-label="Filter pour log entries"
            className="inline-flex flex-wrap items-center justify-center border-b"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            {(
              [
                { id: 'all', label: 'All Notes', count: scopeCounts.all },
                { id: 'society', label: 'Society', count: scopeCounts.society },
                { id: 'mine', label: 'My Notes', count: scopeCounts.mine },
                { id: 'private', label: 'Private', count: scopeCounts.private },
              ] as const
            ).map((opt) => {
              const active = scope === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setScope(opt.id)}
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

      {/* Sticky Search Strip */}
      <search
        className="sticky top-0 z-20 -mx-4 border-y px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-canvas) 92%, transparent)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
            style={{ color: 'var(--text-muted)' }}
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search pour log notes"
            placeholder="Search by cocktail, tasting note, bottle, or member…"
            className="w-full rounded-sm border py-2 pl-9 pr-8 text-[15px] focus-visible:outline-2 focus-visible:outline-offset-1"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: search ? 'var(--accent)' : 'var(--border-subtle)',
              color: 'var(--text-primary)',
              outlineColor: 'var(--accent)',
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
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </search>

      {/* Pour Log Entries */}
      {visibleLogs.length === 0 ? (
        <div className="menu-frame px-6 py-12 text-center space-y-3">
          <BookOpen
            className="mx-auto h-7 w-7 opacity-70"
            style={{ color: 'var(--accent)' }}
            aria-hidden="true"
          />
          <h2 className="font-display text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            {search
              ? 'No pour notes match that search'
              : scope === 'private'
                ? 'No private pour notes yet'
                : scope === 'mine'
                  ? 'Your tasting ledger is blank'
                  : 'No pour notes inscribed yet'}
          </h2>
          <p className="mx-auto max-w-sm text-sm" style={{ color: 'var(--text-muted)' }}>
            {search
              ? 'Try another cocktail name, bottle, or keyword.'
              : 'Pick a cocktail from Tonight’s Libations on the Menu to inscribe a private note or publish it to the Society Pour Log.'}
          </p>
          <div className="pt-1">
            {search ? (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="rounded-sm border px-4 py-2 font-caps text-[10px] font-semibold"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--accent-bright)',
                }}
              >
                Clear Search
              </button>
            ) : (
              <button
                type="button"
                onClick={onGoToMenu}
                className="inline-flex items-center gap-1.5 rounded-sm border px-4 py-2 font-caps text-[10px] font-semibold"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--accent-bright)',
                }}
              >
                <Martini className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Browse Menu</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <ul className="space-y-4">
          {visibleLogs.map((entry) => {
            const recipe = recipeById.get(entry.recipe_id);
            if (!recipe) return null;
            const evaluation = evaluationsByRecipeId.get(recipe.id);
            const isOwn = entry.user_id === profile.id;
            const canDelete = isOwn || profile.is_admin;
            const isEditing = editingId === entry.id;

            return (
              <li key={entry.id} className="menu-entry p-5 space-y-3">
                {/* Header: Cocktail Link + Vessel + Visibility Stamp */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectRecipe(recipe.id)}
                    className="group flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2"
                    style={{ outlineColor: 'var(--accent)' }}
                  >
                    <VesselIcon
                      glassware={recipe.glassware}
                      className="h-8 w-6 shrink-0"
                      style={{ color: 'var(--accent)' }}
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h2
                          className="font-display text-xl font-bold leading-snug tracking-tight group-hover:underline"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {recipe.name}
                        </h2>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          style={{ color: 'var(--accent)' }}
                          aria-hidden="true"
                        />
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        {recipe.variant_label && (
                          <span style={{ color: 'var(--accent-bright)' }}>
                            Spec: {recipe.variant_label}
                          </span>
                        )}
                        {evaluation?.readiness === 'ready' && (
                          <span
                            className="font-caps text-[9px]"
                            style={{ color: 'var(--status-ready-text)' }}
                          >
                            ● Ready in Your Cellar
                          </span>
                        )}
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-2">
                    <span
                      className="ink-stamp inline-flex items-center gap-1 border px-2 py-0.5 font-semibold"
                      style={{
                        backgroundColor: entry.is_public
                          ? 'var(--accent-soft)'
                          : 'var(--bg-inset)',
                        borderColor: entry.is_public
                          ? 'var(--border-strong)'
                          : 'var(--border-subtle)',
                        color: entry.is_public
                          ? 'var(--accent-bright)'
                          : 'var(--text-muted)',
                      }}
                    >
                      {entry.is_public ? (
                        <>
                          <Globe className="h-3 w-3" aria-hidden="true" />
                          Society
                        </>
                      ) : (
                        <>
                          <Lock className="h-3 w-3" aria-hidden="true" />
                          Private
                        </>
                      )}
                    </span>
                  </div>
                </div>

                {/* Author, Date & Rating */}
                <div
                  className="flex flex-wrap items-center justify-between gap-2 border-y py-2 text-xs"
                  style={{ borderColor: 'var(--border-hairline)' }}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {isOwn ? `${entry.author_display_name} (You)` : entry.author_display_name}
                    </span>
                    <span style={{ color: 'var(--text-muted)' }}>
                      · {formatPourDate(entry.created_at)}
                    </span>
                  </div>

                  {entry.rating !== null && !isEditing && (
                    <div
                      className="flex items-center gap-0.5"
                      aria-label={`Rated ${entry.rating} out of 5 stars`}
                    >
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`h-3.5 w-3.5 ${s <= entry.rating! ? 'fill-current' : ''}`}
                          style={{
                            color:
                              s <= entry.rating!
                                ? 'var(--accent-bright)'
                                : 'var(--border-strong)',
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Body or Inline Edit Form */}
                {isEditing ? (
                  <form
                    onSubmit={(e) => void handleSaveEdit(e, entry)}
                    className="space-y-3"
                  >
                    <label htmlFor={`edit-log-${entry.id}`} className="sr-only">
                      Edit pour note
                    </label>
                    <textarea
                      id={`edit-log-${entry.id}`}
                      rows={3}
                      required
                      maxLength={2000}
                      value={editBody}
                      onChange={(e) => setEditBody(e.target.value)}
                      className="w-full rounded-sm border px-3 py-2 text-[15px] focus-visible:outline-2 focus-visible:outline-offset-1"
                      style={{
                        backgroundColor: 'var(--bg-inset)',
                        borderColor: 'var(--border-strong)',
                        color: 'var(--text-primary)',
                        outlineColor: 'var(--accent)',
                      }}
                    />

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-1" role="group" aria-label="Edit rating">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <button
                            key={s}
                            type="button"
                            aria-pressed={editRating !== null && s <= editRating}
                            onClick={() => setEditRating((prev) => (prev === s ? null : s))}
                            aria-label={`Rate ${s} stars`}
                            className="p-1"
                            style={{
                              color:
                                editRating !== null && s <= editRating
                                  ? 'var(--accent-bright)'
                                  : 'var(--text-muted)',
                            }}
                          >
                            <Star
                              className={`h-4 w-4 ${
                                editRating !== null && s <= editRating ? 'fill-current' : ''
                              }`}
                            />
                          </button>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <label
                          className={`inline-flex items-center gap-1.5 text-xs ${
                            recipe.is_public ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'
                          }`}
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          <input
                            type="checkbox"
                            disabled={!recipe.is_public}
                            checked={editPublic}
                            onChange={(e) => setEditPublic(e.target.checked)}
                            className="h-3.5 w-3.5 rounded accent-[var(--accent)]"
                          />
                          <span>Publish to Society</span>
                        </label>

                        <button
                          type="button"
                          onClick={cancelEdit}
                          className="rounded-sm border px-3 py-1 font-caps text-[10px]"
                          style={{
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--text-muted)',
                          }}
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={savingEdit || !editBody.trim()}
                          className="rounded-sm border px-3 py-1 font-caps text-[10px] font-semibold disabled:opacity-45"
                          style={{
                            backgroundColor: 'var(--accent)',
                            borderColor: 'var(--border-strong)',
                            color: 'var(--accent-ink)',
                          }}
                        >
                          {savingEdit ? 'Saving…' : 'Save'}
                        </button>
                      </div>
                    </div>
                  </form>
                ) : (
                  <p
                    className="whitespace-pre-line text-[15px] leading-relaxed"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {entry.body}
                  </p>
                )}

                {/* Bottles Used Chips */}
                {entry.bottles_used.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className="font-caps pr-1 text-[9px]"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Poured with ·
                    </span>
                    {entry.bottles_used.map((bottle) => (
                      <span
                        key={bottle}
                        className="rounded-sm border px-2 py-0.5 text-xs"
                        style={{
                          backgroundColor: 'var(--bg-inset)',
                          borderColor: 'var(--border-hairline)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {bottle}
                      </span>
                    ))}
                  </div>
                )}

                {/* Footer Actions */}
                {!isEditing && (
                  <div
                    className="flex flex-wrap items-center justify-between gap-2 border-t pt-2.5 text-xs"
                    style={{ borderColor: 'var(--border-hairline)' }}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectRecipe(recipe.id)}
                      className="font-caps inline-flex items-center gap-1 text-[10px] font-semibold hover:underline"
                      style={{ color: 'var(--accent-bright)' }}
                    >
                      <span>View Spec</span>
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </button>

                    {(isOwn || canDelete) && (
                      <div className="flex flex-wrap items-center gap-2">
                        {isOwn && (
                          <>
                            <button
                              type="button"
                              disabled={!entry.is_public && !recipe.is_public}
                              onClick={() =>
                                void togglePourLogPublic(entry.id, !entry.is_public)
                              }
                              title={
                                !entry.is_public && !recipe.is_public
                                  ? 'Publish this recipe first to share its pour note'
                                  : undefined
                              }
                              className="inline-flex items-center gap-1 rounded-sm border px-2.5 py-1 transition-opacity disabled:opacity-40"
                              style={{
                                borderColor: 'var(--border-subtle)',
                                color: 'var(--text-secondary)',
                              }}
                            >
                              {entry.is_public ? (
                                <>
                                  <Lock className="h-3 w-3" aria-hidden="true" />
                                  Make Private
                                </>
                              ) : (
                                <>
                                  <Globe className="h-3 w-3" aria-hidden="true" />
                                  Publish
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => startEdit(entry)}
                              className="inline-flex items-center gap-1 rounded-sm border px-2.5 py-1"
                              style={{
                                borderColor: 'var(--border-subtle)',
                                color: 'var(--text-secondary)',
                              }}
                            >
                              <Pencil className="h-3 w-3" aria-hidden="true" />
                              Edit
                            </button>
                          </>
                        )}

                        {canDelete &&
                          (deletingId === entry.id ? (
                            <span className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={async () => {
                                  await deletePourLog(entry.id);
                                  setDeletingId(null);
                                }}
                                className="rounded-sm border px-2.5 py-1 font-semibold"
                                style={{
                                  backgroundColor: 'var(--status-danger-bg)',
                                  borderColor: 'var(--status-danger-border)',
                                  color: 'var(--status-danger-text)',
                                }}
                              >
                                Confirm Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeletingId(null)}
                                className="px-1.5 py-1"
                                style={{ color: 'var(--text-muted)' }}
                              >
                                Cancel
                              </button>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setDeletingId(entry.id)}
                              className="inline-flex items-center gap-1 rounded-sm border px-2.5 py-1"
                              style={{
                                borderColor: 'var(--border-subtle)',
                                color: 'var(--status-danger-text)',
                              }}
                            >
                              <Trash2 className="h-3 w-3" aria-hidden="true" />
                              Delete
                            </button>
                          ))}
                      </div>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
