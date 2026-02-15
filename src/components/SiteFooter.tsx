'use client';

import { Github, Globe, Mail } from 'lucide-react';
import { PaylodLogo } from './PaylodLogo';

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-surface-light/30">
      <div className="max-w-5xl mx-auto px-6 py-10">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          {/* Logo + tagline */}
          <div className="space-y-3">
            <PaylodLogo size="small" />
            <p className="text-xs text-zinc-600 max-w-xs leading-relaxed">
              The definitive interactive browser-based LLM adversarial research toolkit. 100% client-side. No data leaves your browser.
            </p>
          </div>

          {/* Creator info */}
          <div className="space-y-3">
            <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-mono">Created by</p>
            <p className="text-sm font-semibold text-zinc-300">Michel Hjazeen</p>
            <div className="flex items-center gap-4">
              <a
                href="https://github.com/mjjjjaazing"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-accent transition-colors"
              >
                <Github size={14} />
                <span>GitHub</span>
              </a>
              <a
                href="https://michelhjazeen.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-accent transition-colors"
              >
                <Globe size={14} />
                <span>Website</span>
              </a>
              <a
                href="mailto:contact@michelhjazeen.com"
                className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-accent transition-colors"
              >
                <Mail size={14} />
                <span>Contact</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 pt-6 border-t border-surface-light/20 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[10px] text-zinc-700 font-mono">
            {new Date().getFullYear()} PAYL{'\u014C'}D. For authorized security research only.
          </p>
          <div className="flex items-center gap-1.5 text-[10px] text-zinc-700 font-mono">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-neon-green/60 animate-pulse-glow" />
            All processing runs locally in your browser
          </div>
        </div>
      </div>
    </footer>
  );
}
