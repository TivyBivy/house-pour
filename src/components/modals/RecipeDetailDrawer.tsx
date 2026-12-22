import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Droplets,
  GitFork,
  Globe,
  Lock,
  Pencil,
  ShoppingBag,
  Sparkles,
  Star,
  Trash2,
  Wine,
} from 'lucide-react';
import type { Recipe, UnitPreference } from '../../types/domain';
import { useAppState } from '../../context/AppStateContext';
import {
  calculateBatchDilution,
  convertAndFormatMeasure,
} from '../../lib/unitConversion';
import { ModalDialog } from '../ui/ModalDialog';

interface RecipeDetailDrawerProps {
  recipeId: string | null;
  onClose: () => void;
  onEditRecipe: (recipe: Recipe) => void;
  onSelectRecipe: (recipeId: string) => void;
}

const SCALE_PRESETS = [1, 2, 4];

export function RecipeDetailDrawer({
  recipeId,
  onClose,
  onEditRecipe,
  onSelectRecipe,
}: RecipeDetailDrawerProps) {
  const {
    profile,
    tagIndex,
    evaluationsByRecipeId,
    metaByRecipeId,
    shoppingList,
    upsertUserRecipeMeta,
    toggleRecipePublic,
    toggleRecipeCurated,
    forkRecipe,
    deleteRecipe,
    addShoppingItem,
  } = useAppState();

  const evaluation = recipeId ? evaluationsByRecipeId.get(recipeId) ?? null : null;
  const recipe = evaluation?.recipe ?? null;
  const meta = recipe ? metaByRecipeId.get(recipe.id) : undefined;

  const [unit, setUnit] = useState<UnitPreference>(profile.default_unit);
  const [scale, setScale] = useState<number>(1);
  const [customScale, setCustomScale] = useState<string>('');
  const [includeDilution, setIncludeDilution] = useState(false);
  const [selectedBottleByIngId, setSelectedBottleByIngId] = useState<Record<string, string>>({});
  const [privateNotesDraft, setPrivateNotesDraft] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setUnit(profile.default_unit);
  }, [profile.default_unit]);

  useEffect(() => {
    if (recipe) {
      setScale(1);
      setCustomScale('');
      setIncludeDilution(false);
      setSelectedBottleByIngId({});
      setPrivateNotesDraft(meta?.private_notes ?? '');
      setConfirmDelete(false);
    }
  }, [recipe?.id, meta?.private_notes]);

  const dilutionInfo = useMemo(() => {
    if (!recipe || !includeDilution) return null;
    return calculateBatchDilution(recipe.ingredients, scale, 0.22, unit);
  }, [recipe, includeDilution, scale, unit]);

  if (!recipe || !evaluation) return null;

  const isAuthor = recipe.author_id === profile.id;
  const canManage = isAuthor || profile.is_admin;
  const isFavorite = meta?.is_favorite ?? false;
  const privateRating = meta?.private_rating ?? 0;

  const handleSaveNotes = async () => {
    setSavingNotes(true);
    try {
      await upsertUserRecipeMeta(recipe.id, {
        private_notes: privateNotesDraft.trim() || null,
      });
    } finally {
      setSavingNotes(false);
    }
  };

  const handleFork = async () => {
    const forked = await forkRecipe(recipe);
    onSelectRecipe(forked.id);
  };

  const handleDelete = async () => {
    await deleteRecipe(recipe.id);
    onClose();
  };

  const isOnShoppingList = (tagId: string | null, label: string) =>
    shoppingList.some(
      (s) =>
        !s.checked &&
        ((tagId && s.tag_id === tagId) ||
          s.custom_label.toLowerCase() === label.toLowerCase()),
    );

  return (
    <ModalDialog
      open={Boolean(recipe)}
      onClose={onClose}
      variant="drawer"
      title={recipe.name}
      subtitle={
        recipe.is_curated
          ? 'House Curated Classic'
          : isAuthor
            ? recipe.is_public
              ? 'Your Recipe · Shared with Community'
              : 'Your Private Recipe'
            : `Shared by ${recipe.author_display_name}`
      }
      headerActions={
        <button
          type="button"
          onClick={() => void upsertUserRecipeMeta(recipe.id, { is_favorite: !isFavorite })}
          aria-label={isFavorite ? 'Remove favorite' : 'Add to favorites'}
          className="flex h-9 w-9 items-center justify-center rounded-full border transition-colors"
          style={{
            backgroundColor: isFavorite ? 'var(--accent-soft)' : 'var(--bg-surface)',
            borderColor: isFavorite ? 'var(--border-strong)' : 'var(--border-subtle)',
            color: isFavorite ? 'var(--accent-bright)' : 'var(--text-muted)',
          }}
        >
          <Star className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
        </button>
      }
      footer={
        <div className="space-y-2.5">
          {confirmDelete ? (
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium" style={{ color: 'var(--status-danger-text)' }}>
                Permanently delete “{recipe.name}”?
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-xl px-3 py-2 text-xs font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete()}
                  className="rounded-xl border px-3.5 py-2 text-xs font-semibold"
                  style={{
                    backgroundColor: 'var(--status-danger-bg)',
                    borderColor: 'var(--status-danger-border)',
                    color: 'var(--status-danger-text)',
                  }}
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void handleFork()}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-opacity hover:opacity-95"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-ink)',
                }}
              >
                <GitFork className="h-3.5 w-3.5" />
                Fork to My Recipes
              </button>

              {canManage && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onEditRecipe(recipe);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-strong)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>

                  {profile.is_admin && (
                    <button
                      type="button"
                      onClick={() => void toggleRecipeCurated(recipe.id, !recipe.is_curated)}
                      className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold"
                      style={{
                        backgroundColor: recipe.is_curated
                          ? 'var(--accent-soft)'
                          : 'var(--bg-surface)',
                        borderColor: recipe.is_curated
                          ? 'var(--border-strong)'
                          : 'var(--border-subtle)',
                        color: recipe.is_curated
                          ? 'var(--accent-bright)'
                          : 'var(--text-secondary)',
                      }}
                      title="Toggle House Curated status (admin only)"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      {recipe.is_curated ? 'House' : 'Curate'}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => void toggleRecipePublic(recipe.id, !recipe.is_public)}
                    className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold"
                    style={{
                      backgroundColor: recipe.is_public
                        ? 'var(--status-ready-bg)'
                        : 'var(--bg-surface)',
                      borderColor: recipe.is_public
                        ? 'var(--status-ready-border)'
                        : 'var(--border-subtle)',
                      color: recipe.is_public
                        ? 'var(--status-ready-text)'
                        : 'var(--text-secondary)',
                    }}
                    title="Toggle sharing to Community"
                  >
                    {recipe.is_public ? (
                      <>
                        <Globe className="h-3.5 w-3.5" />
                        Public
                      </>
                    ) : (
                      <>
                        <Lock className="h-3.5 w-3.5" />
                        Private
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    aria-label="Delete recipe"
                    className="flex h-10 w-10 items-center justify-center rounded-xl border"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--status-danger-text)',
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      }
    >
      <div className="space-y-6">
        {/* Status & Style Tags Row */}
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold"
            style={{
              backgroundColor:
                evaluation.readiness === 'ready'
                  ? 'var(--status-ready-bg)'
                  : evaluation.readiness === 'missing_1'
                    ? 'var(--status-amber-bg)'
                    : 'var(--status-muted-bg)',
              borderColor:
                evaluation.readiness === 'ready'
                  ? 'var(--status-ready-border)'
                  : evaluation.readiness === 'missing_1'
                    ? 'var(--status-amber-border)'
                    : 'var(--status-muted-border)',
              color:
                evaluation.readiness === 'ready'
                  ? 'var(--status-ready-text)'
                  : evaluation.readiness === 'missing_1'
                    ? 'var(--status-amber-text)'
                    : 'var(--status-muted-text)',
            }}
          >
            {evaluation.readiness === 'ready'
              ? 'Ready to Make'
              : evaluation.readiness === 'missing_1'
                ? `Missing: ${evaluation.missingRequired[0]?.requiredLabel}`
                : `Missing ${evaluation.missingCount} Ingredients`}
          </span>

          {recipe.style_tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full px-2.5 py-1 text-xs font-medium"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-secondary)',
              }}
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Unit Toggle + Serving Scaler + Batch Dilution */}
        <section
          className="rounded-2xl border p-3.5 space-y-3"
          style={{
            backgroundColor: 'var(--bg-inset)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Scale Presets */}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider mr-1" style={{ color: 'var(--text-muted)' }}>
                Scale
              </span>
              {SCALE_PRESETS.map((mult) => {
                const active = scale === mult && !customScale;
                return (
                  <button
                    key={mult}
                    type="button"
                    onClick={() => {
                      setScale(mult);
                      setCustomScale('');
                    }}
                    className="font-measure rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-elevated)',
                      borderColor: active ? 'var(--border-strong)' : 'var(--border-subtle)',
                      color: active ? 'var(--accent-bright)' : 'var(--text-secondary)',
                    }}
                  >
                    {mult}x
                  </button>
                );
              })}
              <input
                type="number"
                min="0.5"
                max="50"
                step="0.5"
                value={customScale}
                onChange={(e) => {
                  const raw = e.target.value;
                  setCustomScale(raw);
                  const n = Number(raw);
                  if (Number.isFinite(n) && n > 0) setScale(n);
                }}
                placeholder="Custom"
                aria-label="Custom serving multiplier"
                className="font-measure w-16 rounded-lg border px-2 py-1 text-xs outline-none"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: customScale ? 'var(--accent)' : 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            {/* Unit Switcher */}
            <div
              className="inline-flex rounded-lg border p-0.5"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              {(['oz', 'ml'] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setUnit(u)}
                  className="font-measure rounded-md px-2.5 py-1 text-xs font-semibold uppercase transition-colors"
                  style={{
                    backgroundColor: unit === u ? 'var(--accent-soft)' : 'transparent',
                    color: unit === u ? 'var(--accent-bright)' : 'var(--text-muted)',
                  }}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>

          <label className="flex cursor-pointer items-center justify-between gap-2 border-t pt-2.5 text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
            <span className="flex items-center gap-1.5 font-medium" style={{ color: 'var(--text-secondary)' }}>
              <Droplets className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
              Include batch dilution water (22% for pre-batched stirred drinks)
            </span>
            <input
              type="checkbox"
              checked={includeDilution}
              onChange={(e) => setIncludeDilution(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
          </label>
        </section>

        {/* Ingredients List with Match Transparency & Multi-Bottle Picker */}
        <section className="space-y-2.5">
          <h2
            className="text-xs font-semibold uppercase tracking-[0.18em]"
            style={{ color: 'var(--text-muted)' }}
          >
            Ingredients & Bar Match
          </h2>

          <div
            className="divide-y rounded-2xl border px-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            {evaluation.ingredientMatches.map((m) => {
              const ing = m.ingredient;
              const measure = convertAndFormatMeasure(ing.amount, ing.unit, scale, unit);
              const selectedBottleId =
                selectedBottleByIngId[ing.id] ?? m.matchedBottles[0]?.item.id;
              const activeBottle =
                m.matchedBottles.find((b) => b.item.id === selectedBottleId) ??
                m.matchedBottles[0];
              const alreadyOnList = isOnShoppingList(m.missingTagId, m.requiredLabel);

              const subNames = ing.substitute_tag_ids
                .map((id) => tagIndex.byId.get(id)?.name)
                .filter(Boolean);

              return (
                <div key={ing.id} className="py-3 space-y-1.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-2">
                        {measure && (
                          <span
                            className="font-measure text-sm font-semibold"
                            style={{ color: 'var(--accent-bright)' }}
                          >
                            {measure}
                          </span>
                        )}
                        <span
                          className="text-sm font-semibold"
                          style={{
                            color: m.satisfied
                              ? 'var(--text-primary)'
                              : ing.is_optional_garnish
                                ? 'var(--text-muted)'
                                : 'var(--status-amber-text)',
                          }}
                        >
                          {m.requiredLabel}
                        </span>
                        {ing.is_exact_required && (
                          <span
                            className="rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
                            style={{
                              backgroundColor: 'var(--accent-soft)',
                              color: 'var(--accent-bright)',
                            }}
                          >
                            Exact Bottle
                          </span>
                        )}
                        {ing.is_optional_garnish && (
                          <span
                            className="rounded px-1.5 py-0.5 text-[10px] font-medium"
                            style={{
                              backgroundColor: 'var(--bg-inset)',
                              color: 'var(--text-muted)',
                            }}
                          >
                            Optional / Garnish
                          </span>
                        )}
                      </div>

                      {/* Substitutes hint */}
                      {subNames.length > 0 && (
                        <p className="mt-0.5 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                          Accepts: {subNames.join(' · ')}
                        </p>
                      )}
                    </div>

                    {/* Missing indicator / + Shopping List */}
                    {!m.satisfied && !ing.is_optional_garnish && (
                      <button
                        type="button"
                        disabled={alreadyOnList}
                        onClick={() =>
                          void addShoppingItem({
                            tag_id: ing.is_exact_required ? null : m.missingTagId,
                            custom_label: m.requiredLabel,
                          })
                        }
                        className="inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold"
                        style={{
                          backgroundColor: alreadyOnList
                            ? 'var(--status-ready-bg)'
                            : 'var(--status-amber-bg)',
                          borderColor: alreadyOnList
                            ? 'var(--status-ready-border)'
                            : 'var(--status-amber-border)',
                          color: alreadyOnList
                            ? 'var(--status-ready-text)'
                            : 'var(--status-amber-text)',
                        }}
                      >
                        {alreadyOnList ? (
                          <>
                            <Check className="h-3 w-3" />
                            On List
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="h-3 w-3" />
                            + List
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  {/* Match Transparency Badge & Multi-Bottle Picker */}
                  {activeBottle && (
                    <div
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-xs"
                      style={{
                        backgroundColor: 'var(--status-ready-bg)',
                        borderColor: 'var(--status-ready-border)',
                        color: 'var(--status-ready-text)',
                      }}
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <Wine className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">
                          Matched via{' '}
                          <strong className="font-semibold">{activeBottle.item.name}</strong>
                          {activeBottle.viaTagName &&
                            activeBottle.viaTagName !== m.requiredLabel && (
                              <span className="opacity-85"> ({activeBottle.viaTagName})</span>
                            )}
                          {activeBottle.isSubstitute && (
                            <span className="opacity-90"> · Substitute</span>
                          )}
                        </span>
                      </div>

                      {m.matchedBottles.length > 1 && (
                        <select
                          aria-label={`Choose bottle for ${m.requiredLabel}`}
                          value={activeBottle.item.id}
                          onChange={(e) =>
                            setSelectedBottleByIngId((prev) => ({
                              ...prev,
                              [ing.id]: e.target.value,
                            }))
                          }
                          className="rounded-lg border px-2 py-0.5 text-[11px] font-semibold outline-none"
                          style={{
                            backgroundColor: 'var(--bg-elevated)',
                            borderColor: 'var(--status-ready-border)',
                            color: 'var(--text-primary)',
                          }}
                        >
                          {m.matchedBottles.map((opt) => (
                            <option key={opt.item.id} value={opt.item.id}>
                              Pour: {opt.item.name}
                              {opt.viaTagName ? ` (${opt.viaTagName})` : ''}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Optional Batch Dilution Water Row */}
            {dilutionInfo && dilutionInfo.waterOz > 0 && (
              <div className="py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span
                    className="font-measure text-sm font-semibold"
                    style={{ color: 'var(--accent-bright)' }}
                  >
                    {dilutionInfo.waterAmountFormatted}
                  </span>
                  <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                    Filtered Cold Water (Batch Dilution · 22%)
                  </span>
                </div>
                <Droplets className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
              </div>
            )}
          </div>
        </section>

        {/* Glassware, Ice & Technique */}
        <section className="grid grid-cols-2 gap-3">
          <div className="surface-inset rounded-xl p-3">
            <div className="text-[10px] font-semibold uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
              Glassware
            </div>
            <div className="mt-1 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              {recipe.glassware || 'Bartender’s choice'}
            </div>
          </div>
          <div className="surface-inset rounded-xl p-3">
            <div className="text-[10px] font-semibold uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
              Ice
            </div>
            <div className="mt-1 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              {recipe.ice || 'Standard'}
            </div>
          </div>
        </section>

        <section className="space-y-1.5">
          <h2
            className="text-xs font-semibold uppercase tracking-[0.18em]"
            style={{ color: 'var(--text-muted)' }}
          >
            Method & Steps
          </h2>
          <p
            className="whitespace-pre-line text-sm leading-relaxed"
            style={{ color: 'var(--text-primary)' }}
          >
            {recipe.instructions || 'Combine ingredients, chill appropriately, and serve.'}
          </p>
        </section>

        {recipe.creator_note && (
          <section
            className="rounded-2xl border p-4"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--border-strong)',
            }}
          >
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-bright)' }}>
              <Sparkles className="h-3.5 w-3.5" />
              Creator’s Note
            </div>
            <p className="mt-1.5 text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
              {recipe.creator_note}
            </p>
          </section>
        )}

        {/* Private Tasting Notes & Rating (Always Private Per User) */}
        <section
          className="rounded-2xl border p-4 space-y-3"
          style={{
            backgroundColor: 'var(--bg-inset)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: 'var(--text-secondary)' }}>
                My Private Tasting Notes
              </h2>
              <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                Visible only to you — never shared with Community
              </p>
            </div>

            <div className="flex items-center gap-0.5" role="radiogroup" aria-label="Private star rating">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() =>
                    void upsertUserRecipeMeta(recipe.id, {
                      private_rating: privateRating === star ? null : star,
                    })
                  }
                  aria-label={`Rate ${star} stars`}
                  className="p-1 transition-transform hover:scale-110"
                  style={{
                    color: star <= privateRating ? 'var(--accent-bright)' : 'var(--text-muted)',
                  }}
                >
                  <Star className={`h-4 w-4 ${star <= privateRating ? 'fill-current' : ''}`} />
                </button>
              ))}
            </div>
          </div>

          <textarea
            rows={3}
            value={privateNotesDraft}
            onChange={(e) => setPrivateNotesDraft(e.target.value)}
            placeholder="Record preferred bottle combos, balance tweaks, or who loved this drink..."
            className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />

          <div className="flex justify-end">
            <button
              type="button"
              disabled={savingNotes || privateNotesDraft === (meta?.private_notes ?? '')}
              onClick={() => void handleSaveNotes()}
              className="rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-opacity disabled:opacity-40"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-strong)',
                color: 'var(--accent-bright)',
              }}
            >
              {savingNotes ? 'Saving…' : 'Save Private Notes'}
            </button>
          </div>
        </section>
      </div>
    </ModalDialog>
  );
}
