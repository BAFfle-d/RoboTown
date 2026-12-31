import React, { useEffect, useRef, useState } from 'react';

interface TouchControlsProps {
  onMove: (x: number, y: number) => void;
  onJump: () => void;
}

const STICK_RADIUS = 52; // px the knob can travel from center

/**
 * On-screen controls for phones and tablets.
 * Left thumb: a floating joystick that appears wherever it lands in the lower-left zone.
 * Right thumb: a big Hop button. Dragging anywhere else on the 3D view turns the camera,
 * and two fingers pinch to zoom (handled in the engine).
 */
export const TouchControls: React.FC<TouchControlsProps> = ({ onMove, onJump }) => {
  const zoneRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef<number | null>(null);
  const originRef = useRef({ x: 0, y: 0 });
  const [origin, setOrigin] = useState<{ x: number; y: number } | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  // Always release the stick if the controls unmount mid-drag
  useEffect(() => () => onMove(0, 0), [onMove]);

  const release = () => {
    pointerRef.current = null;
    setOrigin(null);
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };

  const handleDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerRef.current !== null) return;
    e.preventDefault();
    pointerRef.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    const o = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    originRef.current = o;
    setOrigin(o);
    setKnob({ x: 0, y: 0 });
  };

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== pointerRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    let dx = e.clientX - rect.left - originRef.current.x;
    let dy = e.clientY - rect.top - originRef.current.y;
    const len = Math.hypot(dx, dy);
    if (len > STICK_RADIUS) {
      dx = (dx / len) * STICK_RADIUS;
      dy = (dy / len) * STICK_RADIUS;
    }
    setKnob({ x: dx, y: dy });
    onMove(dx / STICK_RADIUS, dy / STICK_RADIUS);
  };

  const handleUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== pointerRef.current) return;
    release();
  };

  return (
    <>
      {/* Joystick zone: lower-left part of the screen */}
      <div
        ref={zoneRef}
        className="absolute left-0 bottom-0 w-[46vw] max-w-[320px] h-[42vh] max-h-[300px] pointer-events-auto"
        style={{ touchAction: 'none' }}
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerCancel={handleUp}
        aria-label="Move joystick"
        data-testid="touch-joystick"
      >
        {origin ? (
          <div
            className="absolute rounded-full border-2 border-[#faf6ee]/80 bg-[#1d312c]/25"
            style={{
              width: STICK_RADIUS * 2 + 28,
              height: STICK_RADIUS * 2 + 28,
              left: origin.x - STICK_RADIUS - 14,
              top: origin.y - STICK_RADIUS - 14,
            }}
          >
            <div
              className="absolute rounded-full bg-[#f4be2d] border-2 border-[#1d312c] storybook-shadow"
              style={{
                width: 56,
                height: 56,
                left: STICK_RADIUS + 14 - 28 + knob.x,
                top: STICK_RADIUS + 14 - 28 + knob.y,
              }}
            />
          </div>
        ) : (
          <div className="absolute left-8 bottom-8 w-[132px] h-[132px] rounded-full border-2 border-dashed border-[#faf6ee]/70 bg-[#1d312c]/15 flex items-center justify-center">
            <span
              className="text-[11px] font-display font-semibold text-[#faf6ee] text-center leading-tight"
              style={{ textShadow: '0 1px 4px rgba(15,35,30,0.75)' }}
            >
              Hold &amp; slide
              <br />
              to walk
            </span>
          </div>
        )}
      </div>

      {/* Hop button: lower-right */}
      <button
        type="button"
        className="absolute right-6 bottom-8 w-20 h-20 rounded-full font-display font-bold text-base text-[#1d312c] bg-[#faf6ee] border-2 border-[#1d312c] storybook-shadow active:scale-95 active:bg-[#f4be2d] pointer-events-auto"
        style={{ touchAction: 'none' }}
        onPointerDown={(e) => {
          e.preventDefault();
          onJump();
        }}
        aria-label="Hop"
        data-testid="touch-hop"
      >
        Hop
      </button>
    </>
  );
};

/** True on phones, tablets and touch laptops, or when the page is opened with ?touch=1. */
export function detectTouchDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (params.get('touch') === '1') return true;
  if (params.get('touch') === '0') return false;
  return (
    window.matchMedia?.('(pointer: coarse)').matches ||
    'ontouchstart' in window ||
    (navigator.maxTouchPoints ?? 0) > 0
  );
}
