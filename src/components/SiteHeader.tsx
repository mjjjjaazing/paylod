'use client';

import { Github, Mail } from 'lucide-react';
import { PaylodLogo } from './PaylodLogo';

export function SiteHeader() {
  return (
    <header className="relative overflow-hidden border-b border-surface-light/20">
      {/* Background effects */}
      <div className="absolute inset-0 cyber-grid opacity-30" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-accent/[0.03] rounded-full blur-[100px]" />
      <div className="absolute top-0 right-1/4 w-[200px] h-[200px] bg-accent-secondary/[0.02] rounded-full blur-[80px]" />

      <div className="relative max-w-5xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between">
          <PaylodLogo />

          <div className="flex flex-col items-end gap-1.5">
            <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-600 font-mono">Created by</p>
            <p className="text-sm font-semibold text-zinc-300">Michel Hjazeen</p>
            <div className="flex items-center gap-2">
              <a
                href="https://github.com/mjjjjaazing"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-zinc-500 hover:text-accent border border-surface-light/30 hover:border-accent/30 transition-all"
              >
                <Github size={14} />
                <span className="hidden sm:inline">mjjjjaazing</span>
              </a>
              <a
                href="mailto:contact@michelhjazeen.com"
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-zinc-500 hover:text-accent border border-surface-light/30 hover:border-accent/30 transition-all"
              >
                <Mail size={14} />
                <span className="hidden sm:inline">Contact</span>
              </a>
            </div>
          </div>
        </div>

        {/* Subtitle */}
        <div className="mt-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-gradient-to-r from-accent/20 via-accent/5 to-transparent" />
          <p className="text-[10px] font-mono text-zinc-600 tracking-[0.15em] uppercase shrink-0">
            9 Modules &middot; 39+ Transforms &middot; 100% Client-Side
          </p>
          <div className="h-px flex-1 bg-gradient-to-l from-accent-secondary/20 via-accent-secondary/5 to-transparent" />
        </div>
      </div>

      {/* Bottom edge glow */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-accent/30 to-transparent" />
    </header>
  );
}
