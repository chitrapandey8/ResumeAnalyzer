import {
  useEffect,
  useRef,
  useState,
  type DragEvent,
  type FormEvent,
} from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  FileUp,
  Loader2,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { ApiError, interviewApi } from '../lib/api';

const MAX_FILE_BYTES = 3 * 1024 * 1024; // Matches Backend multer limit (3 MB)

const SAMPLE_PRESETS = [
  {
    label: 'Senior Full-Stack (Node + React)',
    jd: `Senior Full-Stack Engineer (TypeScript, React, Node.js)
We are looking for a Senior Full-Stack Engineer to architect and ship high-throughput customer-facing web applications.
Requirements:
- 4+ years of production experience with TypeScript, React, and Node.js (Express/NestJS)
- Strong relational & NoSQL database modeling (PostgreSQL, MongoDB, Redis caching)
- Experience designing RESTful APIs, authentication (JWT, OAuth), and CI/CD pipelines
- Familiarity with Docker, AWS/GCP, automated testing, and performance optimization`,
    self: 'Full-stack developer with 4 years building SaaS dashboards in React and TypeScript, plus backend APIs in Express and MongoDB. Looking to highlight system architecture and scalability experience.',
  },
  {
    label: 'Backend Distributed Systems',
    jd: `Backend Engineer — Platform & APIs
Join our core platform team building low-latency microservices and event-driven pipelines.
Requirements:
- Expertise in Node.js / Go / TypeScript backend services
- Deep knowledge of Redis, message queues (Kafka/RabbitMQ), and database indexing
- Experience with observability, rate limiting, and horizontal scaling`,
    self: 'Backend-focused engineer experienced in Express, Redis blacklisting/caching, and MongoDB aggregations. Wanting to prepare for distributed systems and high-concurrency interview questions.',
  },
];

const ANALYSIS_STEPS = [
  'Extracting structured text from your PDF resume',
  'Benchmarking skills & experience against the job description',
  'Generating targeted technical & STAR behavioural questions',
  'Building your day-by-day preparation roadmap',
];

