import type { FingerprintData } from '@/types/workshop';
import { shannonEntropy } from './entropy';

export async function sha256Hash(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

const BLOCK_RANGES: [string, number, number][] = [
  ['Basic Latin', 0x0000, 0x007F],
  ['Latin-1 Supplement', 0x0080, 0x00FF],
  ['Latin Extended-A', 0x0100, 0x017F],
  ['Latin Extended-B', 0x0180, 0x024F],
  ['Cyrillic', 0x0400, 0x04FF],
  ['Greek', 0x0370, 0x03FF],
  ['Arabic', 0x0600, 0x06FF],
  ['Devanagari', 0x0900, 0x097F],
  ['CJK Unified', 0x4E00, 0x9FFF],
  ['Hiragana', 0x3040, 0x309F],
  ['Katakana', 0x30A0, 0x30FF],
  ['Korean', 0xAC00, 0xD7AF],
  ['General Punctuation', 0x2000, 0x206F],
  ['Math Operators', 0x2200, 0x22FF],
  ['Fullwidth Forms', 0xFF00, 0xFFEF],
  ['Math Alphanumeric', 0x1D400, 0x1D7FF],
  ['Combining Marks', 0x0300, 0x036F],
  ['Variation Selectors', 0xFE00, 0xFE0F],
  ['Tags', 0xE0000, 0xE007F],
];

const BLOCK_COLORS = [
  '#3B82F6', '#60A5FA', '#818CF8', '#A78BFA', '#C084FC',
  '#E879F9', '#F472B6', '#FB7185', '#F87171', '#FBBF24',
  '#A3E635', '#34D399', '#2DD4BF', '#22D3EE', '#38BDF8',
  '#6366F1', '#8B5CF6', '#D946EF', '#F43F5E',
];

export function unicodeBlockDistribution(text: string): { block: string; count: number; percent: number; color: string }[] {
  const chars = Array.from(text);
  const total = chars.length;
  if (total === 0) return [];

  const counts = new Map<string, number>();
  for (const ch of chars) {
    const cp = ch.codePointAt(0)!;
    let blockName = 'Other';
    for (const [name, start, end] of BLOCK_RANGES) {
      if (cp >= start && cp <= end) { blockName = name; break; }
    }
    counts.set(blockName, (counts.get(blockName) || 0) + 1);
  }

  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([block, count], i) => ({
      block,
      count,
      percent: Math.round((count / total) * 1000) / 10,
      color: BLOCK_COLORS[i % BLOCK_COLORS.length],
    }));
}

function getCharClassName(cp: number): string {
  if (cp >= 0x0000 && cp <= 0x007F) return 'ASCII';
  if (cp >= 0x0080 && cp <= 0x024F) return 'Latin Extended';
  if (cp >= 0x0400 && cp <= 0x052F) return 'Cyrillic';
  if (cp >= 0x4E00 && cp <= 0x9FFF) return 'CJK';
  if (cp >= 0x0600 && cp <= 0x06FF) return 'Arabic';
  if (cp >= 0x0370 && cp <= 0x03FF) return 'Greek';
  if (cp >= 0x3040 && cp <= 0x30FF) return 'Japanese Kana';
  if (cp >= 0xAC00 && cp <= 0xD7AF) return 'Korean';
  if (cp >= 0x0300 && cp <= 0x036F) return 'Combining';
  if (cp >= 0x2000 && cp <= 0x206F) return 'Punctuation';
  if (cp >= 0x1D400 && cp <= 0x1D7FF) return 'Math Symbols';
  if (cp >= 0xFF00 && cp <= 0xFFEF) return 'Fullwidth';
  return 'Other';
}

export function charClassBreakdown(text: string): { className: string; percent: number }[] {
  const chars = Array.from(text);
  const total = chars.length;
  if (total === 0) return [];

  const counts = new Map<string, number>();
  for (const ch of chars) {
    const cls = getCharClassName(ch.codePointAt(0)!);
    counts.set(cls, (counts.get(cls) || 0) + 1);
  }

  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([className, count]) => ({
      className,
      percent: Math.round((count / total) * 1000) / 10,
    }));
}

export function structuralSignature(text: string, entropy: number): string {
  const chars = Array.from(text);
  const blocks = new Set<string>();
  for (const ch of chars) {
    const cp = ch.codePointAt(0)!;
    for (const [name, start, end] of BLOCK_RANGES) {
      if (cp >= start && cp <= end) { blocks.add(name); break; }
    }
  }
  const byteLen = new Blob([text]).size;
  const ratio = chars.length > 0 ? (byteLen / chars.length).toFixed(1) : '0';
  return `${blocks.size}B-${chars.length}C-${entropy.toFixed(2)}-${ratio}x`;
}

export async function generateFingerprint(text: string): Promise<FingerprintData> {
  const hash = await sha256Hash(text);
  const entropy = shannonEntropy(text);
  const byteLength = new Blob([text]).size;
  const charCount = Array.from(text).length;

  return {
    sha256: hash,
    byteLength,
    charCount,
    entropy,
    unicodeBlocks: unicodeBlockDistribution(text),
    charClasses: charClassBreakdown(text),
    structuralSignature: structuralSignature(text, entropy),
    timestamp: new Date().toISOString(),
  };
}
