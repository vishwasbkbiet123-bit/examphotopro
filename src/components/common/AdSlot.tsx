import React from 'react';

interface AdSlotProps {
  position: 'header' | 'footer';
}

export const AdSlot: React.FC<AdSlotProps> = ({ position }) => {
  return (
    <aside
      aria-label={`${position === 'header' ? 'Top' : 'Bottom'} advertisement space`}
      className="mx-auto w-full max-w-4xl"
    >
      <div className="flex min-h-[60px] sm:min-h-[90px] w-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-100/70 px-4 py-2 text-center dark:border-slate-700 dark:bg-slate-900/60">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">
          Advertisement
        </span>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Responsive Ad Banner Slot ({position === 'header' ? '728×90 Desktop / 320×50 Mobile' : 'Footer Leaderboard'})
        </span>
      </div>
    </aside>
  );
};
