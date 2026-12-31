import React, { useState } from 'react';
import { X } from 'lucide-react';
import { soundFx } from '../world/audio';
import {
  TATER_STORY_PANELS,
  VET_STORY_PANELS,
  VET_UPGRADE_HOTSPOTS,
} from '../world/storyData';
import type { BookTab, DistrictId } from '../world/types';
import { DISTRICTS, MEMORIES, RESIDENTS } from '../world/worldData';
import { ColoringStudio } from './ColoringStudio';
import { StoryPanelArt } from './StoryIllustrations';

interface StoryBookModalProps {
  activeTab: BookTab;
  onTabChange: (tab: BookTab) => void;
  onClose: () => void;
  greetedIds: string[];
  collectedMemoryIds: string[];
  onTeleport: (districtId: DistrictId) => void;
}

const TABS: { id: BookTab; label: string }[] = [
  { id: 'journal', label: 'Field Journal' },
  { id: 'tater-story', label: 'RoboTaterTown Story' },
  { id: 'coloring', label: 'Coloring Book' },
  { id: 'vet-story', label: 'RoboVet Chapter' },
];

export const StoryBookModal: React.FC<StoryBookModalProps> = ({
  activeTab,
  onTabChange,
  onClose,
  greetedIds,
  collectedMemoryIds,
  onTeleport,
}) => {
  const [selectedHotspotId, setSelectedHotspotId] = useState<string>(VET_UPGRADE_HOTSPOTS[0].id);
  const [coloringSeed, setColoringSeed] = useState<'tatertown' | 'robovet' | 'duckycove'>('tatertown');

  const greetedSet = new Set(greetedIds);
  const memorySet = new Set(collectedMemoryIds);
  const activeHotspot =
    VET_UPGRADE_HOTSPOTS.find((h) => h.id === selectedHotspotId) ?? VET_UPGRADE_HOTSPOTS[0];

  const handleOpenColoringPage = (pageId: 'tatertown' | 'robovet' | 'duckycove') => {
    setColoringSeed(pageId);
    onTabChange('coloring');
  };

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-3 md:p-6"
      style={{ backgroundColor: 'rgba(18, 36, 31, 0.58)' }}
      role="dialog"
      aria-modal="true"
      aria-label="RoboTown Stories, Journal, and Coloring Book"
    >
      <div className="storybook-card rounded-3xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header & Segmented Tabs */}
        <div className="px-5 py-4 bg-[#f1e9d8] border-b border-[#d8cbb0] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5" role="tablist">
            {TABS.map((t) => {
              const active = t.id === activeTab;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onTabChange(t.id)}
                  className={`px-3.5 py-2 rounded-xl text-sm font-display font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#1d312c] text-[#faf6ee]'
                      : 'text-[#364d47] hover:bg-[#e5dac3]'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-[#faf6ee] border border-[#d8cbb0] flex items-center justify-center hover:bg-white transition-colors shrink-0"
            aria-label="Close storybook"
          >
            <X className="w-5 h-5 text-[#1d312c]" />
          </button>
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-5 md:p-6">
          {activeTab === 'journal' && (
            <div className="space-y-6">
              {/* Quick-Travel District Bar */}
              <div>
                <h2 className="font-display font-bold text-xl text-[#1d312c] mb-1">
                  Explore the 4 Districts
                </h2>
                <p className="text-sm text-[#4b635c] mb-3">
                  Jump straight to any corner of post-human Chicago and the Great Lakes sanctuary.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {DISTRICTS.map((d) => (
                    <div
                      key={d.id}
                      className="rounded-2xl p-4 bg-[#f5efe2] border border-[#dfd3ba] flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="font-display font-semibold text-base text-[#1d312c]">
                          {d.name}
                        </div>
                        <p className="text-xs text-[#4b635c] mt-1 leading-relaxed">
                          {d.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onTeleport(d.id);
                          onClose();
                        }}
                        className="px-3 py-1.5 rounded-lg text-xs font-display font-semibold text-[#faf6ee] transition-colors self-start"
                        style={{ backgroundColor: d.color }}
                      >
                        Visit {d.shortName}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Residents Stamp Grid */}
              <div>
                <div className="flex items-baseline justify-between mb-3">
                  <h2 className="font-display font-bold text-xl text-[#1d312c]">
                    Friendly Residents
                  </h2>
                  <span className="text-xs font-semibold text-[#546e66] tabular-nums">
                    {greetedIds.length} of {RESIDENTS.length} greeted
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {RESIDENTS.map((r) => {
                    const met = greetedSet.has(r.id);
                    return (
                      <div
                        key={r.id}
                        className={`rounded-2xl p-3.5 border ${
                          met
                            ? 'bg-white border-[#c8dacb]'
                            : 'bg-[#f5efe2]/70 border-[#dfd3ba]'
                        }`}
                      >
                        <div className="text-xs text-[#546e66] font-medium">
                          {r.role} · {met ? 'Friend Met' : 'Not met yet'}
                        </div>
                        <div className="font-display font-semibold text-base text-[#1d312c] mt-0.5">
                          {r.name}
                        </div>
                        <p className="text-xs text-[#4b635c] mt-1.5 leading-relaxed">
                          {met ? r.funFact : `Say hi to ${r.name} in RoboTown to unlock their story stamp.`}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Earth Memories */}
              <div>
                <div className="flex items-baseline justify-between mb-3">
                  <h2 className="font-display font-bold text-xl text-[#1d312c]">
                    Earth Memory Keepsakes
                  </h2>
                  <span className="text-xs font-semibold text-[#546e66] tabular-nums">
                    {collectedMemoryIds.length} of {MEMORIES.length} found
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {MEMORIES.map((m) => {
                    const found = memorySet.has(m.id);
                    return (
                      <div
                        key={m.id}
                        className={`rounded-2xl p-3.5 border ${
                          found ? 'bg-white border-[#ecd58b]' : 'bg-[#f5efe2]/60 border-[#dfd3ba]'
                        }`}
                      >
                        <div className="text-xs text-[#8a6a1d] font-medium">
                          {found ? m.yearNote : 'Hidden Memory Orb'}
                        </div>
                        <div className="font-display font-semibold text-sm text-[#1d312c] mt-0.5">
                          {found ? m.title : 'Uncollected Memory'}
                        </div>
                        <p className="text-xs text-[#4b635c] mt-1 leading-relaxed">
                          {found ? m.story : 'Follow the glowing golden orb on the Sanctuary Map to hear this memory.'}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'tater-story' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="max-w-2xl">
                  <div className="text-xs font-semibold text-[#b8731e] uppercase tracking-wider">
                    Chapter 1 · RoboTaterTown Storybook
                  </div>
                  <h2 className="font-display font-bold text-2xl md:text-3xl text-[#1d312c] mt-1">
                    How the Potatobots Feed the Whole Wide Earth
                  </h2>
                  <p className="text-sm text-[#364d47] mt-2 leading-relaxed">
                    After the humans sailed away, helper bots kept tuning their favorite potato
                    patch until they accidentally bloomed into cheerful Potatobots — combining
                    sun-mirrors, rainwater windmills, and zero-waste compost to nourish the planet!
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenColoringPage('tatertown')}
                    className="px-4 py-2.5 rounded-xl font-display font-semibold text-sm bg-[#f4be2d] text-[#1d312c] hover:bg-[#e5ae1e] whitespace-nowrap"
                  >
                    Color RoboTaterTown Page
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onTeleport('tatertown');
                      onClose();
                    }}
                    className="px-4 py-2.5 rounded-xl font-display font-semibold text-sm bg-[#2f6ea8] text-[#faf6ee] hover:bg-[#245a8b] whitespace-nowrap"
                  >
                    Visit in 3D World
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {TATER_STORY_PANELS.map((panel) => (
                  <article
                    key={panel.id}
                    className="rounded-2xl p-4 bg-white border border-[#dfd3ba] flex flex-col gap-3"
                  >
                    <StoryPanelArt sceneKey={panel.sceneKey} />
                    <div>
                      <div className="text-xs font-semibold" style={{ color: panel.accent }}>
                        {panel.chapter}
                      </div>
                      <h3 className="font-display font-semibold text-lg text-[#1d312c] mt-0.5">
                        {panel.title}
                      </h3>
                      <p className="text-sm text-[#364d47] mt-1.5 leading-relaxed">
                        {panel.caption}
                      </p>
                      <p className="text-xs text-[#546e66] mt-2 leading-relaxed italic">
                        {panel.detail}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'coloring' && (
            <ColoringStudio key={coloringSeed} initialPageId={coloringSeed} />
          )}

          {activeTab === 'vet-story' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="max-w-2xl">
                  <div className="text-xs font-semibold text-[#2d7a42] uppercase tracking-wider">
                    Chapter 2 · RoboVet Clinic &amp; RoboPets
                  </div>
                  <h2 className="font-display font-bold text-2xl md:text-3xl text-[#1d312c] mt-1">
                    Kind Paws, Open Hearts: Meow Meow &amp; the Dogatrons
                  </h2>
                  <p className="text-sm text-[#364d47] mt-2 leading-relaxed">
                    Whenever an injured or lonely animal arrives at RoboTown, Dr. Bolt’s clinic
                    crafts gentle robotic extremities tailored to their natural abilities — welcoming
                    them into the Friendly Robot family through devotion, warmth, and respect.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenColoringPage('robovet')}
                    className="px-4 py-2.5 rounded-xl font-display font-semibold text-sm bg-[#f4be2d] text-[#1d312c] hover:bg-[#e5ae1e] whitespace-nowrap"
                  >
                    Color RoboPets Page
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onTeleport('robovet');
                      onClose();
                    }}
                    className="px-4 py-2.5 rounded-xl font-display font-semibold text-sm bg-[#439457] text-[#faf6ee] hover:bg-[#357a46] whitespace-nowrap"
                  >
                    Visit Clinic in 3D
                  </button>
                </div>
              </div>

              {/* Interactive Care Blueprint Explorer */}
              <div className="rounded-2xl p-5 bg-[#f5efe2] border border-[#dfd3ba] grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-5 items-center">
                <div>
                  <div className="font-display font-semibold text-base text-[#1d312c] mb-2">
                    Tap any RoboPet Upgrade to Hear How It Helps
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(['meow', 'dogatron'] as const).map((pet) => {
                      const hotspots = VET_UPGRADE_HOTSPOTS.filter((h) => h.pet === pet);
                      return (
                        <div
                          key={pet}
                          className="rounded-2xl p-3 bg-white border border-[#dfd3ba]"
                        >
                          <div className="font-display font-semibold text-sm text-[#1d312c] mb-2">
                            {pet === 'meow' ? 'Meow Meow (Heater Cat)' : 'Dogatron (Rescue Hound)'}
                          </div>
                          <div className="flex flex-col gap-1.5">
                            {hotspots.map((h) => {
                              const selected = h.id === activeHotspot.id;
                              return (
                                <button
                                  key={h.id}
                                  type="button"
                                  onClick={() => {
                                    setSelectedHotspotId(h.id);
                                    soundFx.playResidentGreeting(h.soundKind);
                                  }}
                                  className={`text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                                    selected
                                      ? 'bg-[#2f6ea8] text-[#faf6ee]'
                                      : 'bg-[#f5efe2] text-[#1d312c] hover:bg-[#e8dec9]'
                                  }`}
                                >
                                  {h.name}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-2xl p-5 bg-white border border-[#c8dacb]">
                  <div className="text-xs font-semibold text-[#439457]">
                    {activeHotspot.partLabel} · {activeHotspot.warmthStat}
                  </div>
                  <h3 className="font-display font-bold text-xl text-[#1d312c] mt-1">
                    {activeHotspot.name}
                  </h3>
                  <p className="text-sm text-[#364d47] mt-2 leading-relaxed">
                    {activeHotspot.description}
                  </p>
                  <div className="mt-4">
                    <StoryPanelArt
                      sceneKey={activeHotspot.pet === 'meow' ? 'vet-meow' : 'vet-dogatron'}
                    />
                  </div>
                </div>
              </div>

              {/* 4-Panel Story Chapter */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {VET_STORY_PANELS.map((panel) => (
                  <article
                    key={panel.id}
                    className="rounded-2xl p-4 bg-white border border-[#dfd3ba] flex flex-col gap-3"
                  >
                    <StoryPanelArt sceneKey={panel.sceneKey} />
                    <div>
                      <div className="text-xs font-semibold" style={{ color: panel.accent }}>
                        {panel.chapter}
                      </div>
                      <h3 className="font-display font-semibold text-lg text-[#1d312c] mt-0.5">
                        {panel.title}
                      </h3>
                      <p className="text-sm text-[#364d47] mt-1.5 leading-relaxed">
                        {panel.caption}
                      </p>
                      <p className="text-xs text-[#546e66] mt-2 leading-relaxed italic">
                        {panel.detail}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
