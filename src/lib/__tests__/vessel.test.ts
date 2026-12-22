import { describe, expect, it } from 'vitest';
import { getVesselType } from '../vessel';

describe('getVesselType', () => {
  it.each([
    ['Chilled Coupe', 'coupe'],
    ['Nick & Nora', 'nick-nora'],
    ['Martini Glass', 'martini'],
    ['Champagne Flute / Coupe', 'flute'],
    ['Collins Glass (Salted Rim)', 'collins'],
    ['Double Rocks / Tiki Mug', 'double-rocks'],
    ['Rocks Glass', 'rocks'],
    ['Copper Mug / Highball', 'copper-mug'],
    ['Pre-Warmed Mug', 'mug'],
    ['Julep Cup', 'julep'],
    ['Punch Cup / Rocks Glass', 'punch'],
    ['Sugar-Rimmed Wine / Coupe', 'wine'],
    ['Goblet / Highball', 'wine'],
    [null, 'rocks'],
    ['Jam jar', 'rocks'],
  ])('%s -> %s', (input, expected) => {
    expect(getVesselType(input)).toBe(expected);
  });
});
