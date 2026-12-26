import type { BarItem, BarSection, Tag, TagCategoryGroup } from '../types/domain';
import { buildTagIndex, slugifyTag, type TagIndex } from './tagHierarchy';

export interface ParsedCellarCandidate {
  key: string;
  name: string;
  section: BarSection;
  abv: number | null;
  notes: string | null;
  tag_ids: string[];
  unmatchedTags: string[];
  existingMatch: BarItem | null;
  /** Default true for brand-new items; false for items already in the user's cellar */
  selected: boolean;
}

export interface CellarImportParseResult {
  candidates: ParsedCellarCandidate[];
  format: 'json' | 'text';
  duplicatesInPaste: number;
}

const CATEGORY_LABELS: Record<TagCategoryGroup, string> = {
  spirits: 'Spirits',
  liqueurs_amari_vermouths: 'Liqueurs, Amari & Vermouths',
  bitters: 'Bitters',
  syrups: 'Syrups',
  fresh_prep: 'Fresh Prep & Citrus',
  infusions: 'Infusions & Homemade',
  pantry_mixers: 'Pantry & Mixers',
};

const CATEGORY_ORDER: TagCategoryGroup[] = [
  'spirits',
  'liqueurs_amari_vermouths',
  'bitters',
  'syrups',
  'fresh_prep',
  'infusions',
  'pantry_mixers',
];

/**
 * Generates a compact, copy-ready prompt containing the user's House Pour tag catalog
 * so any multimodal AI app (Gemini, ChatGPT, Claude) can identify bottles from shelf
 * photos or receipts and return clean structured JSON.
 */
export function buildCellarScanPrompt(tags: Tag[]): string {
  const byCategory = new Map<TagCategoryGroup, Tag[]>();
  for (const group of CATEGORY_ORDER) {
    byCategory.set(group, []);
  }
  for (const tag of tags) {
    const list = byCategory.get(tag.category_group);
    if (list) list.push(tag);
  }

  const tagLines: string[] = [];
  for (const group of CATEGORY_ORDER) {
    const list = (byCategory.get(group) ?? [])
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name));
    if (list.length === 0) continue;
    tagLines.push(`- ${CATEGORY_LABELS[group]}: ${list.map((t) => t.slug).join(', ')}`);
  }

  return [
    'Identify every cocktail bottle, spirit, liqueur, amaro, vermouth, bitters, syrup, mixer, or fresh bar ingredient visible in the attached bar shelf photo(s) or liquor store receipt.',
    '',
    'Rules:',
    '1. Return ONLY a valid JSON array inside a single ```json code block (no extra prose outside it).',
    '2. Include ONLY drink/cocktail ingredients (skip glassware, shakers, ice, decor, or non-bar grocery items).',
    '3. For "section", use one of: "bottles" (spirits, liqueurs, vermouths, bitters, sodas, shelf-stable mixers), "fresh" (citrus, herbs, eggs, dairy, juices), or "infusion" (homemade syrups or infusions).',
    '4. For "tags", pick the 1–2 MOST SPECIFIC matching tag slugs from the allowed catalog below (parent categories inherit automatically — e.g. use "rye-whiskey", not both "rye-whiskey" and "whiskey").',
    '5. Set "abv" to a number (e.g. 45) if known or visible on the label, otherwise null. Set "notes" to a short helpful detail (e.g. "Bottled in Bond", "Half full") or null.',
    '',
    'JSON format:',
    '```json',
    '[',
    '  {',
    '    "name": "Rittenhouse Rye BiB",',
    '    "section": "bottles",',
    '    "abv": 50,',
    '    "tags": ["rye-whiskey"],',
    '    "notes": "100 proof bottled-in-bond"',
    '  }',
    ']',
    '```',
    '',
    'Allowed House Pour tag slugs:',
    ...tagLines,
  ].join('\n');
}

