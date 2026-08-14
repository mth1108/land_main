// Tailwind scans source text statically, so every utility class must appear as
// a complete literal — never assembled from `text-number-${n}`. These eight
// classes map to the --color-number-* heat ramp defined in index.css @theme.
export const NUMBER_CLASS: Record<number, string> = {
  1: 'text-number-1',
  2: 'text-number-2',
  3: 'text-number-3',
  4: 'text-number-4',
  5: 'text-number-5',
  6: 'text-number-6',
  7: 'text-number-7',
  8: 'text-number-8',
}
