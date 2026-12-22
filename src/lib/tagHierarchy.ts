import type { Tag } from '../types/domain';

export interface TagIndex {
  tags: Tag[];
  byId: Map<string, Tag>;
  bySlug: Map<string, Tag>;
  childrenById: Map<string | null, Tag[]>;
  /** For each tagId, maps ancestorTagId -> distance (0 = self, 1 = parent, 2 = grandparent...) */
  ancestorDistances: Map<string, Map<string, number>>;
  /** For each tagId, set of all descendant tagIds (including self) */
  descendantsById: Map<string, Set<string>>;
}

export function slugifyTag(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'tag';
}

export function buildTagIndex(tags: Tag[]): TagIndex {
  const byId = new Map<string, Tag>();
  const bySlug = new Map<string, Tag>();
  const childrenById = new Map<string | null, Tag[]>();

  for (const tag of tags) {
    byId.set(tag.id, tag);
    if (!bySlug.has(tag.slug) || tag.user_id !== null) {
      bySlug.set(tag.slug, tag);
    }
    const parentKey = tag.parent_id ?? null;
    const list = childrenById.get(parentKey) ?? [];
    list.push(tag);
    childrenById.set(parentKey, list);
  }

  for (const list of childrenById.values()) {
    list.sort((a, b) => a.name.localeCompare(b.name));
  }

  const ancestorDistances = new Map<string, Map<string, number>>();
  const descendantsById = new Map<string, Set<string>>();

  for (const tag of tags) {
    descendantsById.set(tag.id, new Set([tag.id]));
  }

  for (const tag of tags) {
    const distMap = new Map<string, number>();
    let curr: Tag | undefined = tag;
    let depth = 0;
    while (curr && !distMap.has(curr.id) && depth < 32) {
      distMap.set(curr.id, depth);
      const descSet = descendantsById.get(curr.id);
      if (descSet) descSet.add(tag.id);
      curr = curr.parent_id ? byId.get(curr.parent_id) : undefined;
      depth += 1;
    }
    ancestorDistances.set(tag.id, distMap);
  }

  return {
    tags,
    byId,
    bySlug,
    childrenById,
    ancestorDistances,
    descendantsById,
  };
}

export function getTagAncestryPath(tagId: string, index: TagIndex): Tag[] {
  const path: Tag[] = [];
  const seen = new Set<string>();
  let curr = index.byId.get(tagId);
  while (curr && !seen.has(curr.id)) {
    seen.add(curr.id);
    path.unshift(curr);
    curr = curr.parent_id ? index.byId.get(curr.parent_id) : undefined;
  }
  return path;
}

export function tagSatisfiesRequirement(
  bottleTagId: string,
  requiredTagId: string,
  index: TagIndex,
): number | null {
  const distances = index.ancestorDistances.get(bottleTagId);
  if (!distances) return null;
  const d = distances.get(requiredTagId);
  return d === undefined ? null : d;
}

export function wouldCreateTagCycle(
  tagId: string,
  proposedParentId: string | null,
  index: TagIndex,
): boolean {
  if (!proposedParentId) return false;
  if (proposedParentId === tagId) return true;
  const descendants = index.descendantsById.get(tagId);
  return descendants ? descendants.has(proposedParentId) : false;
}