function normalizeNameKey(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function normalizeSection(raw: unknown, resolvedTagIds: string[], tagIndex: TagIndex): BarSection {
  if (typeof raw === 'string') {
    const s = raw.trim().toLowerCase();
    if (s === 'fresh' || s === 'produce' || s === 'citrus' || s === 'perishable' || s === 'herb') {
      return 'fresh';
    }
    if (s === 'infusion' || s === 'infusions' || s === 'homemade' || s === 'syrup' || s === 'syrups') {
      return 'infusion';
    }
    if (s === 'bottles' || s === 'bottle' || s === 'spirit' || s === 'spirits' || s === 'bar') {
      return 'bottles';
    }
  }

  // Infer from matched tags if section omitted
  for (const tid of resolvedTagIds) {
    const tag = tagIndex.byId.get(tid);
    if (!tag) continue;
    if (tag.category_group === 'fresh_prep') return 'fresh';
    if (tag.category_group === 'infusions') return 'infusion';
  }
  return 'bottles';
}

function parseAbv(raw: unknown): number | null {
  if (raw === null || raw === undefined || raw === '') return null;
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    if (raw < 0 || raw > 100) return null;
    return Math.round(raw * 100) / 100;
  }
  if (typeof raw === 'string') {
    const cleaned = raw.trim().replace(/%$/g, '').trim();
    if (!cleaned) return null;
    const proofMatch = cleaned.match(/^(\d+(?:\.\d+)?)\s*proof$/i);
    if (proofMatch) {
      const abv = Number(proofMatch[1]) / 2;
      return abv >= 0 && abv <= 100 ? Math.round(abv * 100) / 100 : null;
    }
    const num = Number(cleaned);
    if (Number.isFinite(num) && num >= 0 && num <= 100) {
      return Math.round(num * 100) / 100;
    }
  }
  return null;
}

/**
 * Removes redundant ancestor tags when a more specific child tag is already present
 * (e.g. drops "whiskey" if "rye-whiskey" is also selected).
 */
function pruneRedundantAncestors(tagIds: string[], tagIndex: TagIndex): string[] {
  const unique = Array.from(new Set(tagIds));
  return unique.filter((candidateId) => {
    for (const otherId of unique) {
      if (otherId === candidateId) continue;
      const ancMap = tagIndex.ancestorDistances.get(otherId);
      if (ancMap && ancMap.has(candidateId)) {
        // candidateId is an ancestor of otherId -> redundant
        return false;
      }
    }
    return true;
  });
}

function matchSingleTagToken(token: string, tags: Tag[], tagIndex: TagIndex): Tag | null {
  const trimmed = token.trim();
  if (!trimmed) return null;

  const byId = tagIndex.byId.get(trimmed);
  if (byId) return byId;

  const lower = trimmed.toLowerCase();
  const slugCandidate = slugifyTag(trimmed);

  // Exact slug or exact lowercase name
  for (const t of tags) {
    if (t.slug.toLowerCase() === lower || t.slug === slugCandidate) return t;
    if (t.name.toLowerCase() === lower) return t;
  }

  // Best partial match preferring longer/more specific tag names
  let best: Tag | null = null;
  let bestScore = 0;
  for (const t of tags) {
    const tName = t.name.toLowerCase();
    const tSlug = t.slug.toLowerCase();
    if (lower.includes(tName) || tName.includes(lower) || slugCandidate === tSlug) {
      const score = Math.min(tName.length, lower.length) / Math.max(tName.length, lower.length);
      if (score > bestScore && score >= 0.55) {
        bestScore = score;
        best = t;
      }
    }
  }
  return best;
}

function inferTagsFromName(name: string, tags: Tag[], tagIndex: TagIndex): string[] {
  const lowerName = ` ${normalizeNameKey(name)} `;
  const matched: Tag[] = [];

  // Sort longer tag names first so "Jamaican Rum" wins before "Rum"
  const sortedTags = [...tags].sort((a, b) => b.name.length - a.name.length);
  for (const t of sortedTags) {
    const normTag = normalizeNameKey(t.name);
    if (normTag.length < 3) continue;
    if (lowerName.includes(` ${normTag} `)) {
      matched.push(t);
    }
  }
  return pruneRedundantAncestors(
    matched.map((t) => t.id),
    tagIndex,
  ).slice(0, 2);
}

