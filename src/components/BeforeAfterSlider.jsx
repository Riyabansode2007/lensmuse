import { useRef, useState, useCallback } from 'react';
import { MoveHorizontal } from 'lucide-react';

/**
 * Accessible Before/After comparison slider supporting mouse drag, touch drag,
 * click-to-jump, and keyboard arrows (Left/Right).
 * Accepts arbitrary `before` and `after` media elements (img, canvas wrappers, etc.).
 */
export default function BeforeAfterSlider({
  before,
  after,
  beforeLabel = 'Before',
  afterLabel = 'After',
  initialPosition = 50,
  className = '',
  style,
  showLabels = true,
  aspectClass = 'aspect-[3/2]',
}) {
  const containerRef = useRef(null);
  const [position, setPosition] = useState(initialPosition);
  const [dragging, setDragging] = useState(false);

  const updatePosition = useCallback((clientX) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(0, Math.min(100, pct)));
  }, []);

  const handlePointerDown = (e) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setDragging(true);
    updatePosition(e.clientX);
  };

  const handlePointerMove = (e) => {
    if (!dragging) return;
    updatePosition(e.clientX);
  };

  const handlePointerUp = () => setDragging(false);

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPosition((p) => Math.max(0, p - 4));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPosition((p) => Math.min(100, p + 4));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setPosition(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setPosition(100);
    }
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={style}
      className={`relative select-none overflow-hidden rounded-2xl bg-surface-elevated touch-none cursor-ew-resize ${aspectClass} ${className}`}
    >
      {/* After layer (full width underneath) */}
      <div className="absolute inset-0 flex items-center justify-center">{after}</div>

      {/* Before layer (clipped from right using clip-path for razor-sharp alignment) */}
      <div
        className="absolute inset-0 flex items-center justify-center"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        {before}
      </div>

      {/* Labels */}
      {showLabels && (
        <>
          <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium tracking-wide text-white backdrop-blur-md">
            {beforeLabel}
          </span>
          <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium tracking-wide text-accent backdrop-blur-md">
            {afterLabel}
          </span>
        </>
      )}

      {/* Divider line & draggable handle */}
      <div
        className="pointer-events-none absolute bottom-0 top-0 w-px bg-white/85 shadow-[0_0_12px_rgba(0,0,0,0.6)]"
        style={{ left: `${position}%` }}
      >
        <div
          role="slider"
          tabIndex={0}
          aria-label="Before and after comparison position"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(position)}
          onKeyDown={handleKeyDown}
          className={`pointer-events-auto absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/80 bg-black/65 text-white shadow-lg backdrop-blur-md transition-transform ${
            dragging ? 'scale-110' : 'hover:scale-105'
          }`}
        >
          <MoveHorizontal className="h-4 w-4 text-accent" />
        </div>
      </div>
    </div>
  );
}
