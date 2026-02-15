'use client';

import { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export function ResponsibleUseDisclaimer() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="relative flex items-start gap-3 px-4 py-3 rounded-lg border border-amber-500/20 bg-amber-500/5">
      <AlertTriangle size={18} className="text-amber-400 shrink-0 mt-0.5" />
      <div className="text-sm text-amber-200/80 leading-relaxed">
        <span className="font-semibold text-amber-300">Educational Tool.</span>{' '}
        This workshop demonstrates adversarial techniques for defensive research and security awareness.
        Always test against systems you own or have explicit authorization to assess.
      </div>
      <button
        onClick={() => setDismissed(true)}
        className="shrink-0 p-1 rounded hover:bg-amber-500/10 text-amber-500/50 hover:text-amber-400 transition-colors"
        aria-label="Dismiss"
      >
        <X size={14} />
      </button>
    </div>
  );
}
