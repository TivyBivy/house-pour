import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ClipboardPaste,
  Globe,
  ListChecks,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DRINK_STYLES,
  type DrinkStyle,
  type Recipe,
} from '../../types/domain';
import { useAppState } from '../../context/AppStateContext';
import {
  parseRecipeText,
  type ParsedIngredientDraft,
} from '../../lib/recipeParser';
import { ModalDialog } from '../ui/ModalDialog';
import { TagTreePicker } from './TagTreePicker';

interface RecipeFormModalProps {
  open: boolean;
  editingRecipe: Recipe | null;
  onClose: () => void;
  onSaved?: (recipeId: string) => void;
}

interface IngredientRowState {
  key: string;
  amount: string;
  unit: string;
  tag_id: string | null;
  exact_item_name: string;
  is_exact_required: boolean;
  substitute_tag_ids: string[];
  is_optional_garnish: boolean;
  showSubs: boolean;
}

const UNIT_OPTIONS = [
  'oz',
  'ml',
  'cl',
  'dashes',
  'dash',
  'barspoon',
  'drops',
  'tsp',
  'tbsp',
  'cup',
  'quart',
  'whole',
  'leaves',
  'sprigs',
  'wedges',
  'slices',
  'top',
  'rinse',
  'garnish',
];

const emptyRow = (): IngredientRowState => ({
  key: crypto.randomUUID(),
  amount: '1',
  unit: 'oz',
  tag_id: null,
  exact_item_name: '',
  is_exact_required: false,
  substitute_tag_ids: [],
  is_optional_garnish: false,
  showSubs: false,
});

