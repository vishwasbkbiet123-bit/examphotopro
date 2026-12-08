import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Mail, AlertTriangle, Cookie, FileText, Info } from 'lucide-react';

interface LegalLayoutProps {
  title: string;
  metaDescription: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}

const LegalLayout: React.FC<LegalLayoutProps> = ({
  title,
  metaDescription,
  icon,
  children,
}) => {
  useEffect(() => {
    document.title = `${title} | ExamPhotoPro`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', metaDescription);
    window.scrollTo(0, 0);
  }, [title, metaDescription]);

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <article className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <header className="border-b border-slate-200 pb-4 dark:border-slate-800">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
            {icon}
            <span>ExamPhotoPro Policy &amp; Information</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
            {title}
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Effective Date: December 2026 • Applies to all client-side tools on ExamPhotoPro
          </p>
        </header>

        <div className="space-y-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {children}
        </div>

        <footer className="border-t border-slate-200 pt-4 dark:border-slate-800">
          <Link
            to="/"
            className="text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
          >
            ← Back to ExamPhotoPro Resizer Studio
          </Link>
        </footer>
      </article>
    </main>
  );
};

export const PrivacyPolicyPage: React.FC = () => (
  <LegalLayout
    title="Privacy Policy"
    metaDescription="ExamPhotoPro Privacy Policy: 100% client-side browser processing, zero server photo uploads, EXIF removal, and third-party ad/affiliate disclosures."
    icon={<ShieldCheck className="h-3.5 w-3.5" />}
  >
    <section className="space-y-2">
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">
        1. Zero Server Uploads &amp; 100% Local Processing
      </h2>
      <p>
        ExamPhotoPro is architected as a strictly client-side Progressive Web App (PWA). Every
        photograph, signature, certificate, and PDF you select is processed{' '}
        <strong>100% locally inside your web browser</strong> using HTML5 Canvas, FileReader, and
        in-browser PDF libraries.
      </p>
      <p>
        <strong>We never upload, transmit, store, view, or retain your files on any server.</strong>{' '}
        Once you click Clear/Reset or close the tab, temporary Object URLs are revoked via{' '}
        <code>URL.revokeObjectURL()</code> and Canvas memory is cleared immediately.
      </p>
    </section>

    <section className="space-y-2">
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">
        2. Automatic EXIF Metadata Removal
      </h2>
      <p>
        Phone photographs often embed sensitive EXIF metadata such as GPS location coordinates,
        device model, and capture timestamps. Re-encoding your cropped image through HTML5 Canvas
        automatically strips EXIF, IPTC, and XMP metadata from the downloaded JPEG file.
      </p>
    </section>

    <section className="space-y-2">
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">
        3. Third-Party Advertising &amp; Affiliate Links
      </h2>
      <p>
        To keep ExamPhotoPro free for all aspirants, we display clearly labeled advertisement
        placements and an &quot;Exam Resources / Recommended Books&quot; affiliate section. Third-party
        ad networks or affiliate partners (such as Amazon Associates) may use cookies or standard
        web parameters to measure referrals when you click outbound links. No image or personal form
        data from our resizer tools is ever shared with advertisers.
      </p>
    </section>
  </LegalLayout>
);

export const TermsPage: React.FC = () => (
  <LegalLayout
    title="Terms & Conditions"
    metaDescription="Terms of Use for ExamPhotoPro photo, signature, and PDF formatting utilities."
    icon={<FileText className="h-3.5 w-3.5" />}
  >
    <section className="space-y-2">
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">1. Acceptance of Terms</h2>
      <p>
        By accessing or using ExamPhotoPro, you agree to these Terms of Use. ExamPhotoPro provides
        free browser-based image cropping, compression, signature enhancement, and PDF utilities on
        an &quot;as-is&quot; and &quot;as-available&quot; basis.
      </p>
    </section>

    <section className="space-y-2">
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">2. Permitted Use</h2>
      <p>
        You may use ExamPhotoPro for personal, educational, and exam application preparation. You
        retain 100% ownership and responsibility for all images and documents you process locally on
        your device.
      </p>
    </section>

    <section className="space-y-2">
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">
        3. Limitation of Liability
      </h2>
      <p>
        While we strive to keep presets accurate (SSC, UPSC, Railway RRB, IBPS/SBI, NEET/JEE),
        recruitment bodies may update specifications without notice. ExamPhotoPro is not liable for
        application rejections, missed deadlines, or third-party portal errors.
      </p>
    </section>
  </LegalLayout>
);

