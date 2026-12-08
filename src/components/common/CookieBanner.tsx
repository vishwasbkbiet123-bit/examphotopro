import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Cookie } from 'lucide-react';

const CONSENT_KEY = 'examphotopro_cookie_consent_v1';

export const CookieBanner: React.FC = () => {
  const [visible, setVisible] = useState<boolean>(() => {
    try {
      return !window.localStorage.getItem(CONSENT_KEY);
    } catch {
      return false;
    }
  });

  const saveChoice = (choice: 'accepted' | 'essential') => {
    try {
      window.localStorage.setItem(
        CONSENT_KEY,
        JSON.stringify({ choice, timestamp: new Date().toISOString() }),
      );
    } catch {
      // Ignore storage quota errors
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie and local storage notice"
      className="fixed bottom-3 left-3 right-3 z-50 mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-xl backdrop-blur-md dark:border-slate-700 dark:bg-slate-900/95"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300">
          <Cookie className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
          <p className="leading-relaxed">
            Your photos are <strong>never</strong> uploaded or stored. We only use browser storage
            for your theme preference and optional analytics/ad cookies. Read our{' '}
            <Link to="/cookies" className="font-semibold text-indigo-600 underline dark:text-indigo-400">
              Cookie Policy
            </Link>
            .
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => saveChoice('essential')}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={() => saveChoice('accepted')}
            className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
};
