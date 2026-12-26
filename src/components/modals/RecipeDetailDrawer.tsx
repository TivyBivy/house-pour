import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Droplets,
  Feather,
  GitFork,
  Globe,
  Lock,
  Pencil,
  ShoppingBag,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import type { PourLogEntry, Recipe, UnitPreference } from '../../types/domain';
import { useAppState } from '../../context/AppStateContext';
import {
  calculateBatchDilution,
  convertAndFormatMeasure,
} from '../../lib/unitConversion';
import { formatPourDate } from '../../lib/dateFormat';
import { ModalDialog } from '../ui/ModalDialog';

interface RecipeDetailDrawerProps {
  recipeId: string | null;
  canComposePourNote?: boolean;
  onClose: () => void;
  onEditRecipe: (recipe: Recipe) => void;
  onSelectRecipe: (recipeId: string) => void;
  onOpenInMenu?: (recipeId: string) => void;
}

const SCALE_PRESETS = [1, 2, 4];

export function RecipeDetailDrawer({
  recipeId,
  canComposePourNote = true,
  onClose,
  onEditRecipe,
  onSelectRecipe,
  onOpenInMenu,
}: RecipeDetailDrawerProps) {
  const {
    profile,
    recipes,
    tagIndex,
    evaluationsByRecipeId,
    metaByRecipeId,
    shoppingList,
    pourLogs,
    upsertUserRecipeMeta,
    toggleRecipePublic,
    toggleRecipeCurated,
    forkRecipe,
    deleteRecipe,
    addShoppingItem,
    savePourLog,
    togglePourLogPublic,
    deletePourLog,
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

  const recipePourLogs = useMemo(() => {
    if (!recipe) return [];
    return pourLogs
      .filter((entry) => entry.recipe_id === recipe.id)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  }, [pourLogs, recipe]);

  const [unit, setUnit] = useState<UnitPreference>(profile.default_unit);
  const [scale, setScale] = useState<number>(1);
  const [customScale, setCustomScale] = useState<string>('');
  const [includeDilution, setIncludeDilution] = useState(false);
  const [selectedBottleByIngId, setSelectedBottleByIngId] = useState<Record<string, string>>({});
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Pour Log composer state
  const [editingLogId, setEditingLogId] = useState<string | null>(null);
  const [noteBody, setNoteBody] = useState('');
  const [noteRating, setNoteRating] = useState<number | null>(null);
  const [noteIsPublic, setNoteIsPublic] = useState(false);
  const [includeCellarBottles, setIncludeCellarBottles] = useState(true);
  const [excludedBottles, setExcludedBottles] = useState<string[]>([]);
  const [savingNote, setSavingNote] = useState(false);
  const [noteError, setNoteError] = useState<string | null>(null);
  const [migratingLegacyNote, setMigratingLegacyNote] = useState(false);
  const [deletingLogId, setDeletingLogId] = useState<string | null>(null);

  useEffect(() => {
    setUnit(profile.default_unit);
  }, [profile.default_unit]);

  useEffect(() => {
    if (recipe?.id) {
      setScale(1);
      setCustomScale('');
      setIncludeDilution(false);
      setSelectedBottleByIngId({});
      setConfirmDelete(false);
      setEditingLogId(null);
      setNoteBody('');
      setNoteRating(null);
      setNoteIsPublic(false);
      setIncludeCellarBottles(true);
      setExcludedBottles([]);
      setNoteError(null);
      setDeletingLogId(null);
    }
  }, [recipe?.id]);

  const dilutionInfo = useMemo(() => {
    if (!recipe || !includeDilution) return null;
    return calculateBatchDilution(recipe.ingredients, scale, 0.22, unit);
  }, [recipe, includeDilution, scale, unit]);

  const activeCellarBottles = useMemo(() => {
    if (!evaluation) return [];
    const names: string[] = [];
    for (const m of evaluation.ingredientMatches) {
      if (m.matchedBottles.length === 0) continue;
      const chosenId = selectedBottleByIngId[m.ingredient.id];
      const bottle =
        m.matchedBottles.find((b) => b.item.id === chosenId) ?? m.matchedBottles[0];
      if (bottle && !names.includes(bottle.item.name)) {
        names.push(bottle.item.name);
      }
    }
    return names;
  }, [evaluation, selectedBottleByIngId]);

  if (!recipe || !evaluation) return null;

  const isAuthor = recipe.author_id === profile.id;
  const canManage = isAuthor || profile.is_admin;
  const isFavorite = meta?.is_favorite ?? false;
  const privateRating = meta?.private_rating ?? 0;
  const effectiveNoteIsPublic = recipe.is_public && noteIsPublic;

  const composerBottles = includeCellarBottles
    ? activeCellarBottles.filter((name) => !excludedBottles.includes(name))
    : [];

  const handleSavePourNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteBody.trim()) {
      setNoteError('Write a tasting note before saving.');
      return;
    }
    setNoteError(null);
    setSavingNote(true);
    try {
      await savePourLog({
        id: editingLogId ?? undefined,
        recipe_id: recipe.id,
        body: noteBody.trim(),
        rating: noteRating,
        bottles_used: composerBottles,
        is_public: effectiveNoteIsPublic,
      });
      setEditingLogId(null);
      setNoteBody('');
      setNoteRating(null);
      setNoteIsPublic(false);
      setExcludedBottles([]);
    } catch (err) {
      setNoteError(err instanceof Error ? err.message : 'Could not save pour note.');
    } finally {
      setSavingNote(false);
    }
  };

  const handleStartEditLog = (entry: PourLogEntry) => {
    setEditingLogId(entry.id);
    setNoteBody(entry.body);
    setNoteRating(entry.rating);
    setNoteIsPublic(entry.is_public && recipe.is_public);
    setIncludeCellarBottles(entry.bottles_used.length > 0);
    setExcludedBottles(
      activeCellarBottles.filter((b) => !entry.bottles_used.includes(b)),
    );
    setNoteError(null);
  };

  const handleCancelEditLog = () => {
    setEditingLogId(null);
    setNoteBody('');
    setNoteRating(null);
    setNoteIsPublic(false);
    setExcludedBottles([]);
    setNoteError(null);
  };

  const handleMigrateLegacyNote = async () => {
    const legacyText = meta?.private_notes?.trim();
    if (!legacyText) return;
    setMigratingLegacyNote(true);
    try {
      await savePourLog({
        recipe_id: recipe.id,
        body: legacyText,
        rating: meta?.private_rating ?? null,
        bottles_used: [],
        is_public: false,
      });
      await upsertUserRecipeMeta(recipe.id, { private_notes: null });
    } finally {
      setMigratingLegacyNote(false);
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

        {/* Pour Log & Tasting Notes */}
        <section className="surface-inset p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-caps text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                Pour Log &amp; Tasting Notes
              </h2>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Log notes for {recipe.name} — keep them private or publish to Society
              </p>
            </div>

            <div className="flex items-center gap-1">
              <span className="font-caps mr-1 text-[9px]" style={{ color: 'var(--text-muted)' }}>
                House Rating
              </span>
              <div className="flex items-center gap-0.5" role="group" aria-label="Personal star rating">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-pressed={star <= privateRating}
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
          </div>

          {/* Legacy single private note migration helper if present */}
          {meta?.private_notes && (
            <div
              className="rounded-sm border p-3 space-y-2"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-caps inline-flex items-center gap-1 text-[9px]" style={{ color: 'var(--text-muted)' }}>
                  <Lock className="h-3 w-3" />
                  Earlier Private Note
                </span>
                <button
                  type="button"
                  disabled={migratingLegacyNote}
                  onClick={() => void handleMigrateLegacyNote()}
                  className="rounded-sm border px-2.5 py-1 font-caps text-[9px] font-semibold transition-opacity disabled:opacity-50"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--accent-bright)',
                  }}
                >
                  {migratingLegacyNote ? 'Moving…' : 'Move to Pour Log'}
                </button>
              </div>
              <p className="whitespace-pre-line text-sm" style={{ color: 'var(--text-primary)' }}>
                {meta.private_notes}
              </p>
            </div>
          )}

          {/* New Pour Note Composer — Only allowed from Menu screen (or when editing an existing entry) */}
          {canComposePourNote || editingLogId ? (
            <form onSubmit={handleSavePourNote} className="space-y-3" noValidate>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="pour-note-body"
                    className="font-caps text-[10px]"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {editingLogId ? 'Edit Pour Note' : `Inscribe Note for ${recipe.name}`}
                  </label>
                  {editingLogId && (
                    <button
                      type="button"
                      onClick={handleCancelEditLog}
                      className="text-xs underline underline-offset-4"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Cancel edit
                    </button>
                  )}
                </div>

                <textarea
                  id="pour-note-body"
                  name="pour_note_body"
                  rows={3}
                  required
                  maxLength={2000}
                  value={noteBody}
                  onChange={(e) => {
                    setNoteBody(e.target.value);
                    if (noteError) setNoteError(null);
                  }}
                  aria-invalid={noteError ? 'true' : undefined}
                  aria-describedby={noteError ? 'pour-note-error' : undefined}
                  placeholder="Preferred bottles, balance tweaks, dilution notes, or tasting impressions…"
                  className="w-full rounded-sm border px-3 py-2 text-[15px] focus-visible:outline-2 focus-visible:outline-offset-1"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: noteError ? 'var(--status-danger-border)' : 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                    outlineColor: 'var(--accent)',
                  }}
                />

                {noteError && (
                  <p
                    id="pour-note-error"
                    role="status"
                    aria-live="polite"
                    className="text-xs"
                    style={{ color: 'var(--status-danger-text)' }}
                  >
                    {noteError}
                  </p>
                )}
              </div>

              {/* Optional Pour Rating & Matched Bottles */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="font-caps text-[9px]" style={{ color: 'var(--text-muted)' }}>
                    Pour Rating
                  </span>
                  <div className="flex items-center gap-0.5" role="group" aria-label="Pour note rating">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        aria-pressed={noteRating !== null && star <= noteRating}
                        onClick={() => setNoteRating((prev) => (prev === star ? null : star))}
                        aria-label={`Rate this pour ${star} stars`}
                        className="p-1 transition-transform hover:scale-110"
                        style={{
                          color:
                            noteRating !== null && star <= noteRating
                              ? 'var(--accent-bright)'
                              : 'var(--text-muted)',
                        }}
                      >
                        <Star
                          className={`h-3.5 w-3.5 ${
                            noteRating !== null && star <= noteRating ? 'fill-current' : ''
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {activeCellarBottles.length > 0 && (
                  <label
                    className="flex cursor-pointer items-center gap-1.5 text-xs"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    <input
                      type="checkbox"
                      checked={includeCellarBottles}
                      onChange={(e) => setIncludeCellarBottles(e.target.checked)}
                      className="h-3.5 w-3.5 rounded accent-[var(--accent)]"
                    />
                    <span>Tag bottles used ({composerBottles.length})</span>
                  </label>
                )}
              </div>

              {includeCellarBottles && activeCellarBottles.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {activeCellarBottles.map((bottleName) => {
                    const included = !excludedBottles.includes(bottleName);
                    return (
                      <button
                        key={bottleName}
                        type="button"
                        aria-pressed={included}
                        onClick={() =>
                          setExcludedBottles((prev) =>
                            prev.includes(bottleName)
                              ? prev.filter((b) => b !== bottleName)
                              : [...prev, bottleName],
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 text-xs transition-opacity"
                        style={{
                          backgroundColor: included ? 'var(--accent-soft)' : 'transparent',
                          borderColor: included ? 'var(--border-strong)' : 'var(--border-hairline)',
                          color: included ? 'var(--accent-bright)' : 'var(--text-muted)',
                          opacity: included ? 1 : 0.65,
                        }}
                      >
                        <span>{bottleName}</span>
                        {included && <X className="h-3 w-3 opacity-75" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Visibility Selector & Submit */}
              <div className="flex flex-wrap items-end justify-between gap-3 pt-1">
                <fieldset className="space-y-1">
                  <legend className="font-caps text-[9px]" style={{ color: 'var(--text-muted)' }}>
                    Visibility
                  </legend>
                  <div className="flex flex-wrap items-center gap-2">
                    <label
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border px-2.5 py-1.5 text-xs transition-colors"
                      style={{
                        backgroundColor: !effectiveNoteIsPublic ? 'var(--bg-surface)' : 'transparent',
                        borderColor: !effectiveNoteIsPublic ? 'var(--border-strong)' : 'var(--border-subtle)',
                        color: !effectiveNoteIsPublic ? 'var(--text-primary)' : 'var(--text-muted)',
                      }}
                    >
                      <input
                        type="radio"
                        name="pour_note_visibility"
                        value="private"
                        checked={!effectiveNoteIsPublic}
                        onChange={() => setNoteIsPublic(false)}
                        className="sr-only"
                      />
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Private</span>
                    </label>

                    <label
                      className={`inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1.5 text-xs transition-colors ${
                        recipe.is_public ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'
                      }`}
                      style={{
                        backgroundColor: effectiveNoteIsPublic ? 'var(--accent-soft)' : 'transparent',
                        borderColor: effectiveNoteIsPublic ? 'var(--border-strong)' : 'var(--border-subtle)',
                        color: effectiveNoteIsPublic ? 'var(--accent-bright)' : 'var(--text-muted)',
                      }}
                      title={
                        recipe.is_public
                          ? 'Publish note to the public Society Pour Log'
                          : 'Share this recipe publicly first to publish pour notes'
                      }
                    >
                      <input
                        type="radio"
                        name="pour_note_visibility"
                        value="public"
                        disabled={!recipe.is_public}
                        checked={effectiveNoteIsPublic}
                        onChange={() => setNoteIsPublic(true)}
                        className="sr-only"
                      />
                      <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Publish to Pour Log</span>
                    </label>
                  </div>
                  {!recipe.is_public && (
                    <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      Share this private recipe first to publish notes to Society.
                    </p>
                  )}
                </fieldset>

                <button
                  type="submit"
                  disabled={savingNote}
                  className="inline-flex items-center gap-1.5 rounded-sm border px-4 py-2 font-caps text-[10px] font-semibold transition-opacity disabled:opacity-45"
                  style={{
                    backgroundColor: effectiveNoteIsPublic ? 'var(--accent)' : 'var(--bg-surface)',
                    borderColor: 'var(--border-strong)',
                    color: effectiveNoteIsPublic ? 'var(--accent-ink)' : 'var(--accent-bright)',
                  }}
                >
                  <Feather className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {savingNote
                      ? 'Inscribing…'
                      : editingLogId
                        ? 'Update Note'
                        : effectiveNoteIsPublic
                          ? 'Post to Pour Log'
                          : 'Save Private Note'}
                  </span>
                </button>
              </div>
            </form>
          ) : (
            <div
              className="flex flex-wrap items-center justify-between gap-2 rounded-sm border px-3 py-2.5 text-xs"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <span>Pour notes are inscribed directly from the Menu screen.</span>
              {onOpenInMenu && (
                <button
                  type="button"
                  onClick={() => onOpenInMenu(recipe.id)}
                  className="font-caps inline-flex items-center gap-1 rounded-sm border px-2.5 py-1 text-[9px] font-semibold"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--accent-bright)',
                  }}
                >
                  <BookOpen className="h-3 w-3" aria-hidden="true" />
                  <span>Open in Menu to Log Note</span>
                </button>
              )}
            </div>
          )}

          {/* Recorded Pour Log Entries for this Cocktail */}
          {recipePourLogs.length > 0 && (
            <div
              className="space-y-2.5 border-t pt-3"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <div className="font-caps text-[9px]" style={{ color: 'var(--text-muted)' }}>
                Recorded Notes ({recipePourLogs.length})
              </div>

              <ul className="space-y-2.5">
                {recipePourLogs.map((entry) => {
                  const isOwnLog = entry.user_id === profile.id;
                  const canDeleteLog = isOwnLog || profile.is_admin;
                  return (
                    <li
                      key={entry.id}
                      className="rounded-sm border p-3 space-y-2"
                      style={{
                        backgroundColor: 'var(--bg-elevated)',
                        borderColor:
                          editingLogId === entry.id
                            ? 'var(--accent)'
                            : 'var(--border-subtle)',
                      }}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span
                            className="font-semibold"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {isOwnLog ? `${entry.author_display_name} (You)` : entry.author_display_name}
                          </span>
                          <span style={{ color: 'var(--text-muted)' }}>
                            · {formatPourDate(entry.created_at)}
                          </span>
                          <span
                            className="ink-stamp inline-flex items-center gap-1 border px-1.5 py-0.5 text-[9px]"
                            style={{
                              backgroundColor: entry.is_public
                                ? 'var(--accent-soft)'
                                : 'var(--bg-inset)',
                              borderColor: entry.is_public
                                ? 'var(--border-strong)'
                                : 'var(--border-hairline)',
                              color: entry.is_public
                                ? 'var(--accent-bright)'
                                : 'var(--text-muted)',
                            }}
                          >
                            {entry.is_public ? (
                              <>
                                <Globe className="h-2.5 w-2.5" aria-hidden="true" />
                                Public
                              </>
                            ) : (
                              <>
                                <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                                Private
                              </>
                            )}
                          </span>
                        </div>

                        {entry.rating !== null && (
                          <div
                            className="flex items-center gap-0.5"
                            aria-label={`Rated ${entry.rating} out of 5 stars`}
                          >
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star
                                key={s}
                                className={`h-3 w-3 ${s <= entry.rating! ? 'fill-current' : ''}`}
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

                      <p
                        className="whitespace-pre-line text-sm leading-relaxed"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {entry.body}
                      </p>

                      {entry.bottles_used.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {entry.bottles_used.map((bottle) => (
                            <span
                              key={bottle}
                              className="rounded-sm border px-1.5 py-0.5 text-[11px]"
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

                      {(isOwnLog || canDeleteLog) && (
                        <div className="flex flex-wrap items-center justify-end gap-2 pt-1 text-xs">
                          {isOwnLog && (
                            <>
                              <button
                                type="button"
                                disabled={!entry.is_public && !recipe.is_public}
                                onClick={() =>
                                  void togglePourLogPublic(entry.id, !entry.is_public)
                                }
                                className="inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 transition-opacity disabled:opacity-40"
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
                                onClick={() => handleStartEditLog(entry)}
                                className="inline-flex items-center gap-1 rounded-sm border px-2 py-0.5"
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
                          {canDeleteLog &&
                            (deletingLogId === entry.id ? (
                              <span className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await deletePourLog(entry.id);
                                    setDeletingLogId(null);
                                  }}
                                  className="rounded-sm border px-2 py-0.5 font-semibold"
                                  style={{
                                    backgroundColor: 'var(--status-danger-bg)',
                                    borderColor: 'var(--status-danger-border)',
                                    color: 'var(--status-danger-text)',
                                  }}
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeletingLogId(null)}
                                  className="px-1.5 py-0.5"
                                  style={{ color: 'var(--text-muted)' }}
                                >
                                  Cancel
                                </button>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setDeletingLogId(entry.id)}
                                className="inline-flex items-center gap-1 rounded-sm border px-2 py-0.5"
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
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </section>
      </div>
    </ModalDialog>
  );
}
