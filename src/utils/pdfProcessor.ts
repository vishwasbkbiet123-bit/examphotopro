import { jsPDF } from 'jspdf';
import { PDFDocument } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { cleanupCanvas, loadImageElement } from './imageProcessor';

// Configure local bundled PDF.js worker (zero external CDN calls)
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export type PdfPageSize = 'a4' | 'letter' | 'fit';
export type PdfOrientation = 'auto' | 'portrait' | 'landscape';

export interface ImagesToPdfOptions {
  pageSize: PdfPageSize;
  orientation: PdfOrientation;
  marginMm: number;
  jpegQuality: number; // 0.3 to 0.95
}

export interface PdfProcessResult {
  blob: Blob;
  sizeBytes: number;
  pageCount: number;
}

export async function convertImagesToPdf(
  imageUrls: string[],
  options: ImagesToPdfOptions,
): Promise<PdfProcessResult> {
  if (imageUrls.length === 0) {
    throw new Error('Please add at least one image to generate a PDF.');
  }

  let doc: jsPDF | null = null;

  for (let i = 0; i < imageUrls.length; i++) {
    const img = await loadImageElement(imageUrls[i]);

    // Re-encode via Canvas to strip EXIF metadata and apply chosen JPEG quality
    const canvas = document.createElement('canvas');
    const maxDim = 2200;
    let drawW = img.naturalWidth;
    let drawH = img.naturalHeight;
    if (drawW > maxDim || drawH > maxDim) {
      const ratio = Math.min(maxDim / drawW, maxDim / drawH);
      drawW = Math.round(drawW * ratio);
      drawH = Math.round(drawH * ratio);
    }

    canvas.width = drawW;
    canvas.height = drawH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      cleanupCanvas(canvas);
      throw new Error('Canvas 2D context unavailable during PDF creation.');
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, drawW, drawH);
    ctx.drawImage(img, 0, 0, drawW, drawH);

    const dataUrl = canvas.toDataURL('image/jpeg', options.jpegQuality);
    cleanupCanvas(canvas);

    const isLandscapeImg = drawW > drawH;
    const pageOrientation: 'portrait' | 'landscape' =
      options.orientation === 'auto'
        ? isLandscapeImg
          ? 'landscape'
          : 'portrait'
        : options.orientation;

    if (options.pageSize === 'fit') {
      // Convert pixels at 96 DPI -> mm
      const widthMm = Math.max(40, (drawW * 25.4) / 96);
      const heightMm = Math.max(40, (drawH * 25.4) / 96);
      if (!doc) {
        doc = new jsPDF({
          orientation: widthMm > heightMm ? 'landscape' : 'portrait',
          unit: 'mm',
          format: [widthMm, heightMm],
          compress: true,
        });
      } else {
        doc.addPage([widthMm, heightMm], widthMm > heightMm ? 'landscape' : 'portrait');
      }
      doc.addImage(dataUrl, 'JPEG', 0, 0, widthMm, heightMm, undefined, 'MEDIUM');
    } else {
      if (!doc) {
        doc = new jsPDF({
          orientation: pageOrientation,
          unit: 'mm',
          format: options.pageSize,
          compress: true,
        });
      } else {
        doc.addPage(options.pageSize, pageOrientation);
      }

      const pageW = doc.internal.pageSize.getWidth();
      const pageH = doc.internal.pageSize.getHeight();
      const margin = Math.max(0, options.marginMm);
      const availW = Math.max(20, pageW - margin * 2);
      const availH = Math.max(20, pageH - margin * 2);

      const scale = Math.min(availW / drawW, availH / drawH);
      const renderW = drawW * scale;
      const renderH = drawH * scale;
      const x = (pageW - renderW) / 2;
      const y = (pageH - renderH) / 2;

      doc.addImage(dataUrl, 'JPEG', x, y, renderW, renderH, undefined, 'MEDIUM');
    }
  }

  if (!doc) {
    throw new Error('Could not initialize PDF document.');
  }

  const blob = doc.output('blob');
  return {
    blob,
    sizeBytes: blob.size,
    pageCount: imageUrls.length,
  };
}

export type PdfCompressionPreset = 'extreme' | 'balanced' | 'high';

export interface CompressPdfOptions {
  preset: PdfCompressionPreset;
  targetMaxKB?: number;
  onProgress?: (currentPage: number, totalPages: number) => void;
}

const PRESET_SETTINGS: Record<PdfCompressionPreset, { scale: number; quality: number }> = {
  extreme: { scale: 1.05, quality: 0.42 },
  balanced: { scale: 1.35, quality: 0.65 },
  high: { scale: 1.75, quality: 0.82 },
};

async function buildCompressedPdfFromDoc(
  pdfDoc: pdfjsLib.PDFDocumentProxy,
  scale: number,
  quality: number,
  onProgress?: (current: number, total: number) => void,
): Promise<Uint8Array> {
  const outPdf = await PDFDocument.create();
  const numPages = pdfDoc.numPages;

  for (let pageNum = 1; pageNum <= numPages; pageNum++) {
    onProgress?.(pageNum, numPages);
    const page = await pdfDoc.getPage(pageNum);
    const baseViewport = page.getViewport({ scale: 1.0 });
    const renderViewport = page.getViewport({ scale });

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(renderViewport.width));
    canvas.height = Math.max(1, Math.round(renderViewport.height));

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      cleanupCanvas(canvas);
      throw new Error('Canvas 2D context unavailable during PDF compression.');
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({
      canvasContext: ctx,
      viewport: renderViewport,
      canvas,
    }).promise;

    const jpgBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Failed to encode PDF page.'))),
        'image/jpeg',
        quality,
      );
    });
    cleanupCanvas(canvas);

    const jpgBytes = await jpgBlob.arrayBuffer();
    const embeddedImage = await outPdf.embedJpg(jpgBytes);
    const pdfPage = outPdf.addPage([baseViewport.width, baseViewport.height]);
    pdfPage.drawImage(embeddedImage, {
      x: 0,
      y: 0,
      width: baseViewport.width,
      height: baseViewport.height,
    });
  }

  return outPdf.save({ useObjectStreams: true });
}

export async function compressPdfFile(
  file: File,
  options: CompressPdfOptions,
): Promise<PdfProcessResult> {
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });
  const pdfDoc = await loadingTask.promise;

  try {
    const base = PRESET_SETTINGS[options.preset];
    let scale = base.scale;
    let quality = base.quality;

    let bytes = await buildCompressedPdfFromDoc(pdfDoc, scale, quality, options.onProgress);

    // If user specified a target Max KB, iteratively refine quality/scale
    if (options.targetMaxKB && options.targetMaxKB > 0) {
      const maxBytes = options.targetMaxKB * 1024;
      let attempts = 0;
      while (bytes.byteLength > maxBytes && attempts < 4) {
        attempts += 1;
        quality = Math.max(0.2, quality - 0.14);
        scale = Math.max(0.75, scale * 0.84);
        bytes = await buildCompressedPdfFromDoc(pdfDoc, scale, quality, options.onProgress);
      }
    }

    const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
    return {
      blob,
      sizeBytes: blob.size,
      pageCount: pdfDoc.numPages,
    };
  } finally {
    await pdfDoc.cleanup();
    await loadingTask.destroy();
  }
}
