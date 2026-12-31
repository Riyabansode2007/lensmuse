import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Sparkles,
  SlidersHorizontal,
  Palette,
  Camera,
  ShieldCheck,
  Download,
  Code2,
} from 'lucide-react';
import BeforeAfterSlider from '../components/BeforeAfterSlider.jsx';
import HomeAIAssistantPreview from '../components/HomeAIAssistantPreview.jsx';
import HomeTechStack from '../components/HomeTechStack.jsx';
import { HERO_DEMO_IMAGE } from '../data/samples.js';
import { STYLE_PRESETS, getPresetById } from '../data/presets.js';
import { loadImageElement, renderEditedCanvas } from '../utils/imageEditor.js';

const FEATURES = [
  {
    icon: Sparkles,
    title: 'Honest 5-Point AI Critique',
    description:
      'Instant 1–10 scores for lighting, composition, color, sharpness, and mood — each explained in one clear sentence.',
  },
  {
    icon: Camera,
    title: 'Edit Now & Reshoot Advice',
    description:
      'Top 3 practical improvements written without jargon, showing how to rescue the shot now and nail it next time.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Non-Destructive Canvas Lab',
    description:
      'One-click auto-enhance, fine tonal sliders, cropping with Rule of Thirds or Golden Ratio guides, and smooth comparison.',
  },
  {
    icon: Palette,
    title: 'Curated Film Aesthetics',
    description:
      'Switch effortlessly between Clean Minimal, Cinematic, Film Grain, Golden Hour, and Moody — all tunable to taste.',
  },
  {
    icon: Download,
    title: 'Full-Resolution Exports',
    description:
      'Save your edited photograph locally as crisp 95% JPEG or lossless PNG directly from your browser canvas.',
  },
  {
    icon: ShieldCheck,
    title: 'Private by Design',
    description:
      'Your photos are never stored without permission. Edits happen on your device and AI checks run in memory only.',
  },
];

