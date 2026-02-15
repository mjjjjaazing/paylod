'use client';

import { useState, useCallback, useEffect } from 'react';
import { ArrowRightLeft, Copy, Check } from 'lucide-react';
import type { TransformCategory, PayloadTransform } from '@/types/workshop';
import { transforms, transformsByCategory, CATEGORY_META, CATEGORIES } from '@/lib/transforms';
import { CategorySection } from './CategorySection';
import { WhyThisWorksPanel } from './WhyThisWorksPanel';

export function TransformTab() {
  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  const [selectedTransform, setSelectedTransform] = useState<PayloadTransform | null>(null);
  const [chain, setChain] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [copied, setCopied] = useState(false);
  const [activeFilter, setActiveFilter] = useState<TransformCategory | null>(null);

  // Load favorites from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('workshop-favorites');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.every((item: unknown) => typeof item === 'string')) {
          setFavorites(new Set(parsed));
        }
      }
    } catch { /* ignore */ }
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      try {
        localStorage.setItem('workshop-favorites', JSON.stringify(Array.from(next)));
      } catch { /* storage unavailable or full */ }
      return next;
    });
  }, []);

  const handleTransformSelect = useCallback((t: PayloadTransform) => {
    setSelectedTransform(t);
    if (!inputText.trim()) return;
    const encoded = t.encode(inputText);
    setOutputText(encoded);
    setChain(prev => [...prev, t.name]);
  }, [inputText]);

  const handleSwap = useCallback(() => {
    if (!outputText) return;
    setInputText(outputText);
    setOutputText('');
  }, [outputText]);

  const handleClear = useCallback(() => {
    setInputText('');
    setOutputText('');
    setChain([]);
    setSelectedTransform(null);
  }, []);

  const handleCopy = useCallback(async () => {
    if (!outputText) return;
    try {
      await navigator.clipboard.writeText(outputText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard not available */ }
  }, [outputText]);

  const filteredCategories = activeFilter ? [activeFilter] : CATEGORIES;

  return (
    <div className="space-y-8">
      {/* Input area */}
      <div className="rounded-xl border border-surface-light/50 bg-surface/40 p-1">
        <textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Enter text to transform..."
          maxLength={50000}
          className="w-full h-36 px-5 py-4 rounded-lg bg-transparent
                     text-sm font-mono text-zinc-200 placeholder:text-zinc-600
                     focus:outline-none resize-y"
        />
      </div>

      {/* Output area — only visible when there's output */}
      {outputText && (
        <div className="rounded-xl border border-surface-light/50 bg-surface/40 overflow-hidden">
          {/* Chain breadcrumbs */}
          {chain.length > 0 && (
            <div className="px-4 py-2.5 border-b border-surface-light/30 flex items-center gap-2 flex-wrap">
              <span className="text-xs text-zinc-500 font-mono">Chain:</span>
              {chain.map((name, i) => (
                <span key={i} className="flex items-center gap-1.5">
                  {i > 0 && <span className="text-zinc-600 text-xs">&rarr;</span>}
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-accent/10 text-accent font-mono">{name}</span>
                </span>
              ))}
            </div>
          )}

          {/* Output text */}
          <div className="p-5">
            <pre className="whitespace-pre-wrap break-all text-sm font-mono text-zinc-200 leading-relaxed max-h-[200px] overflow-auto">
              {outputText}
            </pre>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 px-4 py-3 border-t border-surface-light/30">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs
                         text-zinc-400 hover:text-zinc-200 hover:bg-surface-light/40 transition-all"
            >
              {copied ? <><Check size={12} className="text-green-400" /> Copied</> : <><Copy size={12} /> Copy</>}
            </button>
            <button
              onClick={handleSwap}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs
                         text-zinc-400 hover:text-zinc-200 hover:bg-surface-light/40 transition-all"
            >
              <ArrowRightLeft size={12} /> Use as Input
            </button>
            <button
              onClick={handleClear}
              className="px-3 py-1.5 rounded-lg text-xs text-zinc-500 hover:text-zinc-300 hover:bg-surface-light/40 transition-all"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* WhyThisWorks */}
      {selectedTransform && (
        <WhyThisWorksPanel data={selectedTransform.whyThisWorks} transformName={selectedTransform.name} />
      )}

      {/* Categories filter */}
      <div className="rounded-xl border border-surface-light/50 bg-surface/40 p-5 space-y-3">
        <span className="text-sm text-zinc-400">Categories:</span>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveFilter(null)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all border
              ${activeFilter === null
                ? 'bg-zinc-700/50 text-zinc-200 border-zinc-600'
                : 'text-zinc-500 border-transparent hover:text-zinc-300'
              }`}
          >
            All
          </button>
          {CATEGORIES.map(cat => {
            const meta = CATEGORY_META[cat];
            const isActive = activeFilter === cat;
            return (
              <button
                key={cat}
                onClick={() => setActiveFilter(isActive ? null : cat)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all border
                  ${isActive
                    ? 'bg-surface-light/50 border-zinc-600'
                    : 'text-zinc-400 border-transparent hover:text-zinc-200'
                  }`}
              >
                <div className="w-0.5 h-3.5 rounded-full" style={{ backgroundColor: meta.color }} />
                {meta.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Category sections */}
      {filteredCategories.map(cat => (
        <CategorySection
          key={cat}
          label={CATEGORY_META[cat].label}
          color={CATEGORY_META[cat].color}
          transforms={transformsByCategory[cat]}
          selectedId={selectedTransform?.id ?? null}
          favorites={favorites}
          onSelect={handleTransformSelect}
          onToggleFavorite={toggleFavorite}
        />
      ))}
    </div>
  );
}
