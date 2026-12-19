import { Link } from 'react-router-dom';
import { Compass, Eye, Lock, ShieldAlert, Target, Users } from 'lucide-react';

export default function AboutPage() {
  return (
    <div>
      <section className="bg-brand-900 text-white">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">About CareerCompass</h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-blue-100">
            A centralized Jobs and Forms Information &amp; Alert Platform designed to reduce information
            fragmentation for students, job seekers, and citizens across Pakistan.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        {/* Purpose & Vision */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-900 text-white">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="text-xl font-bold text-brand-950">Project Mission</h2>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-slate-700 sm:text-[15px]">
            Public employment notices, government forms, scholarships, and university admissions are frequently
            scattered across separate portals, social feeds, and forwarded messages. CareerCompass organizes those
            opportunities in one consistent, searchable catalogue — highlighting benefits, deadlines, simple steps,
            and direct official application links.
          </p>
        </section>

        {/* Key Principles Grid */}
        <div className="grid gap-5 md:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2.5 text-brand-900">
              <Target className="h-5 w-5 text-accent-600" aria-hidden="true" />
              <h3 className="text-base font-bold">Scope &amp; Boundaries</h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              CareerCompass is an <strong>information and navigation platform</strong>. It does not submit
              applications on behalf of users, issue official forms, make hiring or admission decisions, award
              scholarships, or guarantee acceptance.
            </p>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2.5 text-brand-900">
              <Lock className="h-5 w-5 text-accent-600" aria-hidden="true" />
              <h3 className="text-base font-bold">Privacy &amp; Data Minimization</h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Public browsing requires no account and does not collect visitor identities, CNIC numbers, phone
              numbers, or application documents. Only authorized administrators sign in to maintain listings.
            </p>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2.5 text-brand-900">
              <ShieldAlert className="h-5 w-5 text-accent-600" aria-hidden="true" />
              <h3 className="text-base font-bold">Verification &amp; Source Attribution</h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Listings summarize notice details and link directly to the originating organization&apos;s website.
              Missing deadlines are explicitly shown as &ldquo;Deadline not specified&rdquo; rather than invented.
              Users remain responsible for confirming final rules on the official notice.
            </p>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2.5 text-brand-900">
              <Eye className="h-5 w-5 text-accent-600" aria-hidden="true" />
              <h3 className="text-base font-bold">Demonstration Data Notice</h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Initial seeded records include a clear <strong>Demo</strong> badge and fictional example links so
              evaluators can test search, filters, and deadline rules without confusing test entries for live
              announcements.
            </p>
          </section>
        </div>

        {/* Academic Project Metadata */}
        <section className="rounded-2xl border border-brand-100 bg-brand-50/70 p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-600 text-white">
              <Users className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="text-xl font-bold text-brand-950">Academic Project Team</h2>
          </div>
          <p className="mt-3 text-sm text-slate-700">
            Developed as a Final-Year MERN Stack Project following the CareerCompass Software Requirements
            Specification (Version 1.0).
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-base font-bold text-brand-950">Wali Muhammad</p>
              <p className="text-sm font-medium text-slate-500">Roll Number: 517815</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-base font-bold text-brand-950">Madad Ali</p>
              <p className="text-sm font-medium text-slate-500">Roll Number: 524171</p>
            </div>
          </div>
          <p className="mt-5 text-xs text-slate-500">
            Technology Stack: MongoDB, Express.js, React (Vite + Tailwind CSS), and Node.js.
          </p>
          <div className="mt-6">
            <Link
              to="/"
              className="inline-flex items-center rounded-xl bg-brand-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-800"
            >
              Browse Opportunities
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
