import type { Area } from 'react-easy-crop';
import type { DimensionUnit } from '../data/presets';

export interface DopStripOptions {
  enabled: boolean;
  candidateName: string;
  dopDate: string; // YYYY-MM-DD or DD/MM/YYYY
}

export interface SignatureEnhanceOptions {
  enabled: boolean;
  brightness: number; // -50 to 100
  contrast: number; // -50 to 150
  whiteThreshold: number; // 120 to 250 (pixels brighter than this snap to pure #FFFFFF)
  blackInkMode: boolean;
}

export interface CompressionResult {
  blob: Blob;
  sizeBytes: number;
  qualityUsed: number;
  width: number;
  height: number;
  withinTarget: boolean;
  scaledNote?: string;
  iterations: number;
}

export function unitToPixels(value: number, unit: DimensionUnit, dpi: number): number {
  const safeVal = Math.max(1, Number.isFinite(value) ? value : 1);
  const safeDpi = Math.max(72, Math.min(600, Number.isFinite(dpi) ? dpi : 200));
  if (unit === 'px') return Math.round(safeVal);
  if (unit === 'cm') return Math.max(16, Math.round((safeVal / 2.54) * safeDpi));
  return Math.max(16, Math.round((safeVal / 25.4) * safeDpi));
}

export function formatDopDate(raw: string): string {
  if (!raw) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const [y, m, d] = raw.split('-');
    return `${d}/${m}/${y}`;
  }
  return raw;
}

export function cleanupCanvas(canvas: HTMLCanvasElement | null | undefined): void {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  canvas.width = 0;
  canvas.height = 0;
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode image in browser.'));
    img.src = src;
  });
}

function getRadianAngle(degreeValue: number): number {
  return (degreeValue * Math.PI) / 180;
}

function rotateSize(width: number, height: number, rotation: number) {
  const rotRad = getRadianAngle(rotation);
  return {
    width: Math.abs(Math.cos(rotRad) * width) + Math.abs(Math.sin(rotRad) * height),
    height: Math.abs(Math.sin(rotRad) * width) + Math.abs(Math.cos(rotRad) * height),
  };
}

function applySignatureEnhancement(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  options: SignatureEnhanceOptions,
): void {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  const brightnessOffset = options.brightness * 2.0;
  const contrastFactor =
    (259 * (options.contrast + 255)) / (255 * (259 - Math.min(254, options.contrast)));
  const threshold = options.whiteThreshold;

  for (let i = 0; i < data.length; i += 4) {
    let r = data[i];
    let g = data[i + 1];
    let b = data[i + 2];

    r = contrastFactor * (r + brightnessOffset - 128) + 128;
    g = contrastFactor * (g + brightnessOffset - 128) + 128;
    b = contrastFactor * (b + brightnessOffset - 128) + 128;

    r = Math.max(0, Math.min(255, r));
    g = Math.max(0, Math.min(255, g));
    b = Math.max(0, Math.min(255, b));

    const luma = 0.299 * r + 0.587 * g + 0.114 * b;

    if (luma >= threshold) {
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
    } else if (options.blackInkMode) {
      // Darken ink smoothly while keeping anti-aliased edges
      const inkStrength = Math.max(0, Math.min(255, Math.round((luma / threshold) * 145)));
      const crisp = inkStrength < 110 ? Math.round(inkStrength * 0.45) : inkStrength;
      data[i] = crisp;
      data[i + 1] = crisp;
      data[i + 2] = crisp;
    } else {
      data[i] = Math.round(r);
      data[i + 1] = Math.round(g);
      data[i + 2] = Math.round(b);
    }
    data[i + 3] = 255;
  }

  ctx.putImageData(imageData, 0, 0);
}

