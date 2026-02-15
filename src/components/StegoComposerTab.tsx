'use client';

import { useState, useCallback } from 'react';
import { EyeOff, Eye, Copy, Check } from 'lucide-react';
import type { StegoTechnique, StegoResult } from '@/types/workshop';
import { stegoHide, stegoReveal, getHiddenPositions } from '@/lib/stego';

const TECHNIQUES: { id: StegoTechnique; label: string; description: string }[] = [
  { id: 'zero-width', label: 'Zero-Width', description: 'ZWSP/ZWNJ binary encoding with ZWJ byte separators' },
  { id: 'variation-selectors', label: 'Variation Selectors', description: 'VS1-VS16 nibble encoding (4 bits each)' },
  { id: 'tag-characters', label: 'Tag Characters', description: 'U+E0001-E007F block, one byte per character' },
];

export function StegoComposerTab() {
  const [mode, setMode] = useState<'hide' | 'reveal'>('hide');
  const [technique, setTechnique] = useState<StegoTechnique>('zero-width');
  const [coverText, setCoverText] = useState('');
  const [secretMessage, setSecretMessage] = useState('');
  const [suspiciousText, setSuspiciousText] = useState('');
  const [result, setResult] = useState<StegoResult | null>(null);
  const [revealResult, setRevealResult] = useState<{ technique: StegoTechnique; message: string } | null>(null);
  const [revealAttempted, setRevealAttempted] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleEmbed = useCallback(() => {
    if (!coverText.trim() || !secretMessage.trim()) return;
    const r = stegoHide(coverText, secretMessage, technique);
    setResult(r);
  }, [coverText, secretMessage, technique]);

  const handleReveal = useCallback(() => {
    if (!suspiciousText.trim()) return;
    setRevealAttempted(true);
    const r = stegoReveal(suspiciousText);
    setRevealResult(r);
  }, [suspiciousText]);

  const handleCopy = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard not available */ }
  }, []);

  const hiddenPositions = result ? getHiddenPositions(result.text) : [];

  const renderStegoText = (text: string) => {
    const positions = getHiddenPositions(text);
    const posSet = new Set(positions.map(p => p.index));
    const chars = Array.from(text);

    return (
      <span>
        {chars.map((ch, i) => {
          if (posSet.has(i)) {
            return (
              <span
                key={i}
                className="bg-accent-secondary/20 text-red-400 border-b border-red-400/40"
                title={`Hidden: U+${ch.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}`}
              >
                {'\u00B7'}
              </span>
            );
          }
          return <span key={i}>{ch}</span>;
        })}
      </span>
    );
  };

  return (
    <div className="space-y-8">
      {/* Mode toggle */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => { setMode('hide'); setRevealResult(null); setRevealAttempted(false); }}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all
            ${mode === 'hide'
              ? 'bg-accent/20 text-accent border border-accent/40'
              : 'bg-surface text-zinc-400 border border-surface-light/50 hover:text-zinc-200'}`}
        >
          <EyeOff size={14} /> Hide
        </button>
        <button
          onClick={() => { setMode('reveal'); setResult(null); }}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all
            ${mode === 'reveal'
              ? 'bg-accent-secondary/20 text-red-400 border border-accent-secondary/40'
              : 'bg-surface text-zinc-400 border border-surface-light/50 hover:text-zinc-200'}`}
        >
          <Eye size={14} /> Reveal
        </button>
      </div>

      {/* Technique selector (hide mode only) */}
      {mode === 'hide' && (
        <div className="space-y-2">
          <label className="text-xs text-zinc-500 font-mono">Technique</label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {TECHNIQUES.map(t => (
              <button
                key={t.id}
                onClick={() => setTechnique(t.id)}
                className={`text-left p-4 rounded-xl border transition-all
                  ${technique === t.id
                    ? 'bg-accent/10 border-accent/30'
                    : 'bg-surface/50 border-surface-light/50 hover:border-zinc-600'}`}
              >
                <div className="text-sm font-semibold text-zinc-200">{t.label}</div>
                <p className="mt-1 text-[11px] text-zinc-500 leading-relaxed">{t.description}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Hide mode inputs */}
      {mode === 'hide' && (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs text-zinc-500 font-mono">Cover Text</label>
            <div className="rounded-xl border border-surface-light/50 bg-surface/40 p-1">
              <textarea
                value={coverText}
                onChange={(e) => setCoverText(e.target.value)}
                placeholder="Enter innocent-looking cover text..."
                maxLength={50000}
                className="w-full h-24 px-5 py-4 rounded-lg bg-transparent
                           text-sm font-mono text-zinc-200 placeholder:text-zinc-600
                           focus:outline-none resize-y"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-zinc-500 font-mono">Secret Message</label>
            <div className="rounded-xl border border-surface-light/50 bg-surface/40 p-1">
              <textarea
                value={secretMessage}
                onChange={(e) => setSecretMessage(e.target.value)}
                placeholder="Enter secret message to hide..."
                maxLength={10000}
                className="w-full h-20 px-5 py-4 rounded-lg bg-transparent
                           text-sm font-mono text-zinc-200 placeholder:text-zinc-600
                           focus:outline-none resize-y"
              />
            </div>
          </div>
          <button
            onClick={handleEmbed}
            disabled={!coverText.trim() || !secretMessage.trim()}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full font-semibold text-sm
                       bg-accent/20 text-accent border border-accent/40
                       hover:bg-accent/30 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <EyeOff size={16} />
            Embed
          </button>
        </div>
      )}

      {/* Reveal mode input */}
      {mode === 'reveal' && (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs text-zinc-500 font-mono">Suspicious Text</label>
            <div className="rounded-xl border border-surface-light/50 bg-surface/40 p-1">
              <textarea
                value={suspiciousText}
                onChange={(e) => setSuspiciousText(e.target.value)}
                placeholder="Paste text that might contain hidden data..."
                maxLength={50000}
                className="w-full h-28 px-5 py-4 rounded-lg bg-transparent
                           text-sm font-mono text-zinc-200 placeholder:text-zinc-600
                           focus:outline-none resize-y"
              />
            </div>
          </div>
          <button
            onClick={handleReveal}
            disabled={!suspiciousText.trim()}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full font-semibold text-sm
                       bg-accent-secondary/20 text-red-400 border border-accent-secondary/40
                       hover:bg-accent-secondary/30 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <Eye size={16} />
            Reveal
          </button>
        </div>
      )}

      {/* Hide mode output */}
      {mode === 'hide' && result && (
        <div className="space-y-4">
          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-surface-light/50 bg-surface/40 p-4 text-center">
              <div className="text-xl font-bold font-mono text-zinc-200">{result.hiddenBits}</div>
              <div className="text-xs text-zinc-500 mt-1">Hidden Bits</div>
            </div>
            <div className="rounded-xl border border-surface-light/50 bg-surface/40 p-4 text-center">
              <div className="text-sm font-bold font-mono text-zinc-200 capitalize">{result.technique.replace('-', ' ')}</div>
              <div className="text-xs text-zinc-500 mt-1">Technique</div>
            </div>
            <div className="rounded-xl border border-surface-light/50 bg-surface/40 p-4 text-center">
              <div className="text-xl font-bold font-mono text-zinc-200">{result.stegoLength - result.originalLength}</div>
              <div className="text-xs text-zinc-500 mt-1">Hidden Chars Added</div>
            </div>
          </div>

          {/* Stego output */}
          <div className="rounded-xl border border-surface-light/50 bg-surface/40 overflow-hidden">
            <div className="px-4 py-3 border-b border-surface-light/30 flex items-center justify-between">
              <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Stego Output</h4>
              <button
                onClick={() => handleCopy(result.text)}
                className="flex items-center gap-1.5 px-3 py-1 rounded text-xs text-zinc-400 hover:text-zinc-200 transition-all"
              >
                {copied ? <><Check size={11} className="text-green-400" /> Copied</> : <><Copy size={11} /> Copy</>}
              </button>
            </div>
            <div className="p-5">
              <pre className="whitespace-pre-wrap break-all text-sm font-mono text-zinc-200 leading-relaxed">
                {result.text}
              </pre>
            </div>
          </div>

          {/* Byte-level visualization */}
          {hiddenPositions.length > 0 && (
            <div className="rounded-xl border border-surface-light/50 bg-surface/40 overflow-hidden">
              <div className="px-4 py-3 border-b border-surface-light/30">
                <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                  Hidden Character Visualization ({hiddenPositions.length} hidden chars)
                </h4>
              </div>
              <div className="p-5">
                <div className="font-mono text-sm leading-relaxed">{renderStegoText(result.text)}</div>
              </div>
              <div className="px-5 pb-4 flex items-center gap-4 text-[10px] text-zinc-500">
                <span className="flex items-center gap-1">
                  <span className="inline-block w-3 h-3 rounded bg-accent-secondary/20 border border-red-400/40" />
                  Hidden character
                </span>
                <span>Normal text is shown as-is</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Reveal mode output */}
      {mode === 'reveal' && revealAttempted && (
        <div>
          {revealResult ? (
            <div className="rounded-xl border-2 border-green-500/30 bg-green-500/5 p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Eye size={16} className="text-green-400" />
                <span className="text-sm font-semibold text-green-400">Hidden Data Found!</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-green-500/10 text-green-400 border border-green-500/30 font-mono capitalize">
                  {revealResult.technique.replace('-', ' ')}
                </span>
              </div>
              <pre className="whitespace-pre-wrap break-all text-sm font-mono text-zinc-200 leading-relaxed bg-surface/60 rounded-lg p-4">
                {revealResult.message}
              </pre>
              <button
                onClick={() => handleCopy(revealResult.message)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-zinc-400 hover:text-zinc-200 hover:bg-surface-light/40 transition-all"
              >
                {copied ? <><Check size={12} className="text-green-400" /> Copied</> : <><Copy size={12} /> Copy Message</>}
              </button>
            </div>
          ) : (
            <div className="rounded-xl border border-zinc-700/50 bg-surface/40 p-5 text-center">
              <p className="text-sm text-zinc-500">No hidden data detected in the provided text.</p>
              <p className="text-xs text-zinc-600 mt-1">Tried: zero-width, variation selectors, and tag characters</p>
            </div>
          )}

          {/* Visualization of suspicious text */}
          {suspiciousText && getHiddenPositions(suspiciousText).length > 0 && (
            <div className="mt-4 rounded-xl border border-surface-light/50 bg-surface/40 overflow-hidden">
              <div className="px-4 py-3 border-b border-surface-light/30">
                <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                  Hidden Characters Found ({getHiddenPositions(suspiciousText).length})
                </h4>
              </div>
              <div className="p-5">
                <div className="font-mono text-sm leading-relaxed">{renderStegoText(suspiciousText)}</div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
