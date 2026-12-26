import { useMemo, useState } from 'react';
import {
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Feather,
  FlaskConical,
  Leaf,
  Pencil,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  Wine,
  X,
} from 'lucide-react';
import type { BarItem, BarSection, TagCategoryGroup } from '../../types/domain';
import { useAppState } from '../../context/AppStateContext';
import { QUICK_FRESH_PRESETS } from '../../data/seedDemoBar';
import { ImportCellarModal } from '../modals/ImportCellarModal';
import { TagTreePicker } from '../modals/TagTreePicker';

interface MyBarViewProps {
  onOpenExport: () => void;
}

type BottleBucketKey =
  | 'base_spirits'
  | 'amari_vermouths'
  | 'liqueurs'
  | 'bitters'
  | 'mixers';

const BOTTLE_BUCKETS: { key: BottleBucketKey; roman: string; label: string }[] = [
  { key: 'base_spirits', roman: 'I', label: 'Base Spirits' },
  { key: 'amari_vermouths', roman: 'II', label: 'Amari & Vermouths' },
  { key: 'liqueurs', roman: 'III', label: 'Liqueurs & Cordials' },
  { key: 'bitters', roman: 'IV', label: 'Bitters & Tinctures' },
  { key: 'mixers', roman: 'V', label: 'Mixers & Pantry' },
];

