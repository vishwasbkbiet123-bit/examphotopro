import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  validateUploadedFile,
  MAX_FILE_SIZE_BYTES,
  formatBytes,
} from '../src/utils/fileValidation.ts';
import { unitToPixels, formatDopDate } from '../src/utils/imageProcessor.ts';
import { EXAM_PRESETS } from '../src/data/presets.ts';

function makeMockFile(bytes: number[], name: string, type: string, overrideSize?: number): File {
  const arr = new Uint8Array(bytes);
  const blob = new Blob([arr], { type });
  const file = new File([blob], name, { type });
  if (overrideSize !== undefined) {
    Object.defineProperty(file, 'size', { value: overrideSize });
  }
  return file;
}

describe('File Input Validation & Security Checks', () => {
  it('accepts genuine JPEG magic bytes', async () => {
    const file = makeMockFile([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10], 'photo.jpg', 'image/jpeg');
    const res = await validateUploadedFile(file, 'image');
    assert.equal(res.valid, true);
    assert.equal(res.detectedFormat, 'jpeg');
  });

  it('accepts genuine PNG magic bytes', async () => {
    const file = makeMockFile(
      [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00],
      'sig.png',
      'image/png',
    );
    const res = await validateUploadedFile(file, 'image');
    assert.equal(res.valid, true);
    assert.equal(res.detectedFormat, 'png');
  });

  it('accepts genuine WEBP magic bytes', async () => {
    const file = makeMockFile(
      [0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50],
      'pic.webp',
      'image/webp',
    );
    const res = await validateUploadedFile(file, 'image');
    assert.equal(res.valid, true);
    assert.equal(res.detectedFormat, 'webp');
  });

  it('accepts genuine PDF magic bytes', async () => {
    const file = makeMockFile([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e], 'doc.pdf', 'application/pdf');
    const res = await validateUploadedFile(file, 'pdf');
    assert.equal(res.valid, true);
    assert.equal(res.detectedFormat, 'pdf');
  });

  it('rejects spoofed extension with invalid magic bytes', async () => {
    const file = makeMockFile([0x4d, 0x5a, 0x90, 0x00], 'fake.jpg', 'image/jpeg');
    const res = await validateUploadedFile(file, 'image');
    assert.equal(res.valid, false);
  });

  it('rejects files larger than 15 MB', async () => {
    const file = makeMockFile(
      [0xff, 0xd8, 0xff, 0xe0],
      'huge.jpg',
      'image/jpeg',
      MAX_FILE_SIZE_BYTES + 1,
    );
    const res = await validateUploadedFile(file, 'image');
    assert.equal(res.valid, false);
    assert.match(res.error || '', /15 MB/);
  });

  it('rejects unsupported extensions like .svg or .gif', async () => {
    const file = makeMockFile([0x3c, 0x73, 0x76, 0x67], 'bad.svg', 'image/svg+xml');
    const res = await validateUploadedFile(file, 'image');
    assert.equal(res.valid, false);
  });
});

describe('Unit Conversions, Formatting & Presets', () => {
  it('converts cm and mm to pixels cleanly', () => {
    assert.equal(unitToPixels(350, 'px', 96), 350);
    assert.equal(unitToPixels(3.5, 'cm', 200), 276);
    assert.equal(unitToPixels(4.5, 'cm', 200), 354);
    assert.equal(unitToPixels(35, 'mm', 300), 413);
    assert.equal(unitToPixels(45, 'mm', 300), 531);
  });

  it('formats DOP date from ISO to DD/MM/YYYY', () => {
    assert.equal(formatDopDate('2026-12-08'), '08/12/2026');
    assert.equal(formatBytes(2048), '2.0 KB');
  });

  it('has valid minKB <= maxKB across all presets', () => {
    for (const preset of Object.values(EXAM_PRESETS)) {
      assert.ok(preset.photo.minKB <= preset.photo.maxKB);
      assert.ok(preset.signature.minKB <= preset.signature.maxKB);
    }
  });
});
