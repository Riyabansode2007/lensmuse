import { ShieldCheck, Cpu, Sparkles, SlidersHorizontal, ArrowRight } from 'lucide-react';

const PRINCIPLES = [
  {
    icon: ShieldCheck,
    title: 'Zero Storage Without Permission',
    text: 'Your full-resolution photo stays inside your browser. Only a compressed preview is transmitted when you explicitly click “Analyze Photo with AI,” held briefly in server memory, and discarded immediately.',
  },
  {
    icon: Sparkles,
    title: 'Plain-Language Coaching',
    text: 'Photography critique shouldn’t sound intimidating. LensMuse explains what works, what to tweak right now in seconds, and one tangible habit to try on your next shoot.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Honest, Non-Destructive Editing',
    text: 'Every adjustment and crop is applied cleanly using HTML5 Canvas math. Reset to your untouched original anytime, compare before/after live, and export at full cropped resolution.',
  },
  {
    icon: Cpu,
    title: 'Simple, Transparent Stack',
    text: 'Built with React, Tailwind CSS, Canvas, and a lightweight Node.js Express server that keeps your vision AI API key safely off the browser.',
  },
];

const FAQ = [
  {
    q: 'Does LensMuse keep or train on my uploaded photos?',
    a: 'No. Uploaded files remain in your browser memory for editing and downloads. When you request an AI critique, a downscaled JPEG preview is passed through the Node.js backend to the configured AI vision service solely for generating your scores and tips — never written to disk or a database.',
  },
  {
    q: 'Can I still edit photos without an AI API key?',
    a: 'Yes! Auto-enhance, all 5 sliders, style presets, cropping with composition guides, before/after comparison, and high-quality exports work 100% locally in the browser even without a server key. You can also try the clearly labeled Local Preview Critique.',
  },
  {
    q: 'How do I update the photography Trends page?',
    a: 'Edit the single file `src/data/trends.js` to change the `lastUpdated` date, add new aesthetics, swap cover images, or update editing recipes.',
  },
  {
    q: 'Does it work on phones?',
    a: 'Yes — LensMuse is mobile-first and includes a direct “Take photo” button that opens your phone camera on supported mobile browsers.',
  },
];

export default function AboutPage({ onNavigate }) {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-16 px-4 py-12 sm:px-6 sm:py-16 lg:px-8 animate-fade-up">
      {/* Intro */}
      <section className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">
          About LensMuse
        </p>
        <h1 className="mt-2 font-display text-4xl tracking-tight text-ink sm:text-6xl">
          Built to make good photography feel{' '}
          <span className="italic text-accent">approachable.</span>
        </h1>
        <p className="mt-5 text-base leading-relaxed text-ink-muted sm:text-lg">
          Most photo apps either overwhelm everyday shooters with technical menus or bury honest feedback behind heavy one-size-fits-all filters. LensMuse pairs a calm, gallery-inspired editor with clear AI coaching so every photo helps you grow your eye.
        </p>
      </section>

      {/* Core Principles */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {PRINCIPLES.map((item) => {
          const Icon = item.icon;
          return (
            <article
              key={item.title}
              className="rounded-3xl border border-line bg-surface p-6"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-soft text-accent">
                <Icon className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <h2 className="text-base font-semibold text-ink">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{item.text}</p>
            </article>
          );
        })}
      </section>

      {/* Privacy Notice Callout */}
      <section className="rounded-3xl border border-accent/30 bg-accent-soft/60 p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-accent" />
          <div>
            <h2 className="text-lg font-semibold text-ink">How your photos are handled</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Whenever you click <strong className="text-ink">Analyze Photo with AI</strong>, LensMuse sends a resized copy of your photo to our small Node.js backend, which forwards it to the configured vision AI API (Google Gemini) and returns your scores and coaching. Neither the frontend nor the server stores your photo on disk, in cloud storage, or in any database. Check your chosen AI provider’s own API privacy terms for enterprise data retention details.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="flex flex-col gap-5">
        <h2 className="font-display text-3xl text-ink sm:text-4xl">Common questions</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {FAQ.map((item) => (
            <div
              key={item.q}
              className="rounded-2xl border border-line bg-surface p-5"
            >
              <h3 className="text-sm font-semibold text-ink">{item.q}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <div className="flex justify-center pt-2">
        <button
          type="button"
          onClick={() => onNavigate('studio')}
          className="inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
        >
          Open LensMuse Studio
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