export function RecipeFormModal({
  open,
  editingRecipe,
  onClose,
  onSaved,
}: RecipeFormModalProps) {
  const { profile, tags, saveRecipe } = useAppState();
  const [activeTab, setActiveTab] = useState<'form' | 'paste'>('form');

  const [name, setName] = useState('');
  const [variantGroup, setVariantGroup] = useState('');
  const [variantLabel, setVariantLabel] = useState('');
  const [styleTags, setStyleTags] = useState<string[]>([]);
  const [glassware, setGlassware] = useState('');
  const [ice, setIce] = useState('');
  const [instructions, setInstructions] = useState('');
  const [creatorNote, setCreatorNote] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [isCurated, setIsCurated] = useState(false);
  const [rows, setRows] = useState<IngredientRowState[]>([emptyRow()]);
  const [saving, setSaving] = useState(false);

  const [pasteText, setPasteText] = useState('');
  const [parsedDrafts, setParsedDrafts] = useState<ParsedIngredientDraft[]>([]);

  useEffect(() => {
    if (!open) return;
    setActiveTab('form');
    setPasteText('');
    setParsedDrafts([]);

    if (editingRecipe) {
      setName(editingRecipe.name);
      setVariantGroup(editingRecipe.variant_group ?? '');
      setVariantLabel(editingRecipe.variant_label ?? '');
      setStyleTags(editingRecipe.style_tags);
      setGlassware(editingRecipe.glassware ?? '');
      setIce(editingRecipe.ice ?? '');
      setInstructions(editingRecipe.instructions);
      setCreatorNote(editingRecipe.creator_note ?? '');
      setIsPublic(editingRecipe.is_public);
      setIsCurated(editingRecipe.is_curated);
      setRows(
        editingRecipe.ingredients.length > 0
          ? editingRecipe.ingredients.map((ing) => ({
              key: ing.id,
              amount: ing.amount !== null ? String(ing.amount) : '',
              unit: ing.unit,
              tag_id: ing.tag_id,
              exact_item_name: ing.exact_item_name ?? '',
              is_exact_required: ing.is_exact_required,
              substitute_tag_ids: ing.substitute_tag_ids ?? [],
              is_optional_garnish: ing.is_optional_garnish,
              showSubs: (ing.substitute_tag_ids?.length ?? 0) > 0,
            }))
          : [emptyRow()],
      );
    } else {
      setName('');
      setVariantGroup('');
      setVariantLabel('');
      setStyleTags([]);
      setGlassware('');
      setIce('');
      setInstructions('');
      setCreatorNote('');
      setIsPublic(false);
      setIsCurated(false);
      setRows([emptyRow(), emptyRow()]);
    }
  }, [open, editingRecipe]);

  const toggleStyle = (style: DrinkStyle) => {
    setStyleTags((prev) =>
      prev.includes(style) ? prev.filter((s) => s !== style) : [...prev, style],
    );
  };

  const updateRow = (key: string, patch: Partial<IngredientRowState>) => {
    setRows((prev) => prev.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  };

  const moveRow = (index: number, delta: -1 | 1) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= rows.length) return;
    const copy = [...rows];
    const [moved] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, moved);
    setRows(copy);
  };

  const handleRunParse = () => {
    const drafts = parseRecipeText(pasteText, tags);
    setParsedDrafts(drafts);
  };

  const handleApplyParsed = () => {
    if (parsedDrafts.length === 0) return;
    const mapped: IngredientRowState[] = parsedDrafts.map((d) => ({
      key: crypto.randomUUID(),
      amount: d.amount !== null ? String(d.amount) : '',
      unit: d.unit,
      tag_id: d.tag_id,
      exact_item_name: d.exact_item_name ?? '',
      is_exact_required: d.is_exact_required,
      substitute_tag_ids: d.substitute_tag_ids,
      is_optional_garnish: d.is_optional_garnish,
      showSubs: false,
    }));
    setRows(mapped);
    setActiveTab('form');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const cleanedIngredients = rows
        .filter((r) => r.tag_id || r.exact_item_name.trim())
        .map((r, idx) => ({
          amount: r.amount.trim() ? Number(r.amount) : null,
          unit: r.unit,
          tag_id: r.tag_id,
          exact_item_name: r.exact_item_name.trim() || null,
          is_exact_required: r.is_exact_required,
          substitute_tag_ids: r.substitute_tag_ids,
          is_optional_garnish: r.is_optional_garnish,
          sort_order: idx,
        }));

      const normalizedGroup = variantGroup
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

      const saved = await saveRecipe({
        id: editingRecipe?.id,
        name: name.trim(),
        variant_group: normalizedGroup || null,
        variant_label: variantLabel.trim() || null,
        style_tags: styleTags,
        glassware: glassware.trim() || null,
        ice: ice.trim() || null,
        instructions: instructions.trim(),
        creator_note: creatorNote.trim() || null,
        is_public: profile.is_admin && isCurated ? true : isPublic,
        ...(profile.is_admin ? { is_curated: isCurated } : {}),
        ingredients: cleanedIngredients,
      });

      onSaved?.(saved.id);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={editingRecipe ? `Edit ${editingRecipe.name}` : 'Inscribe Cocktail'}
      subtitle="Attach hierarchical tags so any matching bottle in your cellar fulfills the pour"
      footer={
        activeTab === 'form' ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <label
                className="flex cursor-pointer items-center gap-2 text-sm"
                style={{ color: 'var(--text-secondary)' }}
              >
                <input
                  type="checkbox"
                  checked={isPublic}
                  onChange={(e) => {
                    const next = e.target.checked;
                    setIsPublic(next);
                    if (!next) setIsCurated(false);
                  }}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
                <Globe
                  className="h-3.5 w-3.5"
                  style={{ color: isPublic ? 'var(--accent)' : 'var(--text-muted)' }}
                />
                <span>Share to Community</span>
              </label>

              {profile.is_admin && (
                <label
                  className="flex cursor-pointer items-center gap-2 rounded-sm border px-3 py-1 font-caps text-[10px] font-semibold transition-colors"
                  style={{
                    backgroundColor: isCurated ? 'var(--accent-soft)' : 'var(--bg-surface)',
                    borderColor: isCurated ? 'var(--border-strong)' : 'var(--border-subtle)',
                    color: isCurated ? 'var(--accent-bright)' : 'var(--text-secondary)',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={isCurated}
                    onChange={(e) => {
                      const next = e.target.checked;
                      setIsCurated(next);
                      if (next) setIsPublic(true);
                    }}
                    className="h-3.5 w-3.5 accent-[var(--accent)]"
                  />
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Publish as House Curated</span>
                </label>
              )}
            </div>

            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 font-caps text-[10px]"
                style={{ color: 'var(--text-muted)' }}
              >
                Cancel
              </button>
              <button
                type="submit"
                form="recipe-form"
                disabled={saving || !name.trim()}
                className="rounded-sm border px-5 py-2 font-caps text-[10px] font-semibold disabled:opacity-40"
                style={{
                  backgroundColor: 'var(--accent)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--accent-ink)',
                }}
              >
                {saving ? 'Saving…' : editingRecipe ? 'Save Changes' : 'Inscribe Recipe'}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('form')}
              className="px-4 py-2 font-caps text-[10px]"
              style={{ color: 'var(--text-muted)' }}
            >
              Back to Folio
            </button>
            <button
              type="button"
              disabled={parsedDrafts.length === 0}
              onClick={handleApplyParsed}
              className="rounded-sm border px-5 py-2 font-caps text-[10px] font-semibold disabled:opacity-40"
              style={{
                backgroundColor: 'var(--accent)',
                borderColor: 'var(--border-strong)',
                color: 'var(--accent-ink)',
              }}
            >
              Apply {parsedDrafts.length} Parsed Rows → Review
            </button>
          </div>
        )
      }
    >
      {/* Folio Tab Switcher */}
      <div
        className="mb-5 inline-flex border-b"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <button
          type="button"
          onClick={() => setActiveTab('form')}
          className="inline-flex items-center gap-1.5 px-4 py-2 font-caps text-[10px] font-semibold transition-colors"
          style={{
            color: activeTab === 'form' ? 'var(--accent-bright)' : 'var(--text-muted)',
            borderBottom: activeTab === 'form' ? '2px solid var(--accent)' : '2px solid transparent',
          }}
        >
          <ListChecks className="h-3.5 w-3.5" />
          Structured Form
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('paste')}
          className="inline-flex items-center gap-1.5 px-4 py-2 font-caps text-[10px] font-semibold transition-colors"
          style={{
            color: activeTab === 'paste' ? 'var(--accent-bright)' : 'var(--text-muted)',
            borderBottom: activeTab === 'paste' ? '2px solid var(--accent)' : '2px solid transparent',
          }}
        >
          <ClipboardPaste className="h-3.5 w-3.5" />
          Quick Paste &amp; Parse
        </button>
      </div>

      {/* TAB 2: QUICK PASTE & PARSE */}
      {activeTab === 'paste' && (
        <div className="space-y-4">
          <div
            className="surface-inset p-3.5 text-sm leading-relaxed"
            style={{ color: 'var(--text-secondary)' }}
          >
            Paste lines separated by line breaks or slashes — parsed locally against your taxonomy:
            <div className="font-measure mt-1.5 text-sm" style={{ color: 'var(--accent-bright)' }}>
              2 oz bourbon / 1 oz sweet vermouth / 2 dashes angostura / orange peel (garnish)
            </div>
          </div>

          <textarea
            rows={5}
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
            placeholder={`2 oz bourbon / 1 oz sweet vermouth / 2 dashes angostura\nor one ingredient per line:\n1.5 oz jamaican rum\n0.75 oz fresh lime juice\n0.5 oz demerara syrup`}
            className="w-full rounded-sm border p-3.5 text-[15px] outline-none"
            style={{
              backgroundColor: 'var(--bg-inset)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                const sample = '2 oz bourbon / 1 oz sweet vermouth / 2 dashes angostura / orange twist garnish';
                setPasteText(sample);
                setParsedDrafts(parseRecipeText(sample, tags));
              }}
              className="text-sm underline underline-offset-4"
              style={{ color: 'var(--text-muted)' }}
            >
              Try example specification
            </button>
            <button
              type="button"
              disabled={!pasteText.trim()}
              onClick={handleRunParse}
              className="inline-flex items-center gap-1.5 rounded-sm border px-4 py-2 font-caps text-[10px] font-semibold disabled:opacity-40"
              style={{
                backgroundColor: 'var(--accent)',
                borderColor: 'var(--border-strong)',
                color: 'var(--accent-ink)',
              }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Parse Ingredients
            </button>
          </div>

          {parsedDrafts.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-caps text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                Parsed Preview ({parsedDrafts.length} items)
              </h3>
              <div
                className="divide-y rounded-sm border px-4"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                {parsedDrafts.map((d, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                    <div className="min-w-0">
                      <span className="font-measure font-semibold mr-2" style={{ color: 'var(--accent-bright)' }}>
                        {d.amount !== null ? `${d.amount} ${d.unit}` : d.unit}
                      </span>
                      <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                        {d.matchedTagName ?? d.exact_item_name ?? d.rawLine}
                      </span>
                      {d.is_optional_garnish && (
                        <span className="ml-2 text-xs italic" style={{ color: 'var(--text-muted)' }}>
                          (optional)
                        </span>
                      )}
                    </div>
                    <span
                      className="ink-stamp shrink-0 border px-2 py-0.5 font-semibold"
                      style={{
                        backgroundColor:
                          d.confidence === 'high'
                            ? 'var(--status-ready-bg)'
                            : d.confidence === 'medium'
                              ? 'var(--status-amber-bg)'
                              : 'var(--status-muted-bg)',
                        borderColor:
                          d.confidence === 'high'
                            ? 'var(--status-ready-border)'
                            : d.confidence === 'medium'
                              ? 'var(--status-amber-border)'
                              : 'var(--status-muted-border)',
                        color:
                          d.confidence === 'high'
                            ? 'var(--status-ready-text)'
                            : d.confidence === 'medium'
                              ? 'var(--status-amber-text)'
                              : 'var(--status-muted-text)',
                      }}
                    >
                      {d.confidence === 'unmatched' ? 'Custom' : 'Matched'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 1: STRUCTURED FORM */}
      {activeTab === 'form' && (
        <form id="recipe-form" onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
          <div>
            <label className="font-caps mb-1 block text-[10px]" style={{ color: 'var(--text-secondary)' }}>
              Cocktail Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Black Manhattan, Mezcal Last Word"
              className="font-display w-full rounded-sm border px-3.5 py-2 text-lg font-semibold outline-none"
              style={{
                backgroundColor: 'var(--bg-inset)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="font-caps mb-1 block text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                Alternate Spec Family (optional)
              </label>
              <input
                type="text"
                value={variantGroup}
                onChange={(e) => setVariantGroup(e.target.value)}
                placeholder="e.g. manhattan, martini, daiquiri"
                className="w-full rounded-sm border px-3 py-1.5 text-sm outline-none"
                style={{
                  backgroundColor: 'var(--bg-inset)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
            <div>
              <label className="font-caps mb-1 block text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                Spec Label (optional)
              </label>
              <input
                type="text"
                value={variantLabel}
                onChange={(e) => setVariantLabel(e.target.value)}
                placeholder="e.g. 1884 Vintage, 2:1 Classic, Tommy's"
                className="w-full rounded-sm border px-3 py-1.5 text-sm outline-none"
                style={{
                  backgroundColor: 'var(--bg-inset)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          </div>

          <div>
            <label className="font-caps mb-1.5 block text-[10px]" style={{ color: 'var(--text-secondary)' }}>
              Character &amp; Style
            </label>
            <div className="flex flex-wrap gap-1.5">
              {DRINK_STYLES.map((style) => {
                const active = styleTags.includes(style);
                return (
                  <button
                    key={style}
                    type="button"
                    onClick={() => toggleStyle(style)}
                    className="rounded-sm border px-2.5 py-0.5 text-sm transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-inset)',
                      borderColor: active ? 'var(--border-strong)' : 'var(--border-subtle)',
                      color: active ? 'var(--accent-bright)' : 'var(--text-secondary)',
                    }}
                  >
                    {style}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="font-caps text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                Specification
              </label>
              <button
                type="button"
                onClick={() => setRows((prev) => [...prev, emptyRow()])}
                className="inline-flex items-center gap-1 rounded-sm border px-2.5 py-1 font-caps text-[10px] font-semibold"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--accent-bright)',
                }}
              >
                <Plus className="h-3.5 w-3.5" />
                Add Line
              </button>
            </div>

            <div className="space-y-3">
              {rows.map((row, idx) => (
                <div
                  key={row.key}
                  className="rounded-sm border p-3.5 space-y-2.5"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      step="0.05"
                      min="0"
                      value={row.amount}
                      onChange={(e) => updateRow(row.key, { amount: e.target.value })}
                      placeholder="Amt"
                      aria-label="Amount"
                      className="font-measure w-20 rounded-sm border px-2.5 py-1.5 text-sm outline-none"
                      style={{
                        backgroundColor: 'var(--bg-inset)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-primary)',
                      }}
                    />
                    <select
                      value={row.unit}
                      onChange={(e) => updateRow(row.key, { unit: e.target.value })}
                      aria-label="Unit"
                      className="rounded-sm border px-2.5 py-1.5 text-sm outline-none"
                      style={{
                        backgroundColor: 'var(--bg-inset)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      {row.unit && !UNIT_OPTIONS.includes(row.unit) && (
                        <option value={row.unit}>{row.unit}</option>
                      )}
                      {UNIT_OPTIONS.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>

                    <div className="ml-auto flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveRow(idx, -1)}
                        aria-label="Move ingredient up"
                        className="p-1.5 disabled:opacity-30"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === rows.length - 1}
                        onClick={() => moveRow(idx, 1)}
                        aria-label="Move ingredient down"
                        className="p-1.5 disabled:opacity-30"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setRows((prev) =>
                            prev.length > 1 ? prev.filter((r) => r.key !== row.key) : prev,
                          )
                        }
                        aria-label="Remove ingredient row"
                        className="p-1.5"
                        style={{ color: 'var(--status-danger-text)' }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <TagTreePicker
                    selectedIds={row.tag_id ? [row.tag_id] : []}
                    onChange={(ids) => updateRow(row.key, { tag_id: ids[0] ?? null })}
                    multiple={false}
                    compact
                    placeholder="Pick ingredient tag (e.g. Rum, Sweet Vermouth)…"
                  />

                  <div className="flex flex-wrap items-center gap-3 pt-0.5 text-sm">
                    <label className="flex cursor-pointer items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                      <input
                        type="checkbox"
                        checked={row.is_exact_required}
                        onChange={(e) =>
                          updateRow(row.key, { is_exact_required: e.target.checked })
                        }
                        className="h-3.5 w-3.5 accent-[var(--accent)]"
                      />
                      Exact bottle required
                    </label>

                    <label className="flex cursor-pointer items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                      <input
                        type="checkbox"
                        checked={row.is_optional_garnish}
                        onChange={(e) =>
                          updateRow(row.key, { is_optional_garnish: e.target.checked })
                        }
                        className="h-3.5 w-3.5 accent-[var(--accent)]"
                      />
                      Optional / Garnish
                    </label>

                    <button
                      type="button"
                      onClick={() => updateRow(row.key, { showSubs: !row.showSubs })}
                      className="ml-auto text-xs underline underline-offset-4"
                      style={{ color: 'var(--accent-bright)' }}
                    >
                      {row.showSubs
                        ? 'Hide substitutes'
                        : `+ Substitutes${row.substitute_tag_ids.length > 0 ? ` (${row.substitute_tag_ids.length})` : ''}`}
                    </button>
                  </div>

                  {row.is_exact_required && (
                    <input
                      type="text"
                      value={row.exact_item_name}
                      onChange={(e) => updateRow(row.key, { exact_item_name: e.target.value })}
                      placeholder="Exact bottle or infusion name (e.g. Brown Butter-Washed Bourbon)"
                      className="w-full rounded-sm border px-3 py-1.5 text-sm outline-none"
                      style={{
                        backgroundColor: 'var(--bg-inset)',
                        borderColor: 'var(--border-strong)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  )}

                  {row.showSubs && (
                    <div className="pt-1">
                      <span className="mb-1 block text-xs" style={{ color: 'var(--text-muted)' }}>
                        Accepted substitutes (e.g. Rich Simple Syrup for Demerara Syrup):
                      </span>
                      <TagTreePicker
                        selectedIds={row.substitute_tag_ids}
                        onChange={(ids) => updateRow(row.key, { substitute_tag_ids: ids })}
                        multiple
                        compact
                        placeholder="Add substitute tags…"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="font-caps mb-1 block text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                Vessel / Glassware
              </label>
              <input
                type="text"
                value={glassware}
                onChange={(e) => setGlassware(e.target.value)}
                placeholder="e.g. Double Rocks, Chilled Coupe"
                className="w-full rounded-sm border px-3 py-2 text-[15px] outline-none"
                style={{
                  backgroundColor: 'var(--bg-inset)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
            <div>
              <label className="font-caps mb-1 block text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                Ice
              </label>
              <input
                type="text"
                value={ice}
                onChange={(e) => setIce(e.target.value)}
                placeholder="e.g. Large Clear Cube, None (Up)"
                className="w-full rounded-sm border px-3 py-2 text-[15px] outline-none"
                style={{
                  backgroundColor: 'var(--bg-inset)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          </div>

          <div>
            <label className="font-caps mb-1 block text-[10px]" style={{ color: 'var(--text-secondary)' }}>
              Preparation &amp; Method
            </label>
            <textarea
              rows={3}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Stir over ice for 25 seconds until chilled, strain over a large rock…"
              className="w-full rounded-sm border px-3.5 py-2.5 text-[15px] outline-none"
              style={{
                backgroundColor: 'var(--bg-inset)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          <div>
            <label className="font-caps mb-1 block text-[10px]" style={{ color: 'var(--text-secondary)' }}>
              Bartender’s Note (public if shared)
            </label>
            <textarea
              rows={2}
              value={creatorNote}
              onChange={(e) => setCreatorNote(e.target.value)}
              placeholder="Origin, preferred bottle pairing, or provenance…"
              className="w-full rounded-sm border px-3.5 py-2 text-[15px] outline-none"
              style={{
                backgroundColor: 'var(--bg-inset)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
          </div>
        </form>
      )}
    </ModalDialog>
  );
}
