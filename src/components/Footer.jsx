import { Aperture, ShieldCheck } from 'lucide-react';

export default function Footer({ onNavigate }) {
  return (
    <footer className="mt-auto border-t border-line bg-surface/50">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Aperture className="h-4 w-4 text-accent" strokeWidth={1.8} />
            <span className="font-display text-xl text-ink">
              Lens<span className="text-accent italic">Muse</span>
            </span>
          </div>
          <p className="flex items-center gap-1.5 text-xs text-ink-muted">
            <ShieldCheck className="h-3.5 w-3.5 text-accent shrink-0" />
            Editing runs 100% locally. Photos sent for AI critique are never stored.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-muted">
          <button type="button" onClick={() => onNavigate('home')} className="hover:text-ink transition-colors">
            Home
          </button>
          <button type="button" onClick={() => onNavigate('studio')} className="hover:text-ink transition-colors">
            Studio
          </button>
          <button type="button" onClick={() => onNavigate('trends')} className="hover:text-ink transition-colors">
            Trends
          </button>
          <button type="button" onClick={() => onNavigate('about')} className="hover:text-ink transition-colors">
            About & Privacy
          </button>
        </div>
      </div>
    </footer>
  );
}
