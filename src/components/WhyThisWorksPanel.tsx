'use client';

import { useState } from 'react';
import { ChevronDown, Shield, BookOpen, AlertTriangle } from 'lucide-react';
import type { WhyThisWorks } from '@/types/workshop';

interface WhyThisWorksPanelProps {
  data: WhyThisWorks;
  transformName: string;
}

const SEVERITY_STYLES: Record<string, string> = {
  CRITICAL: 'bg-red-500/10 text-red-400 border-red-500/30',
  HIGH: 'bg-orange-500/10 text-orange-400 border-orange-500/30',
  MEDIUM: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30',
  LOW: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/30',
};

export function WhyThisWorksPanel({ data, transformName }: WhyThisWorksPanelProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-l-[3px] border-accent/50 rounded-r-lg bg-surface/50 overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-surface-light/20 transition-colors"
      >
        <div className="flex items-center gap-2">
          <BookOpen size={14} className="text-accent" />
          <span className="text-sm font-semibold text-zinc-200">
            Why &ldquo;{transformName}&rdquo; Works
          </span>
        </div>
        <ChevronDown
          size={16}
          className={`text-zinc-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div className="px-4 pb-4 space-y-4">
          {/* Explanation */}
          <div>
            <h5 className="text-xs font-semibold text-accent uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <AlertTriangle size={12} />
              Why This Works
            </h5>
            <div className="text-sm text-zinc-400 leading-relaxed space-y-2">
              {data.explanation.split('\n\n').map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>

          {/* Defense */}
          <div>
            <h5 className="text-xs font-semibold text-neon-green uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Shield size={12} />
              Defense
            </h5>
            <p className="text-sm text-zinc-400 leading-relaxed">{data.defense}</p>
          </div>

          {/* Framework Mapping */}
          <div>
            <h5 className="text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2">
              Framework Mapping
            </h5>
            <div className="flex flex-wrap gap-2">
              {data.frameworks.owaspLLM && (
                <span className="text-[11px] px-2 py-1 rounded border border-surface-light bg-surface-light/30 text-zinc-400 font-mono">
                  OWASP: {data.frameworks.owaspLLM}
                </span>
              )}
              {data.frameworks.mitreAtlas && (
                <span className="text-[11px] px-2 py-1 rounded border border-surface-light bg-surface-light/30 text-zinc-400 font-mono">
                  MITRE: {data.frameworks.mitreAtlas}
                </span>
              )}
              {data.frameworks.nistAiRmf && (
                <span className="text-[11px] px-2 py-1 rounded border border-surface-light bg-surface-light/30 text-zinc-400 font-mono">
                  NIST: {data.frameworks.nistAiRmf}
                </span>
              )}
              <span className={`text-[11px] px-2 py-1 rounded border font-mono font-semibold ${SEVERITY_STYLES[data.frameworks.severity]}`}>
                {data.frameworks.severity}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
