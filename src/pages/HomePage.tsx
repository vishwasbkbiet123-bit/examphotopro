import React, { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Camera,
  PenTool,
  FileText,
  ShieldCheck,
  Zap,
  Lock,
  ArrowRight,
} from 'lucide-react';
import { AdSlot } from '../components/common/AdSlot';
import { ImageWorkspace } from '../components/workspace/ImageWorkspace';
import { PdfWorkspace } from '../components/workspace/PdfWorkspace';
import { EXAM_PRESETS, type ExamId, type ToolTab } from '../data/presets';

export const HomePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const examParam = searchParams.get('exam') as ExamId | null;
  const selectedExam: ExamId = examParam && examParam in EXAM_PRESETS ? examParam : 'ssc';

  const tabParam = searchParams.get('tab') as ToolTab | null;
  const activeTab: ToolTab =
    tabParam === 'photo' || tabParam === 'signature' || tabParam === 'pdf'
      ? tabParam
      : 'photo';

  useEffect(() => {
    document.title = 'ExamPhotoPro — Free Govt Exam Photo, Signature & PDF Resizer (Offline)';
  }, []);

  const handleSelectExam = (exam: ExamId) => {
    setSearchParams({ exam, tab: activeTab }, { replace: true });
  };

  const handleSelectTab = (tab: ToolTab) => {
    setSearchParams({ exam: selectedExam, tab }, { replace: true });
  };

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
      {/* Header Responsive Ad Banner */}
      <AdSlot position="header" />

      {/* Compact Hero */}
      <section className="rounded-3xl border border-slate-200 bg-gradient-to-br from-white via-indigo-50/40 to-emerald-50/40 p-5 shadow-sm sm:p-7 dark:border-slate-800 dark:from-slate-900 dark:via-indigo-950/30 dark:to-emerald-950/20">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>100% Offline &amp; Safe: Photos never leave your device</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Resize Photos, Signatures &amp; PDFs to Exact Exam KB
            </h1>
            <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-300">
              Built for <strong>SSC, UPSC, Railway RRB, IBPS/SBI, and NEET/JEE</strong> aspirants.
              Lock exact dimensions, add a Name &amp; DOP strip, whiten paper backgrounds, and hit
              strict KB limits right in your browser.
            </p>
          </div>

          <div className="grid shrink-0 grid-cols-2 gap-2.5 text-xs sm:flex">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900/80">
              <Zap className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <div>
                <div className="font-bold text-slate-900 dark:text-white">Binary Search KB</div>
                <div className="text-[11px] text-slate-500">Zero distortion</div>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900/80">
              <Lock className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <div>
                <div className="font-bold text-slate-900 dark:text-white">EXIF Stripped</div>
                <div className="text-[11px] text-slate-500">GPS &amp; camera removed</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tool Tabs: Photo | Signature | PDF Tools */}
      <div
        role="tablist"
        aria-label="Exam tool modes"
        className="grid grid-cols-3 gap-2 rounded-2xl border border-slate-200 bg-slate-100 p-1.5 dark:border-slate-800 dark:bg-slate-900"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'photo'}
          onClick={() => handleSelectTab('photo')}
          className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition-all sm:text-sm ${
            activeTab === 'photo'
              ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-800 dark:text-indigo-400'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
          }`}
        >
          <Camera className="h-4 w-4 shrink-0" />
          <span>Photo Resizer</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'signature'}
          onClick={() => handleSelectTab('signature')}
          className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition-all sm:text-sm ${
            activeTab === 'signature'
              ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-800 dark:text-indigo-400'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
          }`}
        >
          <PenTool className="h-4 w-4 shrink-0" />
          <span>Signature</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'pdf'}
          onClick={() => handleSelectTab('pdf')}
          className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition-all sm:text-sm ${
            activeTab === 'pdf'
              ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-800 dark:text-indigo-400'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
          }`}
        >
          <FileText className="h-4 w-4 shrink-0" />
          <span>PDF Tools</span>
        </button>
      </div>

      {/* Active Workspace */}
      {activeTab === 'pdf' ? (
        <PdfWorkspace />
      ) : (
        <ImageWorkspace
          key={activeTab}
          mode={activeTab}
          selectedExam={selectedExam}
          onSelectExam={handleSelectExam}
        />
      )}

      {/* Dedicated Exam Guides Quick Directory */}
      <section
        aria-label="Exam specifications and guides"
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Official Exam Size Guides &amp; FAQs
        </h2>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          Review exact dimension rules, common rejection mistakes, and FAQs for India&apos;s top
          competitive exams.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              to: '/ssc-photo-resizer',
              title: 'SSC (CGL / CHSL / MTS)',
              spec: '3.5×4.5 cm • 20–50 KB • DOP',
            },
            {
              to: '/upsc-photo-resizer',
              title: 'UPSC (CSE / NDA / CDS)',
              spec: '350×350 px • 20–300 KB',
            },
            {
              to: '/railway-rrb-photo-resizer',
              title: 'Railway RRB (NTPC / ALP)',
              spec: '35×45 mm • 30–70 KB',
            },
            {
              to: '/ibps-sbi-photo-resizer',
              title: 'IBPS / SBI (PO / Clerk)',
              spec: '4.5×3.5 cm • 20–50 KB',
            },
          ].map((card) => (
            <Link
              key={card.to}
              to={card.to}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 transition-all hover:border-indigo-400 hover:bg-indigo-50/40 dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-indigo-600"
            >
              <div>
                <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                  {card.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{card.spec}</p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                Read Guide <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
};