export default function HomePage({ onNavigate, onTryPreset, onOpenSample }) {
  const [demoPresetId, setDemoPresetId] = useState(HERO_DEMO_IMAGE.presetId);
  const [demoImg, setDemoImg] = useState(null);
  const afterCanvasRef = useRef(null);

  useEffect(() => {
    let active = true;
    loadImageElement(HERO_DEMO_IMAGE.src)
      .then((img) => {
        if (active) setDemoImg(img);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!demoImg || !afterCanvasRef.current) return;
    const preset = getPresetById(demoPresetId);
    renderEditedCanvas(afterCanvasRef.current, demoImg, {
      adjustments:
        demoPresetId === HERO_DEMO_IMAGE.presetId
          ? HERO_DEMO_IMAGE.adjustments
          : preset.adjustments,
      presetId: demoPresetId,
      crop: { x: 0, y: 0, width: 1, height: 1 },
      maxDimension: 1200,
    });
  }, [demoImg, demoPresetId]);

  const demoPresets = STYLE_PRESETS.filter((p) => p.id !== 'none');

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:pb-24 sm:pt-20 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-16">
          {/* Editorial Copy */}
          <div className="flex flex-col items-start animate-fade-up">
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-medium text-ink-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              AI Photography Assistant
            </span>

            <h1 className="font-display text-5xl leading-[1.03] tracking-tight text-ink sm:text-6xl lg:text-7xl">
              See your photos like a{' '}
              <span className="italic text-accent">seasoned eye.</span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-relaxed text-ink-muted sm:text-lg">
              Upload any shot for calm, honest AI coaching, one-click enhancements, curated film looks, and effortless edits — right in your browser.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('studio')}
                className="group inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3.5 text-sm font-semibold text-accent-ink shadow-sm transition-all hover:bg-accent-hover"
              >
                Open Studio
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>

              <button
                type="button"
                onClick={() =>
                  document
                    .getElementById('ai-assistant')
                    ?.scrollIntoView({ behavior: 'smooth' })
                }
                className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent-soft px-5 py-3.5 text-sm font-medium text-accent transition-colors hover:bg-accent/20"
              >
                <Sparkles className="h-4 w-4" />
                See AI Assistant
              </button>

              <button
                type="button"
                onClick={() =>
                  document
                    .getElementById('tech-stack')
                    ?.scrollIntoView({ behavior: 'smooth' })
                }
                className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-5 py-3.5 text-sm font-medium text-ink transition-colors hover:border-accent/60"
              >
                <Code2 className="h-4 w-4 text-ink-muted" />
                Code & Stack
              </button>
            </div>

            <p className="mt-6 flex items-center gap-2 text-xs text-ink-subtle">
              <ShieldCheck className="h-4 w-4 text-accent shrink-0" />
              No account needed. Photos are never stored on our servers.
            </p>
          </div>

          {/* Interactive Live Before / After Demo */}
          <div className="flex flex-col gap-4 animate-fade-up" style={{ animationDelay: '90ms' }}>
            <div className="rounded-3xl border border-line bg-surface p-2.5 shadow-2xl sm:p-3">
              <BeforeAfterSlider
                beforeLabel="Original"
                afterLabel={getPresetById(demoPresetId).name}
                initialPosition={48}
                aspectClass="aspect-[3/2]"
                before={
                  <img
                    src={HERO_DEMO_IMAGE.src}
                    alt={HERO_DEMO_IMAGE.alt}
                    className="h-full w-full object-cover"
                    draggable={false}
                  />
                }
                after={
                  demoImg ? (
                    <canvas
                      ref={afterCanvasRef}
                      className="h-full w-full object-cover"
                      aria-label={`Edited preview using ${getPresetById(demoPresetId).name} preset`}
                    />
                  ) : (
                    <img
                      src={HERO_DEMO_IMAGE.src}
                      alt={HERO_DEMO_IMAGE.alt}
                      className="h-full w-full object-cover"
                      draggable={false}
                    />
                  )
                }
              />
            </div>

            {/* Live preset switcher for the hero demo */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <span className="text-xs text-ink-subtle">
                Drag slider · Preview live presets:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {demoPresets.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setDemoPresetId(preset.id)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                      demoPresetId === preset.id
                        ? 'bg-accent text-accent-ink'
                        : 'border border-line bg-surface text-ink-muted hover:text-ink'
                    }`}
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live AI Assistant Showcase right on the front page */}
      <HomeAIAssistantPreview
        onOpenStudio={() => onNavigate('studio')}
        onOpenSample={onOpenSample}
      />

      {/* Feature Grid */}
      <section className="border-t border-line bg-surface/40">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">
              Thoughtful Toolkit
            </p>
            <h2 className="mt-2 font-display text-4xl tracking-tight text-ink sm:text-5xl">
              Everything you need to elevate everyday shots.
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <article
                  key={feat.title}
                  className="rounded-3xl border border-line bg-surface p-6 transition-colors hover:border-line-strong"
                >
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-soft text-accent">
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                  </div>
                  <h3 className="text-base font-semibold text-ink">{feat.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    {feat.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Preset Strip CTA */}
      <section className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">
              Signature Styles
            </p>
            <h2 className="mt-2 font-display text-4xl tracking-tight text-ink">
              Five timeless moods, one tap away.
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('studio')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
          >
            Try all in Studio
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {demoPresets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onTryPreset(preset.id)}
              className="group overflow-hidden rounded-2xl border border-line bg-surface text-left transition-all hover:-translate-y-0.5 hover:border-accent/60"
            >
              <div
                className="h-24 w-full transition-transform duration-300 group-hover:scale-105"
                style={{ background: preset.swatch }}
              />
              <div className="p-3.5">
                <h3 className="text-sm font-semibold text-ink">{preset.name}</h3>
                <p className="mt-1 text-xs text-ink-muted">{preset.tagline}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Codes & Languages Used */}
      <HomeTechStack />

      {/* Closing Banner */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 rounded-3xl border border-line bg-surface px-6 py-12 text-center sm:px-12 md:flex-row md:text-left">
          <div>
            <h2 className="font-display text-3xl text-ink sm:text-4xl">
              Ready to look closer at your favorite photo?
            </h2>
            <p className="mt-2 text-sm text-ink-muted">
              Open the Studio with your own shot or test one of three sample photographs.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('studio')}
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-accent px-7 py-3.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
          >
            Launch Studio
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
