import { useEffect, useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  SlidersHorizontal,
  Camera,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import ScoreRing from './ScoreRing.jsx';
import { SAMPLE_PHOTOS } from '../data/samples.js';
import { checkServerHealth } from '../utils/api.js';

const DEMO_CRITIQUES = {
  'hero-cafe': {
    overall: 8.1,
    summary:
      'Inviting cobblestone terrace with lovely natural depth and authentic café storytelling.',
    scores: [
      { label: 'Lighting', score: 8.4, reason: 'Soft dappled afternoon light shapes the marble table nicely.' },
      { label: 'Composition', score: 8.0, reason: 'Balanced bistro chairs create a welcoming symmetrical frame.' },
      { label: 'Color', score: 7.6, reason: 'Pleasant natural base that shines brighter with gentle warmth.' },
      { label: 'Sharpness', score: 8.5, reason: 'Crisp weave detail on the foreground wicker chairs and croissant.' },
      { label: 'Mood', score: 8.2, reason: 'Relaxed, unhurried late-afternoon European street energy.' },
    ],
    topTips: [
      {
        title: 'Warm the late-afternoon stone tones',
        edit: 'Raise Warmth to +18 and Contrast to +14 so sunlight feels golden.',
        reshoot: 'Angle slightly across the street to catch longer directional shadows.',
      },
      {
        title: 'Tighten distracting street edges',
        edit: 'Try a gentle 3:2 crop using Rule of Thirds centered on the espresso.',
        reshoot: 'Step two paces closer so the table dominates the foreground.',
      },
      {
        title: 'Deepen midtone contrast',
        edit: 'Apply the Golden Hour preset, then dial Exposure slightly up if needed.',
        reshoot: 'Tap the sunlit wall or table to lock exposure before capturing.',
      },
    ],
    presetLabel: 'Golden Hour',
  },
  'sample-portrait': {
    overall: 8.5,
    summary:
      'Calm editorial portrait with flattering window daylight and soft, uncluttered negative space.',
    scores: [
      { label: 'Lighting', score: 9.0, reason: 'Diffused window light wraps softly across the cheekbones.' },
      { label: 'Composition', score: 8.4, reason: 'Clean negative space keeps complete focus on the expression.' },
      { label: 'Color', score: 8.2, reason: 'Restrained cream and plaster tones look timeless and cohesive.' },
      { label: 'Sharpness', score: 8.6, reason: 'Natural knit texture and sharp eye catchlights.' },
      { label: 'Mood', score: 8.3, reason: 'Quiet, intimate studio feel with genuine warmth.' },
    ],
    topTips: [
      {
        title: 'Lift brightness gently for airiness',
        edit: 'Set Exposure to +6 and keep Saturation slightly lower (-10).',
        reshoot: 'Place a white foam board opposite the window to softly fill shadows.',
      },
      {
        title: 'Keep skin tones soft and organic',
        edit: 'Avoid heavy sharpening; use +6 Sharpness and Clean Minimal preset.',
        reshoot: 'Position the subject 45° to the window for gentle facial depth.',
      },
      {
        title: 'Frame for vertical portraits',
        edit: 'Switch Crop to 4:5 and align eyes along the top Rule of Thirds line.',
        reshoot: 'Shoot at eye level so proportions stay balanced and flattering.',
      },
    ],
    presetLabel: 'Clean Minimal',
  },
  'sample-coast': {
    overall: 8.3,
    summary:
      'Atmospheric coastal landscape with layered headlands, gentle mist, and calm tonal restraint.',
    scores: [
      { label: 'Lighting', score: 7.9, reason: 'Soft twilight clouds diffuse light evenly across the cliffs.' },
      { label: 'Composition', score: 8.6, reason: 'Layered cliff lines pull the eye naturally toward the horizon.' },
      { label: 'Color', score: 8.1, reason: 'Muted slate blues and earthy browns pair effortlessly.' },
      { label: 'Sharpness', score: 8.3, reason: 'Fine rock texture holds up cleanly across foreground ridges.' },
      { label: 'Mood', score: 8.7, reason: 'Serene, contemplative dusk atmosphere with real cinematic weight.' },
    ],
    topTips: [
      {
        title: 'Deepen the coastal mood',
        edit: 'Increase Contrast to +20 and lower Exposure slightly (-8).',
        reshoot: 'Expose for the brightest cloud area to retain misty sky detail.',
      },
      {
        title: 'Accentuate rocky cliff texture',
        edit: 'Add Sharpness +16 and apply the Moody preset for richer depth.',
        reshoot: 'Brace against a rail or tripod to keep dusk exposures razor sharp.',
      },
      {
        title: 'Consider a widescreen cinema crop',
        edit: 'Crop to 16:9 placing the horizon on the upper third line.',
        reshoot: 'Include a wet rock or tide line close to the lens for foreground scale.',
      },
    ],
    presetLabel: 'Moody',
  },
};

export default function HomeAIAssistantPreview({ onOpenStudio, onOpenSample }) {
  const [selectedId, setSelectedId] = useState('hero-cafe');
  const [aiStatus, setAiStatus] = useState(null);

  useEffect(() => {
    let active = true;
    checkServerHealth().then((health) => {
      if (active) setAiStatus(health);
    });
    return () => {
      active = false;
    };
  }, []);

  const activeSample =
    SAMPLE_PHOTOS.find((p) => p.id === selectedId) || SAMPLE_PHOTOS[0];
  const critique = DEMO_CRITIQUES[selectedId] || DEMO_CRITIQUES['hero-cafe'];

  return (
    <section
      id="ai-assistant"
      aria-labelledby="ai-assistant-heading"
      className="border-t border-line bg-surface/40 scroll-mt-20"
    >
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-22 lg:px-8">
        {/* Heading Row */}
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex flex-wrap items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1 text-xs font-medium text-ink-muted">
              <Sparkles className="h-3.5 w-3.5 text-accent" />
              <span>AI Photography Assistant</span>
              <span className="text-ink-subtle">·</span>
              <span
                className={`inline-flex items-center gap-1.5 ${
                  aiStatus?.aiConfigured ? 'text-emerald-400' : 'text-accent'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    aiStatus?.aiConfigured ? 'bg-emerald-400' : 'bg-accent'
                  }`}
                />
                {aiStatus?.aiConfigured
                  ? `Live (${aiStatus.model})`
                  : 'Preview ready · Add API key for live AI'}
              </span>
            </div>

            <h2
              id="ai-assistant-heading"
              className="font-display text-4xl tracking-tight text-ink sm:text-5xl"
            >
              See your AI coach <span className="italic text-accent">in action.</span>
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-muted sm:text-base">
              Pick a sample photo below to preview how LensMuse scores every shot across 5 categories and gives plain-language editing and reshooting tips.
            </p>
          </div>

          {/* Sample Switcher */}
          <div className="flex flex-wrap gap-2">
            {SAMPLE_PHOTOS.map((sample) => {
              const active = sample.id === selectedId;
              return (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => setSelectedId(sample.id)}
                  className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-accent text-accent-ink'
                      : 'border border-line-strong bg-surface text-ink-muted hover:text-ink'
                  }`}
                >
                  {sample.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Interactive Assistant Card */}
        <div className="mt-8 grid grid-cols-1 gap-6 rounded-3xl border border-line bg-surface p-4 shadow-xl sm:p-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.25fr)] lg:gap-8">
          {/* Left: Photo + Quick Upload CTA */}
          <div className="flex flex-col justify-between gap-4">
            <div className="relative overflow-hidden rounded-2xl border border-line bg-surface-elevated">
              <div className="aspect-[3/2] w-full overflow-hidden">
                <img
                  src={activeSample.src}
                  alt={activeSample.alt}
                  className="h-full w-full object-cover transition-all duration-300"
                />
              </div>
              <span className="absolute left-3 top-3 rounded-full bg-black/60 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                {activeSample.category} · Sample Critique
              </span>
              <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-3 py-1 text-[11px] font-medium text-accent backdrop-blur-md">
                Suggested look: {critique.presetLabel}
              </span>
            </div>

            {/* Direct actions */}
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={onOpenStudio}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
              >
                <Upload className="h-4 w-4" />
                Analyze My Own Photo
              </button>
              <button
                type="button"
                onClick={() => onOpenSample(activeSample.id)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-line-strong bg-surface-elevated px-5 py-3 text-sm font-medium text-ink transition-colors hover:border-accent/60"
              >
                Edit This Sample
                <ArrowRight className="h-4 w-4 text-accent" />
              </button>
            </div>

            <p className="flex items-start gap-2 rounded-2xl border border-line bg-canvas/60 px-3.5 py-2.5 text-[11px] leading-relaxed text-ink-muted">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <span>
                Photos sent to the AI assistant are processed in memory only and <strong className="text-ink">never stored</strong>. All edits run locally in your browser.
              </span>
            </p>
          </div>

          {/* Right: Live AI Score & Coaching Preview */}
          <div className="flex flex-col gap-5">
            {/* Overall Score Header */}
            <div className="flex items-center gap-4 rounded-2xl border border-line bg-surface-elevated/60 p-4">
              <ScoreRing score={critique.overall} size={76} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-accent">
                    LensMuse Assistant
                  </span>
                  <span className="text-[11px] text-ink-subtle">5-Point Vision Critique</span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                  {critique.summary}
                </p>
              </div>
            </div>

            {/* 5 Scores Grid */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {critique.scores.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-line bg-canvas/50 p-3"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-ink">{item.label}</span>
                    <span className="font-mono font-medium text-accent">
                      {item.score.toFixed(1)}
                      <span className="text-ink-subtle">/10</span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-elevated">
                    <div
                      className="h-full rounded-full bg-accent transition-all duration-500"
                      style={{ width: `${(item.score / 10) * 100}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] leading-snug text-ink-muted">
                    {item.reason}
                  </p>
                </div>
              ))}
            </div>

            {/* Top 3 Coaching Improvements */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Top 3 Coaching Suggestions
              </h3>
              <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
                {critique.topTips.map((tip, idx) => (
                  <div
                    key={tip.title}
                    className="flex flex-col gap-2 rounded-2xl border border-line bg-surface-elevated/45 p-3 text-[11px] leading-relaxed"
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-accent-soft font-mono text-[10px] font-semibold text-accent">
                        {idx + 1}
                      </span>
                      <span className="font-semibold text-ink leading-tight">
                        {tip.title}
                      </span>
                    </div>
                    <p className="flex items-start gap-1.5 text-ink-muted">
                      <SlidersHorizontal className="mt-0.5 h-3 w-3 shrink-0 text-accent" />
                      <span>
                        <strong className="text-ink">Edit:</strong> {tip.edit}
                      </span>
                    </p>
                    <p className="flex items-start gap-1.5 text-ink-muted">
                      <Camera className="mt-0.5 h-3 w-3 shrink-0 text-ink-subtle" />
                      <span>
                        <strong className="text-ink">Reshoot:</strong> {tip.reshoot}
                      </span>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
