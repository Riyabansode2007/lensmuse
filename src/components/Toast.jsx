import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  const Icon =
    toast.type === 'error' ? AlertCircle : toast.type === 'info' ? Info : CheckCircle2;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-3 rounded-2xl border border-line-strong bg-surface/95 px-4 py-3 text-sm text-ink shadow-xl backdrop-blur-md animate-fade-up"
    >
      <Icon
        className={`h-4 w-4 shrink-0 ${
          toast.type === 'error' ? 'text-rose-400' : 'text-accent'
        }`}
      />
      <span className="leading-snug">{toast.message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="ml-1 rounded-full p-1 text-ink-subtle hover:bg-surface-elevated hover:text-ink"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
