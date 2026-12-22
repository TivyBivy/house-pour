import type { BarItem, ExportCategoryKey, ExportOptions } from '../types/domain';
import type { TagIndex } from './tagHierarchy';

export const DEFAULT_EXPORT_PROMPT =
  'Make me a unique cocktail using any of these ingredients:';

export const EXPORT_PROMPT_PRESETS: { label: string; prompt: string }[] = [
  {
    label: 'Unique cocktail',
    prompt: 'Make me a unique cocktail using any of these ingredients:',
  },
  {
    label: '3 riffs on a classic',
    prompt:
      'Give me 3 creative riffs on classic cocktails (with exact oz specs) using only these ingredients:',
  },
  {
    label: 'Warm / hot cocktail',
    prompt:
      'Create a cozy warm or hot cocktail recipe using any of these ingredients:',
  },
  {
    label: 'Spirit-forward & boozy',
    prompt:
      'Design a spirit-forward, stirred, boozy nightcap cocktail using these ingredients:',
  },
  {
    label: 'Low-ABV & refreshing',
    prompt:
      'Build a crisp, low-ABV, refreshing aperitivo or highball cocktail using these ingredients:',
  },
];

export const EXPORT_CATEGORIES: { key: ExportCategoryKey; label: string }[] = [
  { key: 'base_spirits', label: 'Base Spirits & Bottles' },
  { key: 'liqueurs_amari_vermouths', label: 'Liqueurs, Amari & Vermouths' },
  { key: 'bitters', label: 'Bitters' },
  { key: 'fresh_prep', label: 'Fresh & Short-Lived Prep' },
  { key: 'infusions', label: 'Active Infusions & Fat-Washes' },
  { key: 'pantry_mixers', label: 'Pantry & Mixers' },
];

export function classifyBarItemForExport(
  item: BarItem,
  tagIndex: TagIndex,
): ExportCategoryKey {
  if (item.section === 'infusion') return 'infusions';

  const groups = new Set(
    item.tag_ids
      .map((id) => tagIndex.byId.get(id)?.category_group)
      .filter(Boolean),
  );

  if (groups.has('infusions')) return 'infusions';
  if (item.section === 'fresh') return 'fresh_prep';
  if (groups.has('bitters')) return 'bitters';
  if (groups.has('liqueurs_amari_vermouths')) return 'liqueurs_amari_vermouths';
  if (groups.has('pantry_mixers') || groups.has('syrups')) return 'pantry_mixers';
  if (groups.has('fresh_prep')) return 'fresh_prep';
  return 'base_spirits';
}

function formatSingleItem(
  item: BarItem,
  options: ExportOptions,
  tagIndex: TagIndex,
): string {
  let line = item.name.trim();

  if (options.includeTags && item.tag_ids.length > 0) {
    const tagNames = item.tag_ids
      .map((id) => tagIndex.byId.get(id)?.name)
      .filter((n): n is string => Boolean(n));
    if (tagNames.length > 0) {
      line += ` [${tagNames.join(', ')}]`;
    }
  }

  if (options.includeNotes) {
    const noteParts: string[] = [];
    if (item.abv !== null && item.abv !== undefined) {
      noteParts.push(`${item.abv}% ABV`);
    }
    if (item.made_date) {
      noteParts.push(`made ${item.made_date}`);
    }
    if (item.notes?.trim()) {
      noteParts.push(item.notes.trim());
    }
    if (noteParts.length > 0) {
      line += ` — ${noteParts.join('; ')}`;
    }
  }

  return line;
}

export function formatIngredientsExport(
  barItems: BarItem[],
  options: ExportOptions,
  tagIndex: TagIndex,
): string {
  const inStock = barItems.filter((i) => i.in_stock);
  const buckets: Record<ExportCategoryKey, BarItem[]> = {
    base_spirits: [],
    liqueurs_amari_vermouths: [],
    bitters: [],
    fresh_prep: [],
    infusions: [],
    pantry_mixers: [],
  };

  for (const item of inStock) {
    const cat = classifyBarItemForExport(item, tagIndex);
    if (options.categories[cat]) {
      buckets[cat].push(item);
    }
  }

  const sections: string[] = [];
  const header = options.openingPrompt.trim();
  if (header) {
    sections.push(header);
  }

  for (const cat of EXPORT_CATEGORIES) {
    if (!options.categories[cat.key]) continue;
    const list = buckets[cat.key].sort((a, b) => a.name.localeCompare(b.name));
    if (list.length === 0) continue;

    const formattedItems = list.map((item) => formatSingleItem(item, options, tagIndex));

    if (options.format === 'bullets') {
      sections.push(
        `${cat.label}:\n${formattedItems.map((line) => `- ${line}`).join('\n')}`,
      );
    } else {
      sections.push(`${cat.label}: ${formattedItems.join(', ')}`);
    }
  }

  if (sections.length <= (header ? 1 : 0)) {
    return header
      ? `${header}\n\n(No in-stock ingredients selected)`
      : '(No in-stock ingredients selected)';
  }

  return sections.join('\n\n');
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy textarea copy
  }

  try {
    const previousFocus = document.activeElement as HTMLElement | null;
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
    document.body.append(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    textarea.remove();
    previousFocus?.focus?.({ preventScroll: true });
    return ok;
  } catch {
    return false;
  }
}

export async function shareOrCopyText(
  text: string,
  title = 'My House Pour Bar Inventory',
): Promise<'shared' | 'copied' | 'failed'> {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text });
      return 'shared';
    } catch (err) {
      // User dismissed share sheet -> treat gracefully without error
      if (err instanceof DOMException && err.name === 'AbortError') {
        return 'shared';
      }
    }
  }
  const copied = await copyTextToClipboard(text);
  return copied ? 'copied' : 'failed';
}
