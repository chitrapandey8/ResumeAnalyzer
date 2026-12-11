import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BrainCircuit,
  CalendarCheck,
  CheckCircle2,
  FileCheck2,
  FileText,
  ShieldAlert,
  Sparkles,
  Target,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { ThemeToggle } from '../components/ThemeToggle';
import { useAuth } from '../context/AuthContext';

export function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors">
      <header className="border-b border-slate-200/80 bg-white/85 backdrop-blur-md sticky top-0 z-20 dark:border-slate-800/80 dark:bg-slate-900/85">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <BrandLogo className="h-9 w-9 rounded-xl shadow-sm" />
            <span className="font-display text-lg font-bold tracking-tight dark:text-white">
              ResumePulse
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors"
              >
                Open Workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/auth?mode=signin"
                  className="rounded-lg px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  to="/auth?mode=signup"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden bg-studio-grid border-b border-slate-200/70 dark:border-slate-800/70">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/90 px-3.5 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-800/70 dark:bg-indigo-950/70 dark:text-indigo-300">
                <Sparkles className="h-3.5 w-3.5" />
                AI-Powered Resume Diagnostics & Interview Prep
              </div>

              <h1 className="font-display text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-[54px] lg:leading-[1.08]">
                Turn any job description into your{' '}
                <span className="bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400 bg-clip-text text-transparent">
                  unfair interview edge
                </span>
                .
              </h1>

              <p className="max-w-2xl text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
                Upload your PDF resume and target role description. ResumePulse
                scores your fit, surfaces critical skill gaps, crafts tailored
                technical & STAR behavioural questions with model answers, builds
                a day-by-day study roadmap, and generates a tailored ATS resume.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to={isAuthenticated ? '/analyze' : '/auth?mode=signup'}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-700 transition-all"
                >
                  Analyze Your Resume
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to={isAuthenticated ? '/dashboard' : '/auth?mode=signin'}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors"
                >
                  View Saved Reports
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  PDF Resume Parsing (up to 3MB)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  STAR + Technical Model Answers
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  Print-Ready ATS Resume Export
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/30">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                      Sample Intelligence Report
                    </p>
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white mt-0.5">
                      Senior Full-Stack Engineer
                    </h3>
                  </div>
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border-4 border-emerald-500 bg-emerald-50 font-display text-base font-extrabold text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                    84%
                  </div>
                </div>

                <div className="mt-5 space-y-3.5">
                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/60">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-700 dark:text-slate-200">
                        Top Skill Gap Detected
                      </span>
                      <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[11px] text-rose-700 dark:bg-rose-950/70 dark:text-rose-300">
                        High Priority
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                      Distributed caching & Redis rate-limiting architecture
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/60">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-700 dark:text-slate-200">
                        Technical Question #1
                      </span>
                      <span className="text-[11px] text-indigo-600 dark:text-indigo-400">
                        Model Answer Ready
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                      “How would you design idempotent webhook processing under burst load?”
                    </p>
                  </div>

                  <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-3.5 flex items-center justify-between dark:border-indigo-800/60 dark:bg-indigo-950/40">
                    <div className="flex items-center gap-2.5">
                      <FileCheck2 className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                      <div>
                        <p className="text-xs font-semibold text-indigo-950 dark:text-indigo-200">
                          ATS Tailored Resume
                        </p>
                        <p className="text-[11px] text-indigo-700 dark:text-indigo-300">
                          1-click keyword alignment & PDF export
                        </p>
                      </div>
                    </div>
                    <span className="rounded-md bg-white px-2.5 py-1 text-[11px] font-semibold text-indigo-700 shadow-xs dark:bg-slate-900 dark:text-indigo-300">
                      Ready
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
            Everything needed from application to offer
          </h2>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            Every workflow maps directly to deep AI resume analysis and
            personalized interview coaching.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Target,
              title: 'Match Score & Diagnostics',
              desc: 'Instant 0–100 role alignment score comparing your resume PDF against the job requirements.',
            },
            {
              icon: ShieldAlert,
              title: 'Severity Skill Gap Matrix',
              desc: 'Missing tools, frameworks, and concepts ranked High, Medium, or Low so you prioritize right.',
            },
            {
              icon: BrainCircuit,
              title: 'Technical & STAR Prep',
              desc: 'Targeted technical and behavioural questions paired with interviewer intent and model answers.',
            },
            {
              icon: CalendarCheck,
              title: 'Study Plan & ATS Resume',
              desc: 'Day-by-day preparation roadmap plus an editable, print-ready ATS-optimized tailored resume.',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:shadow-md dark:border-slate-800 dark:bg-slate-900 transition-shadow"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
                <item.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-base font-bold text-slate-900 dark:text-white">
                {item.title}
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs text-slate-500 dark:text-slate-400 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200">
            <FileText className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            ResumePulse Interview Intelligence Studio
          </div>
          <p>Built for precision resume diagnostics, prep roadmaps & tailored ATS resumes.</p>
        </div>
      </footer>
    </div>
  );
}
