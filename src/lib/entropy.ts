import type { EntropyCharData, EntropyStats } from '@/types/workshop';

export function shannonEntropy(text: string): number {
  if (!text) return 0;
  const chars = Array.from(text);
  const len = chars.length;
  const freq = new Map<string, number>();
  for (const ch of chars) {
    freq.set(ch, (freq.get(ch) || 0) + 1);
  }
  let entropy = 0;
  freq.forEach(count => {
    const p = count / len;
    if (p > 0) entropy -= p * Math.log2(p);
  });
  return entropy;
}

export function slidingWindowEntropy(text: string, windowSize: number): EntropyCharData[] {
  const chars = Array.from(text);
  if (chars.length === 0) return [];
  const half = Math.floor(windowSize / 2);

  return chars.map((char, i) => {
    const start = Math.max(0, i - half);
    const end = Math.min(chars.length, i + half + 1);
    const window = chars.slice(start, end);
    const entropy = shannonEntropy(window.join(''));
    return {
      char,
      codePoint: char.codePointAt(0)!,
      entropy,
      color: entropyToColor(entropy),
    };
  });
}

function getCharClass(cp: number): string {
  if (cp >= 0x0000 && cp <= 0x007F) return 'ASCII';
  if (cp >= 0x0080 && cp <= 0x024F) return 'Latin Extended';
  if (cp >= 0x0400 && cp <= 0x052F) return 'Cyrillic';
  if (cp >= 0x4E00 && cp <= 0x9FFF) return 'CJK';
  if (cp >= 0x0600 && cp <= 0x06FF) return 'Arabic';
  if (cp >= 0x0370 && cp <= 0x03FF) return 'Greek';
  if (cp >= 0x3040 && cp <= 0x309F) return 'Hiragana';
  if (cp >= 0x30A0 && cp <= 0x30FF) return 'Katakana';
  if (cp >= 0xAC00 && cp <= 0xD7AF) return 'Korean';
  if (cp >= 0x0900 && cp <= 0x097F) return 'Devanagari';
  if (cp >= 0x2000 && cp <= 0x206F) return 'Punctuation';
  if (cp >= 0xFE00 && cp <= 0xFE0F) return 'Variation Sel.';
  if (cp >= 0x200B && cp <= 0x200D) return 'Zero-Width';
  if (cp >= 0xE0000 && cp <= 0xE007F) return 'Tags';
  return 'Other';
}

export function entropyByClass(text: string): { className: string; entropy: number; charCount: number }[] {
  const chars = Array.from(text);
  const groups = new Map<string, string[]>();

  chars.forEach(ch => {
    const cls = getCharClass(ch.codePointAt(0)!);
    if (!groups.has(cls)) groups.set(cls, []);
    groups.get(cls)!.push(ch);
  });

  return Array.from(groups.entries())
    .map(([className, groupChars]) => ({
      className,
      entropy: shannonEntropy(groupChars.join('')),
      charCount: groupChars.length,
    }))
    .sort((a, b) => b.charCount - a.charCount);
}

export function detectionRisk(entropy: number): 'low' | 'medium' | 'high' | 'extreme' {
  if (entropy < 3.5) return 'low';
  if (entropy < 5.0) return 'medium';
  if (entropy < 6.5) return 'high';
  return 'extreme';
}

const BASELINES: { name: string; entropy: number }[] = [
  { name: 'Repeated Chars', entropy: 0.0 },
  { name: 'Natural English', entropy: 4.0 },
  { name: 'Compressed Data', entropy: 5.5 },
  { name: 'Base64 Encoded', entropy: 6.0 },
  { name: 'Hex String', entropy: 4.0 },
  { name: 'Random ASCII', entropy: 6.6 },
  { name: 'Random Bytes', entropy: 8.0 },
];

export function closestBaseline(entropy: number): string {
  let best = BASELINES[0];
  let bestDist = Math.abs(entropy - best.entropy);
  for (const b of BASELINES) {
    const dist = Math.abs(entropy - b.entropy);
    if (dist < bestDist) {
      best = b;
      bestDist = dist;
    }
  }
  return best.name;
}

export function entropyToColor(entropy: number): string {
  const t = Math.min(entropy / 8, 1);
  if (t < 0.25) {
    const s = t / 0.25;
    return `rgba(59, 130, 246, ${0.3 + s * 0.3})`; // blue
  } else if (t < 0.5) {
    const s = (t - 0.25) / 0.25;
    return `rgba(${Math.round(59 + s * (34 - 59))}, ${Math.round(130 + s * (197 - 130))}, ${Math.round(246 + s * (94 - 246))}, ${0.5 + s * 0.1})`; // blue→green
  } else if (t < 0.625) {
    const s = (t - 0.5) / 0.125;
    return `rgba(${Math.round(34 + s * (234 - 34))}, ${Math.round(197 + s * (179 - 197))}, ${Math.round(94 + s * (8 - 94))}, ${0.6 + s * 0.1})`; // green→yellow
  } else if (t < 0.75) {
    const s = (t - 0.625) / 0.125;
    return `rgba(${Math.round(234 + s * (249 - 234))}, ${Math.round(179 + s * (115 - 179))}, ${Math.round(8 + s * (22 - 8))}, ${0.7 + s * 0.1})`; // yellow→orange
  } else {
    const s = (t - 0.75) / 0.25;
    return `rgba(${Math.round(249 + s * (239 - 249))}, ${Math.round(115 + s * (68 - 115))}, ${Math.round(22 + s * (68 - 22))}, ${0.8 + s * 0.15})`; // orange→red
  }
}

export function computeEntropyStats(text: string): EntropyStats {
  const overall = shannonEntropy(text);
  return {
    overall,
    charCount: Array.from(text).length,
    detectionRisk: detectionRisk(overall),
    closestBaseline: closestBaseline(overall),
    byClass: entropyByClass(text),
  };
}

export { BASELINES };
