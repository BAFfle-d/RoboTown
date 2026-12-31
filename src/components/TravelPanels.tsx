import React from 'react';
import type { BotFamily, DistrictId } from '../world/types';
import { BOT_FAMILIES, DISTRICTS, DUCKY_DOCKS, STAMPS_FOR_TIER } from '../world/worldData';
import { recruiterOffer } from '../world/worldLogic';

const Shell: React.FC<{ title: string; kicker: string; onClose: () => void; children: React.ReactNode }> = ({
  title,
  kicker,
  onClose,
  children,
}) => (
  <div
    className="fixed inset-0 z-30 flex items-end sm:items-center justify-center p-3 sm:p-4"
    style={{ backgroundColor: 'rgba(18, 36, 31, 0.42)' }}
    role="dialog"
    aria-modal="true"
    aria-label={title}
    onPointerDown={(e) => {
      if (e.target === e.currentTarget) onClose();
    }}
  >
    <div className="storybook-card rounded-3xl p-5 md:p-6 max-w-md w-full max-h-[85vh] overflow-y-auto">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#2f6ea8]">{kicker}</div>
          <h2 className="font-display font-bold text-2xl text-[#1d312c] mt-0.5">{title}</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="text-sm font-bold text-[#546e66] hover:text-[#1d312c] px-2 py-1 shrink-0"
          aria-label="Close"
        >
          ✕
        </button>
      </div>
      <div className="mt-4">{children}</div>
    </div>
  </div>
);

const rowBtn =
  'w-full text-left rounded-2xl border-2 px-4 py-3 font-display font-semibold transition-colors active:scale-[0.99]';

// ---------------------------------------------------------------------------
// Train
// ---------------------------------------------------------------------------

export const TrainPanel: React.FC<{
  from: DistrictId;
  destinations: DistrictId[];
  onRide: (dest: DistrictId) => void;
  onClose: () => void;
}> = ({ from, destinations, onRide, onClose }) => {
  const here = DISTRICTS.find((d) => d.id === from);
  return (
    <Shell kicker="RoboTown Train" title={`Leaving ${here?.shortName ?? 'here'}`} onClose={onClose}>
      <p className="text-sm text-[#364d47] mb-3 leading-snug">
        {from === 'plaza'
          ? 'Central Station connects to every district. Where to?'
          : 'This train runs to Central RoboTown. Change there for the other districts.'}
      </p>
      <div className="flex flex-col gap-2">
        {destinations.map((id) => {
          const d = DISTRICTS.find((x) => x.id === id)!;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onRide(id)}
              className={`${rowBtn} bg-[#faf6ee] hover:bg-[#fffdf8]`}
              style={{ borderColor: d.color }}
            >
              <span className="block text-base text-[#1d312c]">{d.name}</span>
            </button>
          );
        })}
      </div>
    </Shell>
  );
};

// ---------------------------------------------------------------------------
// RoboDucky river
// ---------------------------------------------------------------------------

export const DuckyPanel: React.FC<{
  fromDock: string;
  onRide: (toDock: string) => void;
  onClose: () => void;
}> = ({ fromDock, onRide, onClose }) => {
  const here = DUCKY_DOCKS.find((d) => d.id === fromDock);
  return (
    <Shell kicker="RoboDucky River" title={here?.name ?? 'River Landing'} onClose={onClose}>
      <p className="text-sm text-[#364d47] mb-3 leading-snug">
        Hop on a RoboDucky and swim around the river. It waits at the landing where you get off.
      </p>
      <div className="flex flex-col gap-2">
        {DUCKY_DOCKS.filter((d) => d.id !== fromDock).map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => onRide(d.id)}
            className={`${rowBtn} bg-[#faf6ee] hover:bg-[#fff6d6] border-[#f4be2d]`}
          >
            <span className="block text-base text-[#1d312c]">{d.name}</span>
          </button>
        ))}
      </div>
    </Shell>
  );
};

// ---------------------------------------------------------------------------
// Cogsworth, the robo-recruiter
// ---------------------------------------------------------------------------

export const RecruiterPanel: React.FC<{
  family: BotFamily;
  tier: 1 | 2 | 3;
  stamps: number;
  onChoose: (family: BotFamily, tier: 1 | 2 | 3) => void;
  onClose: () => void;
}> = ({ family, tier, stamps, onChoose, onClose }) => {
  const offer = recruiterOffer(family, tier, stamps);
  const familyLabel = (f: BotFamily) => BOT_FAMILIES.find((b) => b.id === f)?.label ?? f;
  const familyColor = (f: BotFamily) => BOT_FAMILIES.find((b) => b.id === f)?.color ?? '#2f6ea8';

  return (
    <Shell kicker="Cogsworth · Robo-Recruiter" title="The Job Board" onClose={onClose}>
      <div className="rounded-2xl bg-[#f5efe2] border border-[#dfd3ba] p-3">
        <div className="text-[11px] font-semibold text-[#546e66] uppercase">Your job now · Level {tier}</div>
        <div className="font-display font-bold text-lg text-[#1d312c]">
          {offer.current.title} <span className="font-semibold text-sm text-[#546e66]">({offer.current.botName})</span>
        </div>
        <p className="text-sm text-[#364d47] leading-snug">{offer.current.duty}</p>
        <div className="text-xs text-[#546e66] mt-1">
          Stamps: {stamps} (friends greeted + memories found)
        </div>
      </div>

      <h3 className="font-display font-semibold text-base text-[#1d312c] mt-4 mb-2">Next job up</h3>
      {offer.upgrade && (
        <button
          type="button"
          onClick={() => onChoose(offer.upgrade!.family, offer.upgrade!.tier)}
          className={`${rowBtn} bg-[#f4be2d] border-[#1d312c] hover:bg-[#ffd04d]`}
        >
          <span className="block text-base text-[#1d312c]">
            Upgrade to {offer.upgrade.title} · Level {offer.upgrade.tier}
          </span>
          <span className="block text-sm font-body font-normal text-[#364d47]">{offer.upgrade.duty}</span>
        </button>
      )}
      {offer.locked && (
        <div className={`${rowBtn} bg-[#ede5d4] border-[#dfd3ba] cursor-default`}>
          <span className="block text-base text-[#546e66]">
            {offer.locked.job.title} · Level {offer.locked.job.tier}
          </span>
          <span className="block text-sm font-body font-normal text-[#546e66]">
            Collect {offer.locked.stampsToGo} more stamp{offer.locked.stampsToGo === 1 ? '' : 's'} (
            {STAMPS_FOR_TIER[offer.locked.job.tier]} total) and come back to upgrade.
          </span>
        </div>
      )}
      {!offer.upgrade && !offer.locked && (
        <p className="text-sm text-[#364d47]">You've reached the top job for this bot. Try a new kind of bot below!</p>
      )}

      <h3 className="font-display font-semibold text-base text-[#1d312c] mt-4 mb-2">Or switch to a different bot</h3>
      <div className="flex flex-col gap-2">
        {offer.switches.map((job) => (
          <button
            key={job.family}
            type="button"
            onClick={() => onChoose(job.family, job.tier)}
            className={`${rowBtn} bg-[#faf6ee] hover:bg-[#fffdf8]`}
            style={{ borderColor: familyColor(job.family) }}
          >
            <span className="block text-base text-[#1d312c]">
              {job.title} <span className="text-sm font-semibold text-[#546e66]">· {familyLabel(job.family)}</span>
            </span>
            <span className="block text-sm font-body font-normal text-[#364d47]">{job.duty}</span>
          </button>
        ))}
      </div>
    </Shell>
  );
};
