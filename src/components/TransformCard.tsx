'use client';

import { Star } from 'lucide-react';
import type { PayloadTransform } from '@/types/workshop';

interface TransformCardProps {
  transform: PayloadTransform;
  isSelected: boolean;
  isFavorite: boolean;
  onSelect: () => void;
  onToggleFavorite: () => void;
}

export function TransformCard({ transform, isSelected, isFavorite, onSelect, onToggleFavorite }: TransformCardProps) {
  return (
    <div
      className={`
        relative group rounded-xl border p-4 cursor-pointer transition-all duration-200
        ${isSelected
          ? 'bg-accent/10 border-accent/30 shadow-[0_0_12px_rgba(0,240,255,0.1)]'
          : 'bg-surface/60 border-surface-light/50 hover:border-zinc-600 hover:bg-surface-light/30'
        }
      `}
      onClick={onSelect}
    >
      <p className={`text-sm font-medium text-center ${isSelected ? 'text-accent' : 'text-zinc-300'}`}>
        {transform.name}
      </p>
      <button
        onClick={(e) => { e.stopPropagation(); onToggleFavorite(); }}
        className="absolute bottom-2 right-2 p-1 opacity-60 hover:opacity-100 transition-opacity"
      >
        <Star
          size={14}
          className={isFavorite ? 'fill-amber-400 text-amber-400' : 'text-zinc-600'}
        />
      </button>
    </div>
  );
}
