'use client';

export function PaylodLogo({ size = 'default' }: { size?: 'default' | 'small' }) {
  const isSmall = size === 'small';

  return (
    <div className="flex items-center gap-3">
      {/* Icon mark */}
      <div className={`relative ${isSmall ? 'w-8 h-8' : 'w-12 h-12'}`}>
        {/* Outer ring */}
        <div className="absolute inset-0 rounded-xl border-2 border-accent/60 rotate-45 shadow-[0_0_15px_rgba(0,240,255,0.3)]" />
        {/* Inner diamond */}
        <div className="absolute inset-[6px] rounded-md border border-accent-secondary/50 rotate-45 bg-accent-secondary/5" />
        {/* Center dot */}
        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent shadow-[0_0_10px_rgba(0,240,255,0.8)] ${isSmall ? 'w-1.5 h-1.5' : 'w-2 h-2'}`} />
        {/* Corner accents */}
        <div className={`absolute ${isSmall ? 'top-[2px] left-1/2 -translate-x-1/2 w-0.5 h-1' : 'top-[3px] left-1/2 -translate-x-1/2 w-0.5 h-1.5'} bg-accent/80`} />
        <div className={`absolute ${isSmall ? 'bottom-[2px] left-1/2 -translate-x-1/2 w-0.5 h-1' : 'bottom-[3px] left-1/2 -translate-x-1/2 w-0.5 h-1.5'} bg-accent/80`} />
        <div className={`absolute ${isSmall ? 'left-[2px] top-1/2 -translate-y-1/2 h-0.5 w-1' : 'left-[3px] top-1/2 -translate-y-1/2 h-0.5 w-1.5'} bg-accent/80`} />
        <div className={`absolute ${isSmall ? 'right-[2px] top-1/2 -translate-y-1/2 h-0.5 w-1' : 'right-[3px] top-1/2 -translate-y-1/2 h-0.5 w-1.5'} bg-accent/80`} />
      </div>
      {/* Wordmark */}
      <div className="flex flex-col">
        <span className={`font-mono font-bold tracking-[0.25em] leading-none ${isSmall ? 'text-lg' : 'text-2xl'}`}>
          <span className="text-accent">PAYL</span>
          <span className="text-accent-secondary">{'\u014C'}</span>
          <span className="text-accent">D</span>
        </span>
        {!isSmall && (
          <span className="text-[9px] tracking-[0.35em] text-zinc-500 font-mono mt-1 uppercase">
            Adversarial Research Toolkit
          </span>
        )}
      </div>
    </div>
  );
}