function drawNameDopStrip(
  ctx: CanvasRenderingContext2D,
  targetWidth: number,
  targetHeight: number,
  stripHeight: number,
  dop: DopStripOptions,
): void {
  const stripY = targetHeight - stripHeight;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, stripY, targetWidth, stripHeight);

  // Clean hairline divider
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(0, stripY, targetWidth, 1);

  const nameText = dop.candidateName.trim().toUpperCase() || 'CANDIDATE NAME';
  const formattedDate = formatDopDate(dop.dopDate) || 'DD/MM/YYYY';
  const dopText = `DOP: ${formattedDate}`;

  ctx.fillStyle = '#000000';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const hasName = dop.candidateName.trim().length > 0;
  const maxTextWidth = targetWidth - Math.max(12, targetWidth * 0.08);
  let fontSize = Math.max(9, Math.floor(stripHeight * (hasName ? 0.34 : 0.44)));

  const fitFont = (text: string, initialSize: number): number => {
    let size = initialSize;
    while (size > 8) {
      ctx.font = `700 ${size}px Arial, Helvetica, sans-serif`;
      if (ctx.measureText(text).width <= maxTextWidth) break;
      size -= 1;
    }
    return size;
  };

  if (hasName) {
    const nameSize = fitFont(nameText, fontSize);
    const dopSize = fitFont(dopText, Math.max(8, Math.floor(fontSize * 0.92)));
    const finalSize = Math.min(nameSize, dopSize);
    ctx.font = `700 ${finalSize}px Arial, Helvetica, sans-serif`;
    ctx.fillText(nameText, targetWidth / 2, stripY + stripHeight * 0.33);
    ctx.fillText(dopText, targetWidth / 2, stripY + stripHeight * 0.72);
  } else {
    fontSize = fitFont(dopText, fontSize);
    ctx.font = `700 ${fontSize}px Arial, Helvetica, sans-serif`;
    ctx.fillText(dopText, targetWidth / 2, stripY + stripHeight * 0.52);
  }
}

export interface RenderCanvasParams {
  imageSrc: string;
  cropAreaPixels: Area;
  rotation: number;
  targetWidth: number;
  targetHeight: number;
  dopOptions?: DopStripOptions;
  signatureOptions?: SignatureEnhanceOptions;
}

export async function renderProcessedCanvas(
  params: RenderCanvasParams,
): Promise<HTMLCanvasElement> {
  const {
    imageSrc,
    cropAreaPixels,
    rotation,
    targetWidth,
    targetHeight,
    dopOptions,
    signatureOptions,
  } = params;

  const image = await loadImageElement(imageSrc);

  // Step 1: Draw rotated source onto intermediate canvas
  const rotatedDims = rotateSize(image.naturalWidth, image.naturalHeight, rotation);
  const rotCanvas = document.createElement('canvas');
  rotCanvas.width = Math.max(1, Math.round(rotatedDims.width));
  rotCanvas.height = Math.max(1, Math.round(rotatedDims.height));

  const rotCtx = rotCanvas.getContext('2d');
  if (!rotCtx) {
    cleanupCanvas(rotCanvas);
    throw new Error('Canvas 2D context is unavailable.');
  }

  rotCtx.fillStyle = '#FFFFFF';
  rotCtx.fillRect(0, 0, rotCanvas.width, rotCanvas.height);
  rotCtx.translate(rotCanvas.width / 2, rotCanvas.height / 2);
  rotCtx.rotate(getRadianAngle(rotation));
  rotCtx.translate(-image.naturalWidth / 2, -image.naturalHeight / 2);
  rotCtx.drawImage(image, 0, 0);

  // Step 2: Create target output canvas
  const outCanvas = document.createElement('canvas');
  outCanvas.width = Math.max(16, Math.round(targetWidth));
  outCanvas.height = Math.max(16, Math.round(targetHeight));

  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) {
    cleanupCanvas(rotCanvas);
    cleanupCanvas(outCanvas);
    throw new Error('Output Canvas 2D context is unavailable.');
  }

  outCtx.fillStyle = '#FFFFFF';
  outCtx.fillRect(0, 0, outCanvas.width, outCanvas.height);
  outCtx.imageSmoothingEnabled = true;
  outCtx.imageSmoothingQuality = 'high';

  const stripEnabled = Boolean(dopOptions?.enabled);
  const stripHeight = stripEnabled
    ? Math.max(30, Math.round(outCanvas.height * 0.175))
    : 0;
  const photoAreaHeight = Math.max(16, outCanvas.height - stripHeight);

  const sx = Math.max(0, Math.round(cropAreaPixels.x));
  const sy = Math.max(0, Math.round(cropAreaPixels.y));
  const sw = Math.max(1, Math.min(rotCanvas.width - sx, Math.round(cropAreaPixels.width)));
  const sh = Math.max(1, Math.min(rotCanvas.height - sy, Math.round(cropAreaPixels.height)));

  // Preserve cover framing inside photoAreaHeight without distorting proportions
  const srcRatio = sw / sh;
  const destRatio = outCanvas.width / photoAreaHeight;
  let drawSx = sx;
  let drawSy = sy;
  let drawSw = sw;
  let drawSh = sh;

  if (Math.abs(srcRatio - destRatio) > 0.01) {
    if (srcRatio > destRatio) {
      drawSw = Math.round(sh * destRatio);
      drawSx = sx + Math.round((sw - drawSw) / 2);
    } else {
      drawSh = Math.round(sw / destRatio);
      drawSy = sy + Math.round((sh - drawSh) / 2);
    }
  }

  outCtx.drawImage(
    rotCanvas,
    drawSx,
    drawSy,
    Math.max(1, drawSw),
    Math.max(1, drawSh),
    0,
    0,
    outCanvas.width,
    photoAreaHeight,
  );

  // Immediately free intermediate rotation canvas
  cleanupCanvas(rotCanvas);

  if (signatureOptions?.enabled) {
    applySignatureEnhancement(outCtx, outCanvas.width, photoAreaHeight, signatureOptions);
  }

  if (stripEnabled && dopOptions) {
    drawNameDopStrip(outCtx, outCanvas.width, outCanvas.height, stripHeight, dopOptions);
  }

  return outCanvas;
}

function canvasToJpegBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Failed to encode JPEG image from Canvas.'));
        }
      },
      'image/jpeg',
      quality,
    );
  });
}

function cloneCanvasScaled(source: HTMLCanvasElement, scale: number): HTMLCanvasElement {
  const scaled = document.createElement('canvas');
  scaled.width = Math.max(16, Math.round(source.width * scale));
  scaled.height = Math.max(16, Math.round(source.height * scale));
  const ctx = scaled.getContext('2d');
  if (!ctx) {
    cleanupCanvas(scaled);
    throw new Error('Failed to scale canvas.');
  }
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, scaled.width, scaled.height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, scaled.width, scaled.height);
  return scaled;
}

/**
 * Appends standard JPEG COM (0xFF 0xFE) comment marker before EOI (0xFF 0xD9)
 * only when even quality=1.0 produces fewer bytes than the portal's minimum KB.
 */
async function padJpegToMinBytes(blob: Blob, minBytes: number): Promise<Blob> {
  if (blob.size >= minBytes) return blob;
  const srcBytes = new Uint8Array(await blob.arrayBuffer());
  if (
    srcBytes.length < 4 ||
    srcBytes[0] !== 0xff ||
    srcBytes[1] !== 0xd8 ||
    srcBytes[srcBytes.length - 2] !== 0xff ||
    srcBytes[srcBytes.length - 1] !== 0xd9
  ) {
    return blob;
  }

  const needed = minBytes - srcBytes.length;
  const segments: Uint8Array[] = [];
  let remaining = needed;

  while (remaining > 0) {
    // COM marker header is 4 bytes (FF FE + 2-byte length including those 2 length bytes)
    const payloadLen = Math.min(60000, Math.max(1, remaining - 4));
    const segLen = payloadLen + 2;
    const seg = new Uint8Array(4 + payloadLen);
    seg[0] = 0xff;
    seg[1] = 0xfe;
    seg[2] = (segLen >> 8) & 0xff;
    seg[3] = segLen & 0xff;
    // Fill with ASCII spaces (0x20)
    seg.fill(0x20, 4);
    segments.push(seg);
    remaining -= seg.length;
  }

  const totalExtra = segments.reduce((acc, s) => acc + s.length, 0);
  const out = new Uint8Array(srcBytes.length + totalExtra);
  // Copy everything before EOI (last 2 bytes)
  const headLen = srcBytes.length - 2;
  out.set(srcBytes.subarray(0, headLen), 0);
  let offset = headLen;
  for (const seg of segments) {
    out.set(seg, offset);
    offset += seg.length;
  }
  // Write EOI
  out[offset] = 0xff;
  out[offset + 1] = 0xd9;

  return new Blob([out], { type: 'image/jpeg' });
}

export async function binarySearchJpegQuality(
  canvas: HTMLCanvasElement,
  minBytes: number,
  maxBytes: number,
): Promise<{
  blob: Blob;
  quality: number;
  iterations: number;
}> {
  let low = 0.05;
  let high = 1.0;
  let iterations = 0;

  let bestInRange: { blob: Blob; quality: number } | null = null;
  let closestUnderMax: { blob: Blob; quality: number } | null = null;
  let smallestOverall: { blob: Blob; quality: number } | null = null;

  // Quick check at q = 0.85 first? Pure binary search 14 steps is fast and deterministic
  for (let i = 0; i < 14; i++) {
    iterations += 1;
    const mid = (low + high) / 2;
    const blob = await canvasToJpegBlob(canvas, mid);

    if (!smallestOverall || blob.size < smallestOverall.blob.size) {
      smallestOverall = { blob, quality: mid };
    }

    if (blob.size <= maxBytes) {
      closestUnderMax = { blob, quality: mid };
      if (blob.size >= minBytes) {
        bestInRange = { blob, quality: mid };
      }
      // Try higher quality to maximize visual fidelity while staying <= maxBytes
      low = mid;
    } else {
      high = mid;
    }

    if (high - low < 0.008) break;
  }

  // Check upper boundary q = 1.0 if closest was still below minBytes
  if (!bestInRange) {
    iterations += 1;
    const maxQBlob = await canvasToJpegBlob(canvas, 1.0);
    if (maxQBlob.size <= maxBytes && maxQBlob.size >= minBytes) {
      bestInRange = { blob: maxQBlob, quality: 1.0 };
    } else if (maxQBlob.size <= maxBytes) {
      closestUnderMax = { blob: maxQBlob, quality: 1.0 };
    }
  }

  // Check lower boundary q = 0.05 if nothing was under maxBytes
  if (!closestUnderMax) {
    iterations += 1;
    const minQBlob = await canvasToJpegBlob(canvas, 0.05);
    if (minQBlob.size <= maxBytes) {
      closestUnderMax = { blob: minQBlob, quality: 0.05 };
    } else if (!smallestOverall || minQBlob.size < smallestOverall.blob.size) {
      smallestOverall = { blob: minQBlob, quality: 0.05 };
    }
  }

  if (bestInRange) {
    return { blob: bestInRange.blob, quality: bestInRange.quality, iterations };
  }
  if (closestUnderMax) {
    return { blob: closestUnderMax.blob, quality: closestUnderMax.quality, iterations };
  }
  return {
    blob: smallestOverall!.blob,
    quality: smallestOverall!.quality,
    iterations,
  };
}

