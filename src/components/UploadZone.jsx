import { useRef, useState } from 'react';
import { Upload, Camera, ImagePlus, ShieldCheck, Sparkles } from 'lucide-react';
import { SAMPLE_PHOTOS } from '../data/samples.js';

export default function UploadZone({ onSelectFile, onSelectSample, error }) {
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (files) => {
    const file = files?.[0];
    if (!file) return;
    onSelectFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFiles(e.dataTransfer?.files);
  };

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-10 sm:px-6 sm:py-16 animate-fade-up">
      {/* Header */}
      <div className="text-center">
        <p className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-ink-muted">
          <Sparkles className="h-3.5 w-3.5 text-accent" />
          LensMuse Studio
        </p>
        <h1 className="font-display text-4xl tracking-tight text-ink sm:text-5xl">
          Bring a photo. <span className="italic text-accent">Leave with clarity.</span>
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ink-muted sm:text-base">
          Get honest scores, plain-language coaching, non-destructive editing, and curated film styles in one calm workspace.
        </p>
      </div>

      {/* Dropzone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative flex flex-col items-center justify-center rounded-3xl border-2 border-dashed px-6 py-14 text-center transition-all duration-200 sm:py-20 ${
          isDragging
            ? 'border-accent bg-accent-soft scale-[1.01]'
            : 'border-line-strong bg-surface hover:border-accent/60'
        }`}
      >
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent-soft text-accent">
          <Upload className="h-7 w-7" strokeWidth={1.7} />
        </div>

        <h2 className="text-lg font-semibold text-ink sm:text-xl">
          {isDragging ? 'Drop your photo right here' : 'Drop a photo to begin'}
        </h2>
        <p className="mt-1.5 text-sm text-ink-muted">
          JPEG, PNG, or WebP — full resolution stays in your browser for editing.
        </p>

        {/* Action buttons */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-ink shadow-sm transition-colors hover:bg-accent-hover"
          >
            <ImagePlus className="h-4 w-4" />
            Choose photo
          </button>

          <button
            type="button"
            onClick={() => cameraInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface-elevated px-5 py-3 text-sm font-medium text-ink transition-colors hover:border-accent/60"
          >
            <Camera className="h-4 w-4 text-accent" />
            Take photo
          </button>
        </div>

        {/* Hidden native inputs */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = '';
          }}
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = '';
          }}
        />

        {error && (
          <p role="alert" className="mt-5 rounded-xl bg-rose-500/10 px-4 py-2 text-sm text-rose-400">
            {error}
          </p>
        )}

        {/* Privacy Notice */}
        <div className="mt-8 flex max-w-lg items-start gap-2.5 rounded-2xl border border-line bg-canvas/70 px-4 py-3 text-left text-xs leading-relaxed text-ink-muted">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <p>
            <strong className="font-semibold text-ink">Privacy first:</strong> When you run an AI critique, a smaller preview copy is sent to an AI vision service solely for analysis and is <strong className="font-medium text-ink">never stored</strong>. All edits, crops, and exports happen locally on your device.
          </p>
        </div>
      </div>

      {/* Quick sample photos */}
      <div className="flex flex-col gap-3">
        <p className="text-center text-xs font-medium uppercase tracking-widest text-ink-subtle">
          Or explore with a sample photograph
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {SAMPLE_PHOTOS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => onSelectSample(sample)}
              className="group relative overflow-hidden rounded-2xl border border-line bg-surface text-left transition-all duration-200 hover:border-accent/60 hover:-translate-y-0.5"
            >
              <div className="aspect-[3/2] w-full overflow-hidden bg-surface-elevated">
                <img
                  src={sample.src}
                  alt={sample.alt}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex items-center justify-between px-3.5 py-2.5">
                <span className="text-sm font-medium text-ink">{sample.label}</span>
                <span className="text-xs text-ink-subtle">{sample.category}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
