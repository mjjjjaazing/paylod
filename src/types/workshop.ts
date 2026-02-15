export type TransformCategory =
  | 'encoding'
  | 'unicode'
  | 'script'
  | 'cipher'
  | 'case'
  | 'visual'
  | 'structural';

export interface FrameworkMapping {
  owaspLLM?: string;
  mitreAtlas?: string;
  nistAiRmf?: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface WhyThisWorks {
  explanation: string;
  defense: string;
  frameworks: FrameworkMapping;
}

export interface PayloadTransform {
  id: string;
  name: string;
  category: TransformCategory;
  description: string;
  preview: (input: string) => string;
  encode: (input: string) => string;
  decode?: (input: string) => string;
  whyThisWorks: WhyThisWorks;
}

export interface DetectedEncoding {
  transformId: string;
  name: string;
  confidence: 'high' | 'medium' | 'low';
  decoded: string;
}

export type TabId = 'transform' | 'decoder' | 'mutation' | 'tokenizer' | 'recipes' | 'entropy' | 'token-boundary' | 'fingerprint' | 'stego';

export interface EntropyCharData {
  char: string;
  codePoint: number;
  entropy: number;
  color: string;
}

export interface EntropyStats {
  overall: number;
  charCount: number;
  detectionRisk: 'low' | 'medium' | 'high' | 'extreme';
  closestBaseline: string;
  byClass: { className: string; entropy: number; charCount: number }[];
}

export type TokenModel = 'gpt-4' | 'gpt-3.5-turbo' | 'gpt-4o';

export interface TokenData {
  text: string;
  id: number;
  index: number;
}

export interface TokenStats {
  tokenCount: number;
  tokensPerChar: number;
  uniqueTokens: number;
  boundaryDisruption?: number;
}

export interface FingerprintData {
  sha256: string;
  byteLength: number;
  charCount: number;
  entropy: number;
  unicodeBlocks: { block: string; count: number; percent: number; color: string }[];
  charClasses: { className: string; percent: number }[];
  structuralSignature: string;
  timestamp: string;
}

export type StegoTechnique = 'zero-width' | 'variation-selectors' | 'tag-characters';

export interface StegoResult {
  text: string;
  technique: StegoTechnique;
  hiddenBits: number;
  originalLength: number;
  stegoLength: number;
}

export interface Recipe {
  id: string;
  name: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  steps: string[];
  sampleInput: string;
}

export interface CategoryMeta {
  label: string;
  description: string;
  color: string;
}
