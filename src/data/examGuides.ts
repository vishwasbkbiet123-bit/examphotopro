import type { ExamId } from './presets';

export interface ExamGuideData {
  slug: string;
  examId: ExamId;
  title: string;
  metaDescription: string;
  h1: string;
  subtitle: string;
  photoSpec: {
    dimensions: string;
    fileSize: string;
    format: string;
    background: string;
    dopRequired: string;
  };
  signatureSpec: {
    dimensions: string;
    fileSize: string;
    format: string;
    ink: string;
  };
  checklist: string[];
  faqs: Array<{ q: string; a: string }>;
}

export const EXAM_GUIDES: Record<string, ExamGuideData> = {
  'ssc-photo-resizer': {
    slug: 'ssc-photo-resizer',
    examId: 'ssc',
    title: 'SSC Photo & Signature Resizer (3.5×4.5cm, 20–50KB) | ExamPhotoPro',
    metaDescription:
      'Resize SSC CGL, CHSL, MTS, and GD passport photo to 3.5×4.5 cm (20–50 KB) and signature to 4×2 cm (10–20 KB) with optional Name & DOP strip 100% offline.',
    h1: 'SSC Photo & Signature Resizer (CGL, CHSL, MTS, GD)',
    subtitle:
      'Format your SSC photograph to exact 3.5 × 4.5 cm dimensions (20–50 KB) and signature to 4.0 × 2.0 cm (10–20 KB) directly in your browser.',
    photoSpec: {
      dimensions: '3.5 cm (W) × 4.5 cm (H)',
      fileSize: '20 KB to 50 KB',
      format: 'JPEG / JPG',
      background: 'Plain light or white background',
      dopRequired: 'Optional / Recommended per latest SSC notice (Name & DOP strip supported)',
    },
    signatureSpec: {
      dimensions: '4.0 cm (W) × 2.0 cm (H)',
      fileSize: '10 KB to 20 KB',
      format: 'JPEG / JPG',
      ink: 'Black or blue ink on plain white unruled paper',
    },
    checklist: [
      'Both ears must be clearly visible with a neutral front-facing pose.',
      'Do not wear spectacles, sunglasses, caps, or headphones in the photograph.',
      'Avoid blurred or miniature signatures; use the Signature Enhancer for pure white paper.',
      'Always cross-check the latest SSC OTR / exam notification before final submission.',
    ],
    faqs: [
      {
        q: 'How do I add Name and Date of Photo (DOP) for SSC?',
        a: 'In ExamPhotoPro, select the SSC preset, upload your photo, toggle "Add Name & Date of Photo (DOP) Strip", enter your name and date, and click Generate. The strip is baked cleanly inside the 3.5×4.5 cm frame.',
      },
      {
        q: 'Why does SSC reject photos with spectacles or shadows?',
        a: 'SSC automated checks and scrutiny teams reject photos with flash glare on glasses, dark backgrounds, or unclear facial features. Use a well-lit photo against a plain light wall.',
      },
      {
        q: 'Are my SSC documents uploaded to any server?',
        a: 'No. Everything runs 100% locally in your browser via HTML5 Canvas, and EXIF metadata (GPS/camera details) is stripped automatically.',
      },
    ],
  },
  'upsc-photo-resizer': {
    slug: 'upsc-photo-resizer',
    examId: 'upsc',
    title: 'UPSC Photo & Signature Resizer (350×350px, 20–300KB) | ExamPhotoPro',
    metaDescription:
      'Resize UPSC CSE, NDA, CDS, and CAPF photos and signatures to 350×350 px (20–300 KB) with Name & Date of Photo strip 100% offline in your browser.',
    h1: 'UPSC Photo & Signature Resizer (CSE, NDA, CDS, CAPF)',
    subtitle:
      'Create compliant 350 × 350 px (1:1 square, 20–300 KB) photographs and crisp signatures for UPSC One-Time Registration (OTR) and applications.',
    photoSpec: {
      dimensions: '350 × 350 px (Min) to 1000 × 1000 px (Max), 1:1 Aspect',
      fileSize: '20 KB to 300 KB',
      format: 'JPG / JPEG',
      background: 'Plain white background, 3/4th face coverage',
      dopRequired: 'Name & Date of Photograph strip recommended per recent UPSC guidelines',
    },
    signatureSpec: {
      dimensions: '350 × 350 px (Min) to 1000 × 1000 px (Max)',
      fileSize: '20 KB to 300 KB',
      format: 'JPG / JPEG',
      ink: 'Black ink on clean white paper (use Signature Enhancer)',
    },
    checklist: [
      'Face should occupy roughly 3/4th of the square photograph frame.',
      'Ensure pixel dimensions are at least 350×350 px and file size stays between 20 KB and 300 KB.',
      'If uploading Name & Date of Photo, keep text bold black on a pure white strip at the bottom.',
      'For PDF certificates (ID proof / marksheet), use the built-in PDF Compressor tab.',
    ],
    faqs: [
      {
        q: 'What is the exact pixel size for UPSC photo upload?',
        a: 'UPSC OTR requires a minimum resolution of 350×350 pixels (up to 1000×1000 pixels) in JPEG format between 20 KB and 300 KB.',
      },
      {
        q: 'Can I compress my UPSC scanned ID PDF here too?',
        a: 'Yes! Switch to the "PDF Tools" tab and use the PDF Compressor with a target size (e.g. 300 KB) completely offline.',
      },
    ],
  },
  'railway-rrb-photo-resizer': {
    slug: 'railway-rrb-photo-resizer',
    examId: 'rrb',
    title: 'Railway RRB Photo & Signature Resizer (35×45mm, 30–70KB) | ExamPhotoPro',
    metaDescription:
      'Resize Railway RRB NTPC, Group D, ALP, and Technician photos to 35×45 mm (30–70 KB) and running-hand signatures offline with ExamPhotoPro.',
    h1: 'Railway RRB Photo & Signature Resizer (NTPC, ALP, Group D)',
    subtitle:
      'Hit Railway Recruitment Board (RRB) 35 × 45 mm and 30–70 KB JPEG specifications accurately without losing photo clarity.',
    photoSpec: {
      dimensions: '35 mm × 45 mm (3.5 × 4.5 cm)',
      fileSize: '30 KB to 70 KB',
      format: 'JPEG / JPG',
      background: 'Plain white background',
      dopRequired: 'Optional unless specified in your RRB CEN notification',
    },
    signatureSpec: {
      dimensions: '50 mm × 20 mm',
      fileSize: '30 KB to 70 KB',
      format: 'JPEG / JPG',
      ink: 'Running handwriting (not ALL CAPS block letters) in black/blue ink',
    },
    checklist: [
      'RRB explicitly forbids signatures in ALL CAPS / block letters — sign in running hand.',
      'Photo must be clear color passport style against a plain white background.',
      'Keep JPEG file size strictly within 30 KB to 70 KB.',
    ],
    faqs: [
      {
        q: 'Why is my Railway RRB signature rejected if it is under 30 KB?',
        a: 'RRB portals enforce a minimum 30 KB floor for both photo and signature. ExamPhotoPro automatically targets 30–70 KB so your file never gets rejected for being too small.',
      },
      {
        q: 'Should my RRB signature be in black or blue ink?',
        a: 'Black ink on plain white unruled paper gives the cleanest contrast, especially when enhanced with our Signature Enhancer.',
      },
    ],
  },
  'ibps-sbi-photo-resizer': {
    slug: 'ibps-sbi-photo-resizer',
    examId: 'ibps',
    title: 'IBPS & SBI Photo Resizer (4.5×3.5cm, 200×230px, 20–50KB) | ExamPhotoPro',
    metaDescription:
      'Resize IBPS PO, Clerk, SO, and SBI PO/Clerk photos to 4.5×3.5 cm (200×230 px, 20–50 KB) and signatures to 140×60 px (10–20 KB) locally.',
    h1: 'IBPS & SBI Photo & Signature Resizer (PO, Clerk, SO)',
    subtitle:
      'Exact banking exam dimensions: 4.5 × 3.5 cm (200 × 230 px, 20–50 KB) for photos and 140 × 60 px (10–20 KB) for signatures.',
    photoSpec: {
      dimensions: '4.5 cm (H) × 3.5 cm (W) / 200 × 230 px preferred',
      fileSize: '20 KB to 50 KB',
      format: 'JPG / JPEG',
      background: 'Light-coloured, preferably white background',
      dopRequired: 'Not required for standard IBPS/SBI forms',
    },
    signatureSpec: {
      dimensions: '140 × 60 px',
      fileSize: '10 KB to 20 KB',
      format: 'JPG / JPEG',
      ink: 'Black ink on white paper (must not be in CAPITAL letters)',
    },
    checklist: [
      'IBPS signature must be strictly between 10 KB and 20 KB at 140×60 px.',
      'Do not sign in capital letters; use normal running signature.',
      'Ensure no red-eye or flash reflection if wearing prescription glasses.',
    ],
    faqs: [
      {
        q: 'How does ExamPhotoPro keep a 140×60 px IBPS signature above 10 KB?',
        a: 'Tiny 140×60 px signatures often compress below 10 KB. Our binary-search compressor maximizes quality and safely keeps the valid JPEG within the 10–20 KB range.',
      },
      {
        q: 'Does this work for SBI PO, SBI Clerk, IBPS RRB, and LIC?',
        a: 'Yes! Almost all Indian banking and insurance recruitment portals (IBPS, SBI, RBI, LIC) follow the exact same 200×230 px (20–50 KB) and 140×60 px (10–20 KB) specification.',
      },
    ],
  },
};
