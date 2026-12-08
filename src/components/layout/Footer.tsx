import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Lock } from 'lucide-react';
import { AdSlot } from '../common/AdSlot';

const CURRENT_YEAR = new Date().getFullYear();

export const Footer: React.FC = () => {
  return (
    <footer className="mt-12 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-4 pt-6">
        <AdSlot position="footer" />
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
            <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <span>ExamPhotoPro</span>
          </div>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            Free, 100% client-side photo, signature, and PDF utility built for Indian competitive
            exam aspirants. Zero server uploads. EXIF stripped locally.
          </p>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
            <Lock className="h-3 w-3" />
            <span>Processed 100% in your browser</span>
          </div>
        </div>

        <div>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-100">
            Exam Resizer Guides
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link
                to="/ssc-photo-resizer"
                className="text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
              >
                SSC Photo &amp; DOP Resizer
              </Link>
            </li>
            <li>
              <Link
                to="/upsc-photo-resizer"
                className="text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
              >
                UPSC CSE / NDA Photo Tool
              </Link>
            </li>
            <li>
              <Link
                to="/railway-rrb-photo-resizer"
                className="text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
              >
                Railway RRB Photo Resizer
              </Link>
            </li>
            <li>
              <Link
                to="/ibps-sbi-photo-resizer"
                className="text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
              >
                IBPS / SBI Photo &amp; Sign
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-100">
            Legal &amp; Trust
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link
                to="/privacy-policy"
                className="text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
              >
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link
                to="/terms"
                className="text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
              >
                Terms &amp; Conditions
              </Link>
            </li>
            <li>
              <Link
                to="/disclaimer"
                className="text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
              >
                Disclaimer (Non-Govt)
              </Link>
            </li>
            <li>
              <Link
                to="/cookies"
                className="text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
              >
                Cookie &amp; Storage Policy
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-100">
            Company &amp; Support
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link
                to="/about"
                className="text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
              >
                About Us
              </Link>
            </li>
            <li>
              <Link
                to="/contact"
                className="text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
              >
                Contact &amp; Grievance Redressal
              </Link>
            </li>
            <li>
              <a
                href="/sitemap.xml"
                className="text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
              >
                Sitemap (XML)
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-200 px-4 py-4 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <p>
          © {CURRENT_YEAR} ExamPhotoPro. Independent utility — not affiliated with SSC, UPSC, RRB, IBPS,
          NTA, or any government body. Always verify official notification guidelines before final
          submission.
        </p>
      </div>
    </footer>
  );
};