export function AnalyzePage() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [jobDescription, setJobDescription] = useState('');
  const [selfDescription, setSelfDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    if (!submitting) {
      setActiveStep(0);
      return;
    }
    const timer = window.setInterval(() => {
      setActiveStep((prev) =>
        prev < ANALYSIS_STEPS.length - 1 ? prev + 1 : prev
      );
    }, 2600);
    return () => window.clearInterval(timer);
  }, [submitting]);

  const validateAndSetFile = (candidate: File | null) => {
    setError(null);
    if (!candidate) return;

    const isPdf =
      candidate.type === 'application/pdf' ||
      candidate.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setError('Please upload a PDF resume (.pdf).');
      return;
    }
    if (candidate.size > MAX_FILE_BYTES) {
      setError('Resume PDF exceeds the 3 MB backend upload limit.');
      return;
    }
    setFile(candidate);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files?.[0] ?? null;
    validateAndSetFile(dropped);
  };

  const applyPreset = (preset: (typeof SAMPLE_PRESETS)[number]) => {
    setJobDescription(preset.jd);
    setSelfDescription(preset.self);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!file) {
      setError('Please upload your resume PDF before starting the analysis.');
      return;
    }
    if (jobDescription.trim().length < 20) {
      setError('Please paste a target job description (at least 20 characters).');
      return;
    }

    const formData = new FormData();
    formData.append('resume', file);
    formData.append('jobDescription', jobDescription.trim());
    formData.append(
      'selfDescription',
      selfDescription.trim() || 'Seeking role alignment and targeted interview prep.'
    );

    setSubmitting(true);
    try {
      const res = await interviewApi.analyzeResume(formData);
      navigate(`/reports/${res.data._id}`, { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Analysis failed. Verify backend & Gemini API key configuration.');
      }
      setSubmitting(false);
    }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300 mb-2">
              <Sparkles className="h-3.5 w-3.5" />
              AI Resume Intelligence
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Analyze Resume Against Target Role
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Upload your PDF resume and paste the job description to get your match score,
              skill gap analysis, mock interview questions, and study roadmap.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {SAMPLE_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                disabled={submitting}
                onClick={() => applyPreset(preset)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-indigo-300 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-indigo-600 dark:hover:text-indigo-300 transition-colors cursor-pointer disabled:opacity-50"
              >
                <Wand2 className="h-3.5 w-3.5" />
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="mb-6 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300">
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {submitting ? (
          <div className="rounded-2xl border border-indigo-100 bg-white p-8 shadow-lg shadow-indigo-950/5 dark:border-indigo-900/60 dark:bg-slate-900 sm:p-12">
            <div className="mx-auto max-w-lg text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
                <Loader2 className="h-7 w-7 animate-spin" />
              </div>
              <h2 className="mt-5 font-display text-xl font-bold text-slate-900 dark:text-white">
                Generating Your Interview Intelligence Report
              </h2>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                Our AI hiring manager is evaluating{' '}
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {file?.name}
                </span>{' '}
                against the role requirements.
              </p>

              <div className="mt-8 space-y-3 text-left">
                {ANALYSIS_STEPS.map((label, idx) => {
                  const done = idx < activeStep;
                  const current = idx === activeStep;
                  return (
                    <div
                      key={label}
                      className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm transition-all ${
                        done
                          ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900 dark:border-emerald-800/70 dark:bg-emerald-950/40 dark:text-emerald-200'
                          : current
                          ? 'border-indigo-200 bg-indigo-50 text-indigo-950 font-medium shadow-xs dark:border-indigo-800/70 dark:bg-indigo-950/60 dark:text-indigo-200'
                          : 'border-slate-100 bg-slate-50 text-slate-400 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-500'
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      ) : current ? (
                        <Loader2 className="h-4.5 w-4.5 shrink-0 animate-spin text-indigo-600 dark:text-indigo-400" />
                      ) : (
                        <span className="h-4.5 w-4.5 shrink-0 rounded-full border border-slate-300 dark:border-slate-600" />
                      )}
                      <span>{label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-12">
            {/* Left Column: PDF Upload + Self Description */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                  1. Resume PDF (Max 3 MB)
                </label>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  className="hidden"
                  onChange={(e) => validateAndSetFile(e.target.files?.[0] ?? null)}
                />

                {!file ? (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragging(true);
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-10 text-center transition-colors ${
                      dragging
                        ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40'
                        : 'border-slate-300 bg-slate-50/60 hover:border-indigo-400 hover:bg-indigo-50/30 dark:border-slate-700 dark:bg-slate-800/50 dark:hover:border-indigo-500 dark:hover:bg-indigo-950/30'
                    }`}
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
                      <FileUp className="h-5 w-5" />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
                      Drop your PDF resume here
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      or click to browse from your device
                    </p>
                    <span className="mt-3 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-500 border border-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
                      PDF only • Up to 3 MB
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800/70 dark:bg-emerald-950/40">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-900/70 dark:text-emerald-300">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                          {file.name}
                        </p>
                        <p className="text-xs text-emerald-700 dark:text-emerald-300">
                          {(file.size / 1024).toFixed(1)} KB • Ready for parsing
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setFile(null);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-rose-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-rose-400 transition-colors cursor-pointer"
                      title="Remove file"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                <label
                  htmlFor="selfDescription"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2"
                >
                  2. Candidate Context / Self Description
                </label>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                  Share your focus areas, target seniority, or key wins not obvious from your resume.
                </p>
                <textarea
                  id="selfDescription"
                  rows={6}
                  value={selfDescription}
                  onChange={(e) => setSelfDescription(e.target.value)}
                  placeholder="e.g., 3 years building TypeScript & React apps, led migration to microservices, preparing for system design rounds..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-800"
                />
              </div>
            </div>

            {/* Right Column: Job Description + Submit */}
            <div className="lg:col-span-7 flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="jobDescription"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  3. Target Job Description
                </label>
                <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500">
                  {jobDescription.length} chars
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                Paste the full job posting (title, responsibilities, required tech stack, qualifications).
              </p>

              <textarea
                id="jobDescription"
                required
                rows={13}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the complete job description here..."
                className="flex-1 w-full rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-800"
              />

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-slate-100 pt-5 dark:border-slate-800">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Generates match score, skill gaps, interview Q&A, and study plan.
                </p>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" />
                  Run AI Analysis
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </AppShell>
  );
}
