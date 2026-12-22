import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Feather, Save, Share2 } from 'lucide-react';
import type { ExportCategoryKey, ExportOptions } from '../../types/domain';
import { useAppState } from '../../context/AppStateContext';
import { useToast } from '../../context/ToastContext';
import {
  copyTextToClipboard,
  DEFAULT_EXPORT_PROMPT,
  EXPORT_CATEGORIES,
  EXPORT_PROMPT_PRESETS,
  formatIngredientsExport,
  shareOrCopyText,
} from '../../lib/exportFormatter';
import { ModalDialog } from '../ui/ModalDialog';

interface ExportIngredientsModalProps {
  open: boolean;
  onClose: () => void;
}

const DEFAULT_CATEGORIES: Record<ExportCategoryKey, boolean> = {
  base_spirits: true,
  liqueurs_amari_vermouths: true,
  bitters: true,
  fresh_prep: true,
  infusions: true,
  pantry_mixers: true,
};

export function ExportIngredientsModal({ open, onClose }: ExportIngredientsModalProps) {
  const { profile, barItems, tagIndex, updateProfile } = useAppState();
  const { showToast } = useToast();

  const [openingPrompt, setOpeningPrompt] = useState(
    profile.default_export_prompt || DEFAULT_EXPORT_PROMPT,
  );
  const [categories, setCategories] = useState<Record<ExportCategoryKey, boolean>>({
    ...DEFAULT_CATEGORIES,
  });
  const [includeTags, setIncludeTags] = useState(true);
  const [includeNotes, setIncludeNotes] = useState(true);
  const [format, setFormat] = useState<'bullets' | 'compact'>('bullets');
  const [copiedJustNow, setCopiedJustNow] = useState(false);
  const [savingDefault, setSavingDefault] = useState(false);

  useEffect(() => {
    if (open) {
      setOpeningPrompt(profile.default_export_prompt || DEFAULT_EXPORT_PROMPT);
    }
  }, [open, profile.default_export_prompt]);

  const options: ExportOptions = useMemo(
    () => ({
      openingPrompt,
      categories,
      includeTags,
      includeNotes,
      format,
    }),
    [openingPrompt, categories, includeTags, includeNotes, format],
  );

  const previewText = useMemo(
    () => formatIngredientsExport(barItems, options, tagIndex),
    [barItems, options, tagIndex],
  );

  const inStockCount = useMemo(
    () => barItems.filter((i) => i.in_stock).length,
    [barItems],
  );

  const toggleCategory = (key: ExportCategoryKey) => {
    setCategories((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSaveDefaultPrompt = async () => {
    const trimmed = openingPrompt.trim();
    if (!trimmed) return;
    setSavingDefault(true);
    try {
      await updateProfile({ default_export_prompt: trimmed });
      showToast('Saved as your default opener');
    } finally {
      setSavingDefault(false);
    }
  };

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(previewText);
    if (ok) {
      setCopiedJustNow(true);
      showToast('Copied formatted bar inventory');
      setTimeout(() => setCopiedJustNow(false), 2000);
    } else {
      showToast('Could not access clipboard', 'error');
    }
  };

  const handleShare = async () => {
    const res = await shareOrCopyText(previewText, 'My House Pour Bar Inventory');
    if (res === 'shared') {
      showToast('Opened share sheet', 'info');
    } else if (res === 'copied') {
      showToast('Copied to clipboard (Share fallback)');
    } else {
      showToast('Could not share or copy text', 'error');
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Export Cellar List"
      subtitle={`${inStockCount} stocked items formatted for AI, Messages, or Notes`}
      footer={
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="flex flex-1 items-center justify-center gap-2 rounded-sm border px-4 py-2.5 font-caps text-[10px] font-semibold transition-opacity hover:opacity-95"
            style={{
              backgroundColor: 'var(--accent)',
              borderColor: 'var(--border-strong)',
              color: 'var(--accent-ink)',
            }}
          >
            {copiedJustNow ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copiedJustNow ? 'Copied' : 'Copy for AI'}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleShare()}
            className="flex items-center justify-center gap-2 rounded-sm border px-4 py-2.5 font-caps text-[10px] font-semibold transition-colors hover:opacity-90"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>Share…</span>
          </button>
        </div>
      }
    >
      <div className="space-y-5">
        <section className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="export-opening-prompt"
              className="font-caps text-[10px]"
              style={{ color: 'var(--text-secondary)' }}
            >
              Opening Prompt Line
            </label>
            <button
              type="button"
              disabled={
                savingDefault ||
                openingPrompt.trim() === (profile.default_export_prompt || DEFAULT_EXPORT_PROMPT)
              }
              onClick={() => void handleSaveDefaultPrompt()}
              className="inline-flex items-center gap-1 rounded-sm border px-2.5 py-0.5 text-xs italic transition-opacity disabled:opacity-40"
              style={{
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--accent-bright)',
              }}
            >
              <Save className="h-3 w-3" />
              Save as default
            </button>
          </div>

          <textarea
            id="export-opening-prompt"
            rows={2}
            value={openingPrompt}
            onChange={(e) => setOpeningPrompt(e.target.value)}
            className="w-full rounded-sm border px-3.5 py-2.5 text-[15px] italic outline-none"
            style={{
              backgroundColor: 'var(--bg-inset)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />

          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {EXPORT_PROMPT_PRESETS.map((preset) => {
              const active = openingPrompt.trim() === preset.prompt;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setOpeningPrompt(preset.prompt)}
                  className="shrink-0 rounded-sm border px-3 py-1 text-sm italic transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                    borderColor: active ? 'var(--border-strong)' : 'var(--border-subtle)',
                    color: active ? 'var(--accent-bright)' : 'var(--text-secondary)',
                  }}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </section>

        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-caps text-[10px]" style={{ color: 'var(--text-secondary)' }}>
              Include Sections
            </span>
            <button
              type="button"
              onClick={() => {
                const allOn = Object.values(categories).every(Boolean);
                const next = !allOn;
                setCategories({
                  base_spirits: next,
                  liqueurs_amari_vermouths: next,
                  bitters: next,
                  fresh_prep: next,
                  infusions: next,
                  pantry_mixers: next,
                });
              }}
              className="text-xs italic underline underline-offset-4"
              style={{ color: 'var(--accent-bright)' }}
            >
              {Object.values(categories).every(Boolean) ? 'Uncheck all' : 'Check all'}
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {EXPORT_CATEGORIES.map((cat) => (
              <label
                key={cat.key}
                className="flex cursor-pointer items-center gap-2.5 rounded-sm border px-3 py-2 text-sm transition-colors"
                style={{
                  backgroundColor: categories[cat.key]
                    ? 'var(--bg-surface)'
                    : 'var(--bg-inset)',
                  borderColor: categories[cat.key]
                    ? 'var(--border-strong)'
                    : 'var(--border-subtle)',
                  color: categories[cat.key] ? 'var(--text-primary)' : 'var(--text-muted)',
                }}
              >
                <input
                  type="checkbox"
                  checked={categories[cat.key]}
                  onChange={() => toggleCategory(cat.key)}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
                <span>{cat.label}</span>
              </label>
            ))}
          </div>
        </section>

        <section className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <label
            className="flex cursor-pointer items-center justify-between gap-2 rounded-sm border px-3 py-2 text-sm italic"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <span>Include tags</span>
            <input
              type="checkbox"
              checked={includeTags}
              onChange={(e) => setIncludeTags(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
          </label>

          <label
            className="flex cursor-pointer items-center justify-between gap-2 rounded-sm border px-3 py-2 text-sm italic"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <span>Include notes</span>
            <input
              type="checkbox"
              checked={includeNotes}
              onChange={(e) => setIncludeNotes(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
          </label>

          <div
            className="flex rounded-sm border p-0.5"
            style={{
              backgroundColor: 'var(--bg-inset)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            {(
              [
                { id: 'bullets', label: 'Bullets' },
                { id: 'compact', label: 'Compact' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFormat(opt.id)}
                className="flex-1 rounded-sm py-1 font-caps text-[10px] font-semibold transition-colors"
                style={{
                  backgroundColor: format === opt.id ? 'var(--accent-soft)' : 'transparent',
                  color: format === opt.id ? 'var(--accent-bright)' : 'var(--text-muted)',
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span
              className="inline-flex items-center gap-1.5 font-caps text-[10px]"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Feather className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
              Draft Dispatch
            </span>
            <span className="font-measure text-xs italic" style={{ color: 'var(--text-muted)' }}>
              {previewText.length.toLocaleString()} characters
            </span>
          </div>
          <pre
            className="max-h-56 overflow-y-auto whitespace-pre-wrap rounded-sm border p-4 text-[14px] leading-relaxed"
            style={{
              backgroundColor: 'var(--bg-inset)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-body)',
            }}
          >
            {previewText}
          </pre>
        </section>
      </div>
    </ModalDialog>
  );
}
