import React, { useRef, useState } from 'react';
import { Download, RotateCcw, Sparkles, Undo2 } from 'lucide-react';
import { soundFx } from '../world/audio';
import { COLORING_PAGES, COLORING_PALETTE, type ColoringPageSpec } from '../world/storyData';

interface ColoringStudioProps {
  initialPageId?: ColoringPageSpec['id'];
}

export const ColoringStudio: React.FC<ColoringStudioProps> = ({ initialPageId = 'tatertown' }) => {
  const [pageId, setPageId] = useState<ColoringPageSpec['id']>(initialPageId);
  const [activeHex, setActiveHex] = useState<string>(COLORING_PALETTE[0].hex);
  const [fillsByPage, setFillsByPage] = useState<Record<string, Record<string, string>>>({});
  const [historyByPage, setHistoryByPage] = useState<Record<string, Array<Record<string, string>>>>({});
  const [saveNote, setSaveNote] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const page = COLORING_PAGES.find((p) => p.id === pageId) ?? COLORING_PAGES[0];
  const fills = fillsByPage[page.id] ?? {};
  const coloredCount = Object.keys(fills).length;

  const paintRegion = (regionId: string) => {
    soundFx.playColorPop();
    const prev = fillsByPage[page.id] ?? {};
    setHistoryByPage((h) => ({
      ...h,
      [page.id]: [...(h[page.id] ?? []), prev],
    }));
    setFillsByPage((f) => ({
      ...f,
      [page.id]: { ...prev, [regionId]: activeHex },
    }));
  };

  const handleUndo = () => {
    const stack = historyByPage[page.id] ?? [];
    if (stack.length === 0) return;
    const previous = stack[stack.length - 1];
    setHistoryByPage((h) => ({ ...h, [page.id]: stack.slice(0, -1) }));
    setFillsByPage((f) => ({ ...f, [page.id]: previous }));
  };

  const handleClear = () => {
    const prev = fillsByPage[page.id] ?? {};
    if (Object.keys(prev).length === 0) return;
    setHistoryByPage((h) => ({ ...h, [page.id]: [...(h[page.id] ?? []), prev] }));
    setFillsByPage((f) => ({ ...f, [page.id]: {} }));
  };

  const handleAutoColor = () => {
    soundFx.playMemoryCollect();
    const prev = fillsByPage[page.id] ?? {};
    setHistoryByPage((h) => ({ ...h, [page.id]: [...(h[page.id] ?? []), prev] }));
    const hinted: Record<string, string> = {};
    for (const r of page.regions) {
      hinted[r.id] = r.hintHex;
    }
    setFillsByPage((f) => ({ ...f, [page.id]: hinted }));
  };

  const handleDownloadPng = () => {
    const svgEl = svgRef.current;
    if (!svgEl) return;
    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(svgEl);
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1280;
      canvas.height = 840;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const pngUrl = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = pngUrl;
        link.download = `robotown-${page.id}.png`;
        link.click();
        setSaveNote(`Saved robotown-${page.id}.png!`);
        setTimeout(() => setSaveNote(null), 2600);
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Page Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {COLORING_PAGES.map((p) => {
            const active = p.id === page.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setPageId(p.id)}
                className={`px-3.5 py-2 rounded-xl text-sm font-display font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#2f6ea8] text-[#faf6ee]'
                    : 'bg-[#ede5d4] text-[#1d312c] hover:bg-[#e1d6be]'
                }`}
              >
                {p.id === 'tatertown'
                  ? 'RoboTaterTown'
                  : p.id === 'robovet'
                    ? 'RoboVet Pets'
                    : 'RoboDuckies'}
              </button>
            );
          })}
        </div>

        <div className="text-xs font-semibold text-[#546e66] tabular-nums">
          {coloredCount} of {page.regions.length} shapes colored
        </div>
      </div>

      {/* Main Layout: Canvas + Crayon Palette */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_220px] gap-4 items-start">
        <div className="bg-white rounded-2xl border-2 border-[#1d312c] overflow-hidden shadow-inner">
          <div className="px-4 py-2 bg-[#f5efe2] border-b border-[#dfd3ba] flex items-center justify-between">
            <div>
              <div className="font-display font-semibold text-base text-[#1d312c]">
                {page.title}
              </div>
              <div className="text-xs text-[#4b635c]">{page.subtitle}</div>
            </div>
            {saveNote && (
              <span className="text-xs font-semibold text-[#2d7a42]">{saveNote}</span>
            )}
          </div>

          <svg
            ref={svgRef}
            viewBox="0 0 640 420"
            className="w-full h-auto block cursor-crosshair bg-white"
            role="img"
            aria-label={`Coloring page: ${page.title}`}
            data-testid="coloring-svg"
          >
            {page.regions.map((region) => (
              <path
                key={region.id}
                d={region.d}
                data-region={region.id}
                fill={fills[region.id] ?? '#ffffff'}
                stroke="#1d312c"
                strokeWidth="4"
                strokeLinejoin="round"
                className="transition-colors duration-150 hover:opacity-90"
                onClick={() => paintRegion(region.id)}
              >
                <title>Color {region.label}</title>
              </path>
            ))}
            <g
              dangerouslySetInnerHTML={{ __html: page.lineDetailsSvg }}
              style={{ pointerEvents: 'none' }}
            />
          </svg>
        </div>

        {/* Crayon Box & Actions */}
        <div className="flex flex-col gap-3">
          <div className="bg-[#f5efe2] rounded-2xl p-3.5 border border-[#dfd3ba]">
            <div className="font-display font-semibold text-sm text-[#1d312c] mb-2.5">
              Crayon Box
            </div>
            <div className="grid grid-cols-4 gap-2">
              {COLORING_PALETTE.map((c) => {
                const selected = c.hex === activeHex;
                return (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => setActiveHex(c.hex)}
                    aria-label={`Select color ${c.name}`}
                    title={c.name}
                    className={`w-full aspect-square rounded-xl border-2 transition-transform ${
                      selected
                        ? 'border-[#1d312c] scale-110 shadow-md'
                        : 'border-white hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                );
              })}
            </div>
            <div className="mt-2.5 text-xs text-[#4b635c] flex items-center gap-2">
              <span
                className="w-4 h-4 rounded border border-[#1d312c] inline-block shrink-0"
                style={{ backgroundColor: activeHex }}
              />
              <span>
                {COLORING_PALETTE.find((c) => c.hex === activeHex)?.name ?? 'Selected color'}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={handleAutoColor}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm font-display font-semibold bg-[#f4be2d] text-[#1d312c] hover:bg-[#e5ae1e] flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              Fill Storybook Colors
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleUndo}
                disabled={(historyByPage[page.id] ?? []).length === 0}
                className="px-3 py-2 rounded-xl text-xs font-semibold bg-[#ede5d4] text-[#1d312c] hover:bg-[#e1d6be] disabled:opacity-45 flex items-center justify-center gap-1.5"
              >
                <Undo2 className="w-3.5 h-3.5" />
                Undo
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="px-3 py-2 rounded-xl text-xs font-semibold bg-[#ede5d4] text-[#1d312c] hover:bg-[#e1d6be] flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Clear
              </button>
            </div>
            <button
              type="button"
              onClick={handleDownloadPng}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm font-display font-semibold bg-[#2f6ea8] text-[#faf6ee] hover:bg-[#245a8b] flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              Save Coloring Page
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
