import { useState } from 'react';
import { Calendar, ArrowUpRight, Camera, SlidersHorizontal } from 'lucide-react';
import { PHOTO_TRENDS, TREND_CATEGORIES, TRENDS_META } from '../data/trends.js';
import { getPresetById } from '../data/presets.js';

function formatDate(iso) {
  try {
    return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return iso;
  }
}

export default function TrendsPage({ onTryPreset }) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const visibleTrends =
    selectedCategory === 'All'
      ? PHOTO_TRENDS
      : PHOTO_TRENDS.filter((item) => item.category === selectedCategory);

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:px-8 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1 text-xs font-medium text-ink-muted">
            <Calendar className="h-3.5 w-3.5 text-accent" />
            <span>Last updated: {formatDate(TRENDS_META.lastUpdated)}</span>
            <span className="text-ink-subtle">·</span>
            <span className="text-accent">{TRENDS_META.edition}</span>
          </div>
          <h1 className="font-display text-4xl tracking-tight text-ink sm:text-5xl">
            Current Photography <span className="italic text-accent">Aesthetics</span>
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
            {TRENDS_META.curatorNote}
          </p>
        </div>

        {/* Category Filter Pills */}
        <div
          role="group"
          aria-label="Filter trends by category"
          className="flex flex-wrap gap-1.5"
        >
          {TREND_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-accent text-accent-ink'
                    : 'border border-line bg-surface text-ink-muted hover:text-ink'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Trends Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {visibleTrends.map((trend, index) => {
          const preset = getPresetById(trend.presetId);
          const isLead = index === 0 && selectedCategory === 'All';

          return (
            <article
              key={trend.id}
              className={`group flex flex-col overflow-hidden rounded-3xl border border-line bg-surface transition-colors hover:border-line-strong ${
                isLead ? 'lg:col-span-2 lg:grid lg:grid-cols-[1.15fr_1fr]' : ''
              }`}
            >
              {/* Photo */}
              <div
                className={`relative overflow-hidden bg-surface-elevated ${
                  isLead ? 'aspect-[3/2] lg:aspect-auto lg:h-full' : 'aspect-[3/2]'
                }`}
              >
                <img
                  src={trend.image}
                  alt={trend.imageAlt}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <span className="absolute left-3.5 top-3.5 rounded-full bg-black/60 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                  {trend.category}
                </span>
              </div>

              {/* Copy & Recipe */}
              <div className="flex flex-col justify-between gap-5 p-6">
                <div>
                  <h2 className="font-display text-3xl tracking-tight text-ink">
                    {trend.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    {trend.summary}
                  </p>
                  <p className="mt-2.5 text-xs leading-relaxed text-ink-subtle">
                    <strong className="font-medium text-ink-muted">Why it resonates now:</strong>{' '}
                    {trend.whyNow}
                  </p>

                  {/* Palette */}
                  <div className="mt-4 flex items-center gap-2">
                    <span className="text-[11px] uppercase tracking-wider text-ink-subtle">
                      Palette
                    </span>
                    <div className="flex items-center gap-1.5">
                      {trend.palette.map((hex) => (
                        <span
                          key={hex}
                          title={hex}
                          className="h-5 w-5 rounded-full border border-white/15 shadow-sm"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Recipe */}
                  <div className="mt-5 space-y-2 rounded-2xl bg-surface-elevated/60 p-4 text-xs">
                    <div className="flex items-center gap-1.5 font-semibold text-ink">
                      <SlidersHorizontal className="h-3.5 w-3.5 text-accent" />
                      Quick Edit Recipe
                    </div>
                    <ul className="space-y-1 text-ink-muted">
                      {trend.recipe.map((step) => (
                        <li key={step} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="flex items-start gap-1.5 border-t border-line pt-2.5 text-ink-muted">
                      <Camera className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-subtle" />
                      <span>{trend.reshootTip}</span>
                    </div>
                  </div>
                </div>

                {/* Try preset in Studio */}
                <button
                  type="button"
                  onClick={() => onTryPreset(preset.id)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-accent/50 bg-accent-soft px-5 py-2.5 text-sm font-semibold text-accent transition-colors hover:bg-accent hover:text-accent-ink sm:w-auto sm:self-start"
                >
                  Try “{preset.name}” in Studio
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Refreshable data file note */}
      <div className="rounded-2xl border border-line bg-surface-elevated/50 px-5 py-4 text-xs leading-relaxed text-ink-muted">
        <strong className="font-semibold text-ink">Easy to keep fresh:</strong> All trends on this page load from a single editable data file (<code className="font-mono text-accent">src/data/trends.js</code>). Update the aesthetics, recipes, or <code className="font-mono text-accent">lastUpdated</code> date anytime without touching the UI or backend.
      </div>
    </div>
  );
}
