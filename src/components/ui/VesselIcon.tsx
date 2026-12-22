import type { CSSProperties } from 'react';
import { getVesselType, type VesselType } from '../../lib/vessel';

const PATHS: Record<VesselType, string[]> = {
  coupe: ['M3 8H21C21 12.5 17 15 12 15C7 15 3 12.5 3 8Z', 'M12 15V26.5', 'M7.5 27H16.5'],
  'nick-nora': ['M6 5H18C18 11 15.5 15 12 15C8.5 15 6 11 6 5Z', 'M12 15V26.5', 'M8 27H16'],
  martini: ['M3 5H21L12 15Z', 'M12 15V26.5', 'M7.5 27H16.5'],
  flute: ['M9 3H15C15.6 9 15 15 12 17C9 15 8.4 9 9 3Z', 'M12 17V27.5', 'M8.5 28H15.5'],
  wine: ['M6.5 4H17.5C18.5 10 17 15.5 12 15.5C7 15.5 5.5 10 6.5 4Z', 'M12 15.5V26.5', 'M7.5 27H16.5'],
  rocks: ['M4.5 13H19.5L18.6 27H5.4Z', 'M5.55 24.6H18.45'],
  'double-rocks': ['M3.5 11H20.5L19.5 27H4.5Z', 'M4.65 24.6H19.35'],
  highball: ['M7 6H17L16.4 28H7.6Z', 'M7.67 25.6H16.33'],
  collins: ['M8 3H16L15.6 29H8.4Z', 'M8.46 26.8H15.54'],
  julep: ['M6 8H18L17 25C17 26.3 16.3 27 15 27H9C7.7 27 7 26.3 7 25Z', 'M8 28.5H16'],
  'copper-mug': [
    'M4.5 9H16.5C17.6 15 17.6 21 16.5 27H4.5C3.4 21 3.4 15 4.5 9Z',
    'M17.2 12.5H19.5V23.5H17.1',
  ],
  mug: [
    'M4 10H16V26C16 27 15.5 27.5 14.5 27.5H5.5C4.5 27.5 4 27 4 26Z',
    'M16 13H18C19.7 13 20.5 13.8 20.5 15.5V19.5C20.5 21.2 19.7 22 18 22H16',
  ],
  tiki: ['M6.5 4H17.5C16 10 16.5 13 17 16C17.6 20 17.6 24 17 28H7C6.4 24 6.4 20 7 16C7.5 13 8 10 6.5 4Z'],
  punch: [
    'M4 14H16C16 21 13.5 24 10 24C6.5 24 4 21 4 14Z',
    'M15.6 16.5C18.6 16.5 19.4 17.6 19 19.5C18.6 21.3 17 21.8 14.6 21.5',
    'M7 26H13',
  ],
};

interface VesselIconProps {
  glassware: string | null | undefined;
  className?: string;
  style?: CSSProperties;
}

export function VesselIcon({ glassware, className, style }: VesselIconProps) {
  const type = getVesselType(glassware);
  const label = glassware ? `Served in ${glassware}` : 'Serving vessel';

  return (
    <svg
      viewBox="0 0 24 32"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label={label}
      className={className}
      style={style}
    >
      <title>{label}</title>
      {PATHS[type].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
