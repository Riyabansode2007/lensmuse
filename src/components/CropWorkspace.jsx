import { useRef, useState } from 'react';
import { RotateCcw, Check } from 'lucide-react';
import CompositionOverlay, { COMPOSITION_GUIDES } from './CompositionOverlay.jsx';

export const ASPECT_RATIOS = [
  { id: 'free', label: 'Free', ratio: null },
  { id: '1:1', label: '1:1', ratio: 1 },
  { id: '4:5', label: '4:5', ratio: 4 / 5 },
  { id: '3:2', label: '3:2', ratio: 3 / 2 },
  { id: '16:9', label: '16:9', ratio: 16 / 9 },
];

const FULL_CROP = { x: 0, y: 0, width: 1, height: 1 };
const MIN_SIZE = 0.12;

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

/**
 * Interactive normalized crop box overlaid on the full uncropped image.
 */
export function CropOverlay({ crop, onChange, guide, imageAspect = 1.5 }) {
  const containerRef = useRef(null);
  const dragState = useRef(null);

  const startDrag = (mode, e) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    dragState.current = {
      mode,
      startX: e.clientX,
      startY: e.clientY,
      rectW: rect.width,
      rectH: rect.height,
      orig: { ...crop },
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handleMove = (e) => {
    const s = dragState.current;
    if (!s) return;
    const dx = (e.clientX - s.startX) / s.rectW;
    const dy = (e.clientY - s.startY) / s.rectH;
    const o = s.orig;

    if (s.mode === 'move') {
      const x = clamp(o.x + dx, 0, 1 - o.width);
      const y = clamp(o.y + dy, 0, 1 - o.height);
      onChange({ ...o, x, y });
      return;
    }

    let left = o.x;
    let top = o.y;
    let right = o.x + o.width;
    let bottom = o.y + o.height;

    if (s.mode.includes('w')) left = clamp(o.x + dx, 0, right - MIN_SIZE);
    if (s.mode.includes('e')) right = clamp(o.x + o.width + dx, left + MIN_SIZE, 1);
    if (s.mode.includes('n')) top = clamp(o.y + dy, 0, bottom - MIN_SIZE);
    if (s.mode.includes('s')) bottom = clamp(o.y + o.height + dy, top + MIN_SIZE, 1);

    onChange({
      x: left,
      y: top,
      width: right - left,
      height: bottom - top,
    });
  };

  const endDrag = () => {
    dragState.current = null;
  };

  // Unused param guard (available for future locked-ratio resizing)
  void imageAspect;

  const boxStyle = {
    left: `${crop.x * 100}%`,
    top: `${crop.y * 100}%`,
    width: `${crop.width * 100}%`,
    height: `${crop.height * 100}%`,
  };

  const handleClass =
    'absolute h-4 w-4 rounded-sm border-2 border-accent bg-white shadow-md touch-none';

  return (
    <div
      ref={containerRef}
      onPointerMove={handleMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      className="absolute inset-0 select-none touch-none"
    >
      {/* Dimmed exterior mask using box-shadow trick */}
      <div
        onPointerDown={(e) => startDrag('move', e)}
        style={{
          ...boxStyle,
          boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.58)',
        }}
        className="absolute cursor-move border border-white/90"
      >
        <CompositionOverlay guide={guide} />

        {/* Corner resize handles */}
        <button
          type="button"
          aria-label="Resize crop from top left"
          onPointerDown={(e) => startDrag('nw', e)}
          className={`${handleClass} -left-2 -top-2 cursor-nwse-resize`}
        />
        <button
          type="button"
          aria-label="Resize crop from top right"
          onPointerDown={(e) => startDrag('ne', e)}
          className={`${handleClass} -right-2 -top-2 cursor-nesw-resize`}
        />
        <button
          type="button"
          aria-label="Resize crop from bottom left"
          onPointerDown={(e) => startDrag('sw', e)}
          className={`${handleClass} -bottom-2 -left-2 cursor-nesw-resize`}
        />
        <button
          type="button"
          aria-label="Resize crop from bottom right"
          onPointerDown={(e) => startDrag('se', e)}
          className={`${handleClass} -bottom-2 -right-2 cursor-nwse-resize`}
        />
      </div>
    </div>
  );
}

/**
 * Inspector panel controls for aspect ratio, guides, reset & apply crop.
 */
export function CropControls({
  imageAspect,
  crop,
  activeRatio,
  onSelectRatio,
  guide,
  onSelectGuide,
  onReset,
  onDone,
}) {
  const computeRatioCrop = (ratioObj) => {
    if (!ratioObj.ratio || !imageAspect) return null;
    // Compute largest centered crop matching target pixel aspect ratio
    const targetNormRatio = ratioObj.ratio / imageAspect;
    let w = 1;
    let h = 1;
    if (targetNormRatio > 1) {
      h = 1 / targetNormRatio;
    } else {
      w = targetNormRatio;
    }
    const x = (1 - w) / 2;
    const y = (1 - h) / 2;
    return { x, y, width: w, height: h };
  };

  const isUncropped =
    crop.x < 0.005 && crop.y < 0.005 && crop.width > 0.99 && crop.height > 0.99;

  return (
    <div className="flex flex-col gap-6">
      {/* Aspect Ratio */}
      <div>
        <div className="mb-2.5 flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Aspect Ratio
          </h3>
          <span className="font-mono text-xs text-ink-subtle">
            {Math.round(crop.width * 100)}% × {Math.round(crop.height * 100)}%
          </span>
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {ASPECT_RATIOS.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => {
                const next = computeRatioCrop(r);
                onSelectRatio(r.id, next || undefined);
              }}
              className={`rounded-xl border px-2 py-2 text-xs font-medium transition-colors ${
                activeRatio === r.id
                  ? 'border-accent bg-accent-soft text-accent'
                  : 'border-line bg-surface-elevated text-ink-muted hover:text-ink'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Composition Guides */}
      <div>
        <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-ink-muted">
          Composition Guide
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {COMPOSITION_GUIDES.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => onSelectGuide(g.id)}
              className={`rounded-xl border px-3 py-2 text-left text-xs font-medium transition-colors ${
                guide === g.id
                  ? 'border-accent bg-accent-soft text-accent'
                  : 'border-line bg-surface-elevated text-ink-muted hover:text-ink'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      <p className="text-xs leading-relaxed text-ink-muted">
        Drag inside the box to reposition your frame, or pull any corner handle to tighten the composition around the accent power points.
      </p>

      {/* Actions */}
      <div className="flex items-center gap-2.5 pt-2">
        <button
          type="button"
          onClick={() => onReset(FULL_CROP)}
          disabled={isUncropped}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-line-strong px-4 py-2.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink disabled:opacity-40"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
        <button
          type="button"
          onClick={onDone}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-accent px-4 py-2.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
        >
          <Check className="h-4 w-4" />
          Apply Crop
        </button>
      </div>
    </div>
  );
}
