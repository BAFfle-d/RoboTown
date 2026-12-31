import React, { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, Pause, Volume2, VolumeX } from 'lucide-react';
import type { BookTab, DistrictId, HudSnapshot, TimeOfDay } from '../world/types';
import { DISTRICTS, DUCKY_DOCKS, LIGHTING_PRESETS, MEMORIES, RESIDENTS, TRAIN_STATIONS } from '../world/worldData';
import { canTrainHop, earnedTier, getJob, worldToMapCoord } from '../world/worldLogic';

interface SanctuaryHudProps {
  hud: HudSnapshot;
  isTouch?: boolean;
  onInteract: () => void;
  onOpenBook: (tab: BookTab) => void;
  onTeleport: (id: DistrictId) => void;
  onTimeOfDay: (tod: TimeOfDay) => void;
  onToggleMute: () => void;
  onPause: () => void;
  onDismissToast: () => void;
  onSkipRide: () => void;
}

export const SanctuaryHud: React.FC<SanctuaryHudProps> = ({
  hud,
  isTouch = false,
  onInteract,
  onOpenBook,
  onTeleport,
  onTimeOfDay,
  onToggleMute,
  onPause,
  onDismissToast,
  onSkipRide,
}) => {
  const job = getJob(hud.job.family, hud.job.tier);
  const upgradeReady =
    hud.job.tier < 3 && earnedTier(hud.greetedIds.length + hud.collectedMemoryIds.length) > hud.job.tier;
  // On phones the travel dock starts folded so it doesn't cover the Hop button
  const [dockOpen, setDockOpen] = useState(!isTouch);
  const currentDistrict = DISTRICTS.find((d) => d.id === hud.district) ?? DISTRICTS[0];
  const greetedSet = new Set(hud.greetedIds);
  const collectedSet = new Set(hud.collectedMemoryIds);
  const playerMap = worldToMapCoord(hud.playerX, hud.playerZ, 128, 52);

  return (
    <div className="fixed inset-0 z-10 pointer-events-none">
      {/* Top-Left Compact Storybook Stamp Counter */}
      <div className="absolute top-3 left-3 sm:top-4 sm:left-4 md:top-5 md:left-5 flex flex-col gap-1.5 pointer-events-auto">
        <div className="storybook-card rounded-2xl px-2.5 py-1.5 sm:px-4 sm:py-2.5 flex items-center gap-2.5 sm:gap-4">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <svg viewBox="0 0 24 24" className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" aria-hidden="true">
              <circle cx="12" cy="12" r="10" fill="#2f6ea8" stroke="#1d312c" strokeWidth="1.8" />
              <rect x="6" y="8" width="12" height="7" rx="3" fill="#faf6ee" />
              <circle cx="9.5" cy="11.5" r="1.4" fill="#1d312c" />
              <circle cx="14.5" cy="11.5" r="1.4" fill="#1d312c" />
            </svg>
            <div>
              <div className="hidden sm:block text-[10px] font-bold uppercase tracking-wider text-[#546e66] leading-none">
                Friends
              </div>
              <div className="font-display font-bold text-sm sm:text-lg leading-tight tabular-nums text-[#1d312c]">
                {hud.greetedIds.length}/{RESIDENTS.length}
              </div>
            </div>
          </div>

          <div className="h-5 sm:h-7 w-px bg-[#dfd3ba]" aria-hidden="true" />

          <div className="flex items-center gap-1.5 sm:gap-2">
            <svg viewBox="0 0 24 24" className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" aria-hidden="true">
              <polygon
                points="12,2 15,9 22,9.5 16.8,14.2 18.4,21 12,17.2 5.6,21 7.2,14.2 2,9.5 9,9"
                fill="#f4be2d"
                stroke="#1d312c"
                strokeWidth="1.6"
              />
            </svg>
            <div>
              <div className="hidden sm:block text-[10px] font-bold uppercase tracking-wider text-[#546e66] leading-none">
                Memories
              </div>
              <div className="font-display font-bold text-sm sm:text-lg leading-tight tabular-nums text-[#1d312c]">
                {hud.collectedMemoryIds.length}/{MEMORIES.length}
              </div>
            </div>
          </div>
        </div>

        <div className="px-1.5 text-[11px] sm:text-xs font-semibold text-[#faf6ee]" style={{ textShadow: '0 1px 4px rgba(15,35,30,0.75)' }}>
          {currentDistrict.name}
          <span className="block font-normal">
            {job.title} · Level {hud.job.tier}
          </span>
        </div>
        {upgradeReady && (
          <div className="storybook-card rounded-xl px-2.5 py-1 text-[11px] sm:text-xs font-display font-semibold text-[#c98830] max-w-[200px]">
            Upgrade ready! Visit Cogsworth in Central RoboTown.
          </div>
        )}
      </div>

      {/* Top-Right Utility Controls */}
      <div className="absolute top-3 right-3 sm:top-4 sm:right-4 md:top-5 md:right-5 flex items-center gap-1.5 sm:gap-2 pointer-events-auto">
        <button
          type="button"
          onClick={(e) => {
            e.currentTarget.blur();
            onOpenBook('journal');
          }}
          className="storybook-card rounded-xl px-2.5 sm:px-3.5 h-9 sm:h-10 flex items-center gap-2 text-sm font-display font-semibold hover:bg-[#fffdf8] transition-colors whitespace-nowrap shrink-0"
          aria-label="Open Stories, Journal and Coloring Book"
        >
          <BookOpen className="w-4 h-4 text-[#2f6ea8]" />
          <span className="hidden sm:inline">Stories &amp; Coloring</span>
        </button>

        <button
          type="button"
          tabIndex={-1}
          onClick={(e) => {
            e.currentTarget.blur();
            onToggleMute();
          }}
          className="storybook-card rounded-xl w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center hover:bg-[#fffdf8] transition-colors shrink-0"
          aria-label={hud.muted ? 'Unmute audio' : 'Mute audio'}
          title="Mute / Unmute (M)"
        >
          {hud.muted ? <VolumeX className="w-4 h-4 text-[#546e66]" /> : <Volume2 className="w-4 h-4 text-[#1d312c]" />}
        </button>

        <button
          type="button"
          tabIndex={-1}
          onClick={(e) => {
            e.currentTarget.blur();
            onPause();
          }}
          className="storybook-card rounded-xl w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center hover:bg-[#fffdf8] transition-colors shrink-0"
          aria-label="Pause game"
          title="Pause (P / Esc)"
        >
          <Pause className="w-4 h-4 text-[#1d312c]" />
        </button>
      </div>

      {/* Greeting / Memory Toast Banner */}
      {hud.toast && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[min(92vw,460px)] pointer-events-auto">
          <div className="storybook-card rounded-2xl p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-display font-semibold text-base text-[#1d312c]">
                  {hud.toast.title}
                </div>
                <p className="text-sm text-[#364d47] mt-1 leading-snug">{hud.toast.body}</p>
              </div>
              <button
                type="button"
                onClick={onDismissToast}
                className="text-xs font-bold text-[#546e66] hover:text-[#1d312c] px-1.5 py-0.5 shrink-0"
                aria-label="Close message"
              >
                ✕
              </button>
            </div>
            {hud.toast.storyTab && hud.toast.storyCtaLabel && (
              <div className="mt-3">
                <button
                  type="button"
                  onClick={() => onOpenBook(hud.toast!.storyTab!)}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-display font-semibold text-[#faf6ee] bg-[#2f6ea8] hover:bg-[#245a8b] transition-colors whitespace-nowrap"
                >
                  {hud.toast.storyCtaLabel}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Ride in progress */}
      {hud.riding !== 'none' && (
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 pointer-events-auto flex flex-col items-center gap-2">
          <div className="storybook-card rounded-2xl px-5 py-3 font-display font-semibold text-base text-[#1d312c] whitespace-nowrap">
            {hud.riding === 'train' ? 'Riding the RoboTown train...' : 'Swimming with a RoboDucky...'}
          </div>
          {hud.riding === 'ducky' && (
            <button
              type="button"
              onClick={onSkipRide}
              className="storybook-card rounded-xl px-3 py-1.5 text-xs font-semibold text-[#364d47] hover:bg-[#fffdf8]"
            >
              Skip to the landing
            </button>
          )}
        </div>
      )}

      {/* Contextual Bottom-Center Interact Prompt */}
      {hud.nearby && (
        <div className={`absolute ${isTouch ? 'bottom-32' : 'bottom-24 md:bottom-8'} left-1/2 -translate-x-1/2 pointer-events-auto flex items-center gap-2`}>
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onInteract();
            }}
            className="px-5 py-2.5 rounded-2xl font-display font-semibold text-sm md:text-base text-[#1d312c] bg-[#f4be2d] border-2 border-[#1d312c] storybook-shadow hover:bg-[#ffd04d] active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
          >
            {isTouch ? '' : '[F] '}
            {hud.nearby.actionLabel}
          </button>
          {hud.nearby.storyTab && (
            <button
              type="button"
              onClick={() => onOpenBook(hud.nearby!.storyTab!)}
              className="storybook-card rounded-2xl px-4 py-2.5 font-display font-semibold text-sm hover:bg-[#fffdf8] whitespace-nowrap shrink-0"
            >
              Read Chapter
            </button>
          )}
        </div>
      )}

      {/* Bottom-Left Circular Great Lakes Minimap */}
      <div
        className={`hidden sm:block absolute pointer-events-auto ${isTouch ? 'top-28 left-4' : 'bottom-5 left-5'}`}
      >
        <div
          className={`storybook-card rounded-full p-2 flex items-center justify-center relative ${
            isTouch ? 'w-[116px] h-[116px]' : 'w-[148px] h-[148px]'
          }`}
        >
          <svg viewBox="0 0 128 128" className="w-full h-full rounded-full bg-[#87c779]" role="img" aria-label="RoboTown Sanctuary Map">
            {/* Great Lakes cove water */}
            <circle cx="96" cy="116" r="34" fill="#35aac2" />
            {/* RoboDucky river ring */}
            <circle cx="64" cy="64" r={(57.5 / 52) * 54} fill="none" stroke="#35aac2" strokeWidth="6" opacity="0.85" />
            {/* Train platforms */}
            {TRAIN_STATIONS.map((st) => {
              const p = worldToMapCoord(st.pos.x, st.pos.z, 128, 52);
              return <rect key={st.district} x={p.mx - 2.5} y={p.my - 2.5} width="5" height="5" fill="#1d312c" />;
            })}
            {/* Ducky landings */}
            {DUCKY_DOCKS.map((d) => {
              const p = worldToMapCoord(d.pos.x, d.pos.z, 128, 52);
              return <circle key={d.id} cx={p.mx} cy={p.my} r="2.6" fill="#f4be2d" stroke="#1d312c" strokeWidth="0.8" />;
            })}
            {/* Trails */}
            <path d="M64 82 L64 64 L32 50 M64 64 L98 48 M64 74 L84 96" stroke="#ebe0c7" strokeWidth="5" fill="none" strokeLinecap="round" />
            {/* District markers */}
            {DISTRICTS.map((d) => {
              const p = worldToMapCoord(d.center.x, d.center.z, 128, 52);
              return (
                <circle key={d.id} cx={p.mx} cy={p.my} r="4.5" fill={d.color} stroke="#faf6ee" strokeWidth="1.5" />
              );
            })}
            {/* Uncollected Memory Orbs */}
            {MEMORIES.filter((m) => !collectedSet.has(m.id)).map((m) => {
              const p = worldToMapCoord(m.pos.x, m.pos.z, 128, 52);
              return <circle key={m.id} cx={p.mx} cy={p.my} r="2.2" fill="#f4be2d" />;
            })}
            {/* Ungreeted Resident Dots */}
            {RESIDENTS.filter((r) => !greetedSet.has(r.id)).map((r) => {
              const p = worldToMapCoord(r.pos.x, r.pos.z, 128, 52);
              return <circle key={r.id} cx={p.mx} cy={p.my} r="3" fill="#e86f7b" stroke="#faf6ee" strokeWidth="1" />;
            })}
            {/* Player Arrow */}
            <g transform={`translate(${playerMap.mx} ${playerMap.my}) rotate(${(-hud.playerYaw * 180) / Math.PI + 180})`}>
              <polygon points="0,-6 4.5,5 0,2.5 -4.5,5" fill="#1d312c" stroke="#faf6ee" strokeWidth="1.2" />
            </g>
          </svg>
        </div>
      </div>

      {/* Collapsible Bottom-Right Quick-Travel & Sky Mood Dock */}
      <div
        className={`absolute pointer-events-auto flex flex-col items-end gap-1.5 ${
          isTouch ? 'top-16 right-3 sm:top-[4.5rem] sm:right-4' : 'bottom-4 right-4 md:bottom-5 md:right-5'
        }`}
      >
        <button
          type="button"
          onClick={() => setDockOpen((v) => !v)}
          className="storybook-card rounded-lg px-2.5 py-1 text-[11px] font-semibold text-[#364d47] flex items-center gap-1 hover:bg-[#fffdf8]"
          aria-expanded={dockOpen}
        >
          {dockOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          <span>{dockOpen ? 'Hide Controls' : 'Map & Sky'}</span>
        </button>

        {dockOpen && (
          <div className="storybook-card rounded-2xl p-2.5 flex flex-col gap-2 max-w-[330px]">
            <div className="flex flex-wrap gap-1">
              <div className="w-full text-[10px] font-bold uppercase tracking-wider text-[#546e66]">
                Train · one stop at a time
              </div>
              {DISTRICTS.map((d) => {
                const active = hud.district === d.id;
                const oneHop = canTrainHop(hud.district, d.id);
                const disabled = hud.riding !== 'none' || (!active && !oneHop);
                return (
                  <button
                    key={d.id}
                    type="button"
                    disabled={disabled}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onTeleport(d.id);
                    }}
                    title={!active && !oneHop ? 'Change trains at Central RoboTown' : undefined}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-display font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#2f6ea8] text-[#faf6ee]'
                        : disabled
                          ? 'bg-[#ede5d4] text-[#9aa8a2] cursor-not-allowed'
                          : 'bg-[#ede5d4] text-[#1d312c] hover:bg-[#e1d6be]'
                    }`}
                  >
                    {d.shortName}
                    {!active && !oneHop ? ' (via Central)' : ''}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-1 pt-1 border-t border-[#dfd3ba]">
              {(['morning', 'golden', 'dusk'] as TimeOfDay[]).map((tod) => {
                const active = hud.timeOfDay === tod;
                return (
                  <button
                    key={tod}
                    type="button"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onTimeOfDay(tod);
                    }}
                    className={`flex-1 px-2 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#1d312c] text-[#faf6ee]'
                        : 'text-[#445c55] hover:bg-[#ede5d4]'
                    }`}
                  >
                    {LIGHTING_PRESETS[tod].label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
