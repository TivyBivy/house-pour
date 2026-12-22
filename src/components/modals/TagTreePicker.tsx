import { useMemo, useState } from 'react';
import { Check, ChevronRight, Plus, Search, X } from 'lucide-react';
import type { TagCategoryGroup } from '../../types/domain';
import { useAppState } from '../../context/AppStateContext';
import { getTagAncestryPath } from '../../lib/tagHierarchy';

interface TagTreePickerProps {
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  multiple?: boolean;
  placeholder?: string;
  defaultCategoryGroup?: TagCategoryGroup;
  allowCreate?: boolean;
  compact?: boolean;
}

const CATEGORY_OPTIONS: { value: TagCategoryGroup; label: string }[] = [
  { value: 'spirits', label: 'Base Spirits' },
  { value: 'liqueurs_amari_vermouths', label: 'Liqueurs, Amari & Vermouths' },
  { value: 'bitters', label: 'Bitters' },
  { value: 'syrups', label: 'Syrups' },
  { value: 'fresh_prep', label: 'Fresh & Prep' },
  { value: 'infusions', label: 'Infusions & Fat-Washes' },
  { value: 'pantry_mixers', label: 'Pantry & Mixers' },
];

export function TagTreePicker({
  selectedIds,
  onChange,
  multiple = true,
  placeholder = 'Search tags (e.g. Jamaican Rum, Bourbon, Sweet Vermouth)...',
  defaultCategoryGroup = 'spirits',
  allowCreate = true,
  compact = false,
}: TagTreePickerProps) {
  const { tags, tagIndex, createTag } = useAppState();
  const [query, setQuery] = useState('');
  const [openDropdown, setOpenDropdown] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newParentId, setNewParentId] = useState<string>('');
  const [newCategory, setNewCategory] = useState<TagCategoryGroup>(defaultCategoryGroup);
  const [creating, setCreating] = useState(false);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const enrichedTags = useMemo(() => {
    return tags
      .map((tag) => {
        const path = getTagAncestryPath(tag.id, tagIndex);
        const breadcrumb = path.map((p) => p.name).join(' › ');
        return { tag, depth: Math.max(0, path.length - 1), breadcrumb };
      })
      .sort((a, b) => a.breadcrumb.localeCompare(b.breadcrumb));
  }, [tags, tagIndex]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return enrichedTags.slice(0, 48);
    return enrichedTags
      .filter(
        (entry) =>
          entry.tag.name.toLowerCase().includes(q) ||
          entry.breadcrumb.toLowerCase().includes(q),
      )
      .slice(0, 40);
  }, [enrichedTags, query]);

  const toggleTag = (id: string) => {
    if (multiple) {
      if (selectedSet.has(id)) {
        onChange(selectedIds.filter((x) => x !== id));
      } else {
        onChange([...selectedIds, id]);
      }
    } else {
      onChange([id]);
      setOpenDropdown(false);
      setQuery('');
    }
  };

  const handleCreateCustomTag = async () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    setCreating(true);
    try {
      const parentTag = newParentId ? tagIndex.byId.get(newParentId) : undefined;
      const created = await createTag({
        name: trimmed,
        parent_id: newParentId || null,
        category_group: parentTag?.category_group ?? newCategory,
      });
      if (multiple) {
        onChange([...selectedIds, created.id]);
      } else {
        onChange([created.id]);
        setOpenDropdown(false);
      }
      setNewName('');
      setNewParentId('');
      setShowCreateForm(false);
      setQuery('');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-2">
      {/* Selected Tag Pills */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selectedIds.map((id) => {
            const tag = tagIndex.byId.get(id);
            if (!tag) return null;
            const parent = tag.parent_id ? tagIndex.byId.get(tag.parent_id) : null;
            return (
              <span
                key={id}
                className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--accent-bright)',
                }}
              >
                {parent && (
                  <span className="opacity-65" style={{ color: 'var(--text-secondary)' }}>
                    {parent.name} ›
                  </span>
                )}
                <span>{tag.name}</span>
                <button
                  type="button"
                  onClick={() => onChange(selectedIds.filter((x) => x !== id))}
                  aria-label={`Remove ${tag.name}`}
                  className="ml-0.5 rounded-full p-0.5 hover:bg-black/20"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            );
          })}
        </div>
      )}

      {/* Search Input */}
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
          style={{ color: 'var(--text-muted)' }}
        />
        <input
          type="text"
          value={query}
          onFocus={() => setOpenDropdown(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpenDropdown(true);
          }}
          placeholder={placeholder}
          className={`w-full rounded-xl border pl-9 pr-9 text-sm outline-none transition-colors ${
            compact ? 'py-2' : 'py-2.5'
          }`}
          style={{
            backgroundColor: 'var(--bg-inset)',
            borderColor: openDropdown ? 'var(--accent)' : 'var(--border-subtle)',
            color: 'var(--text-primary)',
          }}
        />
        {(query || openDropdown) && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setOpenDropdown(false);
            }}
            aria-label="Close tag picker"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1"
            style={{ color: 'var(--text-muted)' }}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Dropdown List */}
      {openDropdown && (
        <div
          className="rounded-xl border shadow-lg overflow-hidden"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-strong)',
          }}
        >
          <div className="max-h-52 overflow-y-auto divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
            {filtered.length === 0 ? (
              <div className="px-3.5 py-3 text-xs" style={{ color: 'var(--text-muted)' }}>
                No matching tags found.
              </div>
            ) : (
              filtered.map(({ tag, breadcrumb }) => {
                const isSelected = selectedSet.has(tag.id);
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => toggleTag(tag.id)}
                    className="flex w-full items-center justify-between gap-2 px-3.5 py-2 text-left text-sm transition-colors hover:opacity-95"
                    style={{
                      backgroundColor: isSelected ? 'var(--accent-soft)' : 'transparent',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 font-medium">
                        <span>{tag.name}</span>
                        {tag.user_id && (
                          <span
                            className="rounded px-1.5 py-0.5 text-[10px] uppercase tracking-wider"
                            style={{
                              backgroundColor: 'var(--bg-inset)',
                              color: 'var(--accent)',
                            }}
                          >
                            Custom
                          </span>
                        )}
                      </div>
                      {breadcrumb !== tag.name && (
                        <div className="flex items-center gap-0.5 truncate text-[11px]" style={{ color: 'var(--text-muted)' }}>
                          <span>{breadcrumb}</span>
                        </div>
                      )}
                    </div>
                    {isSelected ? (
                      <Check className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-35" />
                    )}
                  </button>
                );
              })
            )}
          </div>

          {allowCreate && (
            <div
              className="border-t p-2.5"
              style={{
                backgroundColor: 'var(--bg-inset)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              {!showCreateForm ? (
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateForm(true);
                    if (query.trim()) setNewName(query.trim());
                  }}
                  className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed py-1.5 text-xs font-medium transition-colors"
                  style={{
                    borderColor: 'var(--border-strong)',
                    color: 'var(--accent-bright)',
                  }}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Create custom tag{query.trim() ? ` "${query.trim()}"` : ''}
                </button>
              ) : (
                <div className="space-y-2">
                  <div className="text-xs font-semibold" style={{ color: 'var(--accent-bright)' }}>
                    New Custom Tag
                  </div>
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Overproof Jamaican Rum, Smoked Maple"
                    className="w-full rounded-lg border px-2.5 py-1.5 text-xs outline-none"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  />
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <select
                      value={newParentId}
                      onChange={(e) => setNewParentId(e.target.value)}
                      className="rounded-lg border px-2 py-1.5 text-xs outline-none"
                      style={{
                        backgroundColor: 'var(--bg-elevated)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <option value="">Parent tag (optional)</option>
                      {enrichedTags.map((e) => (
                        <option key={e.tag.id} value={e.tag.id}>
                          {e.breadcrumb}
                        </option>
                      ))}
                    </select>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value as TagCategoryGroup)}
                      disabled={Boolean(newParentId)}
                      className="rounded-lg border px-2 py-1.5 text-xs outline-none disabled:opacity-50"
                      style={{
                        backgroundColor: 'var(--bg-elevated)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      {CATEGORY_OPTIONS.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowCreateForm(false)}
                      className="rounded-lg px-2.5 py-1 text-xs"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={creating || !newName.trim()}
                      onClick={() => void handleCreateCustomTag()}
                      className="rounded-lg px-3 py-1 text-xs font-semibold disabled:opacity-40"
                      style={{
                        backgroundColor: 'var(--accent)',
                        color: 'var(--accent-ink)',
                      }}
                    >
                      {creating ? 'Adding...' : 'Add & Select'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
