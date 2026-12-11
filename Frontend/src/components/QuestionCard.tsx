import { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Eye,
  EyeOff,
  Lightbulb,
} from 'lucide-react';

interface QuestionCardProps {
  index: number;
  question: string;
  intention: string;
  answer: string;
  forceExpanded?: boolean | null;
  practiced: boolean;
  onTogglePracticed: () => void;
  variant: 'technical' | 'behavioural';
}

export function QuestionCard({
  index,
  question,
  intention,
  answer,
  forceExpanded = null,
  practiced,
  onTogglePracticed,
  variant,
}: QuestionCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (forceExpanded !== null) {
      setExpanded(forceExpanded);
    }
  }, [forceExpanded]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        `Q: ${question}\n\nWhy they ask: ${intention}\n\nModel Answer:\n${answer}`
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div
      className={`rounded-2xl border bg-white transition-all dark:bg-slate-900 ${
        practiced
          ? 'border-emerald-200 bg-emerald-50/15 dark:border-emerald-800/70 dark:bg-emerald-950/20'
          : 'border-slate-200 shadow-xs dark:border-slate-800'
      }`}
    >
      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              className={`inline-flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold ${
                variant === 'technical'
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
                  : 'bg-violet-50 text-violet-700 dark:bg-violet-950/70 dark:text-violet-300'
              }`}
            >
              Q{index + 1}
            </span>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              {variant === 'technical' ? 'Technical Deep-Dive' : 'STAR Behavioural'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onTogglePracticed}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                practiced
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {practiced ? 'Practiced' : 'Mark Practiced'}
            </button>

            <button
              type="button"
              onClick={handleCopy}
              title="Copy question & answer"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </>
              )}
            </button>
          </div>
        </div>

        <h3 className="mt-3.5 font-display text-base font-bold leading-snug text-slate-900 dark:text-slate-100 sm:text-lg">
          {question}
        </h3>

        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200/70 bg-amber-50/60 px-3.5 py-2.5 text-xs text-amber-950 dark:border-amber-800/50 dark:bg-amber-950/40 dark:text-amber-200">
          <Lightbulb className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
          <div>
            <span className="font-semibold">Interviewer Intention: </span>
            <span className="text-amber-900/90 dark:text-amber-200/90">
              {intention}
            </span>
          </div>
        </div>

        <div className="mt-4">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100/70 dark:border-indigo-800/70 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-900/60 transition-colors cursor-pointer"
          >
            {expanded ? (
              <>
                <EyeOff className="h-3.5 w-3.5" />
                Hide Model Answer
                <ChevronUp className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" />
                Reveal Model Answer
                <ChevronDown className="h-3.5 w-3.5" />
              </>
            )}
          </button>

          {expanded && (
            <div className="mt-3.5 rounded-xl border border-slate-200 bg-slate-50/80 p-4 text-sm leading-relaxed text-slate-700 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 whitespace-pre-line">
              {answer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
