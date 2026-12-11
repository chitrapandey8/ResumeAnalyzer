import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpRight,
  Award,
  BarChart3,
  Clock,
  FilePlus2,
  FileText,
  RefreshCw,
  Search,
  Sparkles,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { MatchScoreRing } from '../components/MatchScoreRing';
import { useAuth } from '../context/AuthContext';
import { ApiError, interviewApi } from '../lib/api';
import {
  extractJobTitle,
  formatDate,
  formatRelativeDate,
} from '../lib/format';
import type { ReportSummary } from '../types/api';

export function DashboardPage() {
  const { user } = useAuth();
  const [reports, setReports] = useState<ReportSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [tierFilter, setTierFilter] = useState<'all' | 'strong' | 'medium' | 'low'>('all');

  const fetchReports = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await interviewApi.getReports();
      setReports(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Could not load reports. Ensure the backend server is running.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchReports();
  }, []);

  const stats = useMemo(() => {
    if (!reports.length) {
      return { total: 0, avg: 0, best: 0 };
    }
    const scores = reports.map((r) => Number(r.matchScore || 0));
    const sum = scores.reduce((a, b) => a + b, 0);
    return {
      total: reports.length,
      avg: Math.round(sum / reports.length),
      best: Math.max(...scores),
    };
  }, [reports]);

  const filteredReports = useMemo(() => {
    const q = query.trim().toLowerCase();
    return reports.filter((r) => {
      const score = Number(r.matchScore || 0);
      if (tierFilter === 'strong' && score < 75) return false;
      if (tierFilter === 'medium' && (score < 50 || score >= 75)) return false;
      if (tierFilter === 'low' && score >= 50) return false;

      if (!q) return true;
      return (
        (r.jobDescription || '').toLowerCase().includes(q) ||
        (r.selfDescription || '').toLowerCase().includes(q)
      );
    });
  }, [reports, query, tierFilter]);

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        {/* Welcome Banner */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Welcome back, {user?.username || 'Candidate'}
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Review past role analyses, practice tailored questions, or run a new resume check.
            </p>
          </div>
          <Link
            to="/analyze"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors"
          >
            <FilePlus2 className="h-4.5 w-4.5" />
            New Resume Analysis
          </Link>
        </div>

        {/* KPI Strip */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Total Analyses
              </span>
              <FileText className="h-4.5 w-4.5 text-indigo-500 dark:text-indigo-400" />
            </div>
            <p className="mt-3 font-display text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
              {stats.total}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Saved interview & skill gap reports
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Average Match Score
              </span>
              <BarChart3 className="h-4.5 w-4.5 text-amber-500 dark:text-amber-400" />
            </div>
            <p className="mt-3 font-display text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
              {stats.avg}%
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Across all evaluated job descriptions
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Highest Role Fit
              </span>
              <Award className="h-4.5 w-4.5 text-emerald-500 dark:text-emerald-400" />
            </div>
            <p className="mt-3 font-display text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
              {stats.best}%
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Peak resume-to-JD alignment achieved
            </p>
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by role, tech stack, or self-description..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { key: 'all', label: 'All Scores' },
                { key: 'strong', label: 'Strong (75%+)' },
                { key: 'medium', label: 'Competitive (50-74%)' },
                { key: 'low', label: 'Needs Focus (<50%)' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setTierFilter(tab.key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  tierFilter === tab.key
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {tab.label}
              </button>
            ))}

            <button
              type="button"
              onClick={fetchReports}
              title="Refresh reports"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Reports Content */}
        {error && (
          <div className="flex items-start justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Failed to load reports</p>
                <p className="text-xs mt-0.5 text-rose-600 dark:text-rose-300/90">
                  {error}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={fetchReports}
              className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 border border-rose-200 hover:bg-rose-100 dark:bg-slate-900 dark:border-rose-800 dark:text-rose-300 dark:hover:bg-rose-950 cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-52 animate-pulse rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex justify-between">
                  <div className="h-5 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-12 w-12 rounded-full bg-slate-200 dark:bg-slate-800" />
                </div>
                <div className="mt-4 h-3 w-full rounded bg-slate-100 dark:bg-slate-800/80" />
                <div className="mt-2 h-3 w-4/5 rounded bg-slate-100 dark:bg-slate-800/80" />
              </div>
            ))}
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-slate-700 dark:bg-slate-900">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
              <Sparkles className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-slate-900 dark:text-white">
              {reports.length === 0
                ? 'No interview reports yet'
                : 'No reports match your filter'}
            </h3>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500 dark:text-slate-400">
              {reports.length === 0
                ? 'Upload your PDF resume and paste a job description to generate your first AI interview intelligence report.'
                : 'Try clearing your search term or selecting "All Scores" above.'}
            </p>
            <div className="mt-6">
              {reports.length === 0 ? (
                <Link
                  to="/analyze"
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
                >
                  <FilePlus2 className="h-4 w-4" />
                  Run First Analysis
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setTierFilter('all');
                  }}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                >
                  Reset Filters
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredReports.map((report) => {
              const title = extractJobTitle(report.jobDescription);
              return (
                <Link
                  key={report._id}
                  to={`/reports/${report._id}`}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-600/70 transition-all"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 dark:text-slate-500">
                          <Clock className="h-3 w-3" />
                          {formatRelativeDate(report.createdAt)} •{' '}
                          {formatDate(report.createdAt)}
                        </span>
                        <h3 className="mt-1.5 font-display text-base font-bold text-slate-900 line-clamp-2 group-hover:text-indigo-700 dark:text-slate-100 dark:group-hover:text-indigo-400 transition-colors">
                          {title}
                        </h3>
                      </div>
                      <MatchScoreRing score={report.matchScore ?? 0} size="sm" />
                    </div>

                    <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400 line-clamp-3">
                      {report.selfDescription || report.jobDescription}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-semibold text-indigo-600 dark:border-slate-800 dark:text-indigo-400">
                    <span>Open Prep Studio & Tailored CV</span>
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
