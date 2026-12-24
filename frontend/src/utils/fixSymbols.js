/*
 * Results saved before the Drools encoding fix hold UTF-8 symbols that were decoded as
 * Windows-1252, e.g. "–" stored as "â€“" and "≥" as "â‰¥". Repair them for display.
 */
const MOJIBAKE = [
  ['â€“', '–'],
  ['â€”', '—'],
  ['â€™', '’'],
  ['â€˜', '‘'],
  ['â€œ', '“'],
  ['â€\u009d', '”'],
  ['â€¢', '•'],
  ['â‰¥', '≥'],
  ['â‰¤', '≤'],
  ['â†’', '→'],
  ['Â±', '±'],
  ['Â²', '²'],
  ['Â·', '·'],
  ['Âµ', 'µ'],
  ['Â°', '°']
];

/** Deep-repairs every string in a value (string, array or plain object). */
export function fixSymbols(value) {
  if (typeof value === 'string') {
    return MOJIBAKE.reduce((s, [bad, good]) => s.split(bad).join(good), value);
  }
  if (Array.isArray(value)) return value.map(fixSymbols);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fixSymbols(v)]));
  }
  return value;
}
