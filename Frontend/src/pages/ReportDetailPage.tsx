import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  BrainCircuit,
  CalendarCheck,
  CheckCircle2,
  Code2,
  Eye,
  EyeOff,
  FileCheck2,
  FileText,
  Layers,
  ShieldAlert,
  X,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { MatchScoreRing } from '../components/MatchScoreRing';
import { QuestionCard } from '../components/QuestionCard';
import { SeverityBadge } from '../components/SeverityBadge';
import { TailoredResumeStudio } from '../components/TailoredResumeStudio';
import { ApiError, interviewApi } from '../lib/api';
import { extractJobTitle, formatDate } from '../lib/format';
import type { InterviewReport, Severity } from '../types/api';

type ReportTab =
  | 'gaps'
  | 'technical'
  | 'behavioural'
  | 'roadmap'
  | 'resume';

export function ReportDetailPage() {
  const { id } = useParams<{ id: string }>();

  const [report, setReport] = useState<InterviewReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ReportTab>('gaps');
  const [severityFilter, setSeverityFilter] = useState<'all' | Severity>('all');
  const [showInputsModal, setShowInputsModal] = useState(false);

  // Interactive practice & study progress persisted per report
  const progressStorageKey = `resumepulse_progress_${id ?? ''}`;
  const [practicedTech, setPracticedTech] = useState<number[]>([]);
  const [practicedBehav, setPracticedBehav] = useState<number[]>([]);
  const [completedDays, setCompletedDays] = useState<number[]>([]);
  const [revealAllTech, setRevealAllTech] = useState<boolean | null>(null);
  const [revealAllBehav, setRevealAllBehav] = useState<boolean | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(progressStorageKey);
      if (saved) {
        const parsed = JSON.parse(saved) as {
          tech?: number[];
          behav?: number[];
          days?: number[];
        };
        setPracticedTech(parsed.tech ?? []);
        setPracticedBehav(parsed.behav ?? []);
        setCompletedDays(parsed.days ?? []);
      }
    } catch {
      // Ignore parse errors
    }
  }, [progressStorageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(
        progressStorageKey,
        JSON.stringify({
          tech: practicedTech,
          behav: practicedBehav,
          days: completedDays,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }, [progressStorageKey, practicedTech, practicedBehav, completedDays]);

  useEffect(() => {
    if (!id) return;
    let active = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await interviewApi.getReportById(id);
        if (active) setReport(res.data);
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError('Unable to load interview report.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [id]);

  const gapStats = useMemo(() => {
    const list = report?.skillGap ?? [];
    return {
      total: list.length,
      high: list.filter((g) => g.severity === 'high').length,
      medium: list.filter((g) => g.severity === 'medium').length,
      low: list.filter((g) => g.severity === 'low').length,
    };
  }, [report]);

  const filteredGaps = useMemo(() => {
    const list = report?.skillGap ?? [];
    if (severityFilter === 'all') return list;
    return list.filter((g) => g.severity === severityFilter);
  }, [report, severityFilter]);

  const sortedRoadmap = useMemo(() => {
    return [...(report?.preparationPlan ?? [])].sort((a, b) => a.day - b.day);
  }, [report]);

  const toggleIndex = (list: number[], setList: (v: number[]) => void, idx: number) => {
    setList(list.includes(idx) ? list.filter((i) => i !== idx) : [...list, idx]);
  };

  if (loading) {
    return (
      <AppShell>
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
          <div className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
          <div className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
        </div>
      </AppShell>
    );
  }

  if (error || !report) {
    return (
      <AppShell>
        <div className="mx-auto max-w-2xl px-4 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-slate-900 dark:text-white">
            {error || 'Report not found'}
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Return to your workspace to select another report or start a new analysis.
          </p>
          <Link
            to="/dashboard"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Workspace
          </Link>
        </div>
      </AppShell>
    );
  }

  const roleTitle = extractJobTitle(report.jobDescription);
  const techCount = report.technicalQuestion?.length ?? 0;
  const behavCount = report.behaviouralQuestion?.length ?? 0;
  const planCount = sortedRoadmap.length;

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        {/* Top Breadcrumb + Actions */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Workspace
          </Link>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowInputsModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5" />
              View Original Inputs
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('resume')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 cursor-pointer"
            >
              <FileCheck2 className="h-3.5 w-3.5" />
              Tailored ATS Resume
            </button>
          </div>
        </div>

        {/* Executive Overview Header */}
        <section className="no-print rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  Generated {formatDate(report.createdAt)}
                </span>
                <span>•</span>
                <span>AI Hiring Manager Assessment</span>
              </div>
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                {roleTitle}
              </h1>
              {report.selfDescription && (
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                  {report.selfDescription}
                </p>
              )}

              <div className="flex flex-wrap gap-2.5 pt-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200">
                  <ShieldAlert className="h-3.5 w-3.5 text-rose-500 dark:text-rose-400" />
                  {gapStats.total} Skill Gaps ({gapStats.high} High)
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200">
                  <Code2 className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                  {techCount} Technical Qs
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200">
                  <BrainCircuit className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" />
                  {behavCount} Behavioural Qs
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200">
                  <CalendarCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  {planCount}-Day Study Plan
                </span>
              </div>
            </div>

            <div className="flex items-center justify-center rounded-2xl border border-slate-100 bg-slate-50/70 px-8 py-5 shrink-0 dark:border-slate-800 dark:bg-slate-800/50">
              <MatchScoreRing score={report.matchScore ?? 0} size="lg" showLabel />
            </div>
          </div>
        </section>

        {/* Interactive Tab Navigation */}
        <div className="no-print flex items-center gap-2 overflow-x-auto pb-1">
          {(
            [
              {
                id: 'gaps',
                label: 'Skill Gaps',
                count: gapStats.total,
                icon: ShieldAlert,
              },
              {
                id: 'technical',
                label: 'Technical Prep',
                count: techCount,
                icon: Code2,
              },
              {
                id: 'behavioural',
                label: 'Behavioural Prep',
                count: behavCount,
                icon: BrainCircuit,
              },
              {
                id: 'roadmap',
                label: 'Prep Roadmap',
                count: planCount,
                icon: CalendarCheck,
              },
              {
                id: 'resume',
                label: 'Tailored Resume',
                icon: FileCheck2,
              },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white shadow-sm dark:bg-indigo-600'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
                {'count' in tab && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* TAB 1: Skill Gaps */}
        {activeTab === 'gaps' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Skill Gap Matrix
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Prioritize High-severity gaps first before your technical rounds.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {(['all', 'high', 'medium', 'low'] as const).map((sev) => (
                  <button
                    key={sev}
                    type="button"
                    onClick={() => setSeverityFilter(sev)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors cursor-pointer ${
                      severityFilter === sev
                        ? 'bg-indigo-600 text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                    }`}
                  >
                    {sev === 'all' ? `All (${gapStats.total})` : sev}
                  </button>
                ))}
              </div>
            </div>

            {filteredGaps.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                No skill gaps found for this severity level.
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredGaps.map((item, idx) => (
                  <div
                    key={`${item.skill}-${idx}`}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <Layers className="h-5 w-5 text-slate-400 dark:text-slate-500 shrink-0 mt-0.5" />
                      <SeverityBadge severity={item.severity} />
                    </div>
                    <h3 className="mt-4 font-display text-base font-bold text-slate-900 dark:text-white">
                      {item.skill}
                    </h3>
                    <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                      {item.severity === 'high'
                        ? 'Critical requirement in job posting — address in prep & resume.'
                        : item.severity === 'medium'
                        ? 'Valuable differentiator — review fundamentals and examples.'
                        : 'Helpful bonus — familiarize with core concepts.'}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Technical Prep */}
        {activeTab === 'technical' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Technical Interview Questions ({practicedTech.length}/{techCount} practiced)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Practice your answer aloud first, then reveal the model answer to benchmark depth.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRevealAllTech(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Reveal All
                </button>
                <button
                  type="button"
                  onClick={() => setRevealAllTech(false)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                >
                  <EyeOff className="h-3.5 w-3.5" />
                  Hide All
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {report.technicalQuestion.map((q, idx) => (
                <QuestionCard
                  key={idx}
                  index={idx}
                  variant="technical"
                  question={q.question}
                  intention={q.intention}
                  answer={q.answer}
                  forceExpanded={revealAllTech}
                  practiced={practicedTech.includes(idx)}
                  onTogglePracticed={() =>
                    toggleIndex(practicedTech, setPracticedTech, idx)
                  }
                />
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: Behavioural Prep */}
        {activeTab === 'behavioural' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  STAR Behavioural Questions ({practicedBehav.length}/{behavCount} practiced)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Structure responses around Situation, Task, Action, and measurable Result.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRevealAllBehav(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Reveal All
                </button>
                <button
                  type="button"
                  onClick={() => setRevealAllBehav(false)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                >
                  <EyeOff className="h-3.5 w-3.5" />
                  Hide All
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {report.behaviouralQuestion.map((q, idx) => (
                <QuestionCard
                  key={idx}
                  index={idx}
                  variant="behavioural"
                  question={q.question}
                  intention={q.intention}
                  answer={q.answer}
                  forceExpanded={revealAllBehav}
                  practiced={practicedBehav.includes(idx)}
                  onTogglePracticed={() =>
                    toggleIndex(practicedBehav, setPracticedBehav, idx)
                  }
                />
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: Preparation Roadmap */}
        {activeTab === 'roadmap' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Day-by-Day Study Roadmap ({completedDays.length}/{planCount} days completed)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Check off each day as you complete the actionable study steps.
                </p>
              </div>
              <div className="h-2.5 w-40 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                  style={{
                    width: `${
                      planCount > 0
                        ? Math.round((completedDays.length / planCount) * 100)
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            <div className="space-y-3">
              {sortedRoadmap.map((step) => {
                const done = completedDays.includes(step.day);
                return (
                  <div
                    key={step.day}
                    onClick={() =>
                      toggleIndex(completedDays, setCompletedDays, step.day)
                    }
                    className={`flex cursor-pointer items-start gap-4 rounded-2xl border p-5 transition-all ${
                      done
                        ? 'border-emerald-200 bg-emerald-50/40 dark:border-emerald-800/70 dark:bg-emerald-950/25'
                        : 'border-slate-200 bg-white shadow-xs hover:border-indigo-200 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700'
                    }`}
                  >
                    <button
                      type="button"
                      aria-label={`Mark Day ${step.day} complete`}
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        done
                          ? 'border-emerald-500 bg-emerald-500 text-white'
                          : 'border-slate-300 bg-white text-transparent dark:border-slate-600 dark:bg-slate-800'
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`font-display text-sm font-bold ${
                            done
                              ? 'text-emerald-900 dark:text-emerald-300 line-through'
                              : 'text-slate-900 dark:text-white'
                          }`}
                        >
                          Day {step.day}
                        </span>
                        <SeverityBadge severity={step.focus} prefix="Focus" />
                      </div>
                      <p
                        className={`mt-2 text-sm leading-relaxed ${
                          done
                            ? 'text-slate-500 dark:text-slate-500'
                            : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {step.tasks}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 5: Tailored ATS Resume Studio */}
        {activeTab === 'resume' && <TailoredResumeStudio reportId={report._id} />}
      </div>

      {/* Original Inputs Modal */}
      {showInputsModal && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 dark:bg-black/70 p-4 backdrop-blur-xs">
          <div className="max-h-[85vh] w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Original Analysis Inputs
              </h3>
              <button
                type="button"
                onClick={() => setShowInputsModal(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-y-auto p-6 space-y-5 text-sm">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Job Description
                </h4>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300 whitespace-pre-wrap">
                  {report.jobDescription}
                </div>
              </div>
              {report.selfDescription && (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Self Description
                  </h4>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300 whitespace-pre-wrap">
                    {report.selfDescription}
                  </div>
                </div>
              )}
              {report.resume && (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Extracted Resume Text
                  </h4>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-[11px] leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300 whitespace-pre-wrap">
                    {report.resume}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
