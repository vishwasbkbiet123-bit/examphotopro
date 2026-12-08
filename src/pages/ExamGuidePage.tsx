import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, HelpCircle, ShieldCheck, AlertCircle } from 'lucide-react';
import { EXAM_GUIDES } from '../data/examGuides';
import { AdSlot } from '../components/common/AdSlot';
import { AffiliateCard } from '../components/common/AffiliateCard';

interface ExamGuidePageProps {
  slug: string;
}

export const ExamGuidePage: React.FC<ExamGuidePageProps> = ({ slug }) => {
  const guide = EXAM_GUIDES[slug];

  useEffect(() => {
    if (!guide) return;
    document.title = guide.title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', guide.metaDescription);
    }
    window.scrollTo(0, 0);
  }, [guide]);

  if (!guide) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-12 text-center">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Guide Not Found</h1>
        <Link to="/" className="mt-4 inline-block text-sm font-semibold text-indigo-600 underline">
          Return to ExamPhotoPro Studio
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-6">
      <AdSlot position="header" />

      <article className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <header className="space-y-3">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>100% Offline &amp; Safe Browser Tool</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            {guide.h1}
          </h1>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {guide.subtitle}
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to={`/?exam=${guide.examId}&tab=photo`}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-indigo-700"
            >
              Open Photo Tool with Preset
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to={`/?exam=${guide.examId}&tab=signature`}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Open Signature Enhancer
            </Link>
          </div>
        </header>

        {/* Official Specification Table */}
        <section aria-label="Exam Specifications">
          <h2 className="mb-3 text-lg font-bold text-slate-900 dark:text-white">
            Document &amp; Size Specifications
          </h2>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 text-slate-700 dark:bg-slate-950 dark:text-slate-200">
                <tr>
                  <th className="px-4 py-3 font-bold">Requirement</th>
                  <th className="px-4 py-3 font-bold">Photograph</th>
                  <th className="px-4 py-3 font-bold">Signature</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                <tr>
                  <td className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-300">
                    Dimensions
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    {guide.photoSpec.dimensions}
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    {guide.signatureSpec.dimensions}
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-300">
                    Target KB Size
                  </td>
                  <td className="px-4 py-3 font-semibold text-emerald-700 dark:text-emerald-400">
                    {guide.photoSpec.fileSize}
                  </td>
                  <td className="px-4 py-3 font-semibold text-emerald-700 dark:text-emerald-400">
                    {guide.signatureSpec.fileSize}
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-300">
                    File Format
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    {guide.photoSpec.format}
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    {guide.signatureSpec.format}
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-300">
                    Background / Ink
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    {guide.photoSpec.background}
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    {guide.signatureSpec.ink}
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-300">
                    Name &amp; DOP Strip
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300" colSpan={2}>
                    {guide.photoSpec.dopRequired}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Checklist */}
        <section aria-label="Rejection prevention checklist">
          <h2 className="mb-3 text-lg font-bold text-slate-900 dark:text-white">
            Avoid Form Rejection Checklist
          </h2>
          <ul className="space-y-2.5">
            {guide.checklist.map((tip, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* FAQs */}
        <section aria-label="Frequently Asked Questions">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
            <HelpCircle className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {guide.faqs.map((faq, idx) => (
              <details
                key={idx}
                open={idx === 0}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60"
              >
                <summary className="cursor-pointer text-sm font-bold text-slate-900 dark:text-white">
                  {faq.q}
                </summary>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-300">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </section>

        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            <strong>Official Verification Notice:</strong> ExamPhotoPro is an independent utility
            and is not affiliated with any government portal. Always check the latest official
            recruitment notification PDF before uploading documents.
          </p>
        </div>
      </article>

      <AffiliateCard />
    </main>
  );
};
