import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardPaste,
  Copy,
  Plus,
  Sparkles,
  Tag as TagIcon,
} from 'lucide-react';
import type { BarSection } from '../../types/domain';
import { useAppState } from '../../context/AppStateContext';
import { useToast } from '../../context/ToastContext';
import { copyTextToClipboard } from '../../lib/exportFormatter';
import {
  buildCellarScanPrompt,
  parseAiCellarImport,
  type ParsedCellarCandidate,
} from '../../lib/cellarImportParser';
import { ModalDialog } from '../ui/ModalDialog';
import { TagTreePicker } from './TagTreePicker';

interface ImportCellarModalProps {
  open: boolean;
  onClose: () => void;
}

const SECTION_LABELS: Record<BarSection, string> = {
  bottles: 'Bottle / Pantry',
  fresh: 'Fresh / Perishable',
  infusion: 'Infusion / Syrup',
};

export function ImportCellarModal({ open, onClose }: ImportCellarModalProps) {
  const { tags, tagIndex, barItems, addBarItemsBatch } = useAppState();
  const { showToast } = useToast();

  const [step, setStep] = useState<'paste' | 'review'>('paste');
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [showPromptPreview, setShowPromptPreview] = useState(false);
  const [rawReply, setRawReply] = useState('');
  const [parseError, setParseError] = useState<string | null>(null);
  const [candidates, setCandidates] = useState<ParsedCellarCandidate[]>([]);
  const [parseFormat, setParseFormat] = useState<'json' | 'text'>('json');
  const [duplicatesInPaste, setDuplicatesInPaste] = useState(0);
  const [editingTagsKey, setEditingTagsKey] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);

  const scanPrompt = useMemo(() => buildCellarScanPrompt(tags), [tags]);

  const resetAndClose = () => {
    setStep('paste');
    setCopiedPrompt(false);
    setShowPromptPreview(false);
    setRawReply('');
    setParseError(null);
    setCandidates([]);
    setDuplicatesInPaste(0);
    setEditingTagsKey(null);
    setImporting(false);
    onClose();
  };

  const handleCopyPrompt = async () => {
    const ok = await copyTextToClipboard(scanPrompt);
    if (ok) {
      setCopiedPrompt(true);
      showToast('Prompt copied — paste it with a shelf or receipt photo in your AI app');
      setTimeout(() => setCopiedPrompt(false), 2500);
    } else {
      showToast('Could not access clipboard', 'error');
    }
  };

  const handlePasteClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text.trim()) {
        setRawReply(text);
        setParseError(null);
      } else {
        showToast('Clipboard is empty', 'info');
      }
    } catch {
      showToast('Paste directly into the box below', 'info');
    }
  };

  const handleParseReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawReply.trim()) {
      setParseError('Paste the reply from your AI app (or a list of bottles) first.');
      return;
    }

    const parsed = parseAiCellarImport(rawReply, tags, barItems);
    if (parsed.candidates.length === 0) {
      setParseError(
        'No bottles or ingredients were recognized. Paste the JSON block or a bulleted list of bottles.',
      );
      return;
    }

    setParseError(null);
    setCandidates(parsed.candidates);
    setParseFormat(parsed.format);
    setDuplicatesInPaste(parsed.duplicatesInPaste);
    setEditingTagsKey(null);
    setStep('review');
  };

  const updateCandidate = (key: string, patch: Partial<ParsedCellarCandidate>) => {
    setCandidates((prev) => prev.map((c) => (c.key === key ? { ...c, ...patch } : c)));
  };

  const summary = useMemo(() => {
    let selectedNew = 0;
    let selectedRestock = 0;
    let totalNew = 0;
    let alreadyInStock = 0;
    let outOfStockMatches = 0;

    for (const c of candidates) {
      if (!c.existingMatch) {
        totalNew += 1;
        if (c.selected && c.name.trim()) selectedNew += 1;
      } else if (c.existingMatch.in_stock) {
        alreadyInStock += 1;
      } else {
        outOfStockMatches += 1;
        if (c.selected) selectedRestock += 1;
      }
    }

    return {
      selectedNew,
      selectedRestock,
      totalSelected: selectedNew + selectedRestock,
      totalNew,
      alreadyInStock,
      outOfStockMatches,
    };
  }, [candidates]);

  const handleImportSelected = async () => {
    const toAdd = candidates
      .filter((c) => !c.existingMatch && c.selected && c.name.trim())
      .map((c) => ({
        name: c.name.trim(),
        section: c.section,
        in_stock: true,
        abv: c.abv,
        notes: c.notes,
        made_date: c.section === 'infusion' ? new Date().toISOString().slice(0, 10) : null,
        tag_ids: c.tag_ids,
      }));

    const toRestockIds = candidates
      .filter((c) => c.existingMatch && !c.existingMatch.in_stock && c.selected)
      .map((c) => c.existingMatch!.id);

    if (toAdd.length === 0 && toRestockIds.length === 0) return;

    setImporting(true);
    try {
      await addBarItemsBatch(toAdd, toRestockIds);
      resetAndClose();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to add items to Cellar', 'error');
    } finally {
      setImporting(false);
    }
  };

  const actionButtonLabel = (() => {
    if (importing) return 'Adding to Cellar…';
    if (summary.selectedNew > 0 && summary.selectedRestock > 0) {
      return `Add ${summary.selectedNew} & Restock ${summary.selectedRestock}`;
    }
    if (summary.selectedRestock > 0) {
      return `Restock ${summary.selectedRestock} ${summary.selectedRestock === 1 ? 'Item' : 'Items'}`;
    }
    return `Add ${summary.selectedNew} ${summary.selectedNew === 1 ? 'Item' : 'Items'} to Cellar`;
  })();

  return (
    <ModalDialog
      open={open}
      onClose={resetAndClose}
      title="AI Shelf & Receipt Import"
      subtitle="Strictly Add-to-Cellar — new bottles are added while your existing Cellar stays untouched"
      footer={
        step === 'paste' ? (
          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={resetAndClose}
              className="rounded-sm border px-4 py-2 font-caps text-[10px] font-semibold"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="ai-cellar-import-form"
              className="inline-flex items-center gap-1.5 rounded-sm border px-4 py-2 font-caps text-[10px] font-semibold transition-opacity hover:opacity-95"
              style={{
                backgroundColor: 'var(--accent)',
                borderColor: 'var(--border-strong)',
                color: 'var(--accent-ink)',
              }}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Review Spotted Items</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={() => setStep('paste')}
              className="inline-flex items-center gap-1.5 rounded-sm border px-3.5 py-2 font-caps text-[10px] font-semibold"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Paste</span>
            </button>

            <button
              type="button"
              disabled={importing || summary.totalSelected === 0}
              onClick={() => void handleImportSelected()}
              className="inline-flex items-center gap-1.5 rounded-sm border px-4 py-2 font-caps text-[10px] font-semibold transition-opacity hover:opacity-95 disabled:opacity-40"
              style={{
                backgroundColor: 'var(--accent)',
                borderColor: 'var(--border-strong)',
                color: 'var(--accent-ink)',
              }}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{actionButtonLabel}</span>
            </button>
          </div>
        )
      }
    >
      {step === 'paste' ? (
        <div className="space-y-5">
          {/* Step 1: Copy Prompt */}
          <section
            className="surface-inset p-4 space-y-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="font-caps flex items-center gap-1.5 text-[10px]" style={{ color: 'var(--accent-bright)' }}>
                  <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Step 1 · Copy Prompt &amp; Snap a Photo</span>
                </div>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  Copy the prompt below, open <strong>Gemini</strong>, <strong>ChatGPT</strong>, or{' '}
                  <strong>Claude</strong>, attach photo(s) of your bar shelf or receipt, and send.
                  Existing bottles in your Cellar are never removed or overwritten.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => void handleCopyPrompt()}
                className="inline-flex items-center gap-2 rounded-sm border px-4 py-2 font-caps text-[10px] font-semibold transition-opacity hover:opacity-95"
                style={{
                  backgroundColor: 'var(--accent)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--accent-ink)',
                }}
              >
                {copiedPrompt ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{copiedPrompt ? 'Prompt Copied' : 'Copy Prompt for AI'}</span>
              </button>

              <button
                type="button"
                aria-expanded={showPromptPreview}
                onClick={() => setShowPromptPreview((v) => !v)}
                className="inline-flex items-center gap-1 rounded-sm border px-3 py-2 font-caps text-[10px]"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                <span>{showPromptPreview ? 'Hide Prompt' : 'Preview Prompt'}</span>
                {showPromptPreview ? (
                  <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </div>

            {showPromptPreview && (
              <pre
                className="max-h-44 overflow-y-auto whitespace-pre-wrap rounded-sm border p-3 font-mono text-xs leading-relaxed"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                {scanPrompt}
              </pre>
            )}
          </section>

          {/* Step 2: Paste Reply */}
          <form
            id="ai-cellar-import-form"
            onSubmit={handleParseReply}
            className="space-y-2.5"
            noValidate
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="ai-cellar-paste"
                className="font-caps text-[10px]"
                style={{ color: 'var(--text-secondary)' }}
              >
                Step 2 · Paste AI Reply (JSON or Bottle List)
              </label>
              <button
                type="button"
                onClick={() => void handlePasteClipboard()}
                className="inline-flex items-center gap-1 rounded-sm border px-2.5 py-1 font-caps text-[9px] font-semibold"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--accent-bright)',
                }}
              >
                <ClipboardPaste className="h-3 w-3" aria-hidden="true" />
                <span>Paste Clipboard</span>
              </button>
            </div>

            <textarea
              id="ai-cellar-paste"
              name="ai_cellar_reply"
              rows={7}
              required
              value={rawReply}
              onChange={(e) => {
                setRawReply(e.target.value);
                if (parseError) setParseError(null);
              }}
              aria-invalid={parseError ? 'true' : undefined}
              aria-describedby={parseError ? 'ai-cellar-error' : 'ai-cellar-help'}
              placeholder={'Paste the ```json [...] ``` reply from your AI app here — or a simple line-by-line list of bottles…'}
              className="w-full rounded-sm border px-3 py-2.5 font-mono text-xs leading-relaxed focus-visible:outline-2 focus-visible:outline-offset-1"
              style={{
                backgroundColor: 'var(--bg-inset)',
                borderColor: parseError ? 'var(--status-danger-border)' : 'var(--border-subtle)',
                color: 'var(--text-primary)',
                outlineColor: 'var(--accent)',
              }}
            />

            {parseError ? (
              <p
                id="ai-cellar-error"
                role="status"
                aria-live="polite"
                className="text-xs"
                style={{ color: 'var(--status-danger-text)' }}
              >
                {parseError}
              </p>
            ) : (
              <p id="ai-cellar-help" className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Works with JSON output or plain bulleted lists. You’ll review every item and its tags
                before anything is added.
              </p>
            )}
          </form>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Review Summary Bar */}
          <div
            className="surface-inset flex flex-wrap items-center justify-between gap-2 p-3 text-xs"
          >
            <div className="space-y-0.5">
              <div className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                Found {candidates.length} {candidates.length === 1 ? 'item' : 'items'} (
                {parseFormat === 'json' ? 'Structured JSON' : 'Text List'})
              </div>
              <div style={{ color: 'var(--text-muted)' }}>
                {summary.totalNew} new
                {summary.alreadyInStock > 0 && ` · ${summary.alreadyInStock} already stocked (skipped)`}
                {summary.outOfStockMatches > 0 &&
                  ` · ${summary.outOfStockMatches} out of stock (optional restock)`}
                {duplicatesInPaste > 0 && ` · ${duplicatesInPaste} duplicate lines merged`}
              </div>
            </div>

            {summary.totalNew > 0 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setCandidates((prev) =>
                      prev.map((c) => (!c.existingMatch ? { ...c, selected: true } : c)),
                    )
                  }
                  className="underline underline-offset-4"
                  style={{ color: 'var(--accent-bright)' }}
                >
                  Select all new
                </button>
                <span style={{ color: 'var(--text-muted)' }}>·</span>
                <button
                  type="button"
                  onClick={() =>
                    setCandidates((prev) => prev.map((c) => ({ ...c, selected: false })))
                  }
                  className="underline underline-offset-4"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Clear
                </button>
              </div>
            )}
          </div>

          {/* Candidate Checklist */}
          <ul className="space-y-3">
            {candidates.map((cand) => {
              const isAlreadyStocked = Boolean(cand.existingMatch?.in_stock);
              const isOutOfStockMatch = Boolean(cand.existingMatch && !cand.existingMatch.in_stock);
              const isEditingTags = editingTagsKey === cand.key;
              const tagNames = cand.tag_ids
                .map((tid) => tagIndex.byId.get(tid)?.name)
                .filter((n): n is string => Boolean(n));

              return (
                <li
                  key={cand.key}
                  className="rounded-sm border p-3.5 space-y-2.5 transition-opacity"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: cand.selected ? 'var(--border-strong)' : 'var(--border-subtle)',
                    opacity: isAlreadyStocked ? 0.6 : 1,
                  }}
                >
                  <div className="flex items-start gap-3">
                    <input
                      id={`import-cand-${cand.key}`}
                      type="checkbox"
                      disabled={isAlreadyStocked}
                      checked={cand.selected}
                      onChange={(e) => updateCandidate(cand.key, { selected: e.target.checked })}
                      aria-label={
                        isAlreadyStocked
                          ? `${cand.name} is already stocked`
                          : isOutOfStockMatch
                            ? `Restock ${cand.name}`
                            : `Add ${cand.name} to Cellar`
                      }
                      className="mt-1 h-4 w-4 shrink-0 cursor-pointer rounded accent-[var(--accent)] disabled:cursor-not-allowed"
                    />

                    <div className="min-w-0 flex-1 space-y-2">
                      {isAlreadyStocked || isOutOfStockMatch ? (
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label
                            htmlFor={`import-cand-${cand.key}`}
                            className="font-display text-lg font-semibold"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {cand.existingMatch!.name}
                          </label>
                          <span
                            className="ink-stamp border px-2 py-0.5 text-[9px] font-semibold"
                            style={{
                              backgroundColor: isAlreadyStocked
                                ? 'var(--status-ready-bg)'
                                : 'var(--status-amber-bg)',
                              borderColor: isAlreadyStocked
                                ? 'var(--status-ready-border)'
                                : 'var(--status-amber-border)',
                              color: isAlreadyStocked
                                ? 'var(--status-ready-text)'
                                : 'var(--status-amber-text)',
                            }}
                          >
                            {isAlreadyStocked
                              ? 'Already in Cellar'
                              : 'Out of Stock · Check to Restock'}
                          </span>
                        </div>
                      ) : (
                        <>
                          {/* Editable Name, Section & ABV */}
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto_auto]">
                            <input
                              type="text"
                              value={cand.name}
                              onChange={(e) => updateCandidate(cand.key, { name: e.target.value })}
                              aria-label="Bottle or ingredient name"
                              className="rounded-sm border px-2.5 py-1.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-1"
                              style={{
                                backgroundColor: 'var(--bg-inset)',
                                borderColor: 'var(--border-subtle)',
                                color: 'var(--text-primary)',
                                outlineColor: 'var(--accent)',
                              }}
                            />

                            <select
                              value={cand.section}
                              onChange={(e) =>
                                updateCandidate(cand.key, {
                                  section: e.target.value as BarSection,
                                })
                              }
                              aria-label="Cellar section"
                              className="rounded-sm border px-2 py-1.5 text-xs focus-visible:outline-2 focus-visible:outline-offset-1"
                              style={{
                                backgroundColor: 'var(--bg-inset)',
                                borderColor: 'var(--border-subtle)',
                                color: 'var(--text-primary)',
                                outlineColor: 'var(--accent)',
                              }}
                            >
                              {(Object.keys(SECTION_LABELS) as BarSection[]).map((sec) => (
                                <option key={sec} value={sec}>
                                  {SECTION_LABELS[sec]}
                                </option>
                              ))}
                            </select>

                            <input
                              type="number"
                              min="0"
                              max="100"
                              step="0.5"
                              value={cand.abv ?? ''}
                              onChange={(e) =>
                                updateCandidate(cand.key, {
                                  abv: e.target.value.trim() ? Number(e.target.value) : null,
                                })
                              }
                              placeholder="ABV %"
                              aria-label="ABV percentage"
                              className="font-measure w-20 rounded-sm border px-2 py-1.5 text-xs focus-visible:outline-2 focus-visible:outline-offset-1"
                              style={{
                                backgroundColor: 'var(--bg-inset)',
                                borderColor: 'var(--border-subtle)',
                                color: 'var(--text-primary)',
                                outlineColor: 'var(--accent)',
                              }}
                            />
                          </div>

                          {/* Matched Tag Chips + Inline Tag Editor Toggle */}
                          <div className="flex flex-wrap items-center gap-1.5">
                            {tagNames.length > 0 ? (
                              tagNames.map((tName) => (
                                <span
                                  key={tName}
                                  className="rounded-sm border px-2 py-0.5 text-xs"
                                  style={{
                                    backgroundColor: 'var(--accent-soft)',
                                    borderColor: 'var(--border-strong)',
                                    color: 'var(--accent-bright)',
                                  }}
                                >
                                  {tName}
                                </span>
                              ))
                            ) : (
                              <span
                                className="text-xs italic"
                                style={{ color: 'var(--status-amber-text)' }}
                              >
                                No tag matched yet — assign one for recipe matching
                              </span>
                            )}

                            <button
                              type="button"
                              aria-expanded={isEditingTags}
                              onClick={() =>
                                setEditingTagsKey(isEditingTags ? null : cand.key)
                              }
                              className="inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 font-caps text-[9px] font-semibold"
                              style={{
                                backgroundColor: 'var(--bg-elevated)',
                                borderColor: 'var(--border-subtle)',
                                color: 'var(--text-secondary)',
                              }}
                            >
                              <TagIcon className="h-2.5 w-2.5" aria-hidden="true" />
                              <span>{isEditingTags ? 'Done' : 'Edit Tags'}</span>
                            </button>
                          </div>

                          {cand.notes && (
                            <p className="text-xs italic" style={{ color: 'var(--text-muted)' }}>
                              “{cand.notes}”
                            </p>
                          )}

                          {isEditingTags && (
                            <div
                              className="rounded-sm border p-2.5"
                              style={{
                                backgroundColor: 'var(--bg-elevated)',
                                borderColor: 'var(--border-subtle)',
                              }}
                            >
                              <TagTreePicker
                                multiple
                                compact
                                selectedIds={cand.tag_ids}
                                onChange={(ids) => updateCandidate(cand.key, { tag_ids: ids })}
                              />
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </ModalDialog>
  );
}
