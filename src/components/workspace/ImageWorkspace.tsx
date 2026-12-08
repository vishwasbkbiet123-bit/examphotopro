import React, { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import Cropper, { type Area, type Point } from 'react-easy-crop';
import {
  Upload,
  Sliders,
  Download,
  RotateCw,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Trash2,
  Lock,
  Unlock,
  FileImage,
  ShieldCheck,
  Calendar,
} from 'lucide-react';
import {
  EXAM_PRESETS,
  type ExamId,
  type DimensionUnit,
} from '../../data/presets';
import { validateUploadedFile, formatBytes } from '../../utils/fileValidation';
import {
  unitToPixels,
  renderProcessedCanvas,
  compressCanvasToTargetKB,
  cleanupCanvas,
  type CompressionResult,
} from '../../utils/imageProcessor';
import { AffiliateCard } from '../common/AffiliateCard';

interface ImageWorkspaceProps {
  mode: 'photo' | 'signature';
  selectedExam: ExamId;
  onSelectExam: (exam: ExamId) => void;
}

const EXAM_ORDER: ExamId[] = ['ssc', 'upsc', 'rrb', 'ibps', 'neet', 'custom'];

export const ImageWorkspace: React.FC<ImageWorkspaceProps> = ({
  mode,
  selectedExam,
  onSelectExam,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Source image state (stored as Object URL and revoked cleanly)
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [sourceFileInfo, setSourceFileInfo] = useState<{
    name: string;
    size: number;
    format: string;
  } | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Custom dimensions state
  const [customWidth, setCustomWidth] = useState<number>(mode === 'photo' ? 400 : 300);
  const [customHeight, setCustomHeight] = useState<number>(mode === 'photo' ? 500 : 120);
  const [customUnit, setCustomUnit] = useState<DimensionUnit>('px');
  const [customDpi, setCustomDpi] = useState<number>(200);
  const [customMinKB, setCustomMinKB] = useState<number>(mode === 'photo' ? 20 : 10);
  const [customMaxKB, setCustomMaxKB] = useState<number>(mode === 'photo' ? 50 : 30);
  const [lockAspect, setLockAspect] = useState<boolean>(true);

  // Cropper state
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);

  // Photo extra tool: Name + DOP strip
  const [dopEnabled, setDopEnabled] = useState<boolean>(false);
  const [candidateName, setCandidateName] = useState<string>('');
  const [dopDate, setDopDate] = useState<string>(() => new Date().toISOString().slice(0, 10));

  // Signature extra tool: Paper-white enhancer
  const [sigEnhanceEnabled, setSigEnhanceEnabled] = useState<boolean>(mode === 'signature');
  const [sigBrightness, setSigBrightness] = useState<number>(15);
  const [sigContrast, setSigContrast] = useState<number>(48);
  const [sigWhiteThreshold, setSigWhiteThreshold] = useState<number>(185);
  const [sigBlackInk, setSigBlackInk] = useState<boolean>(true);

  // Output compression state
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [processError, setProcessError] = useState<string | null>(null);
  const [outputResult, setOutputResult] = useState<CompressionResult | null>(null);
  const [outputPreviewUrl, setOutputPreviewUrl] = useState<string | null>(null);
  const [memoryNotice, setMemoryNotice] = useState<string | null>(null);

  // Cleanup object URLs on unmount or replacement
  useEffect(() => {
    return () => {
      if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    };
  }, [sourceUrl]);

  useEffect(() => {
    return () => {
      if (outputPreviewUrl) URL.revokeObjectURL(outputPreviewUrl);
    };
  }, [outputPreviewUrl]);

  const activeSpec = useMemo(() => {
    const preset = EXAM_PRESETS[selectedExam];
    const base = mode === 'photo' ? preset.photo : preset.signature;

    if (selectedExam === 'custom') {
      const wPx = unitToPixels(customWidth, customUnit, customDpi);
      const hPx = unitToPixels(customHeight, customUnit, customDpi);
      return {
        widthPx: wPx,
        heightPx: hPx,
        minKB: Math.max(1, Math.min(customMinKB, customMaxKB)),
        maxKB: Math.max(Math.max(1, customMinKB), customMaxKB),
        allowPhysicalScale: customUnit !== 'px',
        dimensionLabel: `${customWidth}×${customHeight} ${customUnit} (${wPx}×${hPx} px)`,
        notes: base.notes,
        supportsDopStrip: mode === 'photo',
      };
    }

    const wPx = unitToPixels(base.width, base.unit, base.dpi);
    const hPx = unitToPixels(base.height, base.unit, base.dpi);
    return {
      widthPx: wPx,
      heightPx: hPx,
      minKB: base.minKB,
      maxKB: base.maxKB,
      allowPhysicalScale: base.unit !== 'px',
      dimensionLabel: base.dimensionLabel,
      notes: base.notes,
      supportsDopStrip: mode === 'photo' ? Boolean(preset.photo.supportsDopStrip) : false,
    };
  }, [selectedExam, mode, customWidth, customHeight, customUnit, customDpi, customMinKB, customMaxKB]);

  // Effective cropper aspect ratio: if DOP strip is active, match the upper photo area
  const cropAspect = useMemo(() => {
    if (selectedExam === 'custom' && !lockAspect) {
      return undefined;
    }
    const stripRatio = mode === 'photo' && dopEnabled ? 0.825 : 1.0;
    return activeSpec.widthPx / (activeSpec.heightPx * stripRatio);
  }, [activeSpec, selectedExam, lockAspect, mode, dopEnabled]);

  const handleFileSelected = async (file: File | undefined) => {
    if (!file) return;
    setValidationError(null);
    setProcessError(null);
    setMemoryNotice(null);

    const check = await validateUploadedFile(file, 'image');
    if (!check.valid) {
      setValidationError(check.error || 'Invalid file.');
      return;
    }

    // Revoke previous object URLs before loading new file
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    if (outputPreviewUrl) URL.revokeObjectURL(outputPreviewUrl);

    const nextUrl = URL.createObjectURL(file);
    setSourceUrl(nextUrl);
    setSourceFileInfo({
      name: file.name,
      size: file.size,
      format: (check.detectedFormat || 'image').toUpperCase(),
    });
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
    setCroppedAreaPixels(null);
    setOutputResult(null);
    setOutputPreviewUrl(null);
  };

  const onCropComplete = useCallback((_croppedArea: Area, pixels: Area) => {
    setCroppedAreaPixels(pixels);
  }, []);

  const handleCompress = useCallback(async () => {
    if (!sourceUrl || !croppedAreaPixels) return;
    setIsProcessing(true);
    setProcessError(null);
    setMemoryNotice(null);

    let workingCanvas: HTMLCanvasElement | null = null;
    try {
      workingCanvas = await renderProcessedCanvas({
        imageSrc: sourceUrl,
        cropAreaPixels: croppedAreaPixels,
        rotation,
        targetWidth: activeSpec.widthPx,
        targetHeight: activeSpec.heightPx,
        dopOptions:
          mode === 'photo'
            ? {
                enabled: dopEnabled,
                candidateName,
                dopDate,
              }
            : undefined,
        signatureOptions:
          mode === 'signature'
            ? {
                enabled: sigEnhanceEnabled,
                brightness: sigBrightness,
                contrast: sigContrast,
                whiteThreshold: sigWhiteThreshold,
                blackInkMode: sigBlackInk,
              }
            : undefined,
      });

      const result = await compressCanvasToTargetKB(
        workingCanvas,
        activeSpec.minKB,
        activeSpec.maxKB,
        { allowPhysicalScale: activeSpec.allowPhysicalScale },
      );

      if (outputPreviewUrl) {
        URL.revokeObjectURL(outputPreviewUrl);
      }
      const nextPreviewUrl = URL.createObjectURL(result.blob);
      setOutputResult(result);
      setOutputPreviewUrl(nextPreviewUrl);
    } catch (err) {
      setProcessError(
        err instanceof Error ? err.message : 'Failed to process image locally.',
      );
    } finally {
      cleanupCanvas(workingCanvas);
      setIsProcessing(false);
    }
  }, [
    sourceUrl,
    croppedAreaPixels,
    rotation,
    activeSpec,
    mode,
    dopEnabled,
    candidateName,
    dopDate,
    sigEnhanceEnabled,
    sigBrightness,
    sigContrast,
    sigWhiteThreshold,
    sigBlackInk,
    outputPreviewUrl,
  ]);

  const handleDownload = () => {
    if (!outputResult) return;
    const dlUrl = URL.createObjectURL(outputResult.blob);
    const a = document.createElement('a');
    const examSlug = selectedExam.toUpperCase();
    const kindSlug = mode === 'photo' ? 'Photo' : 'Signature';
    a.href = dlUrl;
    a.download = `ExamPhotoPro_${examSlug}_${kindSlug}.jpg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    // Revoke temporary download Object URL immediately after triggering browser download
    window.setTimeout(() => {
      URL.revokeObjectURL(dlUrl);
    }, 250);

    setMemoryNotice(
      'Downloaded! Temporary download URL revoked and EXIF metadata stripped.',
    );
  };

  const handleReset = () => {
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    if (outputPreviewUrl) URL.revokeObjectURL(outputPreviewUrl);
    setSourceUrl(null);
    setSourceFileInfo(null);
    setOutputResult(null);
    setOutputPreviewUrl(null);
    setCroppedAreaPixels(null);
    setValidationError(null);
    setProcessError(null);
    setZoom(1);
    setRotation(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setMemoryNotice('All Object URLs revoked and canvas memory cleared.');
  };

  const activeStep = !sourceUrl ? 1 : !outputResult ? 2 : 3;

  const savingsPct =
    sourceFileInfo && outputResult
      ? Math.round(((sourceFileInfo.size - outputResult.sizeBytes) / sourceFileInfo.size) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* 3-Step Progress Indicator */}
      <ol
        aria-label="Workflow steps"
        className="grid grid-cols-3 gap-2 rounded-2xl border border-slate-200 bg-white p-2.5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        {[
          { step: 1, title: 'Select Exam & Upload' },
          { step: 2, title: mode === 'photo' ? 'Crop & DOP Strip' : 'Crop & Enhance' },
          { step: 3, title: 'Compress & Download' },
        ].map((item) => {
          const isCurrent = activeStep === item.step;
          const isDone = activeStep > item.step;
          return (
            <li
              key={item.step}
              className={`flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold transition-colors ${
                isCurrent
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : isDone
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                    : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                  isCurrent
                    ? 'bg-white text-indigo-600'
                    : isDone
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {isDone ? '✓' : item.step}
              </span>
              <span className="truncate">{item.title}</span>
            </li>
          );
        })}
      </ol>

      {/* Step 1: Exam Preset Selector */}
      <section
        aria-label="Select exam preset"
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-slate-900 sm:text-base dark:text-white">
            1. Choose Exam Preset ({mode === 'photo' ? 'Photograph' : 'Signature'})
          </h2>
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
            Target: {activeSpec.minKB}–{activeSpec.maxKB} KB • {activeSpec.dimensionLabel}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {EXAM_ORDER.map((id) => {
            const preset = EXAM_PRESETS[id];
            const spec = mode === 'photo' ? preset.photo : preset.signature;
            const active = selectedExam === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  onSelectExam(id);
                  setOutputResult(null);
                }}
                className={`flex flex-col items-start rounded-xl border p-2.5 text-left transition-all ${
                  active
                    ? 'border-indigo-600 bg-indigo-50/80 ring-2 ring-indigo-600/20 dark:border-indigo-400 dark:bg-indigo-950/50'
                    : 'border-slate-200 bg-slate-50/70 hover:border-slate-300 hover:bg-slate-100/80 dark:border-slate-800 dark:bg-slate-950/50 dark:hover:border-slate-700'
                }`}
              >
                <span
                  className={`text-xs font-bold ${
                    active
                      ? 'text-indigo-700 dark:text-indigo-300'
                      : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {preset.shortName}
                </span>
                <span className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {id === 'custom' ? 'px / cm / mm' : `${spec.minKB}–${spec.maxKB} KB`}
                </span>
              </button>
            );
          })}
        </div>

        <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-400">{activeSpec.notes}</p>

        {/* Custom Size Controls */}
        {selectedExam === 'custom' && (
          <div className="mt-4 grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:grid-cols-3 lg:grid-cols-6 dark:border-slate-800 dark:bg-slate-950/60">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                Unit
              </label>
              <select
                value={customUnit}
                onChange={(e) => setCustomUnit(e.target.value as DimensionUnit)}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <option value="px">Pixels (px)</option>
                <option value="cm">Centimeters (cm)</option>
                <option value="mm">Millimeters (mm)</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                Width ({customUnit})
              </label>
              <input
                type="number"
                min={1}
                step={customUnit === 'px' ? 1 : 0.1}
                value={customWidth}
                onChange={(e) => setCustomWidth(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                Height ({customUnit})
              </label>
              <input
                type="number"
                min={1}
                step={customUnit === 'px' ? 1 : 0.1}
                value={customHeight}
                onChange={(e) => setCustomHeight(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                Min KB
              </label>
              <input
                type="number"
                min={1}
                max={5000}
                value={customMinKB}
                onChange={(e) => setCustomMinKB(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                Max KB
              </label>
              <input
                type="number"
                min={2}
                max={10000}
                value={customMaxKB}
                onChange={(e) => setCustomMaxKB(Math.max(2, Number(e.target.value) || 2))}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>

            <div className="flex flex-col justify-between gap-1">
              {customUnit !== 'px' ? (
                <>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    DPI
                  </label>
                  <select
                    value={customDpi}
                    onChange={(e) => setCustomDpi(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  >
                    <option value={96}>96 DPI</option>
                    <option value={200}>200 DPI</option>
                    <option value={300}>300 DPI</option>
                  </select>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setLockAspect((v) => !v)}
                  className="mt-auto flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  {lockAspect ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                  {lockAspect ? 'Aspect Locked' : 'Free Crop'}
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Upload Dropzone */}
      {!sourceUrl && (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFileSelected(e.dataTransfer.files?.[0]);
          }}
          className="rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50/40 p-8 text-center transition-colors hover:border-indigo-500 hover:bg-indigo-50/70 dark:border-indigo-800 dark:bg-indigo-950/20 dark:hover:border-indigo-600"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            onChange={(e) => handleFileSelected(e.target.files?.[0])}
            className="hidden"
            id="image-upload-input"
          />
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md">
            <Upload className="h-7 w-7" aria-hidden="true" />
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Upload your {mode === 'photo' ? 'Passport Photo' : 'Signature Image'}
          </h3>
          <p className="mx-auto mt-1 max-w-md text-xs text-slate-600 dark:text-slate-400">
            Drag &amp; drop or browse from your phone/PC. Accepts JPG, PNG, WEBP up to 15 MB.
            Processed 100% locally on your device.
          </p>
          <label
            htmlFor="image-upload-input"
            className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
          >
            <FileImage className="h-4 w-4" aria-hidden="true" />
            Choose {mode === 'photo' ? 'Photo' : 'Signature'}
          </label>
        </div>
      )}

      {validationError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Main Editor + Output Grid */}
      {sourceUrl && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Cropper & Extra Controls */}
          <div className="space-y-4 lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    2. Crop &amp; Frame ({cropAspect ? 'Locked Ratio' : 'Free Ratio'})
                  </h3>
                  {sourceFileInfo && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Original: {sourceFileInfo.name} • {formatBytes(sourceFileInfo.size)} (
                      {sourceFileInfo.format})
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Change / Reset
                </button>
              </div>

              {/* react-easy-crop container */}
              <div className="relative h-72 w-full overflow-hidden rounded-xl bg-slate-900 sm:h-80">
                <Cropper
                  image={sourceUrl}
                  crop={crop}
                  zoom={zoom}
                  rotation={rotation}
                  aspect={cropAspect}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onRotationChange={setRotation}
                  onCropComplete={onCropComplete}
                  objectFit="contain"
                />
              </div>

              {/* Zoom & Rotate Controls */}
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-300">Zoom</span>
                    <span className="font-mono text-slate-500">{zoom.toFixed(2)}×</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={3}
                    step={0.05}
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    aria-label="Zoom image"
                    className="w-full accent-indigo-600"
                  />
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      Straighten / Rotate
                    </span>
                    <span className="font-mono text-slate-500">{rotation}°</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setRotation((r) => (r - 90 + 360) % 360)}
                      aria-label="Rotate left 90 degrees"
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={359}
                      step={1}
                      value={rotation}
                      onChange={(e) => setRotation(Number(e.target.value))}
                      aria-label="Rotate angle"
                      className="w-full accent-indigo-600"
                    />
                    <button
                      type="button"
                      onClick={() => setRotation((r) => (r + 90) % 360)}
                      aria-label="Rotate right 90 degrees"
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <RotateCw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Extra Tool: Name + DOP Strip (Photo Mode) */}
            {mode === 'photo' && (
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        Add Name &amp; Date of Photo (DOP) Strip
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Adds a crisp white bottom strip with bold black Name &amp; DOP text.
                      </p>
                    </div>
                  </div>
                  <label className="relative inline-flex cursor-pointer items-center">
                    <input
                      type="checkbox"
                      checked={dopEnabled}
                      onChange={(e) => setDopEnabled(e.target.checked)}
                      className="peer sr-only"
                    />
                    <div className="h-6 w-11 rounded-full bg-slate-300 transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-indigo-600 peer-checked:after:translate-x-5 dark:bg-slate-700" />
                  </label>
                </div>

                {dopEnabled && (
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Candidate Name (Optional)
                      </label>
                      <input
                        type="text"
                        maxLength={40}
                        placeholder="e.g. RAHUL SHARMA"
                        value={candidateName}
                        onChange={(e) => setCandidateName(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Date of Photo (DOP)
                      </label>
                      <input
                        type="date"
                        value={dopDate}
                        onChange={(e) => setDopDate(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Extra Tool: Signature Enhancer (Signature Mode) */}
            {mode === 'signature' && (
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        Signature Enhancer (Pure White Paper)
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Removes grey paper shadows and sharpens ink strokes automatically.
                      </p>
                    </div>
                  </div>
                  <label className="relative inline-flex cursor-pointer items-center">
                    <input
                      type="checkbox"
                      checked={sigEnhanceEnabled}
                      onChange={(e) => setSigEnhanceEnabled(e.target.checked)}
                      className="peer sr-only"
                    />
                    <div className="h-6 w-11 rounded-full bg-slate-300 transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-indigo-600 peer-checked:after:translate-x-5 dark:bg-slate-700" />
                  </label>
                </div>

                {sigEnhanceEnabled && (
                  <div className="mt-4 space-y-3">
                    <div className="grid gap-3 sm:grid-cols-3">
                      <div>
                        <div className="mb-1 flex justify-between text-[11px]">
                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            Brightness
                          </span>
                          <span className="font-mono text-slate-500">{sigBrightness}</span>
                        </div>
                        <input
                          type="range"
                          min={-40}
                          max={80}
                          value={sigBrightness}
                          onChange={(e) => setSigBrightness(Number(e.target.value))}
                          className="w-full accent-indigo-600"
                        />
                      </div>

                      <div>
                        <div className="mb-1 flex justify-between text-[11px]">
                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            Contrast
                          </span>
                          <span className="font-mono text-slate-500">{sigContrast}</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={140}
                          value={sigContrast}
                          onChange={(e) => setSigContrast(Number(e.target.value))}
                          className="w-full accent-indigo-600"
                        />
                      </div>

                      <div>
                        <div className="mb-1 flex justify-between text-[11px]">
                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            White Cut-off
                          </span>
                          <span className="font-mono text-slate-500">{sigWhiteThreshold}</span>
                        </div>
                        <input
                          type="range"
                          min={120}
                          max={245}
                          value={sigWhiteThreshold}
                          onChange={(e) => setSigWhiteThreshold(Number(e.target.value))}
                          className="w-full accent-indigo-600"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                        <input
                          type="checkbox"
                          checked={sigBlackInk}
                          onChange={(e) => setSigBlackInk(e.target.checked)}
                          className="h-4 w-4 rounded accent-indigo-600"
                        />
                        Crisp Black Ink (Grayscale)
                      </label>

                      <button
                        type="button"
                        onClick={() => {
                          setSigBrightness(15);
                          setSigContrast(48);
                          setSigWhiteThreshold(185);
                          setSigBlackInk(true);
                        }}
                        className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                      >
                        Reset Recommended Filters
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right: Step 3 Compression, Preview & Download */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                3. Exact KB Compression &amp; Download
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Uses binary-search JPEG quality optimization (0.05–1.0) to hit{' '}
                <strong>
                  {activeSpec.minKB}–{activeSpec.maxKB} KB
                </strong>{' '}
                without distortion.
              </p>

              <button
                type="button"
                onClick={handleCompress}
                disabled={isProcessing || !croppedAreaPixels}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Sliders className="h-4 w-4" aria-hidden="true" />
                {isProcessing
                  ? 'Compressing Locally...'
                  : outputResult
                    ? 'Re-Generate & Compress'
                    : `Generate ${mode === 'photo' ? 'Photo' : 'Signature'} (${activeSpec.minKB}–${activeSpec.maxKB} KB)`}
              </button>

              {processError && (
                <div
                  role="alert"
                  className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200"
                >
                  {processError}
                </div>
              )}

              {outputResult && outputPreviewUrl && (
                <div className="mt-4 space-y-4">
                  {/* Live Output Preview */}
                  <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-slate-100/80 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                    <img
                      src={outputPreviewUrl}
                      alt="Processed exam output preview"
                      className="max-h-56 rounded border border-slate-300 bg-white object-contain shadow-sm dark:border-slate-700"
                    />
                    <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2 text-[11px] font-medium text-slate-600 dark:text-slate-400">
                      <span>
                        {outputResult.width} × {outputResult.height} px
                      </span>
                      <span>•</span>
                      <span>Quality: {Math.round(outputResult.qualityUsed * 100)}%</span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        EXIF Stripped
                      </span>
                    </div>
                  </div>

                  {/* Before / After File Size Indicator */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/50">
                    <div className="flex items-center justify-between text-xs">
                      <div>
                        <span className="block text-[10px] uppercase tracking-wider text-slate-400">
                          Before
                        </span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          {sourceFileInfo ? formatBytes(sourceFileInfo.size) : '—'}
                        </span>
                      </div>

                      <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        {savingsPct >= 0 ? `-${savingsPct}%` : `+${Math.abs(savingsPct)}%`}
                      </span>

                      <div className="text-right">
                        <span className="block text-[10px] uppercase tracking-wider text-slate-400">
                          After (JPG)
                        </span>
                        <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                          {formatBytes(outputResult.sizeBytes)}
                        </span>
                      </div>
                    </div>

                    <div className="mt-2.5 flex items-center gap-1.5 text-xs font-medium">
                      {outputResult.withinTarget ? (
                        <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="h-4 w-4 shrink-0" />
                          Strictly within {activeSpec.minKB}–{activeSpec.maxKB} KB target range
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-400">
                          <AlertTriangle className="h-4 w-4 shrink-0" />
                          Closest possible size ({formatBytes(outputResult.sizeBytes)})
                        </span>
                      )}
                    </div>

                    {outputResult.scaledNote && (
                      <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {outputResult.scaledNote}
                      </p>
                    )}
                  </div>

                  {/* Download & Clear Buttons */}
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={handleDownload}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-700"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      Download JPG
                    </button>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 px-4 py-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <Trash2 className="h-4 w-4" />
                      Clear
                    </button>
                  </div>
                </div>
              )}

              {memoryNotice && (
                <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-[11px] font-medium text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                  {memoryNotice}
                </p>
              )}
            </div>

            {/* Monetization Affiliate Card below the download button */}
            <AffiliateCard />
          </div>
        </div>
      )}

      {!sourceUrl && <AffiliateCard />}
    </div>
  );
};
