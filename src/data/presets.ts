export type ExamId = 'ssc' | 'upsc' | 'rrb' | 'ibps' | 'neet' | 'custom';
export type ToolTab = 'photo' | 'signature' | 'pdf';
export type DimensionUnit = 'px' | 'cm' | 'mm';

export interface PresetSpec {
  id: ExamId;
  name: string;
  shortName: string;
  badge: string;
  photo: {
    width: number;
    height: number;
    unit: DimensionUnit;
    dpi: number;
    minKB: number;
    maxKB: number;
    dimensionLabel: string;
    notes: string;
    supportsDopStrip?: boolean;
  };
  signature: {
    width: number;
    height: number;
    unit: DimensionUnit;
    dpi: number;
    minKB: number;
    maxKB: number;
    dimensionLabel: string;
    notes: string;
  };
}

export const EXAM_PRESETS: Record<ExamId, PresetSpec> = {
  ssc: {
    id: 'ssc',
    name: 'SSC (CGL, CHSL, MTS, GD)',
    shortName: 'SSC',
    badge: '3.5×4.5 cm • 20–50 KB',
    photo: {
      width: 3.5,
      height: 4.5,
      unit: 'cm',
      dpi: 200,
      minKB: 20,
      maxKB: 50,
      dimensionLabel: '3.5 × 4.5 cm (276 × 354 px)',
      notes: 'Plain light/white background, both ears visible, no cap or goggles. Optional Name + DOP strip.',
      supportsDopStrip: true,
    },
    signature: {
      width: 4.0,
      height: 2.0,
      unit: 'cm',
      dpi: 200,
      minKB: 10,
      maxKB: 20,
      dimensionLabel: '4.0 × 2.0 cm (315 × 157 px)',
      notes: 'Black/blue ink signature on plain white unruled paper, horizontal orientation.',
    },
  },
  upsc: {
    id: 'upsc',
    name: 'UPSC (CSE, NDA, CDS, CAPF)',
    shortName: 'UPSC',
    badge: '350×350 px • 20–300 KB',
    photo: {
      width: 350,
      height: 350,
      unit: 'px',
      dpi: 96,
      minKB: 20,
      maxKB: 300,
      dimensionLabel: '350 × 350 px (1:1 Square)',
      notes: 'Minimum 350×350 px (max 1000×1000 px), 3/4th face coverage. Name & DOP recommended per recent notices.',
      supportsDopStrip: true,
    },
    signature: {
      width: 350,
      height: 350,
      unit: 'px',
      dpi: 96,
      minKB: 20,
      maxKB: 300,
      dimensionLabel: '350 × 350 px (1:1 Square)',
      notes: 'Clear dark signature on pure white background. UPSC portal accepts 350×350 to 1000×1000 px.',
    },
  },
  rrb: {
    id: 'rrb',
    name: 'Railway RRB (NTPC, ALP, Group D)',
    shortName: 'Railway RRB',
    badge: '35×45 mm • 30–70 KB',
    photo: {
      width: 35,
      height: 45,
      unit: 'mm',
      dpi: 300,
      minKB: 30,
      maxKB: 70,
      dimensionLabel: '35 × 45 mm (413 × 531 px)',
      notes: 'Color passport photograph against white background, 35mm × 45mm, JPEG 30–70 KB.',
      supportsDopStrip: true,
    },
    signature: {
      width: 50,
      height: 20,
      unit: 'mm',
      dpi: 300,
      minKB: 30,
      maxKB: 70,
      dimensionLabel: '50 × 20 mm (591 × 236 px)',
      notes: 'Running hand signature (not block letters) in black/blue ink on white paper, 30–70 KB.',
    },
  },
  ibps: {
    id: 'ibps',
    name: 'IBPS / SBI (PO, Clerk, SO)',
    shortName: 'IBPS / SBI',
    badge: '4.5×3.5 cm • 20–50 KB',
    photo: {
      width: 3.5,
      height: 4.5,
      unit: 'cm',
      dpi: 145,
      minKB: 20,
      maxKB: 50,
      dimensionLabel: '4.5 × 3.5 cm (200 × 230 px)',
      notes: 'Standard banking portrait (4.5 cm H × 3.5 cm W / 200×230 px), light background, 20–50 KB.',
      supportsDopStrip: false,
    },
    signature: {
      width: 140,
      height: 60,
      unit: 'px',
      dpi: 96,
      minKB: 10,
      maxKB: 20,
      dimensionLabel: '140 × 60 px',
      notes: 'Black ink signature on white paper, 140 × 60 px, strictly 10–20 KB.',
    },
  },
  neet: {
    id: 'neet',
    name: 'NEET UG / JEE Main (NTA)',
    shortName: 'NEET / JEE',
    badge: '3.5×4.5 cm • 10–200 KB',
    photo: {
      width: 3.5,
      height: 4.5,
      unit: 'cm',
      dpi: 300,
      minKB: 10,
      maxKB: 200,
      dimensionLabel: '3.5 × 4.5 cm (413 × 531 px)',
      notes: '80% face coverage with ears visible on white background. Supports Name & Date of Photo strip.',
      supportsDopStrip: true,
    },
    signature: {
      width: 3.5,
      height: 1.5,
      unit: 'cm',
      dpi: 250,
      minKB: 4,
      maxKB: 30,
      dimensionLabel: '3.5 × 1.5 cm (344 × 148 px)',
      notes: 'Full signature in running handwriting on white paper with black ink, 4–30 KB.',
    },
  },
  custom: {
    id: 'custom',
    name: 'Custom Size (px / cm / mm)',
    shortName: 'Custom',
    badge: 'Any Size & KB',
    photo: {
      width: 400,
      height: 500,
      unit: 'px',
      dpi: 200,
      minKB: 20,
      maxKB: 50,
      dimensionLabel: 'Custom px / cm / mm',
      notes: 'Set your own width, height, unit (px/cm/mm), DPI, aspect lock, and exact KB target range.',
      supportsDopStrip: true,
    },
    signature: {
      width: 300,
      height: 120,
      unit: 'px',
      dpi: 200,
      minKB: 10,
      maxKB: 30,
      dimensionLabel: 'Custom px / cm / mm',
      notes: 'Set custom signature dimensions and exact KB target range.',
    },
  },
};

