import React from 'react';
import { BookOpen, ExternalLink } from 'lucide-react';
import { RECOMMENDED_BOOKS } from '../../data/presets';

export const AffiliateCard: React.FC = () => {
  return (
    <section
      aria-label="Exam Resources and Recommended Books"
      className="rounded-2xl border border-amber-200/80 bg-amber-50/50 p-4 dark:border-amber-900/60 dark:bg-amber-950/20"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Exam Resources / Recommended Books
          </h3>
        </div>
        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-800 dark:bg-amber-900/60 dark:text-amber-300">
          Affiliate Disclosure
        </span>
      </div>

      <p className="mb-3 text-xs text-slate-600 dark:text-slate-400">
        Curated study guides for SSC, UPSC, Railway RRB, and Banking exams. Links may earn us a
        small commission at no extra cost to you.
      </p>

      <div className="grid gap-2.5 sm:grid-cols-2">
        {RECOMMENDED_BOOKS.map((book) => (
          <a
            key={book.id}
            href={book.url}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-3 transition-all hover:border-amber-400 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:hover:border-amber-600"
          >
            <div>
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                  {book.exam}
                </span>
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {book.tag}
                </span>
              </div>
              <p className="text-xs font-semibold text-slate-900 group-hover:text-indigo-600 dark:text-slate-100 dark:group-hover:text-indigo-400">
                {book.title}
              </p>
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span>{book.publisher}</span>
              <span className="inline-flex items-center gap-1 font-medium text-amber-700 dark:text-amber-400">
                Check Price <ExternalLink className="h-3 w-3" />
              </span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
};
