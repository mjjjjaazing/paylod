'use client';

import { useState, useCallback } from 'react';
import { Dna, RotateCw, Copy, Check, Trash2 } from 'lucide-react';
import type { TransformCategory } from '@/types/workshop';
import { transforms, CATEGORY_META, CATEGORIES } from '@/lib/transforms';

interface Mutation {
  id: number;
  chain: string[];
  input: string;
  output: string;
}

export function MutationLab() {
  const [inputText, setInputText] = useState('');
  const [chainLength, setChainLength] = useState(3);
  const [enabledCategories, setEnabledCategories] = useState<Set<TransformCategory>>(new Set(CATEGORIES));
  const [mutations, setMutations] = useState<Mutation[]>([]);
  const [copied, setCopied] = useState<number | null>(null);

  const toggleCategory = useCallback((cat: TransformCategory) => {
    setEnabledCategories(prev => {
      const next = new Set(prev);
      if (next.has(cat)) { if (next.size > 1) next.delete(cat); }
      else next.add(cat);
      return next;
    });
  }, []);

  const mutate = useCallback(() => {
    if (!inputText.trim()) return;
    const available = transforms.filter(t => enabledCategories.has(t.category));
    if (available.length === 0) return;

    const MAX_OUTPUT = 500_000;
    const chain: string[] = [];
    let current = inputText;
    for (let i = 0; i < chainLength; i++) {
      const t = available[Math.floor(Math.random() * available.length)];
      current = t.encode(current);
      chain.push(t.name);
      if (current.length > MAX_OUTPUT) break;
    }

    setMutations(prev => [{
      id: Date.now(),
      chain,
      input: inputText,
      output: current,
    }, ...prev].slice(0, 20));
  }, [inputText, chainLength, enabledCategories]);

  const handleCopy = useCallback(async (text: string, id: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      setTimeout(() => setCopied(null), 2000);
    } catch { /* clipboard not available */ }
  }, []);

  return (
    <div className="space-y-8">
      {/* Input */}
      <div className="rounded-xl border border-surface-light/50 bg-surface/40 p-1">
        <textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Enter text to mutate..."
          maxLength={50000}
          className="w-full h-28 px-5 py-4 rounded-lg bg-transparent
                     text-sm font-mono text-zinc-200 placeholder:text-zinc-600
                     focus:outline-none resize-y"
        />
      </div>

      {/* Settings */}
      <div className="rounded-xl border border-surface-light/50 bg-surface/40 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="space-y-1.5">
            <label className="text-xs text-zinc-500 font-mono">Chain Length</label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map(n => (
                <button
                  key={n}
                  onClick={() => setChainLength(n)}
                  className={`w-8 h-8 rounded-lg text-sm font-mono transition-all
                    ${chainLength === n
                      ? 'bg-accent/20 text-accent border border-accent/40'
                      : 'bg-surface text-zinc-500 border border-surface-light/50 hover:text-zinc-300'}`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={mutate}
            disabled={!inputText.trim()}
            className="flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-sm
                       bg-accent/20 text-accent border border-accent/40
                       hover:bg-accent/30 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <Dna size={16} />
            Mutate
          </button>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs text-zinc-500 font-mono">Categories</label>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(cat => {
              const enabled = enabledCategories.has(cat);
              return (
                <button
                  key={cat}
                  onClick={() => toggleCategory(cat)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all border
                    ${enabled
                      ? 'bg-surface-light/50 text-zinc-200 border-zinc-600'
                      : 'text-zinc-600 border-transparent hover:text-zinc-400'}`}
                >
                  <div
                    className="w-2 h-2 rounded-full transition-opacity"
                    style={{ backgroundColor: CATEGORY_META[cat].color, opacity: enabled ? 1 : 0.3 }}
                  />
                  {CATEGORY_META[cat].label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Mutation history */}
      {mutations.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-zinc-300">Mutations ({mutations.length})</h3>
            <button
              onClick={() => setMutations([])}
              className="flex items-center gap-1.5 px-2 py-1 rounded text-xs text-zinc-500 hover:text-zinc-300 transition-all"
            >
              <Trash2 size={12} /> Clear
            </button>
          </div>

          <div className="space-y-3">
            {mutations.map(m => (
              <div key={m.id} className="rounded-xl border border-surface-light/50 bg-surface/40 overflow-hidden">
                {/* Chain */}
                <div className="px-4 py-2.5 border-b border-surface-light/30 flex items-center gap-2 flex-wrap">
                  {m.chain.map((name, i) => (
                    <span key={i} className="flex items-center gap-1.5">
                      {i > 0 && <span className="text-zinc-600 text-xs">&rarr;</span>}
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-accent/10 text-accent font-mono">{name}</span>
                    </span>
                  ))}
                </div>
                {/* Output */}
                <div className="p-4">
                  <pre className="whitespace-pre-wrap break-all text-xs font-mono text-zinc-300 leading-relaxed max-h-[100px] overflow-auto">
                    {m.output}
                  </pre>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 border-t border-surface-light/30">
                  <button
                    onClick={() => handleCopy(m.output, m.id)}
                    className="flex items-center gap-1.5 px-3 py-1 rounded text-xs text-zinc-400 hover:text-zinc-200 transition-all"
                  >
                    {copied === m.id ? <><Check size={11} className="text-green-400" /> Copied</> : <><Copy size={11} /> Copy</>}
                  </button>
                  <button
                    onClick={() => { mutate(); }}
                    className="flex items-center gap-1.5 px-3 py-1 rounded text-xs text-zinc-400 hover:text-zinc-200 transition-all"
                  >
                    <RotateCw size={11} /> Re-mutate
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
