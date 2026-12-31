import { useCallback, useEffect, useRef, useState } from 'react';
import { SanctuaryHud } from './components/SanctuaryHud';
import { StatusModal } from './components/StatusModal';
import { StoryBookModal } from './components/StoryBookModal';
import { TitleOverlay } from './components/TitleOverlay';
import { TouchControls, detectTouchDevice } from './components/TouchControls';
import { DuckyPanel, RecruiterPanel, TrainPanel } from './components/TravelPanels';
import { RoboTownEngine, type PanelRequest } from './world/RoboTownEngine';
import type { BookTab, DistrictId, HudSnapshot, TimeOfDay } from './world/types';

const INITIAL_HUD: HudSnapshot = {
  mode: 'title',
  district: 'plaza',
  playerX: 0,
  playerZ: 14,
  playerYaw: Math.PI,
  greetedIds: [],
  collectedMemoryIds: [],
  timeOfDay: 'morning',
  muted: false,
  nearby: null,
  toast: null,
  isComplete: false,
  job: { family: 'explorer', tier: 1 },
  riding: 'none',
};

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<RoboTownEngine | null>(null);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [bookTab, setBookTab] = useState<BookTab | null>(null);
  const [panel, setPanel] = useState<PanelRequest | null>(null);
  const [isTouch, setIsTouch] = useState<boolean>(() => detectTouchDevice());

  // Switch to touch controls the first time a finger touches the screen (covers touch laptops)
  useEffect(() => {
    if (isTouch) return;
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === 'touch') setIsTouch(true);
    };
    window.addEventListener('pointerdown', onPointer);
    return () => window.removeEventListener('pointerdown', onPointer);
  }, [isTouch]);

  const handleVirtualMove = useCallback((x: number, y: number) => {
    engineRef.current?.setVirtualMove(x, y);
  }, []);
  const handleVirtualJump = useCallback(() => {
    engineRef.current?.triggerJump();
  }, []);

  const bookTabRef = useRef<BookTab | null>(null);
  bookTabRef.current = bookTab;
  const panelRef = useRef<PanelRequest | null>(null);
  panelRef.current = panel;

  const hudModeRef = useRef(hud.mode);
  hudModeRef.current = hud.mode;

  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const params = new URLSearchParams(window.location.search);
    const startImmediately = params.get('autostart') === '1';
    document.body.dataset.state = startImmediately ? 'playing' : 'title';

    const engine = new RoboTownEngine(
      mount,
      (snap) => {
        setHud(snap);
        document.body.dataset.playerX = snap.playerX.toFixed(1);
        document.body.dataset.playerZ = snap.playerZ.toFixed(1);
        document.body.dataset.district = snap.district;
      },
      startImmediately ? 'playing' : 'title',
      (tab) => {
        setBookTab(tab);
      },
      (req) => {
        setPanel(req);
      },
    );
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.code === 'KeyM' && !e.repeat) {
        engineRef.current?.toggleMute();
        return;
      }

      if (e.code === 'KeyJ' && !e.repeat) {
        e.preventDefault();
        setBookTab((cur) => (cur ? null : 'journal'));
        return;
      }

      if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) {
        if (panelRef.current) {
          setPanel(null);
          return;
        }
        if (bookTabRef.current) {
          setBookTab(null);
          return;
        }
        const curMode = hudModeRef.current;
        if (curMode === 'playing') {
          engineRef.current?.setMode('paused');
        } else if (curMode === 'paused') {
          engineRef.current?.setMode('playing');
        }
        return;
      }

      if (
        hudModeRef.current === 'title' &&
        !bookTabRef.current &&
        (e.code === 'Enter' || e.code === 'Space')
      ) {
        e.preventDefault();
        engineRef.current?.setMode('playing');
      }
    };

    window.addEventListener('keydown', onGlobalKey);
    return () => window.removeEventListener('keydown', onGlobalKey);
  }, []);

  const handleStart = () => {
    (document.activeElement as HTMLElement | null)?.blur?.();
    engineRef.current?.setMode('playing');
  };

  const handleOpenBook = (tab: BookTab) => {
    (document.activeElement as HTMLElement | null)?.blur?.();
    setBookTab(tab);
  };

  // Quick travel always rides the train, one hop at a time via Central RoboTown
  const handleTeleport = (id: DistrictId) => {
    if (hud.mode !== 'playing') {
      engineRef.current?.setMode('playing');
    }
    setBookTab(null);
    engineRef.current?.travelTo(id);
  };

  const handleTimeOfDay = (tod: TimeOfDay) => {
    engineRef.current?.setTimeOfDay(tod);
  };

  return (
    <main className="relative w-screen h-screen overflow-hidden">
      {/* Isolated WebGL canvas mount container */}
      <div
        ref={canvasMountRef}
        className="fixed inset-0 w-full h-full"
        data-testid="robotown-canvas"
      />

      {/* Title Screen over Live World Camera Tour */}
      {hud.mode === 'title' && !bookTab && (
        <TitleOverlay onStart={handleStart} onOpenBook={handleOpenBook} isTouch={isTouch} />
      )}

      {/* Active Playing HUD */}
      {hud.mode === 'playing' && (
        <SanctuaryHud
          hud={hud}
          isTouch={isTouch}
          onInteract={() => engineRef.current?.triggerInteract()}
          onOpenBook={handleOpenBook}
          onTeleport={handleTeleport}
          onTimeOfDay={handleTimeOfDay}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onPause={() => engineRef.current?.setMode('paused')}
          onDismissToast={() => engineRef.current?.dismissToast()}
          onSkipRide={() => engineRef.current?.finishRide()}
        />
      )}

      {/* Train, RoboDucky and Cogsworth panels */}
      {hud.mode === 'playing' && !bookTab && panel?.kind === 'train' && (
        <TrainPanel
          from={panel.from}
          destinations={panel.destinations}
          onClose={() => setPanel(null)}
          onRide={(dest) => {
            setPanel(null);
            engineRef.current?.rideTrain(dest);
          }}
        />
      )}
      {hud.mode === 'playing' && !bookTab && panel?.kind === 'ducky' && (
        <DuckyPanel
          fromDock={panel.fromDock}
          onClose={() => setPanel(null)}
          onRide={(toDock) => {
            setPanel(null);
            engineRef.current?.rideDucky(panel.fromDock, toDock);
          }}
        />
      )}
      {hud.mode === 'playing' && !bookTab && panel?.kind === 'recruiter' && (
        <RecruiterPanel
          family={hud.job.family}
          tier={hud.job.tier}
          stamps={hud.greetedIds.length + hud.collectedMemoryIds.length}
          onClose={() => setPanel(null)}
          onChoose={(family, tier) => {
            if (engineRef.current?.chooseJob(family, tier)) setPanel(null);
          }}
        />
      )}

      {/* Phone & tablet joystick + Hop button */}
      {hud.mode === 'playing' && isTouch && !bookTab && (
        <div className="fixed inset-0 z-[9] pointer-events-none">
          <TouchControls onMove={handleVirtualMove} onJump={handleVirtualJump} />
        </div>
      )}

      {/* Pause & Victory Status Modals */}
      {(hud.mode === 'paused' || hud.mode === 'victory') && !bookTab && (
        <StatusModal
          kind={hud.mode === 'victory' ? 'victory' : 'paused'}
          greetedCount={hud.greetedIds.length}
          memoryCount={hud.collectedMemoryIds.length}
          onResume={() => engineRef.current?.setMode('playing')}
          onRestart={() => engineRef.current?.resetProgress()}
          onReturnTitle={() => engineRef.current?.setMode('title')}
          onOpenColoring={() => setBookTab('coloring')}
        />
      )}

      {/* Unified Stories, Field Journal & Interactive Coloring Book Modal */}
      {bookTab && (
        <StoryBookModal
          activeTab={bookTab}
          onTabChange={setBookTab}
          onClose={() => setBookTab(null)}
          greetedIds={hud.greetedIds}
          collectedMemoryIds={hud.collectedMemoryIds}
          onTeleport={handleTeleport}
        />
      )}
    </main>
  );
}
