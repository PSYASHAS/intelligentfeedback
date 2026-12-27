'use client';

import React, { useState } from 'react';
import { IntelligentFeedbackReport } from '@/lib/types';
import { 
  CheckCircle2, 
  AlertCircle, 
  Lightbulb, 
  ArrowRight,
  Brain,
  Cpu,
  Download,
  Copy,
  Check
} from 'lucide-react';
import { FormattedText } from './FormattedText';

interface IntelligentFeedbackProps {
  report: IntelligentFeedbackReport | null;
  isLoading: boolean;
  challengeTitle?: string;
  language?: string;
  studentCode?: string;
  testSummary?: { passed: number; failed: number; total: number } | null;
  onInspectVisualizer?: () => void;
}

export function IntelligentFeedback({
  report,
  isLoading,
  challengeTitle,
  language,
  studentCode,
  testSummary,
  onInspectVisualizer,
}: IntelligentFeedbackProps) {
  const [activeTab, setActiveTab] = useState<'formative' | 'rubric'>('formative');
  const [copiedReport, setCopiedReport] = useState(false);

  if (isLoading) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center text-slate-400">
        <div className="h-10 w-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm font-semibold text-slate-200">Evaluating Code & Synthesizing Formative Feedback...</p>
        <p className="text-xs text-slate-500 max-w-sm mt-1">
          Analyzing boundary invariants, character encodings, and synthesizing 4-part actionable feedback.
        </p>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center text-slate-500">
        <Lightbulb className="h-12 w-12 text-slate-700 mb-3" />
        <p className="text-sm font-medium text-slate-400">Ready to Diagnose Your Solution</p>
        <p className="text-xs max-w-sm mt-1">
          Click <span className="text-indigo-400 font-semibold">Run Tests</span> above to initiate the evaluation and receive 4-part formative guidance.
        </p>
      </div>
    );
  }

  const { formativeFeedback, overallScore, rubricBreakdown, masteryStage } = report;

  const buildReportMarkdown = () =>
    [
      `# Mistake-to-Mastery Assessment Report`,
      ``,
      `- **Challenge:** ${challengeTitle || 'Coding Lab'}`,
      `- **Language:** ${(language || 'c').toUpperCase()}`,
      `- **Overall Score:** ${overallScore} / 100`,
      `- **Authenticity Confidence:** ${report.authenticityConfidence}%`,
      `- **Mastery Stage:** ${masteryStage}`,
      testSummary ? `- **Test Suite:** ${testSummary.passed} / ${testSummary.total} passed` : '',
      ``,
      `## 4-Part Formative Feedback`,
      `1. **What Did I Do Well?** ${formativeFeedback.wellDone}`,
      `2. **What Is the Problem?** ${formativeFeedback.problem}`,
      `3. **Why Did It Happen?** ${formativeFeedback.why}`,
      `4. **How Can I Improve?** ${formativeFeedback.improvement}`,
      `- **Next Action:** ${formativeFeedback.nextStep}`,
      ``,
      `## Rubric Breakdown`,
      ...rubricBreakdown.map((r) => `- **${r.criterion}** (${r.score}/${r.maxScore}): ${r.comment}`),
      ``,
      studentCode ? `## Submitted Code\n\`\`\`${language || 'c'}\n${studentCode}\n\`\`\`` : '',
    ]
      .filter(Boolean)
      .join('\n');

  const handleCopyReport = () => {
    navigator.clipboard?.writeText(buildReportMarkdown());
    setCopiedReport(true);
    window.setTimeout(() => setCopiedReport(false), 1800);
  };

  const handleExportReport = () => {
    const blob = new Blob([buildReportMarkdown()], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `assessment-report-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-full flex flex-col overflow-hidden text-xs">
      {/* Score Header Banner */}
      <div className="p-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold text-white">{overallScore}</span>
            <span className="text-slate-500 text-[11px]">/ 100 Overall Score</span>
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              Stage: {masteryStage}
            </span>
            {report.analysisSource && (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase bg-slate-800 text-slate-300 border border-slate-700">
                {report.analysisSource === 'ai' ? 'AI Diagnostics' : 'Dynamic Diagnostics'}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleCopyReport}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[11px] font-medium transition"
            title="Copy Markdown assessment report to clipboard"
          >
            {copiedReport ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-slate-300" />
            )}
            <span>{copiedReport ? 'Copied' : 'Copy'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportReport}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[11px] font-medium transition"
            title="Download assessment report as Markdown"
          >
            <Download className="h-3.5 w-3.5 text-[#7cdda6]" />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800 bg-slate-950/60 text-slate-400 text-xs">
        <button
          onClick={() => setActiveTab('formative')}
          className={`flex-1 py-2 px-3 text-center font-medium border-b-2 transition ${
            activeTab === 'formative'
              ? 'border-indigo-500 text-indigo-400 bg-slate-900/50'
              : 'border-transparent hover:text-slate-200'
          }`}
        >
          4-Part Formative Feedback
        </button>
        <button
          onClick={() => setActiveTab('rubric')}
          className={`flex-1 py-2 px-3 text-center font-medium border-b-2 transition ${
            activeTab === 'rubric'
              ? 'border-indigo-500 text-indigo-400 bg-slate-900/50'
              : 'border-transparent hover:text-slate-200'
          }`}
        >
          Rubric Breakdown
        </button>
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5">
        {activeTab === 'formative' && (
          <div className="space-y-3">
            {/* 1. What did I do well? */}
            <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30 space-y-1">
              <span className="text-[11px] uppercase font-bold text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                1. What Did I Do Well?
              </span>
              <p className="text-slate-200 text-xs leading-relaxed"><FormattedText text={formativeFeedback.wellDone} /></p>
            </div>

            {/* 2. What is the problem? */}
            <div className="p-3 rounded-xl bg-rose-950/30 border border-rose-500/30 space-y-1">
              <span className="text-[11px] uppercase font-bold text-rose-400 flex items-center gap-1.5">
                <AlertCircle className="h-3.5 w-3.5 text-rose-400" />
                2. What Is the Problem?
              </span>
              <p className="text-slate-200 text-xs leading-relaxed"><FormattedText text={formativeFeedback.problem} /></p>
            </div>

            {/* 3. Why did it happen? */}
            <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/30 space-y-1">
              <span className="text-[11px] uppercase font-bold text-amber-400 flex items-center gap-1.5">
                <Brain className="h-3.5 w-3.5 text-amber-400" />
                3. Why Did It Happen? (Root Misconception)
              </span>
              <p className="text-slate-200 text-xs leading-relaxed"><FormattedText text={formativeFeedback.why} /></p>
            </div>

            {/* 4. How can I improve? & Next Action */}
            <div className="p-3.5 rounded-xl bg-gradient-to-r from-indigo-950/50 to-slate-900 border border-indigo-500/40 space-y-2">
              <span className="text-[11px] uppercase font-bold text-indigo-300 flex items-center gap-1.5">
                <Lightbulb className="h-3.5 w-3.5 text-indigo-400" />
                4. How Can I Improve?
              </span>
              <p className="text-slate-200 text-xs leading-relaxed"><FormattedText text={formativeFeedback.improvement} /></p>
              <div className="pt-2 border-t border-indigo-500/20 flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 text-indigo-300 font-semibold text-xs">
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                  <span>Next Action: <FormattedText text={formativeFeedback.nextStep} /></span>
                </div>
                {overallScore < 100 && onInspectVisualizer && (
                  <button
                    type="button"
                    onClick={onInspectVisualizer}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/35 text-[11px] font-semibold transition shrink-0"
                    title="Jump straight to the failing step in the Interactive Memory Frame Visualizer"
                  >
                    <Cpu className="h-3.5 w-3.5" />
                    <span>Trace Flaw in Memory Visualizer</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'rubric' && (
          <div className="space-y-2.5">
            {rubricBreakdown.map((item, idx) => {
              const pct = item.maxScore > 0 ? Math.round((item.score / item.maxScore) * 100) : 0;
              const barColor =
                pct >= 90 ? 'bg-emerald-500' : pct >= 50 ? 'bg-amber-500' : 'bg-rose-500';
              const textColor =
                pct >= 90 ? 'text-emerald-400' : pct >= 50 ? 'text-amber-400' : 'text-rose-400';
              return (
                <div key={idx} className="p-3 bg-slate-950/70 border border-slate-800 rounded-xl space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-200 text-xs">{item.criterion}</span>
                    <span className={`font-mono font-bold text-xs whitespace-nowrap ${textColor}`}>
                      {item.score} / {item.maxScore} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-800/80 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  {item.citation && (
                    <div className="text-[10px] font-mono text-indigo-300 bg-indigo-950/40 border border-indigo-500/20 rounded px-2 py-0.5 truncate" title={item.citation}>
                      Evidence: {item.citation}
                    </div>
                  )}
                  <p className="text-[11px] text-slate-400 leading-relaxed"><FormattedText text={item.comment} /></p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