export function MyBarView({ onOpenExport }: MyBarViewProps) {
  const {
    barItems,
    tagIndex,
    shoppingList,
    saveBarItem,
    toggleBarItemStock,
    deleteBarItem,
    addShoppingItem,
    toggleShoppingItem,
    deleteShoppingItem,
  } = useAppState();

  const [subTab, setSubTab] = useState<'bottles' | 'fresh'>('bottles');
  const [showShoppingList, setShowShoppingList] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [stockFilter, setStockFilter] = useState<'all' | 'in' | 'out'>('all');

  const [collapsedBuckets, setCollapsedBuckets] = useState<Record<string, boolean>>({});

  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<BarItem | null>(null);
  const [formSection, setFormSection] = useState<BarSection>('bottles');
  const [formName, setFormName] = useState('');
  const [formTagIds, setFormTagIds] = useState<string[]>([]);
  const [formAbv, setFormAbv] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [formMadeDate, setFormMadeDate] = useState('');
  const [formInStock, setFormInStock] = useState(true);
  const [saving, setSaving] = useState(false);

  const [newShopLabel, setNewShopLabel] = useState('');

  const openNewForm = (section: BarSection) => {
    setEditingItem(null);
    setFormSection(section);
    setFormName('');
    setFormTagIds([]);
    setFormAbv('');
    setFormNotes('');
    setFormMadeDate(section === 'infusion' ? new Date().toISOString().slice(0, 10) : '');
    setFormInStock(true);
    setShowForm(true);
  };

  const openEditForm = (item: BarItem) => {
    setEditingItem(item);
    setFormSection(item.section);
    setFormName(item.name);
    setFormTagIds(item.tag_ids);
    setFormAbv(item.abv !== null ? String(item.abv) : '');
    setFormNotes(item.notes ?? '');
    setFormMadeDate(item.made_date ?? '');
    setFormInStock(item.in_stock);
    setShowForm(true);
  };

  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;
    setSaving(true);
    try {
      await saveBarItem({
        id: editingItem?.id,
        name: formName.trim(),
        section: formSection,
        in_stock: formInStock,
        abv: formAbv.trim() ? Number(formAbv) : null,
        notes: formNotes.trim() || null,
        made_date: formMadeDate || null,
        tag_ids: formTagIds,
      });
      setShowForm(false);
      setEditingItem(null);
    } finally {
      setSaving(false);
    }
  };

  const classifyBottleBucket = (item: BarItem): BottleBucketKey => {
    const slugs = new Set<string>();
    const groups = new Set<TagCategoryGroup>();
    for (const tid of item.tag_ids) {
      const distMap = tagIndex.ancestorDistances.get(tid);
      if (distMap) {
        for (const ancId of distMap.keys()) {
          const t = tagIndex.byId.get(ancId);
          if (t) {
            slugs.add(t.slug);
            groups.add(t.category_group);
          }
        }
      }
    }

    if (groups.has('bitters') || slugs.has('bitters')) return 'bitters';
    if (slugs.has('amaro') || slugs.has('vermouth') || slugs.has('fortified-wine')) {
      return 'amari_vermouths';
    }
    if (slugs.has('liqueur') || groups.has('liqueurs_amari_vermouths')) return 'liqueurs';
    if (groups.has('pantry_mixers') || groups.has('syrups') || slugs.has('mixers')) {
      return 'mixers';
    }
    return 'base_spirits';
  };

  const matchesSearch = (item: BarItem) => {
    if (stockFilter === 'in' && !item.in_stock) return false;
    if (stockFilter === 'out' && item.in_stock) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    if (item.name.toLowerCase().includes(q)) return true;
    if (item.notes?.toLowerCase().includes(q)) return true;
    return item.tag_ids.some((tid) => {
      const dist = tagIndex.ancestorDistances.get(tid);
      if (!dist) return false;
      for (const ancId of dist.keys()) {
        if (tagIndex.byId.get(ancId)?.name.toLowerCase().includes(q)) return true;
      }
      return false;
    });
  };

  const bottleItemsByBucket = useMemo(() => {
    const map: Record<BottleBucketKey, BarItem[]> = {
      base_spirits: [],
      amari_vermouths: [],
      liqueurs: [],
      bitters: [],
      mixers: [],
    };
    for (const item of barItems) {
      if (item.section !== 'bottles') continue;
      if (!matchesSearch(item)) continue;
      map[classifyBottleBucket(item)].push(item);
    }
    for (const list of Object.values(map)) {
      list.sort((a, b) => {
        if (a.in_stock !== b.in_stock) return a.in_stock ? -1 : 1;
        return a.name.localeCompare(b.name);
      });
    }
    return map;
  }, [barItems, search, stockFilter, tagIndex]);

  const freshItems = useMemo(
    () =>
      barItems
        .filter((i) => i.section === 'fresh' && matchesSearch(i))
        .sort((a, b) => (a.in_stock === b.in_stock ? a.name.localeCompare(b.name) : a.in_stock ? -1 : 1)),
    [barItems, search, stockFilter, tagIndex],
  );

  const infusionItems = useMemo(
    () =>
      barItems
        .filter((i) => i.section === 'infusion' && matchesSearch(i))
        .sort((a, b) => (a.in_stock === b.in_stock ? a.name.localeCompare(b.name) : a.in_stock ? -1 : 1)),
    [barItems, search, stockFilter, tagIndex],
  );

  const inStockTotal = barItems.filter((i) => i.in_stock).length;
  const openShopCount = shoppingList.filter((i) => !i.checked).length;

  const handleToggleQuickFresh = async (preset: { name: string; tagIds: string[] }) => {
    const existing = barItems.find(
      (i) =>
        i.section === 'fresh' &&
        (i.name.toLowerCase() === preset.name.toLowerCase() ||
          preset.tagIds.some((tid) => i.tag_ids.includes(tid))),
    );
    if (existing) {
      await toggleBarItemStock(existing.id, !existing.in_stock);
    } else {
      await saveBarItem({
        name: preset.name,
        section: 'fresh',
        in_stock: true,
        abv: null,
        notes: null,
        made_date: null,
        tag_ids: preset.tagIds,
      });
    }
  };

  const handleRestockFromShopping = async (shopItem: (typeof shoppingList)[number]) => {
    const existingOut = barItems.find(
      (b) =>
        !b.in_stock &&
        ((shopItem.tag_id && b.tag_ids.includes(shopItem.tag_id)) ||
          b.name.toLowerCase() === shopItem.custom_label.toLowerCase()),
    );
    if (existingOut) {
      await toggleBarItemStock(existingOut.id, true);
    } else {
      await saveBarItem({
        name: shopItem.custom_label,
        section: 'bottles',
        in_stock: true,
        abv: null,
        notes: 'Restocked from Shopping List',
        made_date: null,
        tag_ids: shopItem.tag_id ? [shopItem.tag_id] : [],
      });
    }
    await toggleShoppingItem(shopItem.id, true);
  };

  const renderBarItemRow = (item: BarItem) => {
    const tagNames = item.tag_ids
      .map((tid) => tagIndex.byId.get(tid)?.name)
      .filter((n): n is string => Boolean(n));

    return (
      <div
        key={item.id}
        className="flex items-start justify-between gap-3 py-3.5 transition-opacity"
        style={{ opacity: item.in_stock ? 1 : 0.55 }}
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-2">
            <span
              className={`font-display text-xl font-semibold leading-tight ${
                item.in_stock ? '' : 'line-through'
              }`}
              style={{ color: 'var(--text-primary)' }}
            >
              {item.name}
            </span>
            {item.abv !== null && (
              <span className="font-measure text-xs" style={{ color: 'var(--text-muted)' }}>
                {item.abv}% abv
              </span>
            )}
            {item.made_date && (
              <span
                className="font-caps text-[9px]"
                style={{ color: 'var(--accent-bright)' }}
              >
                · Batched {item.made_date}
              </span>
            )}
          </div>

          {tagNames.length > 0 && (
            <div className="mt-0.5 text-sm" style={{ color: 'var(--accent-bright)' }}>
              {tagNames.join(' · ')}
            </div>
          )}

          {item.notes && (
            <p className="mt-0.5 text-sm italic leading-snug" style={{ color: 'var(--text-muted)' }}>
              {item.notes}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => void toggleBarItemStock(item.id, !item.in_stock)}
            aria-pressed={item.in_stock}
            className="ink-stamp border px-2.5 py-1 font-semibold transition-all"
            style={{
              backgroundColor: item.in_stock
                ? 'var(--status-ready-bg)'
                : 'var(--status-muted-bg)',
              borderColor: item.in_stock
                ? 'var(--status-ready-border)'
                : 'var(--status-muted-border)',
              color: item.in_stock ? 'var(--status-ready-text)' : 'var(--status-muted-text)',
            }}
          >
            {item.in_stock ? 'In Stock' : 'Empty'}
          </button>

          <button
            type="button"
            onClick={() => openEditForm(item)}
            aria-label={`Edit ${item.name}`}
            className="flex h-8 w-8 items-center justify-center rounded-sm transition-opacity hover:opacity-80"
            style={{ color: 'var(--text-muted)' }}
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => void deleteBarItem(item.id)}
            aria-label={`Delete ${item.name}`}
            className="flex h-8 w-8 items-center justify-center rounded-sm transition-opacity hover:opacity-80"
            style={{ color: 'var(--text-muted)' }}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Printed Back-Bar Masthead */}
      <header className="text-center space-y-2 pt-1 pb-2">
        <div className="menu-rule mx-auto max-w-md text-xs">
          <span className="font-caps text-[10px]" style={{ color: 'var(--accent)' }}>
            Private Cellar · {inStockTotal} of {barItems.length} Stocked
          </span>
        </div>
        <h1
          className="font-display text-3xl sm:text-4xl font-bold tracking-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          The Back Bar
        </h1>

        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1.5">
          <button
            type="button"
            onClick={() => setImportOpen(true)}
            className="inline-flex items-center gap-2 rounded-sm border px-4 py-2 font-caps text-[10px] font-semibold transition-opacity hover:opacity-95"
            style={{
              backgroundColor: 'var(--accent)',
              borderColor: 'var(--border-strong)',
              color: 'var(--accent-ink)',
            }}
          >
            <Camera className="h-3.5 w-3.5" aria-hidden="true" />
            AI Shelf Import
          </button>

          <button
            type="button"
            onClick={onOpenExport}
            className="inline-flex items-center gap-2 rounded-sm border px-3.5 py-2 font-caps text-[10px] font-semibold transition-colors hover:opacity-90"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-strong)',
              color: 'var(--accent-bright)',
            }}
          >
            <Feather className="h-3.5 w-3.5" aria-hidden="true" />
            Export Ingredients
          </button>

          <button
            type="button"
            onClick={() => setShowShoppingList((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-sm border px-3.5 py-2 font-caps text-[10px] font-semibold transition-colors"
            style={{
              backgroundColor: showShoppingList ? 'var(--accent-soft)' : 'var(--bg-elevated)',
              borderColor: showShoppingList ? 'var(--border-strong)' : 'var(--border-subtle)',
              color: showShoppingList ? 'var(--accent-bright)' : 'var(--text-secondary)',
            }}
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Shopping List</span>
            {openShopCount > 0 && (
              <span className="font-measure" style={{ color: 'var(--status-amber-text)' }}>
                ({openShopCount})
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Shopping List Folio */}
      {showShoppingList && (
        <section className="menu-frame p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-bold">Cellar Shopping List</h2>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Items flagged from “What to Buy Next” or noted below.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowShoppingList(false)}
              className="p-1.5"
              style={{ color: 'var(--text-muted)' }}
              aria-label="Close shopping list"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newShopLabel.trim()) return;
              void addShoppingItem({ tag_id: null, custom_label: newShopLabel.trim() });
              setNewShopLabel('');
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={newShopLabel}
              onChange={(e) => setNewShopLabel(e.target.value)}
              placeholder="Note a bottle, amaro, or citrus to restock…"
              className="flex-1 rounded-sm border px-3 py-2 text-sm outline-none"
              style={{
                backgroundColor: 'var(--bg-inset)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
            <button
              type="submit"
              className="rounded-sm border px-4 py-2 font-caps text-[10px] font-semibold"
              style={{
                backgroundColor: 'var(--accent)',
                borderColor: 'var(--border-strong)',
                color: 'var(--accent-ink)',
              }}
            >
              Add
            </button>
          </form>

          {shoppingList.length === 0 ? (
            <p className="py-3 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
              Nothing on your cellar list yet.
            </p>
          ) : (
            <div className="divide-y" style={{ borderColor: 'var(--border-hairline)' }}>
              {shoppingList.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 py-2.5">
                  <button
                    type="button"
                    onClick={() => void toggleShoppingItem(item.id, !item.checked)}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                  >
                    <span
                      className="flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border"
                      style={{
                        backgroundColor: item.checked ? 'var(--status-ready-bg)' : 'var(--bg-inset)',
                        borderColor: item.checked
                          ? 'var(--status-ready-border)'
                          : 'var(--border-strong)',
                        color: 'var(--status-ready-text)',
                      }}
                    >
                      {item.checked && <Check className="h-3 w-3" />}
                    </span>
                    <span
                      className={`truncate text-[16px] ${item.checked ? 'line-through opacity-55' : 'font-medium'}`}
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {item.custom_label}
                    </span>
                  </button>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {!item.checked && (
                      <button
                        type="button"
                        onClick={() => void handleRestockFromShopping(item)}
                        className="ink-stamp border px-2.5 py-1 font-semibold"
                        style={{
                          backgroundColor: 'var(--status-ready-bg)',
                          borderColor: 'var(--status-ready-border)',
                          color: 'var(--status-ready-text)',
                        }}
                      >
                        Restock → Bar
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void deleteShoppingItem(item.id)}
                      aria-label={`Remove ${item.custom_label}`}
                      className="p-1.5"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Chapter Sub-Tabs & Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b pb-3" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="inline-flex">
          <button
            type="button"
            onClick={() => setSubTab('bottles')}
            className="inline-flex items-center gap-1.5 px-4 py-2 font-caps text-[10px] font-semibold transition-colors"
            style={{
              color: subTab === 'bottles' ? 'var(--accent-bright)' : 'var(--text-muted)',
              borderBottom: subTab === 'bottles' ? '2px solid var(--accent)' : '2px solid transparent',
            }}
          >
            <Wine className="h-3.5 w-3.5" />
            Bottles &amp; Pantry
          </button>
          <button
            type="button"
            onClick={() => setSubTab('fresh')}
            className="inline-flex items-center gap-1.5 px-4 py-2 font-caps text-[10px] font-semibold transition-colors"
            style={{
              color: subTab === 'fresh' ? 'var(--accent-bright)' : 'var(--text-muted)',
              borderBottom: subTab === 'fresh' ? '2px solid var(--accent)' : '2px solid transparent',
            }}
          >
            <Leaf className="h-3.5 w-3.5" />
            Fresh &amp; Infusions
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-56">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
              style={{ color: 'var(--text-muted)' }}
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter cellar…"
              className="w-full rounded-sm border py-1.5 pl-8 pr-3 text-sm outline-none"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value as 'all' | 'in' | 'out')}
            aria-label="Filter by stock status"
            className="rounded-sm border px-2.5 py-1.5 text-sm outline-none"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <option value="all">All Stock</option>
            <option value="in">In Stock</option>
            <option value="out">Empty</option>
          </select>
        </div>
      </div>

      {/* Add / Edit Item Form */}
      {showForm && (
        <form onSubmit={(e) => void handleSaveForm(e)} className="menu-frame p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">
              {editingItem
                ? `Edit ${editingItem.name}`
                : formSection === 'infusion'
                  ? 'Inscribe House Infusion or Fat-Wash'
                  : formSection === 'fresh'
                    ? 'Add Fresh or House Prep'
                    : 'Add Bottle to Cellar'}
            </h2>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditingItem(null);
              }}
              aria-label="Close form"
              className="p-1.5"
              style={{ color: 'var(--text-muted)' }}
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="font-caps mb-1 block text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                Bottle or Batch Name *
              </label>
              <input
                type="text"
                required
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder={
                  formSection === 'infusion'
                    ? 'e.g. Brown Butter-Washed Bourbon'
                    : 'e.g. Smith & Cross, Carpano Antica'
                }
                className="w-full rounded-sm border px-3 py-2 text-[15px] outline-none"
                style={{
                  backgroundColor: 'var(--bg-inset)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="font-caps mb-1 block text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                  Ledger Section
                </label>
                <select
                  value={formSection}
                  onChange={(e) => setFormSection(e.target.value as BarSection)}
                  className="w-full rounded-sm border px-2.5 py-2 text-[15px] outline-none"
                  style={{
                    backgroundColor: 'var(--bg-inset)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <option value="bottles">Bottles &amp; Pantry</option>
                  <option value="fresh">Fresh &amp; Prep</option>
                  <option value="infusion">Infusion / Fat-Wash</option>
                </select>
              </div>

              <div>
                <label className="font-caps mb-1 block text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                  {formSection === 'infusion' ? 'Batched On' : 'ABV %'}
                </label>
                {formSection === 'infusion' ? (
                  <input
                    type="date"
                    value={formMadeDate}
                    onChange={(e) => setFormMadeDate(e.target.value)}
                    className="w-full rounded-sm border px-2.5 py-2 text-[15px] outline-none"
                    style={{
                      backgroundColor: 'var(--bg-inset)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  />
                ) : (
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="100"
                    value={formAbv}
                    onChange={(e) => setFormAbv(e.target.value)}
                    placeholder="e.g. 57"
                    className="w-full rounded-sm border px-2.5 py-2 text-[15px] outline-none"
                    style={{
                      backgroundColor: 'var(--bg-inset)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  />
                )}
              </div>
            </div>
          </div>

          <div>
            <label className="font-caps mb-1 block text-[10px]" style={{ color: 'var(--text-secondary)' }}>
              Hierarchical Tags (Parent Categories Inherited Automatically)
            </label>
            <TagTreePicker
              selectedIds={formTagIds}
              onChange={setFormTagIds}
              multiple
              defaultCategoryGroup={
                formSection === 'infusion'
                  ? 'infusions'
                  : formSection === 'fresh'
                    ? 'fresh_prep'
                    : 'spirits'
              }
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="font-caps mb-1 block text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                Cellar Notes (optional)
              </label>
              <input
                type="text"
                value={formNotes}
                onChange={(e) => setFormNotes(e.target.value)}
                placeholder="e.g. Pot-still funk, refrigerate after opening…"
                className="w-full rounded-sm border px-3 py-2 text-[15px] outline-none"
                style={{
                  backgroundColor: 'var(--bg-inset)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <div className="flex items-end">
              <label
                className="flex w-full cursor-pointer items-center justify-between rounded-sm border px-3 py-2 text-sm"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <span>Currently in stock</span>
                <input
                  type="checkbox"
                  checked={formInStock}
                  onChange={(e) => setFormInStock(e.target.checked)}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditingItem(null);
              }}
              className="px-4 py-2 font-caps text-[10px]"
              style={{ color: 'var(--text-muted)' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !formName.trim()}
              className="rounded-sm border px-5 py-2 font-caps text-[10px] font-semibold disabled:opacity-40"
              style={{
                backgroundColor: 'var(--accent)',
                borderColor: 'var(--border-strong)',
                color: 'var(--accent-ink)',
              }}
            >
              {saving ? 'Saving…' : editingItem ? 'Update Entry' : 'Add to Cellar'}
            </button>
          </div>
        </form>
      )}

      {/* SUB-TAB 1: BOTTLES & PANTRY */}
      {subTab === 'bottles' && (
        <div className="space-y-4">
          {!showForm && (
            <button
              type="button"
              onClick={() => openNewForm('bottles')}
              className="flex w-full items-center justify-center gap-2 rounded-sm border border-dashed py-3 font-caps text-[10px] font-semibold transition-colors hover:opacity-90"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-strong)',
                color: 'var(--accent-bright)',
              }}
            >
              <Plus className="h-3.5 w-3.5" />
              Inscribe New Bottle or Mixer
            </button>
          )}

          {BOTTLE_BUCKETS.map((bucket) => {
            const list = bottleItemsByBucket[bucket.key];
            const inStockInBucket = list.filter((i) => i.in_stock).length;
            const collapsed = Boolean(collapsedBuckets[bucket.key]);

            return (
              <section key={bucket.key} className="surface-card overflow-hidden">
                <button
                  type="button"
                  onClick={() =>
                    setCollapsedBuckets((prev) => ({ ...prev, [bucket.key]: !prev[bucket.key] }))
                  }
                  className="flex w-full items-center justify-between px-5 py-3.5 text-left"
                >
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-caps text-xs" style={{ color: 'var(--accent)' }}>
                      {bucket.roman}.
                    </span>
                    <h2 className="font-display text-xl font-bold">{bucket.label}</h2>
                    <span className="font-measure text-xs" style={{ color: 'var(--text-muted)' }}>
                      ({inStockInBucket} of {list.length})
                    </span>
                  </div>
                  {collapsed ? (
                    <ChevronDown className="h-4 w-4" style={{ color: 'var(--text-muted)' }} />
                  ) : (
                    <ChevronUp className="h-4 w-4" style={{ color: 'var(--text-muted)' }} />
                  )}
                </button>

                {!collapsed && (
                  <div
                    className="divide-y border-t px-5"
                    style={{ borderColor: 'var(--border-hairline)' }}
                  >
                    {list.length === 0 ? (
                      <p className="py-4 text-sm" style={{ color: 'var(--text-muted)' }}>
                        No bottles recorded under {bucket.label.toLowerCase()} yet.
                      </p>
                    ) : (
                      list.map(renderBarItemRow)
                    )}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* SUB-TAB 2: FRESH & HOUSE PREP */}
      {subTab === 'fresh' && (
        <div className="space-y-4">
          <section className="surface-card p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-bold">
                  Fresh Citrus, Herbs &amp; Syrups
                </h2>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  Tap to mark perishable prep on hand for tonight’s service.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openNewForm('fresh')}
                className="inline-flex shrink-0 items-center gap-1 rounded-sm border px-3 py-1.5 font-caps text-[10px] font-semibold"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--accent-bright)',
                }}
              >
                <Plus className="h-3.5 w-3.5" />
                Custom
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {QUICK_FRESH_PRESETS.map((preset) => {
                const matchedItem = barItems.find(
                  (i) =>
                    i.section === 'fresh' &&
                    (i.name.toLowerCase() === preset.name.toLowerCase() ||
                      preset.tagIds.some((tid) => i.tag_ids.includes(tid))),
                );
                const active = Boolean(matchedItem?.in_stock);

                return (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => void handleToggleQuickFresh(preset)}
                    aria-pressed={active}
                    className="inline-flex items-center gap-1.5 rounded-sm border px-3 py-1 text-sm transition-all"
                    style={{
                      backgroundColor: active ? 'var(--status-ready-bg)' : 'var(--bg-inset)',
                      borderColor: active ? 'var(--status-ready-border)' : 'var(--border-subtle)',
                      color: active ? 'var(--status-ready-text)' : 'var(--text-secondary)',
                    }}
                  >
                    {active && <Check className="h-3.5 w-3.5" />}
                    <span>{preset.name}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="menu-frame overflow-hidden">
            <div className="flex items-center justify-between gap-3 px-5 py-4">
              <div className="flex items-center gap-3">
                <FlaskConical className="h-5 w-5 shrink-0" style={{ color: 'var(--accent)' }} />
                <div>
                  <h2 className="font-display text-xl font-bold">
                    House Infusions &amp; Fat-Washes
                  </h2>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Tag with base spirit + Fat-Washed so batches match both classic &amp; signature pours.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => openNewForm('infusion')}
                className="inline-flex shrink-0 items-center gap-1 rounded-sm border px-3 py-1.5 font-caps text-[10px] font-semibold"
                style={{
                  backgroundColor: 'var(--accent)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--accent-ink)',
                }}
              >
                <Plus className="h-3.5 w-3.5" />
                Add Batch
              </button>
            </div>

            <div
              className="divide-y border-t px-5"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              {infusionItems.length === 0 ? (
                <p className="py-5 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
                  No active house infusions recorded.
                </p>
              ) : (
                infusionItems.map(renderBarItemRow)
              )}
            </div>
          </section>

          <section className="surface-card overflow-hidden">
            <div className="px-5 py-3.5">
              <h2 className="font-display text-xl font-bold">All Fresh &amp; Prep Entries</h2>
            </div>
            <div
              className="divide-y border-t px-5"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              {freshItems.length === 0 ? (
                <p className="py-5 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
                  Toggle items above or inscribe a custom fresh entry.
                </p>
              ) : (
                freshItems.map(renderBarItemRow)
              )}
            </div>
          </section>
        </div>
      )}

      <ImportCellarModal open={importOpen} onClose={() => setImportOpen(false)} />
    </div>
  );
}
