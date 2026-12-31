import React from 'react';
import type { StoryPanel } from '../world/storyData';

/**
 * Hand-crafted inline storybook SVG illustrations for RoboTaterTown & RoboVet chapters.
 */
export const StoryPanelArt: React.FC<{ sceneKey: StoryPanel['sceneKey'] }> = ({ sceneKey }) => {
  switch (sceneKey) {
    case 'tater-soil':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-auto block rounded-xl border border-[#dfd3ba]">
          <rect width="320" height="118" fill="#bce6f7" />
          <circle cx="268" cy="40" r="22" fill="#f4be2d" />
          <rect y="110" width="320" height="70" fill="#82bd73" />
          <path d="M0 142 Q160 124 320 142 V180 H0 Z" fill="#7c5639" />
          {/* Spudnik Potatobot */}
          <ellipse cx="156" cy="108" rx="34" ry="40" fill="#c98e54" stroke="#1d312c" strokeWidth="3" />
          <path d="M124 114 Q156 126 188 114 A34 40 0 0 1 124 114 Z" fill="#2f6ea8" stroke="#1d312c" strokeWidth="2.5" />
          <rect x="136" y="88" width="40" height="18" rx="8" fill="#1d312c" />
          <circle cx="147" cy="97" r="3" fill="#ffe680" />
          <circle cx="165" cy="97" r="3" fill="#ffe680" />
          <path d="M156 68 L156 54" stroke="#1d312c" strokeWidth="3" />
          <ellipse cx="145" cy="52" rx="11" ry="5" fill="#4ca65d" transform="rotate(-25 145 52)" stroke="#1d312c" strokeWidth="2" />
          <ellipse cx="167" cy="52" rx="11" ry="5" fill="#4ca65d" transform="rotate(25 167 52)" stroke="#1d312c" strokeWidth="2" />
          {/* Happy earthworm peeking */}
          <path d="M72 152 Q78 136 88 148" fill="none" stroke="#e89a9e" strokeWidth="7" strokeLinecap="round" />
          <circle cx="242" cy="152" r="10" fill="#d9a15b" stroke="#1d312c" strokeWidth="2" />
        </svg>
      );
    case 'tater-rain':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-auto block rounded-xl border border-[#dfd3ba]">
          <rect width="320" height="118" fill="#a8d8ee" />
          <rect y="114" width="320" height="66" fill="#77b870" />
          <path d="M0 144 Q120 120 220 146 Q270 158 320 132 V180 H0 Z" fill="#35aac2" />
          {/* Windmill */}
          <polygon points="88,70 102,70 112,138 78,138" fill="#f7f1e3" stroke="#1d312c" strokeWidth="2.5" />
          <g transform="translate(95 70)">
            <rect x="-4" y="-36" width="8" height="36" fill="#2f6ea8" stroke="#1d312c" strokeWidth="2" />
            <rect x="-4" y="0" width="8" height="36" fill="#2f6ea8" stroke="#1d312c" strokeWidth="2" />
            <rect x="-36" y="-4" width="36" height="8" fill="#2f6ea8" stroke="#1d312c" strokeWidth="2" />
            <rect x="0" y="-4" width="36" height="8" fill="#2f6ea8" stroke="#1d312c" strokeWidth="2" />
            <circle r="6" fill="#e07b42" stroke="#1d312c" strokeWidth="2" />
          </g>
          {/* Bamboo drip channel */}
          <path d="M110 128 L230 128" stroke="#c9935b" strokeWidth="8" strokeLinecap="round" />
          <circle cx="152" cy="140" r="4" fill="#6ad5f5" />
          <circle cx="182" cy="142" r="4" fill="#6ad5f5" />
          <circle cx="212" cy="140" r="4" fill="#6ad5f5" />
        </svg>
      );
    case 'tater-sprout':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-auto block rounded-xl border border-[#dfd3ba]">
          <rect width="320" height="118" fill="#d9f1fa" />
          <polygon points="100,10 190,10 230,120 70,120" fill="#ffe98f" opacity="0.55" />
          <circle cx="145" cy="24" r="18" fill="#f4be2d" />
          <rect y="116" width="320" height="64" fill="#81bf6c" />
          {/* Greenhouse dome */}
          <path d="M88 128 A72 60 0 0 1 232 128 Z" fill="#e7f9fc" opacity="0.86" stroke="#1d312c" strokeWidth="3" />
          <path d="M160 68 V128 M124 80 V128 M196 80 V128" stroke="#2f6ea8" strokeWidth="2" opacity="0.6" />
          {/* Sprouts inside */}
          <path d="M132 128 Q122 104 140 100 Q150 112 132 128 Z" fill="#439457" />
          <path d="M188 128 Q174 100 194 96 Q204 114 188 128 Z" fill="#439457" />
          <path d="M160 128 Q144 92 166 88 Q182 108 160 128 Z" fill="#52a35f" />
        </svg>
      );
    case 'tater-harvest':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-auto block rounded-xl border border-[#dfd3ba]">
          <rect width="320" height="122" fill="#ffdca8" />
          <rect y="118" width="320" height="62" fill="#77b368" />
          {/* Barn */}
          <polygon points="36,80 90,42 144,80" fill="#c95647" stroke="#1d312c" strokeWidth="2.5" />
          <rect x="46" y="80" width="88" height="52" fill="#faf4e6" stroke="#1d312c" strokeWidth="2.5" />
          {/* Overflowing crate of golden potatoes */}
          <rect x="172" y="106" width="94" height="44" rx="4" fill="#c98e54" stroke="#1d312c" strokeWidth="2.5" />
          <ellipse cx="196" cy="102" rx="16" ry="12" fill="#f4be2d" stroke="#1d312c" strokeWidth="2" />
          <ellipse cx="222" cy="96" rx="17" ry="13" fill="#d49646" stroke="#1d312c" strokeWidth="2" />
          <ellipse cx="246" cy="102" rx="15" ry="12" fill="#9b72ad" stroke="#1d312c" strokeWidth="2" />
          {/* Parade banner flags */}
          <path d="M16 28 Q160 66 304 28" fill="none" stroke="#1d312c" strokeWidth="2" />
          <polygon points="60,40 76,43 68,58" fill="#e86f7b" />
          <polygon points="150,48 168,48 159,64" fill="#2f6ea8" />
          <polygon points="240,42 256,39 248,56" fill="#439457" />
        </svg>
      );
    case 'vet-rescue':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-auto block rounded-xl border border-[#dfd3ba]">
          <rect width="320" height="118" fill="#bfe3f7" />
          <rect y="114" width="320" height="66" fill="#73b870" />
          {/* Radio sonar rings */}
          <circle cx="122" cy="70" r="24" fill="none" stroke="#2f6ea8" strokeWidth="2.5" opacity="0.55" />
          <circle cx="122" cy="70" r="40" fill="none" stroke="#2f6ea8" strokeWidth="2" opacity="0.35" />
          {/* Dogatron silhouette */}
          <rect x="76" y="102" width="66" height="32" rx="14" fill="#d9b583" stroke="#1d312c" strokeWidth="2.5" />
          <circle cx="136" cy="90" r="20" fill="#d9b583" stroke="#1d312c" strokeWidth="2.5" />
          <polygon points="122,74 110,50 132,64" fill="#2f6ea8" stroke="#1d312c" strokeWidth="2" />
          <polygon points="148,74 162,50 140,64" fill="#2f6ea8" stroke="#1d312c" strokeWidth="2" />
          <circle cx="144" cy="88" r="3" fill="#1d312c" />
          {/* Cozy clinic dome in background */}
          <path d="M196 124 A48 42 0 0 1 292 124 Z" fill="#5aa86f" stroke="#1d312c" strokeWidth="2.5" />
          <rect x="234" y="96" width="20" height="28" rx="8" fill="#faf6ee" />
        </svg>
      );
    case 'vet-craft':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-auto block rounded-xl border border-[#dfd3ba]">
          <rect width="320" height="180" fill="#eef4ee" />
          {/* Workbench */}
          <rect x="30" y="116" width="260" height="16" rx="4" fill="#c9935b" stroke="#1d312c" strokeWidth="2.5" />
          {/* Heart emblem */}
          <path d="M160 54 C144 30 116 44 134 70 L160 88 L186 70 C204 44 176 30 160 54 Z" fill="#e86f7b" stroke="#1d312c" strokeWidth="2.5" />
          {/* Gentle bionic paw prototype */}
          <rect x="76" y="76" width="24" height="40" rx="8" fill="#2f6ea8" stroke="#1d312c" strokeWidth="2.5" />
          <circle cx="88" cy="86" r="5" fill="#f4be2d" />
          {/* Solar heater core prototype */}
          <circle cx="228" cy="94" r="22" fill="#e07b42" stroke="#1d312c" strokeWidth="2.5" />
          <circle cx="228" cy="94" r="10" fill="#ffe699" />
          <rect x="218" y="138" width="40" height="10" rx="5" fill="#439457" />
        </svg>
      );
    case 'vet-meow':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-auto block rounded-xl border border-[#dfd3ba]">
          <rect width="320" height="180" fill="#fff0dd" />
          {/* Warm glow behind Meow Meow */}
          <circle cx="160" cy="98" r="64" fill="#ffc98a" opacity="0.45" />
          {/* Cushion */}
          <ellipse cx="160" cy="146" rx="84" ry="20" fill="#439457" stroke="#1d312c" strokeWidth="2.5" />
          {/* Meow Meow */}
          <ellipse cx="160" cy="112" rx="40" ry="32" fill="#f7f1e3" stroke="#1d312c" strokeWidth="2.5" />
          <circle cx="160" cy="112" r="16" fill="#e07b42" />
          <circle cx="160" cy="70" r="26" fill="#f7f1e3" stroke="#1d312c" strokeWidth="2.5" />
          <polygon points="138,56 142,32 156,48" fill="#e07b42" stroke="#1d312c" strokeWidth="2" />
          <polygon points="182,56 178,32 164,48" fill="#e07b42" stroke="#1d312c" strokeWidth="2" />
          <circle cx="151" cy="68" r="3" fill="#1d312c" />
          <circle cx="169" cy="68" r="3" fill="#1d312c" />
          <rect x="114" y="114" width="18" height="28" rx="6" fill="#2f6ea8" stroke="#1d312c" strokeWidth="2" />
        </svg>
      );
    case 'vet-dogatron':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-auto block rounded-xl border border-[#dfd3ba]">
          <rect width="320" height="122" fill="#bce6f7" />
          <rect y="116" width="320" height="64" fill="#77b870" />
          {/* Happy Dogatron running */}
          <rect x="102" y="92" width="96" height="44" rx="20" fill="#d9b583" stroke="#1d312c" strokeWidth="2.5" />
          <rect x="136" y="92" width="30" height="44" fill="#2f6ea8" stroke="#1d312c" strokeWidth="2" />
          <circle cx="204" cy="76" r="26" fill="#d9b583" stroke="#1d312c" strokeWidth="2.5" />
          <polygon points="186,58 170,30 196,48" fill="#2f6ea8" stroke="#1d312c" strokeWidth="2" />
          <polygon points="218,58 234,30 208,48" fill="#2f6ea8" stroke="#1d312c" strokeWidth="2" />
          <rect x="180" y="130" width="16" height="28" rx="4" fill="#f7f1e3" stroke="#1d312c" strokeWidth="2" />
          <rect x="114" y="130" width="16" height="28" rx="4" fill="#d9b583" stroke="#1d312c" strokeWidth="2" />
          {/* Wagging beacon tail */}
          <line x1="102" y1="98" x2="72" y2="66" stroke="#c9935b" strokeWidth="7" strokeLinecap="round" />
          <circle cx="68" cy="62" r="9" fill="#f4be2d" stroke="#1d312c" strokeWidth="2" />
        </svg>
      );
  }
};
