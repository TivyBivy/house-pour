export type VesselType =
  | 'coupe'
  | 'nick-nora'
  | 'martini'
  | 'flute'
  | 'wine'
  | 'rocks'
  | 'double-rocks'
  | 'highball'
  | 'collins'
  | 'julep'
  | 'copper-mug'
  | 'mug'
  | 'tiki'
  | 'punch';

const RULES: Array<[RegExp, VesselType]> = [
  [/nick/, 'nick-nora'],
  [/coupe/, 'coupe'],
  [/martini|cocktail glass/, 'martini'],
  [/flute|champagne/, 'flute'],
  [/collins/, 'collins'],
  [/highball/, 'highball'],
  [/double rocks|double old fashioned/, 'double-rocks'],
  [/rocks|old fashioned|lowball/, 'rocks'],
  [/julep/, 'julep'],
  [/copper|mule/, 'copper-mug'],
  [/tiki/, 'tiki'],
  [/mug|toddy/, 'mug'],
  [/punch/, 'punch'],
  [/goblet|wine/, 'wine'],
];

function match(text: string): VesselType | null {
  for (const [pattern, type] of RULES) {
    if (pattern.test(text)) return type;
  }
  return null;
}

/** Resolves a glassware description to a vessel type. The first listed option (before "/") wins. */
export function getVesselType(glassware: string | null | undefined): VesselType {
  if (!glassware) return 'rocks';
  const lower = glassware.toLowerCase();
  const primary = lower.split('/')[0];
  return match(primary) ?? match(lower) ?? 'rocks';
}
