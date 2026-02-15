'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { PayloadTransform } from '@/types/workshop';
import { TransformCard } from './TransformCard';

interface CategorySectionProps {
  label: string;
  color: string;
  transforms: PayloadTransform[];
  selectedId: string | null;
  favorites: Set<string>;
  onSelect: (t: PayloadTransform) => void;
  onToggleFavorite: (id: string) => void;
  defaultOpen?: boolean;
}

export function CategorySection({
  label, color, transforms, selectedId, favorites,
  onSelect, onToggleFavorite, defaultOpen = true,
}: CategorySectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="space-y-4">
      {/* Header */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between group"
      >
        <div className="flex items-center gap-3">
          <div className="w-1 h-6 rounded-full" style={{ backgroundColor: color }} />
          <h3 className="text-lg font-semibold" style={{ color }}>{label}</h3>
        </div>
        <div className="flex items-center gap-1 text-zinc-500">
          {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
      </button>

      {/* Card grid */}
      {isOpen && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {transforms.map(t => (
            <TransformCard
              key={t.id}
              transform={t}
              isSelected={selectedId === t.id}
              isFavorite={favorites.has(t.id)}
              onSelect={() => onSelect(t)}
              onToggleFavorite={() => onToggleFavorite(t.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
