import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  Edit3,
  Eye,
  FileCheck2,
  Loader2,
  Printer,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { ApiError, interviewApi } from '../lib/api';
import { resumeToMarkdown } from '../lib/format';
import type { TailoredResume } from '../types/api';

interface TailoredResumeStudioProps {
  reportId: string;
}

export function TailoredResumeStudio({ reportId }: TailoredResumeStudioProps) {
  const cacheKey = `resumepulse_tailored_${reportId}`;

  const [resume, setResume] = useState<TailoredResume | null>(() => {
    try {
      const cached = localStorage.getItem(cacheKey);
      return cached ? (JSON.parse(cached) as TailoredResume) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showEditor, setShowEditor] = useState(true);
  const [copiedMd, setCopiedMd] = useState(false);
  const [skillsInput, setSkillsInput] = useState('');

  useEffect(() => {
    if (resume) {
      setSkillsInput(resume.skills.join(', '));
      try {
        localStorage.setItem(cacheKey, JSON.stringify(resume));
      } catch {
        // Ignore storage quota issues
      }
    }
  }, [resume, cacheKey]);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await interviewApi.generateTailoredResume(reportId);
      setResume(res.data);
      setSkillsInput(res.data.skills.join(', '));
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Failed to generate tailored resume. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCopyMarkdown = async () => {
    if (!resume) return;
    try {
      await navigator.clipboard.writeText(resumeToMarkdown(resume));
      setCopiedMd(true);
      window.setTimeout(() => setCopiedMd(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleDownloadJson = () => {
    if (!resume) return;
    const blob = new Blob([JSON.stringify(resume, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(resume.name || 'tailored-resume')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!resume && !loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-12">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
          <FileCheck2 className="h-7 w-7" />
        </div>
        <h3 className="mt-4 font-display text-xl font-bold text-slate-900 dark:text-white">
          Generate Your ATS-Tailored Resume
        </h3>
        <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          Rewrite your summary, core skills, and experience bullets to mirror the
          target job description while preserving your authentic background. Once
          generated, you can edit inline and export to PDF.
        </p>

        {error && (
          <div className="mx-auto mt-5 flex max-w-md items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-left text-xs text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleGenerate}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors cursor-pointer"
        >
          <Sparkles className="h-4 w-4" />
          Generate Tailored Resume
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-indigo-100 bg-white p-12 text-center shadow-xs dark:border-indigo-900/60 dark:bg-slate-900">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-indigo-600 dark:text-indigo-400" />
        <h3 className="mt-4 font-display text-lg font-bold text-slate-900 dark:text-white">
          Tailoring Resume to Job Description...
        </h3>
        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
          Optimizing keywords, action verbs, and ATS structure. This usually takes 5–12 seconds.
        </p>
      </div>
    );
  }

  if (!resume) return null;

  return (
    <div className="space-y-4">
      {/* Studio Action Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowEditor((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              showEditor
                ? 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-800/70 dark:bg-indigo-950/60 dark:text-indigo-300'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {showEditor ? (
              <>
                <Eye className="h-3.5 w-3.5" />
                Hide Editor
              </>
            ) : (
              <>
                <Edit3 className="h-3.5 w-3.5" />
                Edit Content
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleGenerate}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Regenerate
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
          >
            {copiedMd ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                Copied Markdown
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Markdown
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            JSON
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / Save PDF
          </button>
        </div>
      </div>

      {error && (
        <div className="no-print flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div
        className={`grid gap-6 ${
          showEditor ? 'lg:grid-cols-12' : 'grid-cols-1'
        }`}
      >
        {/* Live Editor Panel */}
        {showEditor && (
          <div className="no-print lg:col-span-5 space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 max-h-[82vh] overflow-y-auto">
            <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Inline Resume Editor
            </h4>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={resume.name}
                  onChange={(e) => setResume({ ...resume, name: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Target Title
                </label>
                <input
                  type="text"
                  value={resume.title}
                  onChange={(e) => setResume({ ...resume, title: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Email
                </label>
                <input
                  type="text"
                  value={resume.email}
                  onChange={(e) => setResume({ ...resume, email: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Phone
                </label>
                <input
                  type="text"
                  value={resume.phone}
                  onChange={(e) => setResume({ ...resume, phone: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Location
                </label>
                <input
                  type="text"
                  value={resume.location}
                  onChange={(e) =>
                    setResume({ ...resume, location: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  LinkedIn
                </label>
                <input
                  type="text"
                  value={resume.linkedin}
                  onChange={(e) =>
                    setResume({ ...resume, linkedin: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Professional Summary
              </label>
              <textarea
                rows={4}
                value={resume.summary}
                onChange={(e) => setResume({ ...resume, summary: e.target.value })}
                className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs leading-relaxed text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Skills (comma-separated)
              </label>
              <textarea
                rows={2}
                value={skillsInput}
                onChange={(e) => {
                  const val = e.target.value;
                  setSkillsInput(val);
                  setResume({
                    ...resume,
                    skills: val
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  });
                }}
                className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            {resume.experience.length > 0 && (
              <div className="space-y-3 border-t border-slate-100 dark:border-slate-800 pt-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Experience Bullets
                </p>
                {resume.experience.map((exp, idx) => (
                  <div
                    key={`${exp.company}-${idx}`}
                    className="rounded-xl border border-slate-100 bg-slate-50 p-3 space-y-2 dark:border-slate-800 dark:bg-slate-800/60"
                  >
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={exp.role}
                        onChange={(e) => {
                          const next = [...resume.experience];
                          next[idx] = { ...exp, role: e.target.value };
                          setResume({ ...resume, experience: next });
                        }}
                        placeholder="Role"
                        className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      />
                      <input
                        type="text"
                        value={exp.company}
                        onChange={(e) => {
                          const next = [...resume.experience];
                          next[idx] = { ...exp, company: e.target.value };
                          setResume({ ...resume, experience: next });
                        }}
                        placeholder="Company"
                        className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <textarea
                      rows={Math.max(3, exp.bullets.length)}
                      value={exp.bullets.join('\n')}
                      onChange={(e) => {
                        const next = [...resume.experience];
                        next[idx] = {
                          ...exp,
                          bullets: e.target.value
                            .split('\n')
                            .map((b) => b.trim())
                            .filter(Boolean),
                        };
                        setResume({ ...resume, experience: next });
                      }}
                      className="w-full rounded-md border border-slate-200 bg-white p-2 text-xs leading-relaxed text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ATS Print-Ready Resume Sheet */}
        <div
          className={`${
            showEditor ? 'lg:col-span-7' : 'mx-auto w-full max-w-4xl'
          }`}
        >
          <article className="print-only-resume rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10 text-slate-900">
            {/* Header */}
            <header className="border-b-2 border-slate-900 pb-4">
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                {resume.name || 'Candidate Name'}
              </h1>
              {resume.title && (
                <p className="mt-1 text-sm font-semibold text-indigo-700 print:text-slate-700">
                  {resume.title}
                </p>
              )}
              <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                {[resume.email, resume.phone, resume.location, resume.linkedin]
                  .filter(Boolean)
                  .map((item, i) => (
                    <span key={`${item}-${i}`} className="inline-flex items-center gap-3">
                      {i > 0 && <span className="text-slate-300">|</span>}
                      <span>{item}</span>
                    </span>
                  ))}
              </div>
            </header>

            {/* Summary */}
            {resume.summary && (
              <section className="mt-5">
                <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500 border-b border-slate-200 pb-1">
                  Professional Summary
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-800 sm:text-[13px]">
                  {resume.summary}
                </p>
              </section>
            )}

            {/* Skills */}
            {resume.skills.length > 0 && (
              <section className="mt-5">
                <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500 border-b border-slate-200 pb-1">
                  Technical & Core Skills
                </h2>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {resume.skills.map((skill, idx) => (
                    <span
                      key={`${skill}-${idx}`}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-800 print:border-slate-300 print:bg-transparent"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {/* Experience */}
            {resume.experience.length > 0 && (
              <section className="mt-5">
                <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500 border-b border-slate-200 pb-1">
                  Experience
                </h2>
                <div className="mt-3 space-y-4">
                  {resume.experience.map((exp, idx) => (
                    <div key={`${exp.company}-${idx}`}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="text-sm font-bold text-slate-950">
                          {exp.role}
                          {exp.company && (
                            <span className="font-semibold text-slate-600">
                              {' '}
                              — {exp.company}
                            </span>
                          )}
                        </h3>
                        {exp.duration && (
                          <span className="font-mono text-[11px] font-medium text-slate-500">
                            {exp.duration}
                          </span>
                        )}
                      </div>
                      {exp.bullets.length > 0 && (
                        <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-700 sm:text-[13px]">
                          {exp.bullets.map((bullet, bIdx) => (
                            <li key={bIdx}>{bullet}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Projects */}
            {resume.projects.length > 0 && (
              <section className="mt-5">
                <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500 border-b border-slate-200 pb-1">
                  Key Projects
                </h2>
                <div className="mt-3 space-y-3">
                  {resume.projects.map((proj, idx) => (
                    <div key={`${proj.name}-${idx}`}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="text-sm font-bold text-slate-950">
                          {proj.name}
                        </h3>
                        {proj.tech && (
                          <span className="font-mono text-[11px] text-slate-500">
                            {proj.tech}
                          </span>
                        )}
                      </div>
                      {proj.description && (
                        <p className="mt-1 text-xs leading-relaxed text-slate-700 sm:text-[13px]">
                          {proj.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Education */}
            {resume.education.length > 0 && (
              <section className="mt-5">
                <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500 border-b border-slate-200 pb-1">
                  Education
                </h2>
                <div className="mt-2.5 space-y-2">
                  {resume.education.map((edu, idx) => (
                    <div
                      key={`${edu.institution}-${idx}`}
                      className="flex flex-wrap items-baseline justify-between gap-2 text-xs sm:text-[13px]"
                    >
                      <div>
                        <span className="font-bold text-slate-900">
                          {edu.degree || 'Degree'}
                        </span>
                        {edu.institution && (
                          <span className="text-slate-600">
                            {' '}
                            — {edu.institution}
                          </span>
                        )}
                      </div>
                      {edu.year && (
                        <span className="font-mono text-[11px] text-slate-500">
                          {edu.year}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Certifications */}
            {resume.certifications.length > 0 && (
              <section className="mt-5">
                <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500 border-b border-slate-200 pb-1">
                  Certifications
                </h2>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700 sm:text-[13px]">
                  {resume.certifications.map((cert, idx) => (
                    <li key={idx}>{cert}</li>
                  ))}
                </ul>
              </section>
            )}
          </article>
        </div>
      </div>
    </div>
  );
}
