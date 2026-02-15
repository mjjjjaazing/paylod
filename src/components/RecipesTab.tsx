'use client';

import { useState, useCallback } from 'react';
import { Play, Copy, Check, ChevronRight } from 'lucide-react';
import type { Recipe } from '@/types/workshop';
import { recipes, getTransformById } from '@/lib/transforms';

const DIFFICULTY_STYLES = {
  easy: 'bg-green-500/10 text-green-400 border-green-500/30',
  medium: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30',
  hard: 'bg-red-500/10 text-red-400 border-red-500/30',
};

interface StepResult {
  transformName: string;
  output: string;
}

export function RecipesTab() {
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [inputText, setInputText] = useState('');
  const [stepResults, setStepResults] = useState<StepResult[]>([]);
  const [copied, setCopied] = useState(false);

  const handleSelectRecipe = useCallback((recipe: Recipe) => {
    setSelectedRecipe(recipe);
    setInputText(recipe.sampleInput);
    setStepResults([]);
  }, []);

  const handleExecute = useCallback(() => {
    if (!selectedRecipe || !inputText.trim()) return;

    const results: StepResult[] = [];
    let current = inputText;
    for (const stepId of selectedRecipe.steps) {
      const transform = getTransformById(stepId);
      if (!transform) continue;
      current = transform.encode(current);
      results.push({ transformName: transform.name, output: current });
    }
    setStepResults(results);
  }, [selectedRecipe, inputText]);

  const finalOutput = stepResults.length > 0 ? stepResults[stepResults.length - 1].output : '';

  const handleCopy = useCallback(async () => {
    if (!finalOutput) return;
    try {
      await navigator.clipboard.writeText(finalOutput);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard not available */ }
  }, [finalOutput]);

  return (
    <div className="space-y-8">
      {/* Recipe list */}
      <div className="grid gap-3 sm:grid-cols-2">
        {recipes.map(recipe => (
          <button
            key={recipe.id}
            onClick={() => handleSelectRecipe(recipe)}
            className={`w-full text-left p-5 rounded-xl border transition-all
              ${selectedRecipe?.id === recipe.id
                ? 'bg-accent/10 border-accent/30'
                : 'bg-surface/50 border-surface-light/50 hover:border-zinc-600'}`}
          >
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-sm font-semibold text-zinc-200">{recipe.name}</h3>
              <span className={`shrink-0 text-[10px] px-2 py-0.5 rounded-full border font-mono ${DIFFICULTY_STYLES[recipe.difficulty]}`}>
                {recipe.difficulty}
              </span>
            </div>
            <p className="mt-1.5 text-xs text-zinc-500 line-clamp-2">{recipe.description}</p>
            <div className="mt-3 flex items-center gap-1.5 flex-wrap">
              {recipe.steps.map((stepId, i) => {
                const t = getTransformById(stepId);
                return (
                  <span key={i} className="flex items-center gap-1">
                    {i > 0 && <ChevronRight size={10} className="text-zinc-600" />}
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-surface-light/50 text-zinc-400 font-mono">
                      {t?.name ?? stepId}
                    </span>
                  </span>
                );
              })}
            </div>
          </button>
        ))}
      </div>

      {/* Execution area */}
      {selectedRecipe && (
        <>
          <div className="rounded-xl border border-surface-light/50 bg-surface/40 p-1">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Enter text or use the sample..."
              maxLength={50000}
              className="w-full h-24 px-5 py-4 rounded-lg bg-transparent
                         text-sm font-mono text-zinc-200 placeholder:text-zinc-600
                         focus:outline-none resize-y"
            />
          </div>

          <button
            onClick={handleExecute}
            disabled={!inputText.trim()}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full font-semibold text-sm
                       bg-accent/20 text-accent border border-accent/40
                       hover:bg-accent/30 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <Play size={14} />
            Execute Recipe
          </button>
        </>
      )}

      {/* Step-by-step results */}
      {stepResults.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-zinc-300">Step-by-Step Progression</h3>

          {/* Initial input */}
          <div className="rounded-xl border border-surface-light/30 bg-surface/30 p-4">
            <div className="text-xs text-zinc-500 mb-1.5 font-mono">Input</div>
            <pre className="text-xs font-mono text-zinc-400 whitespace-pre-wrap break-all">{inputText}</pre>
          </div>

          {stepResults.map((step, i) => (
            <div key={i} className="space-y-1">
              <div className="flex items-center gap-2 px-2">
                <div className="w-4 h-px bg-surface-light" />
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-accent/10 text-accent font-mono">
                  {step.transformName}
                </span>
                <div className="flex-1 h-px bg-surface-light" />
              </div>
              <div className={`rounded-xl border p-4 ${
                i === stepResults.length - 1
                  ? 'border-accent/30 bg-accent/5'
                  : 'border-surface-light/30 bg-surface/30'
              }`}>
                <pre className="text-xs font-mono text-zinc-300 whitespace-pre-wrap break-all max-h-[80px] overflow-auto">
                  {step.output}
                </pre>
              </div>
            </div>
          ))}

          {/* Copy final */}
          <div className="flex gap-2 pt-2">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs
                         text-zinc-400 border border-surface-light/50
                         hover:text-zinc-200 hover:bg-surface-light/40 transition-all"
            >
              {copied ? <><Check size={12} className="text-green-400" /> Copied</> : <><Copy size={12} /> Copy Final</>}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
