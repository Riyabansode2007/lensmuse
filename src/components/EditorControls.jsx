import { Wand2, RotateCcw, Download, Check } from 'lucide-react';
import { STYLE_PRESETS } from '../data/presets.js';

const SLIDERS = [
  { key: 'exposure', label: 'Exposure', min: -50, max: 50, unit: '' },
  { key: 'contrast', label: 'Contrast', min: -50, max: 50, unit: '' },
  { key: 'warmth', label: 'Warmth', min: -50, max: 50, unit: '' },
  { key: 'saturation', label: 'Saturation', min: -50, max: 50, unit: '' },
  { key: 'sharpness', label: 'Sharpness', min: 0, max: 50, unit: '' },
];

export function AdjustmentsPanel({
  adjustments,
  onChange,
  onAutoEnhance,
  onReset,
}) {
  const hasEdits = Object.values(adjustments).some((v) => v !== 0);

  return (
    <div className="flex flex-col gap-5">
      {/* One-click Auto Enhance */}
      <button
        type="button"
        onClick={onAutoEnhance}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-accent px-4 py-2.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
      >
        <Wand2 className="h-4 w-4" />
        Auto-Enhance
      </button>

      {/* Sliders */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Light & Color
          </h3>
          <button
            type="button"
            onClick={onReset}
            disabled={!hasEdits}
            className="inline-flex items-center gap-1 text-xs font-medium text-ink-subtle transition-colors hover:text-ink disabled:opacity-40"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </div>

        {SLIDERS.map((s) => {
          const val = adjustments[s.key] ?? 0;
          const display = val > 0 ? `+${val}` : `${val}`;
          return (
            <div key={s.key} className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor={`slider-${s.key}`}
                  className="font-medium text-ink cursor-pointer"
                  title="Double-click to reset"
                  onDoubleClick={() => onChange(s.key, 0)}
                >
                  {s.label}
                </label>
                <span className="font-mono text-ink-muted tabular-nums">
                  {display}
                  {s.unit}
                </span>
              </div>
              <input
                id={`slider-${s.key}`}
                type="range"
                min={s.min}
                max={s.max}
                step={1}
                value={val}
                onChange={(e) => onChange(s.key, Number(e.target.value))}
                className="muse-slider"
              />
            </div>
          );
        })}

        <p className="text-[11px] text-ink-subtle">
          Tip: Double-click any slider label to reset that control to 0.
        </p>
      </div>
    </div>
  );
}

export function PresetsPanel({ activePresetId, onSelectPreset }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
          Signature Looks
        </h3>
        <span className="text-[11px] text-ink-subtle">Non-destructive</span>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {STYLE_PRESETS.map((preset) => {
          const isActive = activePresetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset)}
              className={`group flex flex-col overflow-hidden rounded-2xl border text-left transition-all ${
                isActive
                  ? 'border-accent bg-accent-soft ring-1 ring-accent/40'
                  : 'border-line bg-surface hover:border-line-strong'
              }`}
            >
              <div
                className="relative h-14 w-full"
                style={{ background: preset.swatch }}
              >
                {isActive && (
                  <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-black/65 text-accent backdrop-blur-sm">
                    <Check className="h-3 w-3" />
                  </span>
                )}
              </div>
              <div className="p-2.5">
                <p className="text-xs font-semibold text-ink">{preset.name}</p>
                <p className="mt-0.5 text-[11px] leading-snug text-ink-muted">
                  {preset.tagline}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ExportFooter({ format, onFormatChange, onDownload, isExporting, dimensions }) {
  return (
    <div className="border-t border-line pt-4">
      <div className="mb-3 flex items-center justify-between text-xs">
        <span className="text-ink-muted">High-quality export</span>
        <div className="flex items-center gap-1 rounded-full border border-line bg-surface-elevated p-0.5">
          {[
            { id: 'image/jpeg', label: 'JPG' },
            { id: 'image/png', label: 'PNG' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onFormatChange(opt.id)}
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                format === opt.id
                  ? 'bg-surface text-ink shadow-sm'
                  : 'text-ink-subtle hover:text-ink'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={onDownload}
        disabled={isExporting}
        className="flex w-full items-center justify-center gap-2 rounded-full border border-accent/60 bg-accent-soft px-4 py-2.5 text-sm font-semibold text-accent transition-colors hover:bg-accent hover:text-accent-ink disabled:opacity-50"
      >
        <Download className="h-4 w-4" />
        {isExporting ? 'Preparing download…' : 'Download Edited Photo'}
      </button>

      {dimensions && (
        <p className="mt-2 text-center font-mono text-[10px] text-ink-subtle">
          Full resolution: {dimensions.width} × {dimensions.height} px
        </p>
      )}
    </div>
  );
}