function tryExtractJsonArray(rawText: string): unknown[] | null {
  const candidates: string[] = [];

  // 1. Extract fenced ```json ... ``` or ``` ... ``` blocks first
  const fenceRegex = /```(?:json)?\s*([\s\S]*?)```/gi;
  let match: RegExpExecArray | null;
  while ((match = fenceRegex.exec(rawText)) !== null) {
    if (match[1]?.trim()) candidates.push(match[1].trim());
  }

  // 2. Full trimmed text
  candidates.push(rawText.trim());

  // 3. Substring from first '[' to last ']'
  const firstBracket = rawText.indexOf('[');
  const lastBracket = rawText.lastIndexOf(']');
  if (firstBracket !== -1 && lastBracket > firstBracket) {
    candidates.push(rawText.slice(firstBracket, lastBracket + 1));
  }

  // 4. Substring from first '{' to last '}' (in case wrapped as { items: [...] })
  const firstBrace = rawText.indexOf('{');
  const lastBrace = rawText.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    candidates.push(rawText.slice(firstBrace, lastBrace + 1));
  }

  for (const chunk of candidates) {
    // Strip trailing commas before ] or }
    const cleaned = chunk.replace(/,\s*([}\]])/g, '$1');
    try {
      const parsed: unknown = JSON.parse(cleaned);
      if (Array.isArray(parsed)) return parsed;
      if (parsed && typeof parsed === 'object') {
        const obj = parsed as Record<string, unknown>;
        const nested = obj.items ?? obj.bottles ?? obj.bar_items ?? obj.inventory;
        if (Array.isArray(nested)) return nested;
      }
    } catch {
      // Try next candidate
    }
  }

  return null;
}

function parsePlainTextLines(rawText: string): {
  name: string;
  abv: number | null;
  rawTags: string[];
  notes: string | null;
}[] {
  const lines = rawText
    .split(/\r?\n/)
    .map((line) =>
      line
        .trim()
        .replace(/^[-*•\u2022]+\s*/, '')
        .replace(/^\d+[.)]\s*/, '')
        .trim(),
    )
    .filter((line) => line.length >= 2 && !line.startsWith('```'));

  const results: {
    name: string;
    abv: number | null;
    rawTags: string[];
    notes: string | null;
  }[] = [];

  for (const line of lines) {
    // Skip obvious conversational filler or heading lines
    if (/^(here\s+(are|is)|sure|i\s+found|bottles|spirits|liqueurs|summary|note:)/i.test(line) && line.endsWith(':')) {
      continue;
    }

    let working = line;
    let abv: number | null = null;
    const rawTags: string[] = [];

    // Pull out ABV like "50% ABV" or "45%"
    const abvMatch = working.match(/(\d{1,2}(?:\.\d+)?)\s*%(?:\s*abv)?/i);
    if (abvMatch) {
      abv = parseAbv(abvMatch[1]);
      working = working.replace(abvMatch[0], '').trim();
    }

    // Pull out parenthetical hints: "Rittenhouse Rye (Rye Whiskey)"
    const parenMatch = working.match(/\(([^)]+)\)/);
    if (parenMatch) {
      for (const part of parenMatch[1].split(/[,/|·]/)) {
        const clean = part.trim();
        if (clean) rawTags.push(clean);
      }
      working = working.replace(parenMatch[0], '').trim();
    }

    // Handle "Name — Tag" or "Name - Tag"
    const dashSplit = working.split(/\s+[—–-]\s+/);
    let name = dashSplit[0].replace(/^\*\*|\*\*$/g, '').replace(/^["']|["']$/g, '').trim();
    if (dashSplit.length > 1) {
      for (const part of dashSplit.slice(1).join(',').split(/[,/|·]/)) {
        const clean = part.trim();
        if (clean) rawTags.push(clean);
      }
    }

    name = name.replace(/[,;:\s]+$/, '').trim();
    if (!name || name.length < 2) continue;

    results.push({
      name: name.slice(0, 120),
      abv,
      rawTags,
      notes: null,
    });
  }

  return results;
}

