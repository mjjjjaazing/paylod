'use client';

import { useState, useCallback, useRef } from 'react';
import { Fingerprint, Download, Copy, Check, Loader2 } from 'lucide-react';
import type { FingerprintData } from '@/types/workshop';
import { generateFingerprint } from '@/lib/fingerprint';

export function FingerprintCardTab() {
  const [inputText, setInputText] = useState('');
  const [fingerprint, setFingerprint] = useState<FingerprintData | null>(null);
  const [generating, setGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const handleGenerate = useCallback(async () => {
    if (!inputText.trim()) return;
    setGenerating(true);
    try {
      const fp = await generateFingerprint(inputText);
      setFingerprint(fp);
    } finally {
      setGenerating(false);
    }
  }, [inputText]);

  const handleExportPng = useCallback(async () => {
    if (!cardRef.current) return;
    setExporting(true);
    try {
      const { toPng } = await import('html-to-image');
      const dataUrl = await toPng(cardRef.current, {
        backgroundColor: '#0A0A0F',
        pixelRatio: 2,
      });
      const link = document.createElement('a');
      link.download = `payload-fingerprint-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
    } catch {
      /* export failed */
    } finally {
      setExporting(false);
    }
  }, []);

  const handleCopyJson = useCallback(async () => {
    if (!fingerprint) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(fingerprint, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard not available */ }
  }, [fingerprint]);

  return (
    <div className="space-y-8">
      {/* Input */}
      <div className="rounded-xl border border-surface-light/50 bg-surface/40 p-1">
        <textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Enter text to fingerprint..."
          maxLength={50000}
          className="w-full h-28 px-5 py-4 rounded-lg bg-transparent
                     text-sm font-mono text-zinc-200 placeholder:text-zinc-600
                     focus:outline-none resize-y"
        />
      </div>

      <button
        onClick={handleGenerate}
        disabled={!inputText.trim() || generating}
        className="flex items-center gap-2 px-6 py-2.5 rounded-full font-semibold text-sm
                   bg-accent/20 text-accent border border-accent/40
                   hover:bg-accent/30 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
      >
        {generating ? <Loader2 size={16} className="animate-spin" /> : <Fingerprint size={16} />}
        {generating ? 'Generating...' : 'Generate Fingerprint'}
      </button>

      {/* The Card */}
      {fingerprint && (
        <>
          <div
            ref={cardRef}
            className="rounded-xl border-2 border-accent/40 bg-surface shadow-[0_0_20px_rgba(0,240,255,0.08)] overflow-hidden"
          >
            {/* Header */}
            <div className="px-6 pt-6 pb-4">
              <h3 className="text-xs font-bold text-accent uppercase tracking-[0.2em]">Payload Fingerprint</h3>
            </div>

            {/* SHA-256 */}
            <div className="px-6 pb-4">
              <label className="text-[10px] text-zinc-500 font-mono uppercase">SHA-256</label>
              <p className="mt-1 text-xs font-mono text-zinc-300 break-all leading-relaxed">{fingerprint.sha256}</p>
            </div>

            {/* Metrics row */}
            <div className="px-6 pb-4 grid grid-cols-3 gap-4">
              <div>
                <div className="text-lg font-bold font-mono text-zinc-200">{fingerprint.byteLength}</div>
                <div className="text-[10px] text-zinc-500">Bytes</div>
              </div>
              <div>
                <div className="text-lg font-bold font-mono text-zinc-200">{fingerprint.charCount}</div>
                <div className="text-[10px] text-zinc-500">Characters</div>
              </div>
              <div>
                <div className="text-lg font-bold font-mono text-zinc-200">{fingerprint.entropy.toFixed(2)}</div>
                <div className="text-[10px] text-zinc-500">Entropy</div>
              </div>
            </div>

            {/* Unicode Block Distribution */}
            <div className="px-6 pb-4">
              <label className="text-[10px] text-zinc-500 font-mono uppercase mb-2 block">Unicode Block Distribution</label>
              <div className="flex h-4 rounded-full overflow-hidden border border-surface-light/30">
                {fingerprint.unicodeBlocks.map((b, i) => (
                  <div
                    key={i}
                    style={{ width: `${b.percent}%`, backgroundColor: b.color }}
                    className="h-full transition-all"
                    title={`${b.block}: ${b.percent}%`}
                  />
                ))}
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2">
                {fingerprint.unicodeBlocks.map((b, i) => (
                  <span key={i} className="flex items-center gap-1 text-[10px] font-mono text-zinc-500">
                    <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: b.color }} />
                    {b.block} ({b.percent}%)
                  </span>
                ))}
              </div>
            </div>

            {/* Character Class Breakdown */}
            <div className="px-6 pb-4">
              <label className="text-[10px] text-zinc-500 font-mono uppercase mb-2 block">Character Classes</label>
              <div className="flex flex-wrap gap-2">
                {fingerprint.charClasses.map((c, i) => (
                  <span key={i} className="text-[11px] px-2.5 py-1 rounded-full bg-surface-light/40 text-zinc-300 font-mono border border-surface-light/50">
                    {c.className} <span className="text-zinc-500">{c.percent}%</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Structural Signature */}
            <div className="px-6 pb-4">
              <label className="text-[10px] text-zinc-500 font-mono uppercase">Structural Signature</label>
              <p className="mt-1 text-sm font-mono font-bold text-accent">{fingerprint.structuralSignature}</p>
            </div>

            {/* Footer */}
            <div className="px-6 py-3 border-t border-surface-light/20">
              <p className="text-[10px] font-mono text-zinc-600">{fingerprint.timestamp}</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={handleExportPng}
              disabled={exporting}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm
                         text-zinc-300 border border-surface-light/50
                         hover:text-zinc-100 hover:bg-surface-light/30
                         disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              {exporting ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
              {exporting ? 'Exporting...' : 'Export PNG'}
            </button>
            <button
              onClick={handleCopyJson}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm
                         text-zinc-300 border border-surface-light/50
                         hover:text-zinc-100 hover:bg-surface-light/30 transition-all"
            >
              {copied ? <><Check size={14} className="text-green-400" /> Copied</> : <><Copy size={14} /> Copy JSON</>}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
