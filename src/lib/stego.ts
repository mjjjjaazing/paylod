import type { StegoTechnique, StegoResult } from '@/types/workshop';

const ZWSP = '\u200B'; // 0
const ZWNJ = '\u200C'; // 1
const ZWJ  = '\u200D'; // byte separator

const VS_START = 0xFE00; // VS1-VS16: 4 bits each

const TAG_OFFSET = 0xE0000;

function binaryToText(binary: string): string {
  const bytes: number[] = [];
  for (let i = 0; i + 8 <= binary.length; i += 8) {
    bytes.push(parseInt(binary.slice(i, i + 8), 2));
  }
  return new TextDecoder().decode(new Uint8Array(bytes));
}

function hideZeroWidth(coverText: string, secret: string): StegoResult {
  const secretBytes = new TextEncoder().encode(secret);
  let hidden = '';
  for (let i = 0; i < secretBytes.length; i++) {
    if (i > 0) hidden += ZWJ;
    const byte = secretBytes[i];
    for (let bit = 7; bit >= 0; bit--) {
      hidden += (byte >> bit) & 1 ? ZWNJ : ZWSP;
    }
  }

  const coverChars = Array.from(coverText);
  const insertPos = Math.max(1, Math.floor(coverChars.length / 2));
  const stegoText = coverChars.slice(0, insertPos).join('') + hidden + coverChars.slice(insertPos).join('');

  return {
    text: stegoText,
    technique: 'zero-width',
    hiddenBits: secretBytes.length * 8,
    originalLength: coverText.length,
    stegoLength: stegoText.length,
  };
}

function revealZeroWidth(text: string): string | null {
  const zwChars = Array.from(text).filter(ch => ch === ZWSP || ch === ZWNJ || ch === ZWJ);
  if (zwChars.length < 8) return null;

  let binary = '';
  for (const ch of zwChars) {
    if (ch === ZWJ) continue; // byte separator
    binary += ch === ZWNJ ? '1' : '0';
  }

  if (binary.length < 8) return null;
  return binaryToText(binary);
}

function hideVariationSelectors(coverText: string, secret: string): StegoResult {
  const secretBytes = new TextEncoder().encode(secret);
  const coverChars = Array.from(coverText);
  let hidden = '';

  const nibbles: number[] = [];
  Array.from(secretBytes).forEach(byte => {
    nibbles.push((byte >> 4) & 0x0F);
    nibbles.push(byte & 0x0F);
  });

  nibbles.forEach(nibble => {
    hidden += String.fromCodePoint(VS_START + nibble);
  });

  const insertPos = Math.max(1, Math.floor(coverChars.length / 2));
  const stegoText = coverChars.slice(0, insertPos).join('') + hidden + coverChars.slice(insertPos).join('');

  return {
    text: stegoText,
    technique: 'variation-selectors',
    hiddenBits: secretBytes.length * 8,
    originalLength: coverText.length,
    stegoLength: stegoText.length,
  };
}

function revealVariationSelectors(text: string): string | null {
  const vsChars: number[] = [];
  for (const ch of Array.from(text)) {
    const cp = ch.codePointAt(0)!;
    if (cp >= VS_START && cp <= VS_START + 15) {
      vsChars.push(cp - VS_START);
    }
  }

  if (vsChars.length < 2) return null;

  const bytes: number[] = [];
  for (let i = 0; i + 1 < vsChars.length; i += 2) {
    bytes.push((vsChars[i] << 4) | vsChars[i + 1]);
  }

  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(bytes));
  } catch {
    return null;
  }
}

function hideTagCharacters(coverText: string, secret: string): StegoResult {
  const secretBytes = new TextEncoder().encode(secret);
  let hidden = String.fromCodePoint(0xE0001); // language tag open
  Array.from(secretBytes).forEach(byte => {
    hidden += String.fromCodePoint(TAG_OFFSET + byte);
  });
  hidden += String.fromCodePoint(0xE007F); // cancel tag

  const coverChars = Array.from(coverText);
  const stegoText = coverChars.join('') + hidden;

  return {
    text: stegoText,
    technique: 'tag-characters',
    hiddenBits: secretBytes.length * 8,
    originalLength: coverText.length,
    stegoLength: stegoText.length,
  };
}

function revealTagCharacters(text: string): string | null {
  const chars = Array.from(text);
  const tagBytes: number[] = [];
  let inTag = false;

  for (const ch of chars) {
    const cp = ch.codePointAt(0)!;
    if (cp === 0xE0001) { inTag = true; continue; }
    if (cp === 0xE007F) { inTag = false; continue; }
    if (inTag && cp >= TAG_OFFSET + 0x20 && cp <= TAG_OFFSET + 0x7E) {
      tagBytes.push(cp - TAG_OFFSET);
    } else if (inTag && cp > TAG_OFFSET && cp < TAG_OFFSET + 0x80) {
      tagBytes.push(cp - TAG_OFFSET);
    }
  }

  if (tagBytes.length === 0) return null;

  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(tagBytes));
  } catch {
    return null;
  }
}

export function stegoHide(coverText: string, secret: string, technique: StegoTechnique): StegoResult {
  switch (technique) {
    case 'zero-width': return hideZeroWidth(coverText, secret);
    case 'variation-selectors': return hideVariationSelectors(coverText, secret);
    case 'tag-characters': return hideTagCharacters(coverText, secret);
  }
}

export function stegoReveal(text: string): { technique: StegoTechnique; message: string } | null {
  const zw = revealZeroWidth(text);
  if (zw) return { technique: 'zero-width', message: zw };

  const vs = revealVariationSelectors(text);
  if (vs) return { technique: 'variation-selectors', message: vs };

  const tag = revealTagCharacters(text);
  if (tag) return { technique: 'tag-characters', message: tag };

  return null;
}

export function getHiddenPositions(text: string): { index: number; type: string }[] {
  const chars = Array.from(text);
  const positions: { index: number; type: string }[] = [];

  for (let i = 0; i < chars.length; i++) {
    const cp = chars[i].codePointAt(0)!;
    if (cp === 0x200B || cp === 0x200C || cp === 0x200D) {
      positions.push({ index: i, type: 'zero-width' });
    } else if (cp >= 0xFE00 && cp <= 0xFE0F) {
      positions.push({ index: i, type: 'variation-selector' });
    } else if (cp >= 0xE0000 && cp <= 0xE007F) {
      positions.push({ index: i, type: 'tag-character' });
    }
  }

  return positions;
}
