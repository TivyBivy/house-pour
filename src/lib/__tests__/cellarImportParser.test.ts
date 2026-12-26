import { describe, expect, it } from 'vitest';
import { SEED_TAGS, TAG_IDS } from '../../data/seedTags';
import {
  buildCellarScanPrompt,
  parseAiCellarImport,
} from '../cellarImportParser';
import type { BarItem } from '../../types/domain';

const EXISTING_BAR: BarItem[] = [
  {
    id: 'bar-1',
    user_id: 'u1',
    name: 'Rittenhouse Rye BiB',
    section: 'bottles',
    in_stock: true,
    abv: 50,
    notes: 'House rye',
    made_date: null,
    tag_ids: [TAG_IDS.RYE_WHISKEY],
    created_at: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'bar-2',
    user_id: 'u1',
    name: 'Campari',
    section: 'bottles',
    in_stock: false,
    abv: 24,
    notes: null,
    made_date: null,
    tag_ids: [TAG_IDS.CAMPARI],
    created_at: '2026-12-20T00:00:00.000Z',
  },
];

describe('AI Shelf & Receipt Cellar Import Parser', () => {
  it('builds a copy-ready prompt listing House Pour tag slugs', () => {
    const prompt = buildCellarScanPrompt(SEED_TAGS);
    expect(prompt).toContain('rye-whiskey');
    expect(prompt).toContain('jamaican-rum');
    expect(prompt).toContain('sweet-vermouth');
    expect(prompt).toContain('```json');
  });

  it('parses JSON inside markdown fences with prose, prunes redundant parent tags, and flags existing cellar items', () => {
    const aiReply = `Sure! Here is everything I spotted on your shelf:

\`\`\`json
[
  {
    "name": "Rittenhouse Rye BiB",
    "section": "bottles",
    "abv": "100 proof",
    "tags": ["rye-whiskey", "whiskey"],
    "notes": "Bottled in bond"
  },
  {
    "name": "Campari",
    "section": "bottles",
    "abv": "24%",
    "tags": ["campari"]
  },
  {
    "name": "Smith & Cross",
    "section": "bottles",
    "abv": 57,
    "tags": ["jamaican-rum", "rum"],
    "notes": "Navy strength"
  },
  {
    "name": "Smith & Cross",
    "section": "bottles",
    "abv": 57,
    "tags": ["jamaican-rum"]
  },
  {
    "name": "Fresh Limes",
    "section": "fresh",
    "abv": null,
    "tags": ["lime-juice"]
  }
]
\`\`\`

Let me know if you want another angle!`;

    const res = parseAiCellarImport(aiReply, SEED_TAGS, EXISTING_BAR);
    expect(res.format).toBe('json');
    expect(res.duplicatesInPaste).toBe(1);
    expect(res.candidates).toHaveLength(4);

    // Already stocked -> unchecked & matched
    const rye = res.candidates.find((c) => c.name === 'Rittenhouse Rye BiB')!;
    expect(rye.existingMatch?.id).toBe('bar-1');
    expect(rye.selected).toBe(false);
    expect(rye.abv).toBe(50);
    // Redundant parent "whiskey" should be pruned in favor of "rye-whiskey"
    expect(rye.tag_ids).toEqual([TAG_IDS.RYE_WHISKEY]);

    // Out of stock match -> unchecked by default (user may opt-in to restock)
    const campari = res.candidates.find((c) => c.name === 'Campari')!;
    expect(campari.existingMatch?.id).toBe('bar-2');
    expect(campari.existingMatch?.in_stock).toBe(false);
    expect(campari.selected).toBe(false);

    // Brand new bottle -> checked by default, redundant "rum" ancestor pruned
    const smith = res.candidates.find((c) => c.name === 'Smith & Cross')!;
    expect(smith.existingMatch).toBeNull();
    expect(smith.selected).toBe(true);
    expect(smith.tag_ids).toEqual([TAG_IDS.JAMAICAN_RUM]);

    // Fresh item -> section preserved
    const limes = res.candidates.find((c) => c.name === 'Fresh Limes')!;
    expect(limes.section).toBe('fresh');
    expect(limes.selected).toBe(true);
  });

  it('falls back cleanly to parsing plain bulleted lists of bottles', () => {
    const plainList = `
- Green Chartreuse (Green Chartreuse, 55% ABV)
- Carpano Antica Formula — Sweet Vermouth
- Angostura Aromatic Bitters
`;

    const res = parseAiCellarImport(plainList, SEED_TAGS, EXISTING_BAR);
    expect(res.format).toBe('text');
    expect(res.candidates).toHaveLength(3);

    expect(res.candidates[0]).toMatchObject({
      name: 'Green Chartreuse',
      abv: 55,
      selected: true,
    });
    expect(res.candidates[0].tag_ids).toContain(TAG_IDS.GREEN_CHARTREUSE);
    expect(res.candidates[1].tag_ids).toContain(TAG_IDS.SWEET_VERMOUTH);
    expect(res.candidates[2].tag_ids).toContain(TAG_IDS.AROMATIC_BITTERS);
  });
});
