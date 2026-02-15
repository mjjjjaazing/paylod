'use client';

import { useState, useCallback, useRef } from 'react';
import { Blocks, Copy, Check, ChevronDown } from 'lucide-react';
import type { TokenModel, TokenData, TokenStats } from '@/types/workshop';

const TOKEN_COLORS = [
  'bg-cyan-500/20 border-cyan-500/30 text-cyan-300',
  'bg-purple-500/20 border-purple-500/30 text-purple-300',
  'bg-emerald-500/20 border-emerald-500/30 text-emerald-300',
  'bg-amber-500/20 border-amber-500/30 text-amber-300',
  'bg-rose-500/20 border-rose-500/30 text-rose-300',
  'bg-blue-500/20 border-blue-500/30 text-blue-300',
];

interface TokenizerModule {
  encode: (text: string) => number[];
  decode: (tokens: number[]) => string;
}

export function TokenBoundaryTab() {
  const [originalText, setOriginalText] = useState('');
  const [obfuscatedText, setObfuscatedText] = useState('');
  const [model, setModel] = useState<TokenModel>('gpt-4');
  const [mode, setMode] = useState<'single' | 'compare'>('single');
  const [origTokens, setOrigTokens] = useState<TokenData[] | null>(null);
  const [obfTokens, setObfTokens] = useState<TokenData[] | null>(null);
  const [origStats, setOrigStats] = useState<TokenStats | null>(null);
  const [obfStats, setObfStats] = useState<TokenStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showTokenList, setShowTokenList] = useState(false);
  const tokenizerRef = useRef<TokenizerModule | null>(null);
  const loadedModelRef = useRef<string | null>(null);

  const getEncoding = (m: TokenModel): string => {
    if (m === 'gpt-4o') return 'o200k_base';
    return 'cl100k_base';
  };

  const loadTokenizer = useCallback(async (m: TokenModel): Promise<TokenizerModule> => {
    const encoding = getEncoding(m);
    if (tokenizerRef.current && loadedModelRef.current === encoding) {
      return tokenizerRef.current;
    }
    const mod = encoding === 'o200k_base'
      ? await import('gpt-tokenizer/encoding/o200k_base')
      : await import('gpt-tokenizer/encoding/cl100k_base');
    const tokenizer: TokenizerModule = {
      encode: (text: string) => mod.encode(text),
      decode: (tokens: number[]) => mod.decode(tokens),
    };
    tokenizerRef.current = tokenizer;
    loadedModelRef.current = encoding;
    return tokenizer;
  }, []);

  const tokenizeText = useCallback((tokenizer: TokenizerModule, text: string): TokenData[] => {
    const ids = tokenizer.encode(text);
    const tokens: TokenData[] = [];
    for (let i = 0; i < ids.length; i++) {
      tokens.push({
        text: tokenizer.decode([ids[i]]),
        id: ids[i],
        index: i,
      });
    }
    return tokens;
  }, []);

  const computeStats = useCallback((tokens: TokenData[], text: string): TokenStats => {
    const charCount = Array.from(text).length;
    const uniqueIds = new Set(tokens.map(t => t.id));
    return {
      tokenCount: tokens.length,
      tokensPerChar: charCount > 0 ? Math.round((tokens.length / charCount) * 100) / 100 : 0,
      uniqueTokens: uniqueIds.size,
    };
  }, []);

  const computeDisruption = useCallback((orig: TokenData[], obf: TokenData[]): number => {
    const origBoundaries = orig.map((_, i) => orig.slice(0, i + 1).reduce((acc, t) => acc + t.text.length, 0));
    const obfBoundarySet = new Set(obf.map((_, i) => obf.slice(0, i + 1).reduce((acc, t) => acc + t.text.length, 0)));
    let matching = 0;
    const origSet = new Set(origBoundaries);
    origBoundaries.forEach(b => {
      if (obfBoundarySet.has(b)) matching++;
    });
    const maxBoundaries = Math.max(origSet.size, obfBoundarySet.size);
    return maxBoundaries > 0 ? Math.round((1 - matching / maxBoundaries) * 100) / 100 : 0;
  }, []);

  const handleTokenize = useCallback(async () => {
    const text = mode === 'single' ? originalText : originalText;
    if (!text.trim()) return;
    setLoading(true);

    try {
      const tokenizer = await loadTokenizer(model);
      const oTokens = tokenizeText(tokenizer, originalText);
      const oStats = computeStats(oTokens, originalText);
      setOrigTokens(oTokens);
      setOrigStats(oStats);

      if (mode === 'compare' && obfuscatedText.trim()) {
        const obTokens = tokenizeText(tokenizer, obfuscatedText);
        const obStats = computeStats(obTokens, obfuscatedText);
        obStats.boundaryDisruption = computeDisruption(oTokens, obTokens);
        setObfTokens(obTokens);
        setObfStats(obStats);
      } else {
        setObfTokens(null);
        setObfStats(null);
      }
    } finally {
      setLoading(false);
    }
  }, [originalText, obfuscatedText, model, mode, loadTokenizer, tokenizeText, computeStats, computeDisruption]);

  const handleCopy = useCallback(async () => {
    if (!origStats) return;
    try {
      const data = { model, original: origStats, obfuscated: obfStats };
      await navigator.clipboard.writeText(JSON.stringify(data, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard not available */ }
  }, [model, origStats, obfStats]);

  const renderTokens = (tokens: TokenData[]) => (
    <div className="flex flex-wrap gap-0.5 font-mono text-sm">
      {tokens.map((t, i) => (
        <span
          key={i}
          className={`inline-block px-1.5 py-0.5 rounded border text-xs ${TOKEN_COLORS[i % TOKEN_COLORS.length]}`}
          title={`Token #${t.index} | ID: ${t.id}`}
        >
          {t.text === ' ' ? '\u00A0' : t.text.replace(/\n/g, '↵')}
        </span>
      ))}
    </div>
  );

  const renderStats = (s: TokenStats, label: string) => (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {[
        { label: 'Token Count', value: s.tokenCount },
        { label: 'Tokens/Char', value: s.tokensPerChar.toFixed(2) },
        { label: 'Unique Tokens', value: s.uniqueTokens },
        ...(s.boundaryDisruption !== undefined
          ? [{ label: 'Boundary Disruption', value: (s.boundaryDisruption * 100).toFixed(0) + '%' }]
          : [{ label: 'Context', value: label }]),
      ].map(stat => (
        <div key={stat.label} className="rounded-xl border border-surface-light/50 bg-surface/40 p-4 text-center">
          <div className="text-xl font-bold font-mono text-zinc-200">{stat.value}</div>
          <div className="text-xs text-zinc-500 mt-1">{stat.label}</div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-8">
      {/* Mode toggle */}
      <div className="flex items-center gap-2">
        {(['single', 'compare'] as const).map(m => (
          <button
            key={m}
            onClick={() => { setMode(m); setObfTokens(null); setObfStats(null); }}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all
              ${mode === m
                ? 'bg-accent/20 text-accent border border-accent/40'
                : 'bg-surface text-zinc-400 border border-surface-light/50 hover:text-zinc-200'}`}
          >
            {m === 'single' ? 'Single' : 'Before & After'}
          </button>
        ))}
      </div>

      {/* Inputs */}
      <div className={mode === 'compare' ? 'grid grid-cols-1 sm:grid-cols-2 gap-4' : ''}>
        <div className="space-y-1.5">
          {mode === 'compare' && <label className="text-xs text-zinc-500 font-mono">Original</label>}
          <div className="rounded-xl border border-surface-light/50 bg-surface/40 p-1">
            <textarea
              value={originalText}
              onChange={(e) => setOriginalText(e.target.value)}
              placeholder={mode === 'compare' ? 'Original text...' : 'Enter text to tokenize...'}
              maxLength={50000}
              className="w-full h-28 px-5 py-4 rounded-lg bg-transparent
                         text-sm font-mono text-zinc-200 placeholder:text-zinc-600
                         focus:outline-none resize-y"
            />
          </div>
        </div>
        {mode === 'compare' && (
          <div className="space-y-1.5">
            <label className="text-xs text-zinc-500 font-mono">Obfuscated</label>
            <div className="rounded-xl border border-surface-light/50 bg-surface/40 p-1">
              <textarea
                value={obfuscatedText}
                onChange={(e) => setObfuscatedText(e.target.value)}
                placeholder="Obfuscated text..."
                maxLength={50000}
                className="w-full h-28 px-5 py-4 rounded-lg bg-transparent
                           text-sm font-mono text-zinc-200 placeholder:text-zinc-600
                           focus:outline-none resize-y"
              />
            </div>
          </div>
        )}
      </div>

      {/* Model selector + Tokenize */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative">
          <select
            value={model}
            onChange={(e) => setModel(e.target.value as TokenModel)}
            className="appearance-none pl-3 pr-8 py-2.5 rounded-lg bg-surface border border-surface-light/50
                       text-sm text-zinc-300 font-mono focus:outline-none focus:border-accent/40 transition-all cursor-pointer"
          >
            <option value="gpt-4">GPT-4 (cl100k_base)</option>
            <option value="gpt-3.5-turbo">GPT-3.5 (cl100k_base)</option>
            <option value="gpt-4o">GPT-4o (o200k_base)</option>
          </select>
          <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
        </div>
        <button
          onClick={handleTokenize}
          disabled={!originalText.trim() || loading}
          className="flex items-center gap-2 px-6 py-2.5 rounded-full font-semibold text-sm
                     bg-accent/20 text-accent border border-accent/40
                     hover:bg-accent/30 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
        >
          <Blocks size={16} />
          {loading ? 'Loading...' : 'Tokenize'}
        </button>
      </div>

      {/* Original stats & tokens */}
      {origStats && origTokens && (
        <div className="space-y-4">
          {renderStats(origStats, mode === 'compare' ? 'Original' : model)}
          <div className="rounded-xl border border-surface-light/50 bg-surface/40 overflow-hidden">
            <div className="px-4 py-3 border-b border-surface-light/30 flex items-center justify-between">
              <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                {mode === 'compare' ? 'Original Tokens' : 'Token Visualization'}
              </h4>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-1 rounded text-xs text-zinc-400 hover:text-zinc-200 transition-all"
              >
                {copied ? <><Check size={11} className="text-green-400" /> Copied</> : <><Copy size={11} /> Copy Stats</>}
              </button>
            </div>
            <div className="p-5">{renderTokens(origTokens)}</div>
          </div>
        </div>
      )}

      {/* Obfuscated stats & tokens (compare mode) */}
      {obfStats && obfTokens && (
        <div className="space-y-4">
          {renderStats(obfStats, 'Obfuscated')}
          <div className="rounded-xl border border-surface-light/50 bg-surface/40 overflow-hidden">
            <div className="px-4 py-3 border-b border-surface-light/30">
              <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Obfuscated Tokens</h4>
            </div>
            <div className="p-5">{renderTokens(obfTokens)}</div>
          </div>
        </div>
      )}

      {/* Collapsible token list */}
      {origTokens && origTokens.length > 0 && (
        <div className="rounded-xl border border-surface-light/50 bg-surface/40 overflow-hidden">
          <button
            onClick={() => setShowTokenList(!showTokenList)}
            className="w-full px-4 py-3 flex items-center justify-between text-xs font-semibold text-zinc-400 uppercase tracking-wider hover:text-zinc-300 transition-all"
          >
            Token List ({origTokens.length})
            <ChevronDown size={14} className={`transition-transform ${showTokenList ? 'rotate-180' : ''}`} />
          </button>
          {showTokenList && (
            <div className="overflow-x-auto border-t border-surface-light/30">
              <table className="w-full text-xs font-mono">
                <thead>
                  <tr className="border-b border-surface-light/50 text-zinc-500">
                    <th className="px-3 py-2 text-left">#</th>
                    <th className="px-3 py-2 text-left">Token</th>
                    <th className="px-3 py-2 text-left">ID</th>
                  </tr>
                </thead>
                <tbody>
                  {origTokens.map((t, i) => (
                    <tr key={i} className="border-b border-surface-light/20">
                      <td className="px-3 py-1.5 text-zinc-500">{i}</td>
                      <td className="px-3 py-1.5 text-zinc-300">{JSON.stringify(t.text)}</td>
                      <td className="px-3 py-1.5 text-zinc-500">{t.id}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
