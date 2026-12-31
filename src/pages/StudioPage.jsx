import { useEffect, useRef, useState, useCallback } from 'react';
import {
  Sparkles,
  SlidersHorizontal,
  Palette,
  Crop as CropIcon,
  SplitSquareHorizontal,
  Upload,
  RotateCcw,
} from 'lucide-react';
import UploadZone from '../components/UploadZone.jsx';
import BeforeAfterSlider from '../components/BeforeAfterSlider.jsx';
import { CropOverlay, CropControls } from '../components/CropWorkspace.jsx';
import AnalysisPanel from '../components/AnalysisPanel.jsx';
import { AdjustmentsPanel, PresetsPanel, ExportFooter } from '../components/EditorControls.jsx';
import { DEFAULT_ADJUSTMENTS, getPresetById } from '../data/presets.js';
import { SAMPLE_PHOTOS } from '../data/samples.js';
import {
  loadImageElement,
  createAnalysisPreview,
  renderEditedCanvas,
  exportHighQualityImage,
  computeAutoEnhance,
  computeHeuristicCritique,
} from '../utils/imageEditor.js';
import { checkServerHealth, requestAIAnalysis } from '../utils/api.js';

const FULL_CROP = { x: 0, y: 0, width: 1, height: 1 };

const TABS = [
  { id: 'analyze', label: 'Analyze', icon: Sparkles },
  { id: 'edit', label: 'Edit', icon: SlidersHorizontal },
  { id: 'presets', label: 'Presets', icon: Palette },
  { id: 'crop', label: 'Crop', icon: CropIcon },
];

