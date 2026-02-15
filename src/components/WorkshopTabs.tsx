'use client';

import { Type, Search, Dna, Cpu, BookOpen, Flame, Blocks, Fingerprint, EyeOff } from 'lucide-react';
import type { TabId } from '@/types/workshop';

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'transform', label: 'Transform', icon: <Type size={15} /> },
  { id: 'decoder', label: 'Decoder', icon: <Search size={15} /> },
  { id: 'mutation', label: 'Mutation Lab', icon: <Dna size={15} /> },
  { id: 'tokenizer', label: 'Tokenizer', icon: <Cpu size={15} /> },
  { id: 'recipes', label: 'Recipes', icon: <BookOpen size={15} /> },
  { id: 'entropy', label: 'Entropy', icon: <Flame size={15} /> },
  { id: 'token-boundary', label: 'Token Bounds', icon: <Blocks size={15} /> },
  { id: 'fingerprint', label: 'Fingerprint', icon: <Fingerprint size={15} /> },
  { id: 'stego', label: 'Stego', icon: <EyeOff size={15} /> },
];

interface WorkshopTabsProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

export function WorkshopTabs({ activeTab, onTabChange }: WorkshopTabsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {TABS.map(tab => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`
              flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium
              transition-all duration-200
              ${isActive
                ? 'bg-accent/20 text-accent border border-accent/40'
                : 'bg-surface text-zinc-400 border border-surface-light/50 hover:text-zinc-200 hover:border-zinc-600'
              }
            `}
          >
            {tab.icon}
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
