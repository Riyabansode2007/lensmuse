import { useState } from 'react';
import {
  Sparkles,
  Wand2,
  Camera,
  SlidersHorizontal,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import ScoreRing from './ScoreRing.jsx';
import { getPresetById } from '../data/presets.js';

const CRITERIA_LABELS = [
  { key: 'lighting', label: 'Lighting' },
  { key: 'composition', label: 'Composition' },
  { key: 'color', label: 'Color' },
  { key: 'sharpness', label: 'Sharpness' },
  { key: 'mood', label: 'Mood' },
];

export default function AnalysisPanel({
  analysis,
  isAnalyzing,
  error,
  errorCode,
  aiConfigured,
  onAnalyze,
  onRunPreviewCritique,
  onApplySuggestions,
}) {
  const [note, setNote] = useState('');

  if (isAnalyzing) {
    return (
      <div className="flex flex-col gap-5 py-2" aria-live="polite">
        <div className="flex items-center gap-3 text-sm text-ink-muted">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-accent border-t-transparent" />
          Studying lighting, framing, color, and mood…
        </div>
        <div className="h-24 rounded-2xl skeleton-shimmer" />
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-11 rounded-xl skeleton-shimmer" />
          ))}
        </div>
        <div className="h-28 rounded-2xl skeleton-shimmer" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Prompt & Action Header when no analysis yet */}
      {!analysis && (
        <div className="rounded-2xl border border-line bg-surface-elevated/60 p-4">
          <h3 className="text-sm font-semibold text-ink">AI Photography Critique</h3>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
            Score your shot across lighting, composition, color, sharpness, and mood — plus 3 practical improvements for editing now and reshooting next time.
          </p>

          <label className="mt-4 block text-xs font-medium text-ink-muted" htmlFor="photo-note">
            Optional note (e.g., “portrait for LinkedIn” or “moody travel shot”)
          </label>
          <input
            id="photo-note"
            type="text"
            maxLength={200}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Tell LensMuse what you were going for…"
            className="mt-1.5 w-full rounded-xl border border-line-strong bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-subtle focus:border-accent"
          />

          <button
            type="button"
            onClick={() => onAnalyze(note)}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
          >
            <Sparkles className="h-4 w-4" />
            Analyze Photo with AI
          </button>

          {aiConfigured === false && (
            <button
              type="button"
              onClick={onRunPreviewCritique}
              className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-full border border-line-strong bg-surface px-5 py-2 text-xs font-medium text-ink-muted transition-colors hover:text-ink"
            >
              Try Local Preview Critique (No API Key)
            </button>
          )}

          <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-snug text-ink-subtle">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
            Sent only for this analysis and never stored on our servers.
          </p>
        </div>
      )}

      {/* Error banner (honest & helpful) */}
      {error && (
        <div role="alert" className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-ink">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            <div className="space-y-2">
              <p className="font-medium text-ink">{error}</p>
              {(errorCode === 'NO_API_KEY' || errorCode === 'SERVER_UNREACHABLE') && (
                <button
                  type="button"
                  onClick={onRunPreviewCritique}
                  className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 text-xs font-semibold text-accent border border-line-strong hover:bg-surface-elevated"
                >
                  Run Local Preview Critique instead
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Results View */}
      {analysis && (
        <div className="flex flex-col gap-5 animate-fade-in">
          {/* Overall Score Card */}
          <div className="flex items-center gap-4 rounded-2xl border border-line bg-surface-elevated/70 p-4">
            <ScoreRing score={analysis.overallScore} size={78} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                    analysis.mode === 'ai'
                      ? 'bg-accent-soft text-accent'
                      : 'border border-line-strong text-ink-muted'
                  }`}
                >
                  {analysis.mode === 'ai' ? 'AI Vision' : 'Local Preview'}
                </span>
                <span className="text-[11px] text-ink-subtle truncate">{analysis.model}</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">{analysis.summary}</p>
            </div>
          </div>

          {/* Apply Suggested Edits CTA */}
          {analysis.suggestedEdits && (
            <button
              type="button"
              onClick={() => onApplySuggestions(analysis)}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-accent px-4 py-2.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
            >
              <Wand2 className="h-4 w-4" />
              Apply Suggested Edits
              {analysis.suggestedPreset && analysis.suggestedPreset !== 'none' && (
                <span className="rounded-full bg-black/15 px-2 py-0.5 text-[11px] font-medium">
                  {getPresetById(analysis.suggestedPreset).name}
                </span>
              )}
            </button>
          )}

          {/* 5 Category Scores */}
          <div className="flex flex-col gap-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Breakdown
            </h3>
            <div className="space-y-3">
              {CRITERIA_LABELS.map(({ key, label }) => {
                const entry = analysis.scores?.[key];
                if (!entry) return null;
                const pct = Math.max(0, Math.min(100, (entry.score / 10) * 100));
                return (
                  <div key={key} className="rounded-xl border border-line bg-surface p-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-ink">{label}</span>
                      <span className="font-mono font-medium text-accent">
                        {Number(entry.score).toFixed(1)}
                        <span className="text-ink-subtle">/10</span>
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-elevated">
                      <div
                        className="h-full rounded-full bg-accent transition-all duration-700 ease-out"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="mt-1.5 text-xs leading-snug text-ink-muted">{entry.reason}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Top 3 Coaching Improvements */}
          <div className="flex flex-col gap-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Top 3 Improvements
            </h3>
            <div className="space-y-3">
              {analysis.improvements?.map((item, idx) => (
                <article
                  key={`${item.title}-${idx}`}
                  className="rounded-2xl border border-line bg-surface p-3.5"
                >
                  <div className="flex items-center gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-soft font-mono text-[11px] font-semibold text-accent">
                      {idx + 1}
                    </span>
                    <h4 className="text-sm font-semibold text-ink">{item.title}</h4>
                  </div>

                  <div className="mt-3 space-y-2 text-xs leading-relaxed">
                    <div className="flex items-start gap-2 rounded-xl bg-surface-elevated/70 p-2.5">
                      <SlidersHorizontal className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                      <div>
                        <span className="font-semibold text-ink">Fix now by editing: </span>
                        <span className="text-ink-muted">{item.editNow}</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-2 rounded-xl bg-surface-elevated/40 p-2.5">
                      <Camera className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-muted" />
                      <div>
                        <span className="font-semibold text-ink">Next reshoot: </span>
                        <span className="text-ink-muted">{item.reshootTip}</span>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Re-analyze trigger */}
          <button
            type="button"
            onClick={() => onAnalyze(note)}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-line-strong px-4 py-2 text-xs font-medium text-ink-muted transition-colors hover:text-ink"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Re-analyze photo
          </button>
        </div>
      )}
    </div>
  );
}