export interface AffiliateBook {
  id: string;
  exam: string;
  title: string;
  publisher: string;
  tag: string;
  url: string;
}

export const RECOMMENDED_BOOKS: AffiliateBook[] = [
  {
    id: 'ssc-quant',
    exam: 'SSC CGL / CHSL',
    title: 'Quantitative Aptitude & Tier-II Practice Set (Latest Edition)',
    publisher: 'ExamPrep Press',
    tag: 'Bestseller',
    url: 'https://www.amazon.in/s?k=ssc+cgl+books&tag=examphotopro-21',
  },
  {
    id: 'upsc-gs',
    exam: 'UPSC CSE',
    title: 'Indian Polity & General Studies Prelims + Mains Solved Papers',
    publisher: 'Civil Services Archive',
    tag: 'Top Rated',
    url: 'https://www.amazon.in/s?k=upsc+civil+services+books&tag=examphotopro-21',
  },
  {
    id: 'rrb-ntpc',
    exam: 'Railway RRB',
    title: 'RRB NTPC & Group D CBT 1 & 2 Complete Guide + 30 Mock Tests',
    publisher: 'RailTech Publications',
    tag: '2026 Syllabus',
    url: 'https://www.amazon.in/s?k=rrb+ntpc+preparation+books&tag=examphotopro-21',
  },
  {
    id: 'ibps-po',
    exam: 'IBPS / SBI',
    title: 'Banking Reasoning, Data Interpretation & Puzzle Masterbook',
    publisher: 'FinPrep India',
    tag: 'Aspirant Pick',
    url: 'https://www.amazon.in/s?k=ibps+po+sbi+po+books&tag=examphotopro-21',
  },
];