export default function StudioPage({
  initialPresetId,
  initialSampleId,
  onClearInitialPreset,
  onClearInitialSample,
  onNotify,
}) {
  const [imageMeta, setImageMeta] = useState(null); // { src, name, width, height, imgEl }
  const [uploadError, setUploadError] = useState('');
  const [activeTab, setActiveTab] = useState('analyze');
  const [compareMode, setCompareMode] = useState(false);

  // Non-destructive edit state
  const [adjustments, setAdjustments] = useState({ ...DEFAULT_ADJUSTMENTS });
  const [presetId, setPresetId] = useState('none');
  const [crop, setCrop] = useState(FULL_CROP);
  const [activeRatio, setActiveRatio] = useState('free');
  const [guide, setGuide] = useState('thirds');
  const [exportFormat, setExportFormat] = useState('image/jpeg');
  const [isExporting, setIsExporting] = useState(false);

  // AI Analysis state
  const [aiConfigured, setAiConfigured] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState('');
  const [analysisErrorCode, setAnalysisErrorCode] = useState('');

  // Live Canvas preview refs & synced data URL for before/after compare
  const liveCanvasRef = useRef(null);
  const compareBeforeRef = useRef(null);
  const compareAfterRef = useRef(null);
  const objectUrlRef = useRef(null);

  // Check backend health once when Studio mounts
  useEffect(() => {
    let mounted = true;
    checkServerHealth().then((health) => {
      if (mounted) setAiConfigured(Boolean(health?.aiConfigured));
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Apply preset passed from Trends page deep-link
  useEffect(() => {
    if (initialPresetId) {
      const preset = getPresetById(initialPresetId);
      setPresetId(preset.id);
      setAdjustments({ ...preset.adjustments });
      onNotify?.(`Preset "${preset.name}" is ready — load any photo to preview it.`, 'info');
      onClearInitialPreset?.();
    }
  }, [initialPresetId, onClearInitialPreset, onNotify]);

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  const loadPhotoFromSrc = useCallback(async (src, name, isBlob = false) => {
    setUploadError('');
    try {
      const imgEl = await loadImageElement(src);
      if (objectUrlRef.current && objectUrlRef.current !== src) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
      objectUrlRef.current = isBlob ? src : null;

      setImageMeta({
        src,
        name: name || 'photo',
        width: imgEl.naturalWidth || imgEl.width,
        height: imgEl.naturalHeight || imgEl.height,
        imgEl,
      });
      setCrop(FULL_CROP);
      setActiveRatio('free');
      setAnalysis(null);
      setAnalysisError('');
      setAnalysisErrorCode('');
      setCompareMode(false);
    } catch (err) {
      setUploadError(err.message || 'Could not open that image.');
    }
  }, []);

  const handleSelectFile = (file) => {
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a valid image file (JPEG, PNG, or WebP).');
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setUploadError('Please choose an image smaller than 25 MB.');
      return;
    }
    const blobUrl = URL.createObjectURL(file);
    const cleanName = file.name.replace(/\.[^.]+$/, '') || 'photo';
    loadPhotoFromSrc(blobUrl, cleanName, true);
  };

  const handleSelectSample = useCallback((sample) => {
    loadPhotoFromSrc(sample.src, sample.id, false);
  }, [loadPhotoFromSrc]);

  // Auto-load sample photo when deep-linked from Home AI Assistant preview
  useEffect(() => {
    if (!initialSampleId) return;
    const sample = SAMPLE_PHOTOS.find((p) => p.id === initialSampleId);
    if (sample) {
      loadPhotoFromSrc(sample.src, sample.id, false);
      onNotify?.(`Loaded "${sample.label}" in Studio.`, 'info');
    }
    onClearInitialSample?.();
  }, [initialSampleId, loadPhotoFromSrc, onClearInitialSample, onNotify]);

  // Re-render preview canvas whenever image, edits, preset, or crop changes
  useEffect(() => {
    if (!imageMeta?.imgEl) return;

    const raf = requestAnimationFrame(() => {
      if (activeTab === 'crop') {
        // Show full uncropped frame during cropping
        if (liveCanvasRef.current) {
          renderEditedCanvas(liveCanvasRef.current, imageMeta.imgEl, {
            adjustments,
            presetId,
            crop: FULL_CROP,
            maxDimension: 1200,
          });
        }
        return;
      }

      if (compareMode) {
        if (compareBeforeRef.current) {
          renderEditedCanvas(compareBeforeRef.current, imageMeta.imgEl, {
            adjustments: DEFAULT_ADJUSTMENTS,
            presetId: 'none',
            crop,
            maxDimension: 1100,
          });
        }
        if (compareAfterRef.current) {
          renderEditedCanvas(compareAfterRef.current, imageMeta.imgEl, {
            adjustments,
            presetId,
            crop,
            maxDimension: 1100,
          });
        }
      } else if (liveCanvasRef.current) {
        renderEditedCanvas(liveCanvasRef.current, imageMeta.imgEl, {
          adjustments,
          presetId,
          crop,
          maxDimension: 1200,
        });
      }
    });

    return () => cancelAnimationFrame(raf);
  }, [imageMeta, adjustments, presetId, crop, activeTab, compareMode]);

  const handleAdjustmentChange = (key, value) => {
    setAdjustments((prev) => ({ ...prev, [key]: value }));
  };

  const handleSelectPreset = (preset) => {
    setPresetId(preset.id);
    setAdjustments({ ...preset.adjustments });
    onNotify?.(`Applied ${preset.name}`, 'info');
  };

  const handleAutoEnhance = () => {
    if (!imageMeta?.imgEl) return;
    const auto = computeAutoEnhance(imageMeta.imgEl);
    setPresetId('none');
    setAdjustments(auto);
    onNotify?.('Auto-enhance applied — drag any slider to fine-tune.');
  };

  const handleResetAll = () => {
    setAdjustments({ ...DEFAULT_ADJUSTMENTS });
    setPresetId('none');
    setCrop(FULL_CROP);
    setActiveRatio('free');
    onNotify?.('Reset to original photo.', 'info');
  };

  const handleAnalyze = async (userNote = '') => {
    if (!imageMeta?.imgEl) return;
    setIsAnalyzing(true);
    setAnalysisError('');
    setAnalysisErrorCode('');
    try {
      const previewDataUrl = createAnalysisPreview(imageMeta.imgEl, 1024, 0.84);
      const result = await requestAIAnalysis(previewDataUrl, userNote);
      setAnalysis(result);
      onNotify?.('AI critique ready!');
    } catch (err) {
      setAnalysisError(err.message || 'Could not analyze photo.');
      setAnalysisErrorCode(err.code || 'ERROR');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRunPreviewCritique = () => {
    if (!imageMeta?.imgEl) return;
    const result = computeHeuristicCritique(imageMeta.imgEl);
    setAnalysis(result);
    setAnalysisError('');
    setAnalysisErrorCode('');
    onNotify?.('Loaded local preview critique (connect a Gemini key for live AI).', 'info');
  };

  const handleApplySuggestions = (critique) => {
    if (critique.suggestedPreset) setPresetId(critique.suggestedPreset);
    if (critique.suggestedEdits) {
      setAdjustments({ ...DEFAULT_ADJUSTMENTS, ...critique.suggestedEdits });
    }
    setActiveTab('edit');
    onNotify?.('Applied suggested edits — compare Before & After!');
  };

  const handleDownload = async () => {
    if (!imageMeta?.imgEl) return;
    setIsExporting(true);
    try {
      const { width, height } = await exportHighQualityImage(
        imageMeta.imgEl,
        {
          adjustments,
          presetId,
          crop,
          format: exportFormat,
          quality: 0.95,
        },
        `${imageMeta.name}-lensmuse`
      );
      onNotify?.(`Saved ${width}×${height} px edited photo.`);
    } catch (err) {
      onNotify?.(err.message || 'Export failed.', 'error');
    } finally {
      setIsExporting(false);
    }
  };

  const croppedDimensions = imageMeta
    ? {
        width: Math.max(1, Math.round(imageMeta.width * crop.width)),
        height: Math.max(1, Math.round(imageMeta.height * crop.height)),
      }
    : null;

  const imageAspect = imageMeta ? imageMeta.width / imageMeta.height : 1.5;

  if (!imageMeta) {
    return (
      <UploadZone
        onSelectFile={handleSelectFile}
        onSelectSample={handleSelectSample}
        error={uploadError}
      />
    );
  }

  const displayAspect =
    activeTab === 'crop'
      ? imageAspect
      : croppedDimensions
      ? croppedDimensions.width / croppedDimensions.height
      : imageAspect;

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-4 py-5 sm:px-6 lg:px-8 lg:py-6 animate-fade-in">
      {/* Studio Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setImageMeta(null)}
            className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface px-3.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-accent/60"
          >
            <Upload className="h-3.5 w-3.5 text-accent" />
            New photo
          </button>
          <span className="truncate text-xs text-ink-muted hidden sm:inline">
            {imageMeta.name} ·{' '}
            <span className="font-mono text-ink-subtle">
              {croppedDimensions?.width}×{croppedDimensions?.height}
            </span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (activeTab === 'crop') setActiveTab('edit');
              setCompareMode((v) => !v);
            }}
            aria-pressed={compareMode}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              compareMode && activeTab !== 'crop'
                ? 'border-accent bg-accent-soft text-accent'
                : 'border-line-strong bg-surface text-ink-muted hover:text-ink'
            }`}
          >
            <SplitSquareHorizontal className="h-3.5 w-3.5" />
            Compare
          </button>

          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface px-3 py-1.5 text-xs font-medium text-ink-muted transition-colors hover:text-ink"
            title="Reset all adjustments and crop"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* Main Workspace Grid: Photo-first stage + Inspector */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_370px] lg:items-start">
        {/* Left: Photo Stage */}
        <section
          aria-label="Photo canvas preview"
          className="relative flex min-h-[340px] flex-col items-center justify-center overflow-hidden rounded-3xl border border-line studio-backdrop p-4 sm:min-h-[520px] sm:p-6 lg:sticky lg:top-24"
        >
          {activeTab === 'crop' ? (
            <div
              className="relative max-h-[68vh] w-full overflow-hidden rounded-xl shadow-2xl"
              style={{
                aspectRatio: `${displayAspect}`,
                maxWidth: `min(100%, calc(68vh * ${displayAspect}))`,
              }}
            >
              <canvas
                ref={liveCanvasRef}
                className="block h-full w-full"
              />
              <CropOverlay
                crop={crop}
                onChange={(next) => {
                  setCrop(next);
                  setActiveRatio('free');
                }}
                guide={guide}
                imageAspect={imageAspect}
              />
            </div>
          ) : compareMode ? (
            <div
              className="relative w-full overflow-hidden rounded-xl shadow-2xl"
              style={{
                maxWidth: `min(100%, calc(68vh * ${displayAspect}))`,
              }}
            >
              <BeforeAfterSlider
                beforeLabel="Original"
                afterLabel="Edited"
                aspectClass=""
                className="w-full rounded-xl"
                style={{ aspectRatio: `${displayAspect}` }}
                before={
                  <canvas
                    ref={compareBeforeRef}
                    className="block h-full w-full object-contain"
                  />
                }
                after={
                  <canvas
                    ref={compareAfterRef}
                    className="block h-full w-full object-contain"
                  />
                }
              />
            </div>
          ) : (
            <div
              className="relative overflow-hidden rounded-xl shadow-2xl"
              style={{
                maxWidth: `min(100%, calc(68vh * ${displayAspect}))`,
              }}
            >
              <canvas
                ref={liveCanvasRef}
                className="block max-h-[68vh] w-full h-auto"
              />
            </div>
          )}

          {/* Subtle stage hint */}
          <p className="mt-3 text-[11px] text-ink-subtle">
            {activeTab === 'crop'
              ? 'Drag frame or corners to crop · Guides update live'
              : compareMode
              ? 'Drag slider or use arrow keys to compare Original vs. Edited'
              : `Preset: ${getPresetById(presetId).name}`}
          </p>
        </section>

        {/* Right: Tabbed Control Inspector */}
        <aside className="flex flex-col gap-5 rounded-3xl border border-line bg-surface p-4 sm:p-5">
          {/* Tabs */}
          <div
            role="tablist"
            aria-label="Studio tools"
            className="grid grid-cols-4 gap-1 rounded-2xl bg-surface-elevated p-1"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => {
                    setActiveTab(tab.id);
                    if (tab.id === 'crop') setCompareMode(false);
                  }}
                  className={`flex flex-col items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-medium transition-all ${
                    active
                      ? 'bg-surface text-accent shadow-sm'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Panel Body */}
          <div className="min-h-[260px]">
            {activeTab === 'analyze' && (
              <AnalysisPanel
                analysis={analysis}
                isAnalyzing={isAnalyzing}
                error={analysisError}
                errorCode={analysisErrorCode}
                aiConfigured={aiConfigured}
                onAnalyze={handleAnalyze}
                onRunPreviewCritique={handleRunPreviewCritique}
                onApplySuggestions={handleApplySuggestions}
              />
            )}

            {activeTab === 'edit' && (
              <AdjustmentsPanel
                adjustments={adjustments}
                onChange={handleAdjustmentChange}
                onAutoEnhance={handleAutoEnhance}
                onReset={() => {
                  setAdjustments({ ...DEFAULT_ADJUSTMENTS });
                  setPresetId('none');
                }}
              />
            )}

            {activeTab === 'presets' && (
              <PresetsPanel
                activePresetId={presetId}
                onSelectPreset={handleSelectPreset}
              />
            )}

            {activeTab === 'crop' && (
              <CropControls
                imageAspect={imageAspect}
                crop={crop}
                activeRatio={activeRatio}
                onSelectRatio={(ratioId, nextCrop) => {
                  setActiveRatio(ratioId);
                  if (nextCrop) setCrop(nextCrop);
                }}
                guide={guide}
                onSelectGuide={setGuide}
                onReset={(full) => {
                  setCrop(full);
                  setActiveRatio('free');
                }}
                onDone={() => {
                  setActiveTab('edit');
                  onNotify?.('Crop applied (still non-destructive!).', 'info');
                }}
              />
            )}
          </div>

          {/* High-Quality Export */}
          <ExportFooter
            format={exportFormat}
            onFormatChange={setExportFormat}
            onDownload={handleDownload}
            isExporting={isExporting}
            dimensions={croppedDimensions}
          />
        </aside>
      </div>
    </div>
  );
}
