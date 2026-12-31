import React from 'react';
import { MEMORIES, RESIDENTS } from '../world/worldData';

interface StatusModalProps {
  kind: 'paused' | 'victory';
  greetedCount: number;
  memoryCount: number;
  onResume: () => void;
  onRestart: () => void;
  onReturnTitle: () => void;
  onOpenColoring: () => void;
}

export const StatusModal: React.FC<StatusModalProps> = ({
  kind,
  greetedCount,
  memoryCount,
  onResume,
  onRestart,
  onReturnTitle,
  onOpenColoring,
}) => {
  const isVictory = kind === 'victory';

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(18, 36, 31, 0.56)' }}
      role="dialog"
      aria-modal="true"
      aria-label={isVictory ? 'Sanctuary Complete' : 'Game Paused'}
    >
      <div className="storybook-card rounded-3xl p-6 md:p-8 max-w-md w-full text-center">
        <div className="text-xs font-semibold uppercase tracking-wider text-[#2f6ea8]">
          {isVictory ? 'Honorary Guardian' : 'Take a Breather'}
        </div>
        <h2 className="font-display font-bold text-3xl text-[#1d312c] mt-1">
          {isVictory ? 'All Friends Greeted!' : 'Paused'}
        </h2>
        <p className="text-sm text-[#364d47] mt-2 leading-relaxed">
          {isVictory
            ? 'Every robot, Potatobot, RoboPet, and Great Lakes RoboDucky sends a joyful thank-you for keeping Earth friendly.'
            : 'RoboTown is safe and sunlit whenever you are ready to keep exploring.'}
        </p>

        <div className="grid grid-cols-2 gap-3 my-5">
          <div className="rounded-2xl bg-[#f5efe2] border border-[#dfd3ba] p-3">
            <div className="text-[11px] font-semibold text-[#546e66] uppercase">Friends Met</div>
            <div className="font-display font-bold text-2xl text-[#1d312c] tabular-nums">
              {greetedCount}/{RESIDENTS.length}
            </div>
          </div>
          <div className="rounded-2xl bg-[#f5efe2] border border-[#dfd3ba] p-3">
            <div className="text-[11px] font-semibold text-[#546e66] uppercase">Memories</div>
            <div className="font-display font-bold text-2xl text-[#1d312c] tabular-nums">
              {memoryCount}/{MEMORIES.length}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            data-start={isVictory ? 'true' : undefined}
            onClick={isVictory ? onRestart : onResume}
            className="w-full py-3 rounded-xl font-display font-semibold text-base text-[#faf6ee] bg-[#2f6ea8] hover:bg-[#245a8b] transition-colors"
          >
            {isVictory ? 'Explore Again' : 'Resume Exploring'}
          </button>
          <button
            type="button"
            onClick={onOpenColoring}
            className="w-full py-2.5 rounded-xl font-display font-semibold text-sm text-[#1d312c] bg-[#f4be2d] hover:bg-[#e5ae1e] transition-colors"
          >
            Open Coloring Book
          </button>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onRestart}
              className="py-2.5 rounded-xl text-sm font-semibold bg-[#ede5d4] text-[#1d312c] hover:bg-[#e1d6be] transition-colors"
            >
              Restart
            </button>
            <button
              type="button"
              onClick={onReturnTitle}
              className="py-2.5 rounded-xl text-sm font-semibold bg-[#ede5d4] text-[#1d312c] hover:bg-[#e1d6be] transition-colors"
            >
              Title Screen
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
