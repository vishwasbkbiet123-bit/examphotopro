export const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

const ALLOWED_IMAGE_MIME = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const ALLOWED_IMAGE_EXT = new Set(['jpg', 'jpeg', 'png', 'webp']);

const ALLOWED_PDF_MIME = new Set(['application/pdf']);
const ALLOWED_PDF_EXT = new Set(['pdf']);

export interface FileValidationResult {
  valid: boolean;
  error?: string;
  detectedFormat?: 'jpeg' | 'png' | 'webp' | 'pdf';
}

function getExtension(fileName: string): string {
  const parts = fileName.toLowerCase().split('.');
  return parts.length > 1 ? parts[parts.length - 1] : '';
}

function matchMagicBytes(
  bytes: Uint8Array,
  kind: 'image' | 'pdf',
): 'jpeg' | 'png' | 'webp' | 'pdf' | null {
  if (bytes.length < 4) return null;

  if (kind === 'pdf') {
    // %PDF-
    if (
      bytes.length >= 5 &&
      bytes[0] === 0x25 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x44 &&
      bytes[3] === 0x46 &&
      bytes[4] === 0x2d
    ) {
      return 'pdf';
    }
    return null;
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'jpeg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return 'png';
  }

  // WEBP: "RIFF" .... "WEBP"
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'webp';
  }

  return null;
}

export async function validateUploadedFile(
  file: File,
  kind: 'image' | 'pdf',
): Promise<FileValidationResult> {
  if (!file) {
    return { valid: false, error: 'No file selected.' };
  }

  if (file.size <= 0) {
    return { valid: false, error: 'The selected file is empty (0 bytes).' };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
    return {
      valid: false,
      error: `File size (${sizeMB} MB) exceeds the strict 15 MB security limit.`,
    };
  }

  const ext = getExtension(file.name);
  const mime = (file.type || '').toLowerCase();

  if (kind === 'image') {
    const extOk = ALLOWED_IMAGE_EXT.has(ext);
    const mimeOk = mime === '' || ALLOWED_IMAGE_MIME.has(mime);
    if (!extOk || !mimeOk) {
      return {
        valid: false,
        error: 'Unsupported image format. Please upload a valid JPG, JPEG, PNG, or WEBP file.',
      };
    }
  } else {
    const extOk = ALLOWED_PDF_EXT.has(ext);
    const mimeOk = mime === '' || ALLOWED_PDF_MIME.has(mime);
    if (!extOk || !mimeOk) {
      return {
        valid: false,
        error: 'Unsupported document format. Please upload a valid PDF (.pdf) file.',
      };
    }
  }

  try {
    const headerBuffer = await file.slice(0, 12).arrayBuffer();
    const bytes = new Uint8Array(headerBuffer);
    const detected = matchMagicBytes(bytes, kind);
    if (!detected) {
      return {
        valid: false,
        error:
          kind === 'image'
            ? 'Invalid or corrupted image file signature. Only genuine JPG, PNG, or WEBP images are accepted.'
            : 'Invalid or corrupted PDF file signature. Only genuine PDF documents are accepted.',
      };
    }

    return { valid: true, detectedFormat: detected };
  } catch {
    return {
      valid: false,
      error: 'Could not read the selected file locally. Please try another file.',
    };
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}
