import { useState } from 'react';
import { Code2, Layers, Server, Cpu, FileCode2 } from 'lucide-react';

const LANGUAGES_USED = [
  {
    name: 'JavaScript (ES2024)',
    role: 'App logic, Canvas pixel engine & Express API',
    tag: 'Primary',
  },
  {
    name: 'React 19 + JSX',
    role: 'Component-based UI for Studio, Home, Trends & About',
    tag: 'Frontend',
  },
  {
    name: 'Tailwind CSS v4 + CSS3',
    role: 'Dark/light theme variables, glass cards & responsive layout',
    tag: 'Styling',
  },
  {
    name: 'HTML5 + Canvas API',
    role: 'Local image editing, presets, cropping & high-res downloads',
    tag: 'Graphics',
  },
  {
    name: 'Node.js + Express',
    role: 'Lightweight backend keeping the AI API key off the browser',
    tag: 'Backend',
  },
  {
    name: 'JSON + Gemini Vision API',
    role: 'Structured 1–10 scoring & coaching from a vision AI model',
    tag: 'AI Model',
  },
];

const STACK_GROUPS = [
  {
    icon: Layers,
    title: 'Frontend UI',
    items: ['React 19', 'Tailwind CSS v4', 'Vite 6', 'Lucide Icons'],
  },
  {
    icon: Cpu,
    title: 'Image Editing Engine',
    items: ['HTML5 Canvas API', '3×3 Unsharp Mask', 'Rec.709 Color Math', 'Histogram Auto-Enhance'],
  },
  {
    icon: Server,
    title: 'Backend & AI',
    items: ['Node.js (v18+)', 'Express 4', 'Google Gemini 3.5 Flash Lite', 'In-Memory Only (No DB)'],
  },
];

const CODE_TABS = [
  {
    id: 'ai',
    label: 'AI Backend',
    file: 'server/analyze.js',
    language: 'JavaScript (Node.js)',
    description:
      'Calls the Gemini Vision REST API using the server-side GEMINI_API_KEY and enforces a strict JSON response schema.',
    code: `const endpoint = \`https://generativelanguage.googleapis.com/v1beta/models/\${model}:generateContent\`;

const response = await fetch(\`\${endpoint}?key=\${apiKey}\`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    contents: [{
      parts: [
        { text: prompt },
        { inline_data: { mime_type: mimeType, data: base64Data } }
      ]
    }],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: RESPONSE_SCHEMA
    }
  })
});`,
  },
  {
    id: 'canvas',
    label: 'Canvas Editor',
    file: 'src/utils/imageEditor.js',
    language: 'JavaScript + HTML5 Canvas',
    description:
      'Applies exposure, warmth, contrast, luminance-preserving saturation, and film fade directly on image pixels inside the browser.',
    code: `// 1. Photographic exposure multiplier
r *= exposureMul; g *= exposureMul; b *= exposureMul;

// 2. Warmth opponent shift
r += warmthShift; g += warmthShift * 0.14; b -= warmthShift;

// 3. Contrast around midpoint (128)
r = (r - 128) * contrastFactor + 128;
g = (g - 128) * contrastFactor + 128;
b = (b - 128) * contrastFactor + 128;

// 4. Rec.709 luminance-preserving saturation
const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
r = lum + (r - lum) * satFactor;`,
  },
  {
    id: 'trends',
    label: 'Editable Trends',
    file: 'src/data/trends.js',
    language: 'JavaScript Data Module',
    description:
      'Update this single file to refresh the Trends page aesthetics, palettes, recipes, and lastUpdated date anytime.',
    code: `export const TRENDS_META = {
  lastUpdated: '2026-12-15',
  edition: 'Winter 2026 Edit',
  curatorNote: 'Tactile warmth, honest grain, and natural light.'
};

export const PHOTO_TRENDS = [
  {
    id: 'quiet-editorial',
    title: 'Quiet Editorial Minimalism',
    category: 'Light',
    presetId: 'clean-minimal',
    palette: ['#EAE6DE', '#C9C0B1', '#8A8377', '#3B3935']
  }
];`,
  },
];

export default function HomeTechStack() {
  const [activeCodeId, setActiveCodeId] = useState('ai');
  const activeTab = CODE_TABS.find((t) => t.id === activeCodeId) || CODE_TABS[0];

  return (
    <section
      id="tech-stack"
      aria-labelledby="tech-stack-heading"
      className="border-t border-line bg-canvas scroll-mt-20"
    >
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-22 lg:px-8">
        {/* Header */}
        <div className="max-w-2xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1 text-xs font-medium text-ink-muted">
            <Code2 className="h-3.5 w-3.5 text-accent" />
            <span>Transparent Architecture</span>
          </div>
          <h2
            id="tech-stack-heading"
            className="font-display text-4xl tracking-tight text-ink sm:text-5xl"
          >
            Codes & languages <span className="italic text-accent">under the hood.</span>
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-ink-muted sm:text-base">
            LensMuse keeps its stack simple, modern, and readable — so you can understand, customize, and deploy every part easily.
          </p>
        </div>

        {/* Languages Grid */}
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {LANGUAGES_USED.map((lang) => (
            <article
              key={lang.name}
              className="rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-line-strong"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-ink">{lang.name}</h3>
                <span className="rounded-full bg-accent-soft px-2.5 py-0.5 font-mono text-[10px] font-medium text-accent">
                  {lang.tag}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-ink-muted">{lang.role}</p>
            </article>
          ))}
        </div>

        {/* Stack Summary Strip */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {STACK_GROUPS.map((group) => {
            const Icon = group.icon;
            return (
              <div
                key={group.title}
                className="flex flex-col gap-3 rounded-2xl border border-line bg-surface-elevated/45 p-5"
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <Icon className="h-4 w-4 text-accent" />
                  {group.title}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {group.items.map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] font-medium text-ink-muted"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Live Code Peek */}
        <div className="mt-8 overflow-hidden rounded-3xl border border-line bg-surface shadow-lg">
          {/* Code Tabs Header */}
          <div className="flex flex-col gap-3 border-b border-line bg-surface-elevated/60 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Sample source code files">
              {CODE_TABS.map((tab) => {
                const active = tab.id === activeCodeId;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveCodeId(tab.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-accent text-accent-ink'
                        : 'text-ink-muted hover:bg-surface hover:text-ink'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 font-mono text-[11px] text-ink-subtle">
              <FileCode2 className="h-3.5 w-3.5 text-accent" />
              <span className="text-ink-muted">{activeTab.file}</span>
              <span>·</span>
              <span>{activeTab.language}</span>
            </div>
          </div>

          {/* Code Description + Snippet */}
          <div className="p-4 sm:p-6">
            <p className="mb-4 text-xs leading-relaxed text-ink-muted">
              {activeTab.description}
            </p>
            <div className="overflow-x-auto rounded-2xl border border-line bg-[#0d0d10] p-4 text-xs leading-relaxed text-[#eaeae6]">
              <pre className="font-mono whitespace-pre">
                <code>{activeTab.code}</code>
              </pre>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
