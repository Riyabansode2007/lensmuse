export const COMPOSITION_GUIDES = [
  { id: 'thirds', label: 'Rule of Thirds' },
  { id: 'golden', label: 'Golden Ratio' },
  { id: 'crosshair', label: 'Center Cross' },
  { id: 'diagonal', label: 'Diagonals' },
  { id: 'none', label: 'None' },
];

export default function CompositionOverlay({ guide = 'thirds' }) {
  if (guide === 'none') return null;

  const strokeProps = {
    stroke: 'rgba(255,255,255,0.72)',
    strokeWidth: 0.4,
  };

  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full drop-shadow-[0_1px_1px_rgba(0,0,0,0.55)]"
      aria-hidden="true"
    >
      {guide === 'thirds' && (
        <>
          <line x1="33.33" y1="0" x2="33.33" y2="100" {...strokeProps} />
          <line x1="66.66" y1="0" x2="66.66" y2="100" {...strokeProps} />
          <line x1="0" y1="33.33" x2="100" y2="33.33" {...strokeProps} />
          <line x1="0" y1="66.66" x2="100" y2="66.66" {...strokeProps} />
          {/* Subtle accent power points */}
          <circle cx="33.33" cy="33.33" r="1" fill="var(--accent)" opacity="0.9" />
          <circle cx="66.66" cy="33.33" r="1" fill="var(--accent)" opacity="0.9" />
          <circle cx="33.33" cy="66.66" r="1" fill="var(--accent)" opacity="0.9" />
          <circle cx="66.66" cy="66.66" r="1" fill="var(--accent)" opacity="0.9" />
        </>
      )}

      {guide === 'golden' && (
        <>
          <line x1="38.2" y1="0" x2="38.2" y2="100" {...strokeProps} />
          <line x1="61.8" y1="0" x2="61.8" y2="100" {...strokeProps} />
          <line x1="0" y1="38.2" x2="100" y2="38.2" {...strokeProps} />
          <line x1="0" y1="61.8" x2="100" y2="61.8" {...strokeProps} />
          <circle cx="38.2" cy="38.2" r="1" fill="var(--accent)" opacity="0.9" />
          <circle cx="61.8" cy="38.2" r="1" fill="var(--accent)" opacity="0.9" />
          <circle cx="38.2" cy="61.8" r="1" fill="var(--accent)" opacity="0.9" />
          <circle cx="61.8" cy="61.8" r="1" fill="var(--accent)" opacity="0.9" />
        </>
      )}

      {guide === 'crosshair' && (
        <>
          <line x1="50" y1="0" x2="50" y2="100" {...strokeProps} strokeDasharray="2 2" />
          <line x1="0" y1="50" x2="100" y2="50" {...strokeProps} strokeDasharray="2 2" />
          <circle cx="50" cy="50" r="2.2" fill="none" stroke="var(--accent)" strokeWidth="0.6" />
        </>
      )}

      {guide === 'diagonal' && (
        <>
          <line x1="0" y1="0" x2="100" y2="100" {...strokeProps} />
          <line x1="100" y1="0" x2="0" y2="100" {...strokeProps} />
          <line x1="0" y1="100" x2="66.66" y2="0" {...strokeProps} opacity="0.45" />
          <line x1="100" y1="100" x2="33.33" y2="0" {...strokeProps} opacity="0.45" />
        </>
      )}
    </svg>
  );
}