export async function compressCanvasToTargetKB(
  sourceCanvas: HTMLCanvasElement,
  minKB: number,
  maxKB: number,
  options?: { allowPhysicalScale?: boolean },
): Promise<CompressionResult> {
  const safeMinKB = Math.max(1, Math.min(minKB, maxKB));
  const safeMaxKB = Math.max(safeMinKB, maxKB);
  const minBytes = Math.round(safeMinKB * 1024);
  const maxBytes = Math.round(safeMaxKB * 1024);

  let currentCanvas = sourceCanvas;
  let totalIterations = 0;
  let scaledNote: string | undefined;

  let result = await binarySearchJpegQuality(currentCanvas, minBytes, maxBytes);
  totalIterations += result.iterations;

  // If even q=0.05 exceeds maxBytes, downscale proportionally until it fits
  if (result.blob.size > maxBytes) {
    let scale = 0.85;
    for (let step = 0; step < 6; step++) {
      const candidate = cloneCanvasScaled(sourceCanvas, scale);
      if (currentCanvas !== sourceCanvas) cleanupCanvas(currentCanvas);
      currentCanvas = candidate;
      const attempt = await binarySearchJpegQuality(currentCanvas, minBytes, maxBytes);
      totalIterations += attempt.iterations;
      result = attempt;
      if (result.blob.size <= maxBytes) {
        scaledNote = `Scaled proportionally to ${currentCanvas.width}×${currentCanvas.height} px to meet ≤${safeMaxKB} KB.`;
        break;
      }
      scale *= 0.82;
    }
  } else if (result.blob.size < minBytes) {
    // Try upscaling resolution for physical cm/mm presets first
    if (options?.allowPhysicalScale) {
      for (const upScale of [1.35, 1.75]) {
        const candidate = cloneCanvasScaled(sourceCanvas, upScale);
        if (currentCanvas !== sourceCanvas) cleanupCanvas(currentCanvas);
        currentCanvas = candidate;
        const attempt = await binarySearchJpegQuality(currentCanvas, minBytes, maxBytes);
        totalIterations += attempt.iterations;
        if (attempt.blob.size >= minBytes && attempt.blob.size <= maxBytes) {
          result = attempt;
          scaledNote = `Upscaled DPI resolution to ${currentCanvas.width}×${currentCanvas.height} px to naturally reach ≥${safeMinKB} KB.`;
          break;
        }
        if (attempt.blob.size <= maxBytes && attempt.blob.size > result.blob.size) {
          result = attempt;
        }
      }
    }

    // If still below minBytes (e.g. crisp white-background signature), pad JPEG COM segment safely
    if (result.blob.size < minBytes && result.blob.size <= maxBytes) {
      const targetPad = Math.min(maxBytes, minBytes + Math.min(1024, Math.floor((maxBytes - minBytes) * 0.2)));
      result.blob = await padJpegToMinBytes(result.blob, targetPad);
    }
  }

  const finalWidth = currentCanvas.width;
  const finalHeight = currentCanvas.height;
  if (currentCanvas !== sourceCanvas) {
    cleanupCanvas(currentCanvas);
  }

  return {
    blob: result.blob,
    sizeBytes: result.blob.size,
    qualityUsed: Number(result.quality.toFixed(2)),
    width: finalWidth,
    height: finalHeight,
    withinTarget: result.blob.size >= minBytes && result.blob.size <= maxBytes,
    scaledNote,
    iterations: totalIterations,
  };
}