/**
 * Parses an AI reply (JSON array or bulleted list) into additive-only Cellar import
 * candidates, resolving House Pour tags and flagging any bottles already in the user's bar.
 */
export function parseAiCellarImport(
  rawText: string,
  tags: Tag[],
  existingBarItems: BarItem[],
): CellarImportParseResult {
  const tagIndex = buildTagIndex(tags);
  const existingByName = new Map<string, BarItem>();
  for (const item of existingBarItems) {
    existingByName.set(normalizeNameKey(item.name), item);
  }

  const jsonArray = tryExtractJsonArray(rawText);
  const format: 'json' | 'text' = jsonArray ? 'json' : 'text';

  const rawEntries: {
    name: string;
    sectionRaw?: unknown;
    abvRaw?: unknown;
    notesRaw?: unknown;
    rawTags: string[];
  }[] = [];

  if (jsonArray) {
    for (const entry of jsonArray) {
      if (!entry || typeof entry !== 'object') continue;
      const obj = entry as Record<string, unknown>;
      const rawName = obj.name ?? obj.bottle ?? obj.item ?? obj.title;
      if (typeof rawName !== 'string' || !rawName.trim()) continue;

      const rawTagSource = obj.tags ?? obj.tag_slugs ?? obj.tag_ids ?? obj.category ?? [];
      let rawTags: string[] = [];
      if (Array.isArray(rawTagSource)) {
        rawTags = rawTagSource.filter((x): x is string => typeof x === 'string' && x.trim().length > 0);
      } else if (typeof rawTagSource === 'string' && rawTagSource.trim()) {
        rawTags = rawTagSource.split(',').map((s) => s.trim()).filter(Boolean);
      }

      rawEntries.push({
        name: rawName.trim().slice(0, 120),
        sectionRaw: obj.section,
        abvRaw: obj.abv,
        notesRaw: obj.notes ?? obj.note,
        rawTags,
      });
    }
  } else {
    for (const row of parsePlainTextLines(rawText)) {
      rawEntries.push({
        name: row.name,
        abvRaw: row.abv,
        notesRaw: row.notes,
        rawTags: row.rawTags,
      });
    }
  }

  const candidates: ParsedCellarCandidate[] = [];
  const seenKeys = new Set<string>();
  let duplicatesInPaste = 0;

  for (const entry of rawEntries) {
    const normKey = normalizeNameKey(entry.name);
    if (!normKey) continue;
    if (seenKeys.has(normKey)) {
      duplicatesInPaste += 1;
      continue;
    }
    seenKeys.add(normKey);

    const matchedTagIds: string[] = [];
    const unmatchedTags: string[] = [];
    for (const token of entry.rawTags) {
      const matched = matchSingleTagToken(token, tags, tagIndex);
      if (matched) {
        matchedTagIds.push(matched.id);
      } else {
        unmatchedTags.push(token);
      }
    }

    const finalTagIds =
      matchedTagIds.length > 0
        ? pruneRedundantAncestors(matchedTagIds, tagIndex)
        : inferTagsFromName(entry.name, tags, tagIndex);

    const section = normalizeSection(entry.sectionRaw, finalTagIds, tagIndex);
    const abv = parseAbv(entry.abvRaw);
    const notes =
      typeof entry.notesRaw === 'string' && entry.notesRaw.trim()
        ? entry.notesRaw.trim().slice(0, 300)
        : null;

    const existingMatch = existingByName.get(normKey) ?? null;

    candidates.push({
      key: crypto.randomUUID(),
      name: entry.name,
      section,
      abv,
      notes,
      tag_ids: finalTagIds,
      unmatchedTags,
      existingMatch,
      // Strictly additive: default new bottles to checked, existing cellar bottles to unchecked
      selected: existingMatch === null,
    });
  }

  return {
    candidates,
    format,
    duplicatesInPaste,
  };
}
