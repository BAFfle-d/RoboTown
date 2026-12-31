import React from 'react';
import type { BookTab } from '../world/types';

interface TitleOverlayProps {
  onStart: () => void;
  onOpenBook: (tab: BookTab) => void;
  isTouch?: boolean;
}

export const TitleOverlay: React.FC<TitleOverlayProps> = ({ onStart, onOpenBook, isTouch = false }) => {
  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between p-6 md:p-10 pointer-events-none">
      {/* Upper-left calm negative space anchor — keeps the central 3D sanctuary vista open */}
      <div className="max-w-xl pointer-events-auto">
        <div
          className="rounded-3xl p-6 md:p-7 storybook-card"
          style={{ backgroundColor: 'rgba(250, 246, 238, 0.94)' }}
        >
          {/* Bespoke inline SVG storybook title emblem */}
          <svg
            viewBox="0 0 380 96"
            className="w-full max-w-[330px] h-auto mb-2"
            role="img"
            aria-label="RoboTown"
          >
            {/* Friendly sprout & sun emblem */}
            <circle cx="42" cy="48" r="34" fill="#f4be2d" stroke="#1d312c" strokeWidth="4" />
            <rect x="22" y="34" width="40" height="24" rx="10" fill="#1d312c" />
            <circle cx="34" cy="46" r="4.5" fill="#9ef0ff" />
            <circle cx="50" cy="46" r="4.5" fill="#9ef0ff" />
            <path d="M36 53 Q42 57 48 53" fill="none" stroke="#9ef0ff" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="42" y1="14" x2="42" y2="2" stroke="#1d312c" strokeWidth="4" strokeLinecap="round" />
            <path d="M42 8 C54 -2 66 8 56 16 C49 18 44 12 42 8 Z" fill="#4ca65d" stroke="#1d312c" strokeWidth="2.5" />

            <text
              x="92"
              y="62"
              fontFamily="Fredoka, system-ui, sans-serif"
              fontWeight="700"
              fontSize="56"
              fill="#1d312c"
              letterSpacing="-0.5"
            >
              RoboTown
            </text>
            <text
              x="94"
              y="84"
              fontFamily="DM Sans, system-ui, sans-serif"
              fontWeight="600"
              fontSize="13.5"
              fill="#2f6ea8"
              letterSpacing="1.6"
            >
              FRIENDLY ROBOT SANCTUARY
            </text>
          </svg>

          <p className="text-sm md:text-[15px] leading-relaxed text-[#364d47] mb-5">
            Step into a sunlit post-human Chicago &amp; Great Lakes sanctuary tended by Potatobots,
            RoboPets, and RoboDuckies.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              data-start="true"
              onClick={onStart}
              className="px-6 py-3 rounded-xl font-display font-semibold text-base text-[#faf6ee] bg-[#2f6ea8] hover:bg-[#245a8b] active:scale-[0.98] transition-all storybook-shadow whitespace-nowrap shrink-0"
            >
              Explore RoboTown
            </button>
            <button
              type="button"
              onClick={() => onOpenBook('coloring')}
              className="px-4 py-3 rounded-xl font-display font-medium text-sm text-[#1d312c] bg-[#f4be2d] hover:bg-[#e5ae1e] active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
            >
              Coloring Book
            </button>
            <button
              type="button"
              onClick={() => onOpenBook('vet-story')}
              className="px-4 py-3 rounded-xl font-display font-medium text-sm text-[#1d312c] bg-[#e9f2ea] border border-[#bfd5c2] hover:bg-[#dbeade] active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
            >
              RoboVet Story
            </button>
          </div>
        </div>
      </div>

      {/* Clean high-contrast control hint at bottom safe margin */}
      <div className="flex items-center justify-center">
        <p
          className="px-4 py-1.5 rounded-full text-xs md:text-sm font-semibold tracking-wide text-[#faf6ee]"
          style={{ backgroundColor: 'rgba(24, 48, 40, 0.72)' }}
        >
          {isTouch
            ? 'Left thumb: walk · Hop button · Drag to look · Pinch to zoom'
            : 'WASD Move · Space Hop · F Say Hi · J Stories & Coloring · Drag Camera'}
        </p>
      </div>
    </div>
  );
};
