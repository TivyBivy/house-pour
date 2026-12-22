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
    recipes,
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

  const alternateSpecs = useMemo(() => {
    if (!recipe?.variant_group) return [];
    return recipes
      .filter((r) => r.variant_group === recipe.variant_group)
      .map((r) => ({
        recipe: r,
        eval: evaluationsByRecipeId.get(r.id),
      }))
      .sort((a, b) => a.recipe.id.localeCompare(b.recipe.id));
  }, [recipe?.variant_group, recipes, evaluationsByRecipeId]);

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
        [
          recipe.variant_label ? `Spec: ${recipe.variant_label}` : null,
          recipe.is_curated
            ? 'House Curated'
            : isAuthor
              ? recipe.is_public
                ? 'Your Recipe · Public'
                : 'Your Private Recipe'
              : `by ${recipe.author_display_name}`,
        ]
          .filter(Boolean)
          .join(' · ')
      }
      headerActions={
        <button
          type="button"
          onClick={() => void upsertUserRecipeMeta(recipe.id, { is_favorite: !isFavorite })}
          aria-label={isFavorite ? 'Remove favorite' : 'Add to favorites'}
          className="flex h-9 w-9 items-center justify-center rounded-sm border transition-colors"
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
              <span className="text-sm" style={{ color: 'var(--status-danger-text)' }}>
                Remove “{recipe.name}” permanently?
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-sm px-3 py-1.5 font-caps text-[10px] font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete()}
                  className="rounded-sm border px-3.5 py-1.5 font-caps text-[10px] font-semibold"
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
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-sm border px-3.5 py-2.5 font-caps text-[10px] font-semibold transition-opacity hover:opacity-95"
                style={{
                  backgroundColor: 'var(--accent)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--accent-ink)',
                }}
              >
                <GitFork className="h-3.5 w-3.5" />
                Fork to My Book
              </button>

              {canManage && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onEditRecipe(recipe);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-sm border px-3 py-2.5 font-caps text-[10px] font-semibold"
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
                      className="inline-flex items-center gap-1.5 rounded-sm border px-3 py-2.5 font-caps text-[10px] font-semibold"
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
                    className="inline-flex items-center gap-1.5 rounded-sm border px-3 py-2.5 font-caps text-[10px] font-semibold"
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
                    className="flex h-9 w-9 items-center justify-center rounded-sm border"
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
        {/* Alternate Specs Switcher (when multiple specs exist for this cocktail) */}
        {alternateSpecs.length > 1 && (
          <section className="surface-inset p-3 space-y-2">
            <div className="font-caps text-[10px]" style={{ color: 'var(--accent)' }}>
              Alternate Specs ({alternateSpecs.length})
            </div>
            <div className="flex flex-wrap gap-1.5">
              {alternateSpecs.map(({ recipe: alt, eval: altEval }) => {
                const isCurrent = alt.id === recipe.id;
                const dotColor =
                  altEval?.readiness === 'ready'
                    ? 'var(--status-ready-text)'
                    : altEval?.readiness === 'missing_1'
                      ? 'var(--status-amber-text)'
                      : 'var(--text-muted)';
                return (
                  <button
                    key={alt.id}
                    type="button"
                    onClick={() => onSelectRecipe(alt.id)}
                    className="inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 text-xs font-medium transition-colors"
                    style={{
                      backgroundColor: isCurrent ? 'var(--accent-soft)' : 'var(--bg-elevated)',
                      borderColor: isCurrent ? 'var(--border-strong)' : 'var(--border-subtle)',
                      color: isCurrent ? 'var(--accent-bright)' : 'var(--text-secondary)',
                    }}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: dotColor }}
                    />
                    <span>{alt.variant_label || alt.name}</span>
                  </button>
                );
              })}
            </div>
          </section>
        )}
        {/* Readiness Stamp & Character Notes */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className="ink-stamp inline-flex items-center border px-2.5 py-0.5 font-semibold"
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
              ? 'Ready to Pour'
              : evaluation.readiness === 'missing_1'
                ? `Needs ${evaluation.missingRequired[0]?.requiredLabel}`
                : `Missing ${evaluation.missingCount} Items`}
          </span>

          <span className="font-caps text-[10px]" style={{ color: 'var(--text-muted)' }}>
            {recipe.style_tags.join(' · ')}
          </span>
        </div>

        {/* Measure, Serving Scale & Dilution Strip */}
        <section className="surface-inset p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="font-caps text-[10px] mr-1" style={{ color: 'var(--text-muted)' }}>
                Yield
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
                    className="font-measure rounded-sm border px-2.5 py-0.5 text-sm font-semibold transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-elevated)',
                      borderColor: active ? 'var(--border-strong)' : 'var(--border-subtle)',
                      color: active ? 'var(--accent-bright)' : 'var(--text-secondary)',
                    }}
                  >
                    {mult}×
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
                placeholder="×"
                aria-label="Custom serving multiplier"
                className="font-measure w-14 rounded-sm border px-2 py-0.5 text-sm outline-none"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: customScale ? 'var(--accent)' : 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <div
              className="inline-flex rounded-sm border p-0.5"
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
                  className="font-caps rounded-sm px-2.5 py-0.5 text-[10px] font-semibold transition-colors"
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

          <label
            className="flex cursor-pointer items-center justify-between gap-2 border-t pt-2.5 text-sm"
            style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
          >
            <span className="flex items-center gap-1.5">
              <Droplets className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
              Include pre-batch dilution water (22% for stirred drinks)
            </span>
            <input
              type="checkbox"
              checked={includeDilution}
              onChange={(e) => setIncludeDilution(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
          </label>
        </section>

        {/* Printed Specification Ledger with Dotted Leader Lines */}
        <section className="space-y-3">
          <div className="menu-rule text-xs">
            <span className="font-caps text-[10px]" style={{ color: 'var(--accent)' }}>
              Specification &amp; Pour
            </span>
          </div>

          <div className="space-y-3.5">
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
                <div key={ing.id} className="space-y-1">
                  {/* Dotted Leader Specification Row */}
                  <div className="flex items-baseline gap-1">
                    <span
                      className="text-[17px] font-medium"
                      style={{
                        color: m.satisfied
                          ? 'var(--text-primary)'
                          : ing.is_optional_garnish
                            ? 'var(--text-muted)'
                            : 'var(--status-amber-text)',
                      }}
                    >
                      {m.requiredLabel}
                      {ing.is_exact_required && (
                        <span
                          className="ml-1.5 font-caps text-[9px] align-middle"
                          style={{ color: 'var(--accent)' }}
                        >
                          [Exact]
                        </span>
                      )}
                      {ing.is_optional_garnish && (
                        <span
                          className="ml-1.5 text-xs italic"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          (optional)
                        </span>
                      )}
                    </span>

                    <span className="menu-leader" aria-hidden="true" />

                    <span
                      className="font-measure shrink-0 text-[16px] font-semibold"
                      style={{ color: 'var(--accent-bright)' }}
                    >
                      {measure || 'to taste'}
                    </span>
                  </div>

                  {/* Margin Notes: Matched Bottle or Missing Action */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pl-3">
                    <div className="min-w-0 flex-1 space-y-0.5">
                      {activeBottle ? (
                        <div
                          className="text-[13px] italic"
                          style={{ color: 'var(--status-ready-text)' }}
                        >
                          ↳ poured from{' '}
                          <span className="font-semibold not-italic">
                            {activeBottle.item.name}
                          </span>
                          {activeBottle.viaTagName &&
                            activeBottle.viaTagName !== m.requiredLabel && (
                              <span className="opacity-85"> ({activeBottle.viaTagName})</span>
                            )}
                          {activeBottle.isSubstitute && <span> · substitute</span>}
                        </div>
                      ) : !ing.is_optional_garnish ? (
                        <div
                          className="text-[13px]"
                          style={{ color: 'var(--status-amber-text)' }}
                        >
                          ↳ not currently in your cellar
                        </div>
                      ) : null}

                      {subNames.length > 0 && (
                        <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                          or substitute {subNames.join(' / ')}
                        </div>
                      )}
                    </div>

                    {activeBottle && m.matchedBottles.length > 1 && (
                      <select
                        aria-label={`Choose bottle for ${m.requiredLabel}`}
                        value={activeBottle.item.id}
                        onChange={(e) =>
                          setSelectedBottleByIngId((prev) => ({
                            ...prev,
                            [ing.id]: e.target.value,
                          }))
                        }
                        className="rounded-sm border px-2 py-0.5 text-xs outline-none"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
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
                        className="ink-stamp inline-flex shrink-0 items-center gap-1 border px-2 py-0.5 font-semibold"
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
                            Listed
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
                </div>
              );
            })}

            {dilutionInfo && dilutionInfo.waterOz > 0 && (
              <div className="flex items-baseline gap-1 pt-1">
                <span className="text-[16px]" style={{ color: 'var(--text-secondary)' }}>
                  Filtered Cold Water (Batch Dilution · 22%)
                </span>
                <span className="menu-leader" aria-hidden="true" />
                <span
                  className="font-measure shrink-0 text-[16px] font-semibold"
                  style={{ color: 'var(--accent-bright)' }}
                >
                  {dilutionInfo.waterAmountFormatted}
                </span>
              </div>
            )}
          </div>
        </section>

        {/* Glassware & Ice Service Colophon */}
        <section
          className="grid grid-cols-2 divide-x border-y py-3 text-center"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="px-3">
            <div className="font-caps text-[9px]" style={{ color: 'var(--text-muted)' }}>
              Vessel
            </div>
            <div className="font-display mt-0.5 text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
              {recipe.glassware || 'Bartender’s choice'}
            </div>
          </div>
          <div className="px-3">
            <div className="font-caps text-[9px]" style={{ color: 'var(--text-muted)' }}>
              Ice
            </div>
            <div className="font-display mt-0.5 text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
              {recipe.ice || 'Standard'}
            </div>
          </div>
        </section>

        {/* Method */}
        <section className="space-y-2">
          <div className="menu-rule text-xs">
            <span className="font-caps text-[10px]" style={{ color: 'var(--accent)' }}>
              Preparation
            </span>
          </div>
          <p
            className="whitespace-pre-line text-[16px] leading-relaxed"
            style={{ color: 'var(--text-primary)' }}
          >
            {recipe.instructions || 'Combine ingredients, chill appropriately, and serve.'}
          </p>
        </section>

        {/* Sommelier / Creator Margin Note */}
        {recipe.creator_note && (
          <blockquote
            className="border-l-2 py-2 pl-4 italic leading-relaxed"
            style={{
              borderColor: 'var(--accent)',
              backgroundColor: 'var(--accent-soft)',
              color: 'var(--text-primary)',
            }}
          >
            <div className="font-caps mb-1 text-[9px] not-italic" style={{ color: 'var(--accent-bright)' }}>
              ✦ Bartender’s Note
            </div>
            “{recipe.creator_note}”
          </blockquote>
        )}

        {/* Private Tasting Journal */}
        <section className="surface-inset p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-caps text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                Private Tasting Journal
              </h2>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                For your eyes only — never published to Society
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
            placeholder="Inscribe preferred bottle pairings, balance adjustments, or tasting impressions…"
            className="w-full rounded-sm border px-3 py-2 text-[15px] outline-none"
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
              className="rounded-sm border px-3.5 py-1.5 font-caps text-[10px] font-semibold transition-opacity disabled:opacity-40"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-strong)',
                color: 'var(--accent-bright)',
              }}
            >
              {savingNotes ? 'Inscribing…' : 'Save Note'}
            </button>
          </div>
        </section>
      </div>
    </ModalDialog>
  );
}
