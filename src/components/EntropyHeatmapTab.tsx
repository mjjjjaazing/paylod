'use client';

import { useState, useCallback } from 'react';
import { Flame, Copy, Check } from 'lucide-react';
import type { EntropyCharData, EntropyStats } from '@/types/workshop';
import { slidingWindowEntropy, computeEntropyStats, BASELINES } from '@/lib/entropy';

const RISK_STYLES = {
  low: 'bg-green-500/10 text-green-400 border border-green-500/30',
  medium: 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/30',
  high: 'bg-orange-500/10 text-orange-400 border border-orange-500/30',
  extreme: 'bg-red-500/10 text-red-400 border border-red-500/30',
};

export function EntropyHeatmapTab() {
  const [inputText, setInputText] = useState('');
  const [windowSize, setWindowSize] = useState(5);
  const [charData, setCharData] = useState<EntropyCharData[] | null>(null);
  const [stats, setStats] = useState<EntropyStats | null>(null);
  const [hoveredChar, setHoveredChar] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const handleAnalyze = useCallback(() => {
    if (!inputText.trim()) return;
    setCharData(slidingWindowEntropy(inputText, windowSize));
    setStats(computeEntropyStats(inputText));
  }, [inputText, windowSize]);

  const handleCopy = useCallback(async () => {
    if (!stats) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(stats, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard not available */ }
  }, [stats]);

  return (
    <div className="space-y-8">
      {/* Input */}
      <div className="rounded-xl border border-surface-light/50 bg-surface/40 p-1">
        <textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Enter text to analyze entropy..."
          maxLength={50000}
          className="w-full h-28 px-5 py-4 rounded-lg bg-transparent
                     text-sm font-mono text-zinc-200 placeholder:text-zinc-600
                     focus:outline-none resize-y"
        />
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="space-y-1.5">
          <label className="text-xs text-zinc-500 font-mono">Window Size</label>
          <div className="flex items-center gap-2">
            {[1, 3, 5, 8].map(n => (
              <button
                key={n}
                onClick={() => setWindowSize(n)}
                className={`w-8 h-8 rounded-lg text-sm font-mono transition-all
                  ${windowSize === n
                    ? 'bg-accent/20 text-accent border border-accent/40'
                    : 'bg-surface text-zinc-500 border border-surface-light/50 hover:text-zinc-300'}`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleAnalyze}
          disabled={!inputText.trim()}
          className="flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-sm
                     bg-accent/20 text-accent border border-accent/40
                     hover:bg-accent/30 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
        >
          <Flame size={16} />
          Analyze
        </button>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl border border-surface-light/50 bg-surface/40 p-4 text-center">
            <div className="text-2xl font-bold font-mono text-zinc-200">{stats.overall.toFixed(2)}</div>
            <div className="text-xs text-zinc-500 mt-1">Overall Entropy</div>
          </div>
          <div className="rounded-xl border border-surface-light/50 bg-surface/40 p-4 text-center">
            <div className="flex justify-center">
              <span className={`text-sm px-3 py-1 rounded-full font-mono ${RISK_STYLES[stats.detectionRisk]}`}>
                {stats.detectionRisk}
              </span>
            </div>
            <div className="text-xs text-zinc-500 mt-2">Detection Risk</div>
          </div>
          <div className="rounded-xl border border-surface-light/50 bg-surface/40 p-4 text-center">
            <div className="text-lg font-bold font-mono text-zinc-200 truncate">{stats.closestBaseline}</div>
            <div className="text-xs text-zinc-500 mt-1">Closest Baseline</div>
          </div>
          <div className="rounded-xl border border-surface-light/50 bg-surface/40 p-4 text-center">
            <div className="text-2xl font-bold font-mono text-zinc-200">{stats.charCount}</div>
            <div className="text-xs text-zinc-500 mt-1">Characters</div>
          </div>
        </div>
      )}

      {/* Baseline comparison bar */}
      {stats && (
        <div className="rounded-xl border border-surface-light/50 bg-surface/40 p-5">
          <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-4">Entropy Baseline Comparison</h4>
          <div className="relative h-8 bg-surface rounded-full overflow-hidden border border-surface-light/30">
            <div className="absolute inset-0 flex">
              <div className="flex-1 bg-gradient-to-r from-blue-900/30 via-green-900/30 via-yellow-900/30 via-orange-900/30 to-red-900/30" />
            </div>
            {/* Baseline markers */}
            {BASELINES.map(b => (
              <div
                key={b.name}
                className="absolute top-0 h-full flex flex-col items-center"
                style={{ left: `${(b.entropy / 8) * 100}%` }}
              >
                <div className="w-px h-full bg-zinc-600/50" />
              </div>
            ))}
            {/* Current entropy needle */}
            <div
              className="absolute top-0 h-full w-0.5 bg-accent shadow-[0_0_8px_rgba(0,240,255,0.6)] z-10"
              style={{ left: `${Math.min((stats.overall / 8) * 100, 100)}%` }}
            />
          </div>
          <div className="flex justify-between mt-2 text-[10px] font-mono text-zinc-600">
            <span>0 bits</span>
            {BASELINES.filter(b => b.entropy > 0).map(b => (
              <span key={b.name} style={{ position: 'absolute', left: `${(b.entropy / 8) * 100}%`, transform: 'translateX(-50%)' }} className="hidden sm:inline">
                {b.name}
              </span>
            ))}
            <span>8 bits</span>
          </div>
          <div className="flex flex-wrap gap-3 mt-3">
            {BASELINES.filter(b => b.entropy > 0).map(b => (
              <span key={b.name} className="text-[10px] font-mono text-zinc-500">
                <span className="text-zinc-400">{b.entropy.toFixed(1)}</span> {b.name}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Heatmap visualization */}
      {charData && charData.length > 0 && (
        <div className="rounded-xl border border-surface-light/50 bg-surface/40 overflow-hidden">
          <div className="px-4 py-3 border-b border-surface-light/30 flex items-center justify-between">
            <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Character Entropy Heatmap</h4>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1 rounded text-xs text-zinc-400 hover:text-zinc-200 transition-all"
            >
              {copied ? <><Check size={11} className="text-green-400" /> Copied</> : <><Copy size={11} /> Copy Stats</>}
            </button>
          </div>
          <div className="p-5">
            <div className="font-mono text-sm leading-relaxed flex flex-wrap">
              {charData.map((d, i) => (
                <span
                  key={i}
                  className="relative cursor-default transition-transform hover:scale-125"
                  style={{ backgroundColor: d.color, borderRadius: '2px', padding: '1px 0' }}
                  onMouseEnter={() => setHoveredChar(i)}
                  onMouseLeave={() => setHoveredChar(null)}
                >
                  {d.char === ' ' ? '\u00A0' : d.char === '\n' ? '\u21B5\n' : d.char}
                  {hoveredChar === i && (
                    <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 rounded bg-zinc-900 border border-surface-light/50 text-[10px] text-zinc-300 whitespace-nowrap z-20 font-mono pointer-events-none">
                      U+{d.codePoint.toString(16).toUpperCase().padStart(4, '0')} | {d.entropy.toFixed(2)} bits
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>
          {/* Gradient legend */}
          <div className="px-5 pb-4 flex items-center gap-2">
            <span className="text-[10px] text-zinc-500">Low</span>
            <div className="flex-1 h-2 rounded-full bg-gradient-to-r from-blue-500/60 via-green-500/60 via-yellow-500/60 via-orange-500/60 to-red-500/60" />
            <span className="text-[10px] text-zinc-500">High</span>
          </div>
        </div>
      )}

      {/* Per-class breakdown */}
      {stats && stats.byClass.length > 0 && (
        <div className="rounded-xl border border-surface-light/50 bg-surface/40 overflow-hidden">
          <div className="px-4 py-3 border-b border-surface-light/30">
            <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Entropy by Character Class</h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs font-mono">
              <thead>
                <tr className="border-b border-surface-light/50 text-zinc-500">
                  <th className="px-4 py-2.5 text-left">Class</th>
                  <th className="px-4 py-2.5 text-left">Count</th>
                  <th className="px-4 py-2.5 text-left">Entropy</th>
                </tr>
              </thead>
              <tbody>
                {stats.byClass.map(cls => (
                  <tr key={cls.className} className="border-b border-surface-light/20">
                    <td className="px-4 py-2 text-zinc-300">{cls.className}</td>
                    <td className="px-4 py-2 text-zinc-400">{cls.charCount}</td>
                    <td className="px-4 py-2 text-zinc-400">{cls.entropy.toFixed(2)} bits</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
