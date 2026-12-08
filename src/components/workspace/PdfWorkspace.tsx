import React, { useState, useEffect, useRef } from 'react';
import {
  FileText,
  Upload,
  Download,
  Trash2,
  ArrowUp,
  ArrowDown,
  AlertTriangle,
  CheckCircle2,
  Images,
  Minimize2,
  ShieldCheck,
} from 'lucide-react';
import { validateUploadedFile, formatBytes } from '../../utils/fileValidation';
import {
  convertImagesToPdf,
  compressPdfFile,
  type PdfPageSize,
  type PdfOrientation,
  type PdfCompressionPreset,
  type PdfProcessResult,
} from '../../utils/pdfProcessor';
import { AffiliateCard } from '../common/AffiliateCard';

interface StagedImage {
  id: string;
  name: string;
  size: number;
  url: string;
}

export const PdfWorkspace: React.FC = () => {
  const [subMode, setSubMode] = useState<'img2pdf' | 'compress'>('img2pdf');

  // JPG to PDF state
  const imgInputRef = useRef<HTMLInputElement | null>(null);
  const [images, setImages] = useState<StagedImage[]>([]);
  const [pageSize, setPageSize] = useState<PdfPageSize>('a4');
  const [orientation, setOrientation] = useState<PdfOrientation>('auto');
  const [marginMm, setMarginMm] = useState<number>(10);
  const [jpegQuality, setJpegQuality] = useState<number>(0.8);
  const [imgPdfResult, setImgPdfResult] = useState<PdfProcessResult | null>(null);

  // PDF Compressor state
  const pdfInputRef = useRef<HTMLInputElement | null>(null);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [compressionPreset, setCompressionPreset] = useState<PdfCompressionPreset>('balanced');
  const [targetMaxKB, setTargetMaxKB] = useState<string>('');
  const [compressProgress, setCompressProgress] = useState<string | null>(null);
  const [compressedResult, setCompressedResult] = useState<PdfProcessResult | null>(null);

  const [isBusy, setIsBusy] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Cleanup staged image Object URLs on unmount
  useEffect(() => {
    return () => {
      images.forEach((img) => URL.revokeObjectURL(img.url));
    };
  }, [images]);

  const handleAddImages = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError(null);
    setNotice(null);

    const added: StagedImage[] = [];
    for (const file of Array.from(fileList).slice(0, 20)) {
      const check = await validateUploadedFile(file, 'image');
      if (!check.valid) {
        setError(`${file.name}: ${check.error}`);
        continue;
      }
      added.push({
        id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        size: file.size,
        url: URL.createObjectURL(file),
      });
    }

    if (added.length > 0) {
      setImages((prev) => [...prev, ...added]);
      setImgPdfResult(null);
    }
  };

  const removeImage = (id: string) => {
    setImages((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) URL.revokeObjectURL(target.url);
      return prev.filter((i) => i.id !== id);
    });
    setImgPdfResult(null);
  };

  const moveImage = (index: number, delta: -1 | 1) => {
    setImages((prev) => {
      const next = [...prev];
      const swapIdx = index + delta;
      if (swapIdx < 0 || swapIdx >= next.length) return prev;
      [next[index], next[swapIdx]] = [next[swapIdx], next[index]];
      return next;
    });
    setImgPdfResult(null);
  };

  const handleGeneratePdf = async () => {
    if (images.length === 0) return;
    setIsBusy(true);
    setError(null);
    setNotice(null);
    try {
      const result = await convertImagesToPdf(
        images.map((i) => i.url),
        { pageSize, orientation, marginMm, jpegQuality },
      );
      setImgPdfResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create PDF.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleSelectPdf = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setNotice(null);
    setCompressedResult(null);

    const check = await validateUploadedFile(file, 'pdf');
    if (!check.valid) {
      setError(check.error || 'Invalid PDF file.');
      return;
    }
    setPdfFile(file);
  };

  const handleCompressPdf = async () => {
    if (!pdfFile) return;
    setIsBusy(true);
    setError(null);
    setNotice(null);
    setCompressProgress('Starting local PDF renderer...');
    try {
      const parsedMax = Number(targetMaxKB);
      const result = await compressPdfFile(pdfFile, {
        preset: compressionPreset,
        targetMaxKB: Number.isFinite(parsedMax) && parsedMax > 0 ? parsedMax : undefined,
        onProgress: (cur, total) => setCompressProgress(`Optimizing page ${cur} of ${total}...`),
      });
      setCompressedResult(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to compress PDF. Ensure it is not password-protected.',
      );
    } finally {
      setCompressProgress(null);
      setIsBusy(false);
    }
  };

  const downloadBlob = (blob: Blob, filename: string) => {
    const dlUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = dlUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => {
      URL.revokeObjectURL(dlUrl);
    }, 250);
    setNotice('PDF downloaded & temporary object URL revoked from memory.');
  };

  const resetAll = () => {
    images.forEach((i) => URL.revokeObjectURL(i.url));
    setImages([]);
    setImgPdfResult(null);
    setPdfFile(null);
    setCompressedResult(null);
    setError(null);
    if (imgInputRef.current) imgInputRef.current.value = '';
    if (pdfInputRef.current) pdfInputRef.current.value = '';
    setNotice('Cleared all staged files and memory.');
  };

  const totalInputImageBytes = images.reduce((sum, i) => sum + i.size, 0);

  return (
    <div className="space-y-6">
      {/* Sub-mode switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setSubMode('img2pdf');
              setError(null);
            }}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors sm:text-sm ${
              subMode === 'img2pdf'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            <Images className="h-4 w-4" />
            JPG / PNG to PDF
          </button>

          <button
            type="button"
            onClick={() => {
              setSubMode('compress');
              setError(null);
            }}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors sm:text-sm ${
              subMode === 'compress'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            <Minimize2 className="h-4 w-4" />
            PDF Compressor
          </button>
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
          <ShieldCheck className="h-4 w-4" />
          100% Client-Side PDF Engine
        </span>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {subMode === 'img2pdf' ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleAddImages(e.dataTransfer.files);
              }}
              className="rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50/40 p-6 text-center dark:border-indigo-800 dark:bg-indigo-950/20"
            >
              <input
                ref={imgInputRef}
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                onChange={(e) => handleAddImages(e.target.files)}
                id="pdf-images-input"
                className="hidden"
              />
              <Upload className="mx-auto mb-2 h-8 w-8 text-indigo-600 dark:text-indigo-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Add Marksheets, Certificates, or Photos (JPG / PNG / WEBP)
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Up to 20 pages • Max 15 MB per image • EXIF stripped automatically
              </p>
              <label
                htmlFor="pdf-images-input"
                className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Select Images
              </label>
            </div>

            {images.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-3 flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Page Order ({images.length} {images.length === 1 ? 'Page' : 'Pages'})
                  </h4>
                  <button
                    type="button"
                    onClick={resetAll}
                    className="text-xs font-semibold text-rose-600 hover:underline dark:text-rose-400"
                  >
                    Clear All
                  </button>
                </div>

                <ul className="space-y-2">
                  {images.map((item, idx) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-950/50"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-indigo-100 text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                          {idx + 1}
                        </span>
                        <img
                          src={item.url}
                          alt={item.name}
                          className="h-10 w-10 shrink-0 rounded object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-200">
                            {item.name}
                          </p>
                          <p className="text-[11px] text-slate-500">{formatBytes(item.size)}</p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveImage(idx, -1)}
                          disabled={idx === 0}
                          aria-label="Move page up"
                          className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-200 disabled:opacity-30 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveImage(idx, 1)}
                          disabled={idx === images.length - 1}
                          aria-label="Move page down"
                          className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-200 disabled:opacity-30 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeImage(item.id)}
                          aria-label="Remove image"
                          className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-100 dark:text-rose-400 dark:hover:bg-rose-950"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">PDF Settings</h3>

              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Page Size
                  </label>
                  <select
                    value={pageSize}
                    onChange={(e) => setPageSize(e.target.value as PdfPageSize)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  >
                    <option value="a4">A4 (Standard Govt)</option>
                    <option value="letter">US Letter</option>
                    <option value="fit">Fit to Image</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Orientation
                  </label>
                  <select
                    value={orientation}
                    onChange={(e) => setOrientation(e.target.value as PdfOrientation)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  >
                    <option value="auto">Auto (Smart)</option>
                    <option value="portrait">Portrait</option>
                    <option value="landscape">Landscape</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Margin
                  </label>
                  <select
                    value={marginMm}
                    onChange={(e) => setMarginMm(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  >
                    <option value={0}>No Margin (0 mm)</option>
                    <option value={10}>Small (10 mm)</option>
                    <option value={20}>Standard (20 mm)</option>
                  </select>
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
                    <span>Quality</span>
                    <span className="font-mono">{Math.round(jpegQuality * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.35}
                    max={0.95}
                    step={0.05}
                    value={jpegQuality}
                    onChange={(e) => setJpegQuality(Number(e.target.value))}
                    className="mt-2 w-full accent-indigo-600"
                  />
                </div>
              </div>

              <button
                type="button"
                disabled={images.length === 0 || isBusy}
                onClick={handleGeneratePdf}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
              >
                <FileText className="h-4 w-4" />
                {isBusy ? 'Building PDF Locally...' : 'Create PDF Document'}
              </button>

              {imgPdfResult && (
                <div className="mt-4 space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 dark:border-emerald-900 dark:bg-emerald-950/30">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600 dark:text-slate-300">
                      Input Images: <strong>{formatBytes(totalInputImageBytes)}</strong>
                    </span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">
                      PDF: {formatBytes(imgPdfResult.sizeBytes)} ({imgPdfResult.pageCount} pages)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadBlob(imgPdfResult.blob, 'ExamPhotoPro_Documents.pdf')}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
                  >
                    <Download className="h-4 w-4" />
                    Download PDF
                  </button>
                </div>
              )}

              {notice && (
                <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-[11px] font-medium text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                  {notice}
                </p>
              )}
            </div>

            <AffiliateCard />
          </div>
        </div>
      ) : (
        /* PDF Compressor Sub-mode */
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleSelectPdf(e.dataTransfer.files?.[0]);
              }}
              className="rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50/40 p-8 text-center dark:border-indigo-800 dark:bg-indigo-950/20"
            >
              <input
                ref={pdfInputRef}
                type="file"
                accept=".pdf,application/pdf"
                onChange={(e) => handleSelectPdf(e.target.files?.[0])}
                id="pdf-compress-input"
                className="hidden"
              />
              <FileText className="mx-auto mb-2 h-10 w-10 text-indigo-600 dark:text-indigo-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {pdfFile ? pdfFile.name : 'Upload PDF to Compress (Certificates / Marksheets)'}
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                {pdfFile
                  ? `Original Size: ${formatBytes(pdfFile.size)} • Validated PDF signature`
                  : 'Accepts valid .pdf files up to 15 MB • 100% browser-side compression'}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <label
                  htmlFor="pdf-compress-input"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  {pdfFile ? 'Choose Another PDF' : 'Select PDF File'}
                </label>
                {pdfFile && (
                  <button
                    type="button"
                    onClick={resetAll}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Reset
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Compression Level
              </h3>

              <div className="mt-3 grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'extreme', label: 'Extreme', desc: 'Smallest KB' },
                    { id: 'balanced', label: 'Balanced', desc: 'Recommended' },
                    { id: 'high', label: 'High Quality', desc: 'Crisp Text' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCompressionPreset(item.id)}
                    className={`rounded-xl border p-2.5 text-left transition-all ${
                      compressionPreset === item.id
                        ? 'border-indigo-600 bg-indigo-50/80 dark:border-indigo-400 dark:bg-indigo-950/50'
                        : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <span className="block text-xs font-bold text-slate-900 dark:text-white">
                      {item.label}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      {item.desc}
                    </span>
                  </button>
                ))}
              </div>

              <div className="mt-3">
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Optional Target Max Size (KB)
                </label>
                <input
                  type="number"
                  min={20}
                  max={10000}
                  placeholder="e.g. 300 (for UPSC/SSC/NTA PDF limit)"
                  value={targetMaxKB}
                  onChange={(e) => setTargetMaxKB(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <button
                type="button"
                disabled={!pdfFile || isBusy}
                onClick={handleCompressPdf}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
              >
                <Minimize2 className="h-4 w-4" />
                {isBusy ? compressProgress || 'Compressing PDF...' : 'Compress PDF Locally'}
              </button>

              {compressedResult && pdfFile && (
                <div className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/50">
                  <div className="flex items-center justify-between text-xs">
                    <div>
                      <span className="block text-[10px] uppercase text-slate-400">Before</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {formatBytes(pdfFile.size)}
                      </span>
                    </div>
                    <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                      {Math.round(
                        ((pdfFile.size - compressedResult.sizeBytes) / pdfFile.size) * 100,
                      )}
                      % saved
                    </span>
                    <div className="text-right">
                      <span className="block text-[10px] uppercase text-slate-400">After</span>
                      <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                        {formatBytes(compressedResult.sizeBytes)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>Compressed {compressedResult.pageCount} pages offline</span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      downloadBlob(
                        compressedResult.blob,
                        `Compressed_${pdfFile.name.replace(/\.pdf$/i, '')}.pdf`,
                      )
                    }
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
                  >
                    <Download className="h-4 w-4" />
                    Download Compressed PDF
                  </button>
                </div>
              )}

              {notice && (
                <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-[11px] font-medium text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                  {notice}
                </p>
              )}
            </div>

            <AffiliateCard />
          </div>
        </div>
      )}
    </div>
  );
};