export const DisclaimerPage: React.FC = () => (
  <LegalLayout
    title="Disclaimer (Non-Government Utility)"
    metaDescription="Official disclaimer confirming ExamPhotoPro is not affiliated with SSC, UPSC, RRB, IBPS, NTA, or any government agency."
    icon={<AlertTriangle className="h-3.5 w-3.5" />}
  >
    <section className="space-y-2">
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">
        Non-Affiliation with Government Bodies
      </h2>
      <p>
        ExamPhotoPro is an independent software utility. We are{' '}
        <strong>
          not affiliated, associated, authorized, endorsed by, or officially connected
        </strong>{' '}
        with the Staff Selection Commission (SSC), Union Public Service Commission (UPSC), Railway
        Recruitment Boards (RRB), Institute of Banking Personnel Selection (IBPS), State Bank of
        India (SBI), National Testing Agency (NTA), or any central or state government department.
      </p>
    </section>

    <section className="space-y-2">
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">
        Verify Official Exam Notifications
      </h2>
      <p>
        Exam photo dimensions, KB ranges, Name &amp; Date of Photo (DOP) rules, and signature
        guidelines can change with each recruitment cycle. Candidates are strictly advised to{' '}
        <strong>always verify the official exam notification</strong> on the respective government
        portal before finalizing and submitting their application.
      </p>
    </section>
  </LegalLayout>
);

export const CookiePolicyPage: React.FC = () => (
  <LegalLayout
    title="Cookie & Local Storage Policy"
    metaDescription="How ExamPhotoPro uses browser localStorage for theme and consent preferences, plus optional ad/analytics cookies."
    icon={<Cookie className="h-3.5 w-3.5" />}
  >
    <section className="space-y-2">
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">
        1. Essential Browser Local Storage
      </h2>
      <p>
        ExamPhotoPro uses your browser&apos;s <code>localStorage</code> solely to remember your
        Light/Dark mode preference and your Cookie Consent banner selection. No uploaded images,
        names, or PDFs are saved in cookies or <code>localStorage</code>.
      </p>
    </section>

    <section className="space-y-2">
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">
        2. Analytics &amp; Advertising Cookies
      </h2>
      <p>
        If you choose &quot;Accept All&quot; in the consent banner, optional privacy-respecting
        analytics or third-party advertising partners may set standard cookies to measure site
        performance and serve relevant ads. Choosing &quot;Essential Only&quot; disables optional
        non-essential tracking.
      </p>
    </section>
  </LegalLayout>
);

export const AboutPage: React.FC = () => (
  <LegalLayout
    title="About ExamPhotoPro"
    metaDescription="Learn why ExamPhotoPro was built for Indian government exam aspirants with a privacy-first offline architecture."
    icon={<Info className="h-3.5 w-3.5" />}
  >
    <section className="space-y-2">
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">
        Built for Indian Exam Aspirants
      </h2>
      <p>
        Filling out SSC, UPSC, Railway RRB, IBPS, or NEET/JEE forms on a mobile phone often turns
        into a frustrating struggle with exact KB sizes, cropped signatures, and unsafe upload
        websites. ExamPhotoPro solves this in three fast steps without uploading personal identity
        documents to unknown servers.
      </p>
      <p>
        Our binary-search JPEG compressor, locked aspect-ratio cropper, Name &amp; DOP strip
        generator, and white-paper signature enhancer work offline even on slow mobile connections
        once cached by the Service Worker.
      </p>
      <p className="pt-2">
        Need help or want to report a preset update? Visit our{' '}
        <Link to="/contact" className="font-semibold text-indigo-600 underline dark:text-indigo-400">
          Contact &amp; Grievance Redressal page
        </Link>
        .
      </p>
    </section>
  </LegalLayout>
);

export const ContactPage: React.FC = () => (
  <LegalLayout
    title="Contact Us & Grievance Redressal"
    metaDescription="Contact ExamPhotoPro support, submit exam preset updates, or reach our grievance redressal desk."
    icon={<Mail className="h-3.5 w-3.5" />}
  >
    <section className="space-y-3">
      <p>
        We welcome feedback on updated exam notification presets, bug reports, accessibility
        improvements, and privacy inquiries.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            General Support &amp; Feedback
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            For feature requests, preset corrections, or technical issues:
          </p>
          <a
            href="mailto:vishwasbkbiet123@gmail.com"
            className="mt-2 inline-block text-sm font-semibold text-indigo-600 underline dark:text-indigo-400"
          >
            vishwasbkbiet123@gmail.com
          </a>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            Grievance Redressal Officer
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            For legal, copyright, or privacy compliance inquiries (response within 48 hours):
          </p>
          <a
            href="mailto:vishwasbkbiet123@gmail.com"
            className="mt-2 inline-block text-sm font-semibold text-indigo-600 underline dark:text-indigo-400"
          >
            vishwasbkbiet123@gmail.com
          </a>
        </div>
      </div>
    </section>
  </LegalLayout>
);
