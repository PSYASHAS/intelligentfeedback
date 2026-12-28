'use client';

import React, { useState } from 'react';
import { AssessmentChallenge, BloomLevel } from '@/lib/types';
import { FormattedText } from './FormattedText';
import {
  Brain,
  Bot,
  BookOpen,
  Layers,
  AlertCircle,
  Lightbulb,
  ClipboardList,
  MessageSquare,
  ShieldCheck,
  Trophy,
  BarChart3,
  Download,
  Search,
} from 'lucide-react';

interface EducatorViewProps {
  challenge: AssessmentChallenge;
  challenges?: AssessmentChallenge[];
  masteredIds?: string[];
  onSelectChallenge?: (id: string) => void;
}

// ─── Bloom's level metadata ──────────────────────────────────────────────────
const BLOOM_META: Record<
  BloomLevel,
  { label: string; color: string; bg: string; verb: string; desc: string }
> = {
  remember: {
    label: 'Remember',
    color: 'text-sky-300',
    bg: 'bg-sky-500/15 border-sky-500/30',
    verb: 'Recall',
    desc: 'Retrieve relevant syntax, keywords and primitives from memory.',
  },
  understand: {
    label: 'Understand',
    color: 'text-blue-300',
    bg: 'bg-blue-500/15 border-blue-500/30',
    verb: 'Explain',
    desc: 'Interpret, classify and summarise code execution paths.',
  },
  apply: {
    label: 'Apply',
    color: 'text-violet-300',
    bg: 'bg-violet-500/15 border-violet-500/30',
    verb: 'Implement',
    desc: 'Use known algorithms and structures to solve concrete problems.',
  },
  analyse: {
    label: 'Analyse',
    color: 'text-amber-300',
    bg: 'bg-amber-500/15 border-amber-500/30',
    verb: 'Debug',
    desc: 'Differentiate, organise and attribute defects in a program.',
  },
  evaluate: {
    label: 'Evaluate',
    color: 'text-orange-300',
    bg: 'bg-orange-500/15 border-orange-500/30',
    verb: 'Judge',
    desc: 'Assess correctness, efficiency and design trade-offs.',
  },
  create: {
    label: 'Create',
    color: 'text-rose-300',
    bg: 'bg-rose-500/15 border-rose-500/30',
    verb: 'Design',
    desc: 'Produce original, modular solutions from requirements.',
  },
};

// ─── AI-solvability colour helper ────────────────────────────────────────────
function solvabilityColor(score: number): string {
  if (score < 50) return 'text-emerald-400';
  if (score < 65) return 'text-amber-400';
  if (score < 75) return 'text-orange-400';
  return 'text-rose-400';
}

function solvabilityBarColor(score: number): string {
  if (score < 50) return 'bg-emerald-500';
  if (score < 65) return 'bg-amber-500';
  if (score < 75) return 'bg-orange-500';
  return 'bg-rose-500';
}

// ─── Main Component ───────────────────────────────────────────────────────────
export function EducatorView({
  challenge,
  challenges = [challenge],
  masteredIds = [],
  onSelectChallenge,
}: EducatorViewProps) {
  const bloom = BLOOM_META[challenge.bloomLevel];

  const totalLabs = Math.max(1, challenges.length);
  const avgSolvability = Math.round(
    challenges.reduce((sum, c) => sum + c.aiSolvability.score, 0) / totalLabs
  );
  const higherOrderCount = challenges.filter((c) =>
    ['analyse', 'evaluate', 'create'].includes(c.bloomLevel)
  ).length;
  const lowRiskCount = challenges.filter((c) => c.aiSolvability.score < 50).length;
  const masteredCount = challenges.filter((c) => masteredIds.includes(c.id)).length;
  const masteredPct = Math.round((masteredCount / totalLabs) * 100);

  const [searchQuery, setSearchQuery] = useState('');
  const [bloomFilter, setBloomFilter] = useState<'all' | BloomLevel>('all');
  const [riskFilter, setRiskFilter] = useState<'all' | 'low' | 'medium_plus'>('all');

  const availableBlooms = Array.from(new Set(challenges.map((c) => c.bloomLevel)));
  const filteredChallenges = challenges.filter((c) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      c.title.toLowerCase().includes(q) ||
      c.targetTopic.toLowerCase().includes(q) ||
      c.flawExplanation.identifiedMistake.toLowerCase().includes(q);
    const matchesBloom = bloomFilter === 'all' || c.bloomLevel === bloomFilter;
    const matchesRisk =
      riskFilter === 'all' ||
      (riskFilter === 'low' ? c.aiSolvability.score < 50 : c.aiSolvability.score >= 50);
    return matchesSearch && matchesBloom && matchesRisk;
  });

  const downloadBlob = (content: string, mime: string, filename: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportLabSpec = () => {
    const spec = {
      id: challenge.id,
      title: challenge.title,
      targetTopic: challenge.targetTopic,
      difficulty: challenge.difficulty,
      bloomLevel: challenge.bloomLevel,
      aiSolvability: challenge.aiSolvability,
      flawExplanation: challenge.flawExplanation,
      rubricCriteria: challenge.rubricCriteria,
      reflectionPrompt: challenge.reflectionPrompt,
      testCases: challenge.testCases,
      mastered: masteredIds.includes(challenge.id),
    };
    downloadBlob(
      JSON.stringify(spec, null, 2),
      'application/json;charset=utf-8',
      `educator-spec-${challenge.id}.json`
    );
  };

  const handleExportSyllabusMd = () => {
    const lines = [
      '# Mistake-to-Mastery Curriculum AI-Resilience Syllabus',
      '',
      `- **Total Labs:** ${challenges.length}`,
      `- **Mean AI-Solvability:** ${avgSolvability}%`,
      `- **Higher-Order Bloom Tasks:** ${higherOrderCount}/${challenges.length}`,
      `- **Low AI-Risk (<50%) Tasks:** ${lowRiskCount}/${challenges.length}`,
      `- **Labs Mastered:** ${masteredCount}/${challenges.length} (${masteredPct}%)`,
      '',
      '| Lab | Topic | Bloom Level | AI-Solvability | Target Flaw | Status |',
      '| :--- | :--- | :--- | :---: | :--- | :---: |',
      ...challenges.map(
        (c) =>
          `| ${c.title} | ${c.targetTopic} | ${BLOOM_META[c.bloomLevel].label} | ${c.aiSolvability.score}% | ${c.flawExplanation.identifiedMistake.replace(/\|/g, '/')} | ${masteredIds.includes(c.id) ? 'Mastered' : 'Pending'} |`
      ),
    ];
    downloadBlob(lines.join('\n'), 'text/markdown;charset=utf-8', 'curriculum-ai-resilience.md');
  };

  return (
    <div className="educator-view w-full max-w-[1740px] mx-auto px-4 py-8 space-y-6">
      {/* ── Header banner ─────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 px-5 py-4 rounded-2xl bg-[#202123] border border-white/[.07]">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-[#7cdda6]/10 text-[#7cdda6]">
          <Brain size={22} />
        </div>
        <div>
          <div className="text-[11px] font-semibold text-[#7cdda6] uppercase tracking-widest">
            Educator Design View
          </div>
          <h2 className="text-[15px] font-bold text-[#f3f3ef] leading-tight mt-0.5">
            {challenge.title}
          </h2>
          <p className="text-[12px] text-[#929691] mt-0.5">{challenge.targetTopic}</p>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <span className="hidden md:inline text-[11px] text-[#929691] font-medium">{challenge.difficulty}</span>
          <button
            type="button"
            onClick={handleExportLabSpec}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#151618] hover:bg-[#2a2c30] text-[#e5e7e3] border border-white/[.08] text-[11px] font-semibold transition shrink-0"
            title="Download structured JSON assessment specification for this lab"
          >
            <Download size={13} className="text-[#7cdda6]" />
            <span>Export Spec (JSON)</span>
          </button>
        </div>
      </div>

      {/* ── 2-column grid: Bloom + AI-Solvability ─────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Bloom's Taxonomy Card */}
        <div className="edu-card rounded-2xl bg-[#1a1b1d] border border-white/[.07] p-5 space-y-4">
          <div className="flex items-center gap-2 text-[12px] font-semibold text-[#9ea39e] uppercase tracking-wider">
            <Layers size={15} className="text-[#7cdda6]" />
            Bloom&#39;s Taxonomy Level
          </div>

          {/* Badge */}
          <div
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-bold ${bloom.bg} ${bloom.color}`}
          >
            <BookOpen size={15} />
            {bloom.label} — {bloom.verb}
          </div>

          <p className="text-[13px] text-[#c3c8c2] leading-relaxed">{bloom.desc}</p>

          {/* Taxonomy ladder */}
          <div className="space-y-1 mt-2">
            {(Object.entries(BLOOM_META) as [BloomLevel, typeof bloom][]).map(([key, meta]) => (
              <div
                key={key}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[12px] transition-all ${
                  key === challenge.bloomLevel
                    ? `${meta.bg} ${meta.color} font-semibold ring-1 ring-inset ring-current/30`
                    : 'text-[#6b706a] hover:text-[#9ea39e]'
                }`}
              >
                <span className="w-20 shrink-0">{meta.label}</span>
                <span className="text-[11px] opacity-70">{meta.desc}</span>
              </div>
            ))}
          </div>
        </div>

        {/* AI-Solvability Card */}
        <div className="edu-card rounded-2xl bg-[#1a1b1d] border border-white/[.07] p-5 space-y-4">
          <div className="flex items-center gap-2 text-[12px] font-semibold text-[#9ea39e] uppercase tracking-wider">
            <Bot size={15} className="text-[#7cdda6]" />
            AI-Solvability Meter
          </div>

          {/* Score dial */}
          <div className="flex items-end gap-4">
            <div className={`text-5xl font-black tabular-nums ${solvabilityColor(challenge.aiSolvability.score)}`}>
              {challenge.aiSolvability.score}
              <span className="text-2xl font-bold opacity-70">%</span>
            </div>
            <div className="flex-1 pb-1">
              {/* Bar */}
              <div className="h-3 bg-[#2a2b2d] rounded-full overflow-hidden mb-1.5">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${solvabilityBarColor(challenge.aiSolvability.score)}`}
                  style={{ width: `${challenge.aiSolvability.score}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-[#6b706a]">
                <span>Low</span>
                <span>Medium</span>
                <span>High</span>
              </div>
            </div>
          </div>

          <div
            className={`inline-block px-3 py-1 rounded-full text-[11px] font-semibold border ${
              challenge.aiSolvability.score < 50
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : challenge.aiSolvability.score < 65
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                : challenge.aiSolvability.score < 75
                ? 'bg-orange-500/10 border-orange-500/30 text-orange-300'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
            }`}
          >
            {challenge.aiSolvability.category}
          </div>

          <div className="space-y-3 text-[12.5px]">
            <div className="flex gap-2">
              <span className="text-[#7cdda6] font-semibold shrink-0 w-28">Task Strength</span>
              <span className="text-[#c3c8c2]"><FormattedText text={challenge.aiSolvability.taskStrength} /></span>
            </div>
            <div className="flex gap-2">
              <span className="text-amber-400 font-semibold shrink-0 w-28">AI Limitation</span>
              <span className="text-[#c3c8c2]"><FormattedText text={challenge.aiSolvability.limitation} /></span>
            </div>
            <div className="flex gap-2">
              <span className="text-violet-300 font-semibold shrink-0 w-28">Enhancement</span>
              <span className="text-[#c3c8c2]"><FormattedText text={challenge.aiSolvability.suggestedImprovement} /></span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Flaw Explanation ──────────────────────────────────────────────── */}
      <div className="edu-card rounded-2xl bg-[#1a1b1d] border border-white/[.07] p-5 space-y-4">
        <div className="flex items-center gap-2 text-[12px] font-semibold text-[#9ea39e] uppercase tracking-wider">
          <AlertCircle size={15} className="text-rose-400" />
          Beginner Flaw Analysis
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl bg-rose-500/8 border border-rose-500/20 p-4 space-y-1.5">
            <div className="text-[11px] font-bold text-rose-300 uppercase tracking-wider">Identified Mistake</div>
            <p className="text-[13px] text-[#d6d9d5] leading-relaxed"><FormattedText text={challenge.flawExplanation.identifiedMistake} /></p>
          </div>
          <div className="rounded-xl bg-amber-500/8 border border-amber-500/20 p-4 space-y-1.5">
            <div className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">Root Cause</div>
            <p className="text-[13px] text-[#d6d9d5] leading-relaxed"><FormattedText text={challenge.flawExplanation.rootCause} /></p>
          </div>
          <div className="rounded-xl bg-emerald-500/8 border border-emerald-500/20 p-4 space-y-1.5">
            <div className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider">Remediation</div>
            <p className="text-[13px] text-[#d6d9d5] leading-relaxed"><FormattedText text={challenge.flawExplanation.remediationSuggestion} /></p>
          </div>
        </div>
      </div>

      {/* ── Rubric Criteria ───────────────────────────────────────────────── */}
      <div className="edu-card rounded-2xl bg-[#1a1b1d] border border-white/[.07] p-5 space-y-4">
        <div className="flex items-center gap-2 text-[12px] font-semibold text-[#9ea39e] uppercase tracking-wider">
          <ClipboardList size={15} className="text-[#7cdda6]" />
          Rubric Criteria Breakdown
        </div>

        <div className="overflow-x-auto rounded-xl">
          <table className="w-full text-[13px] border-collapse">
            <thead>
              <tr className="border-b border-white/[.07] text-[11px] text-[#6b706a] uppercase tracking-wider">
                <th className="text-left py-2.5 pr-4 font-semibold">Criterion</th>
                <th className="text-right py-2.5 pr-4 font-semibold w-20">Weight</th>
                <th className="text-left py-2.5 font-semibold">Description</th>
              </tr>
            </thead>
            <tbody>
              {challenge.rubricCriteria.map((crit, i) => (
                <tr
                  key={i}
                  className="border-b border-white/[.04] hover:bg-white/[.025] transition-colors"
                >
                  <td className="py-3 pr-4 font-medium text-[#e0e3df]">{crit.name}</td>
                  <td className="py-3 pr-4 text-right">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#7cdda6]/10 text-[#7cdda6] font-bold text-[11px] border border-[#7cdda6]/20">
                      {crit.weight}%
                    </span>
                  </td>
                  <td className="py-3 text-[#9ea39e] leading-relaxed"><FormattedText text={crit.description} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Reflection Prompt ─────────────────────────────────────────────── */}
      <div className="edu-card rounded-2xl bg-gradient-to-br from-[#1c2320] to-[#1a1b1d] border border-[#7cdda6]/20 p-5 space-y-3">
        <div className="flex items-center gap-2 text-[12px] font-semibold text-[#9ea39e] uppercase tracking-wider">
          <MessageSquare size={15} className="text-[#7cdda6]" />
          Educator Reflection Prompt
        </div>
        <div className="flex gap-3">
          <Lightbulb size={18} className="text-[#7cdda6] mt-0.5 shrink-0" />
          <p className="text-[14px] text-[#d6d9d5] leading-relaxed italic">
            &ldquo;<FormattedText text={challenge.reflectionPrompt} />&rdquo;
          </p>
        </div>
      </div>

      {/* ── Curriculum AI-Resilience Matrix & Mastery Overview ────────────── */}
      {challenges.length > 1 && (
        <div className="edu-card rounded-2xl bg-[#1a1b1d] border border-white/[.07] p-5 space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2 text-[12px] font-semibold text-[#9ea39e] uppercase tracking-wider">
              <BarChart3 size={15} className="text-[#7cdda6]" />
              Curriculum AI-Resilience Matrix &amp; Mastery Overview
            </div>
            <span className="text-[11px] text-[#929691] hidden md:inline">
              Click any lab row to inspect its Bloom&rsquo;s alignment, AI-solvability, and rubric
            </span>
            <button
              type="button"
              onClick={handleExportSyllabusMd}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#202123] hover:bg-[#2a2c30] text-[#e5e7e3] border border-white/[.08] text-[11px] font-semibold transition shrink-0"
              title="Download full curriculum matrix as Markdown"
            >
              <Download size={13} className="text-[#7cdda6]" />
              <span>Export Syllabus (MD)</span>
            </button>
          </div>

          {/* Summary KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-xl bg-[#202123] border border-white/[.06] p-3.5">
              <div className="text-[11px] text-[#929691] font-medium">Mean AI-Solvability</div>
              <div className={`text-2xl font-black mt-1 tabular-nums ${solvabilityColor(avgSolvability)}`}>
                {avgSolvability}%
              </div>
              <div className="text-[10.5px] text-[#6b706a] mt-0.5">Across {challenges.length} labs</div>
            </div>

            <div className="rounded-xl bg-[#202123] border border-white/[.06] p-3.5">
              <div className="text-[11px] text-[#929691] font-medium">Higher-Order Bloom</div>
              <div className="text-2xl font-black text-amber-300 mt-1 tabular-nums">
                {higherOrderCount}/{challenges.length}
              </div>
              <div className="text-[10.5px] text-[#6b706a] mt-0.5">Analyse / Evaluate tasks</div>
            </div>

            <div className="rounded-xl bg-[#202123] border border-white/[.06] p-3.5">
              <div className="text-[11px] text-[#929691] font-medium flex items-center gap-1.5">
                <ShieldCheck size={13} className="text-emerald-400" />
                Low AI-Risk (&lt;50%)
              </div>
              <div className="text-2xl font-black text-emerald-400 mt-1 tabular-nums">
                {lowRiskCount}/{challenges.length}
              </div>
              <div className="text-[10.5px] text-[#6b706a] mt-0.5">Strongest AI resilience</div>
            </div>

            <div className="rounded-xl bg-[#202123] border border-white/[.06] p-3.5">
              <div className="text-[11px] text-[#929691] font-medium flex items-center gap-1.5">
                <Trophy size={13} className="text-amber-400" />
                Labs Mastered
              </div>
              <div className="text-2xl font-black text-[#f3f3ef] mt-1 tabular-nums">
                {masteredCount}/{challenges.length}
              </div>
              <div className="h-1.5 w-full bg-[#2a2b2d] rounded-full overflow-hidden mt-1.5">
                <div
                  className="h-full rounded-full bg-amber-400 transition-all duration-500"
                  style={{ width: `${masteredPct}%` }}
                />
              </div>
              <div className="text-[10.5px] text-[#6b706a] mt-1">{masteredPct}% verified via Socratic defense</div>
            </div>
          </div>

          {/* Bloom's Cognitive Distribution Stacked Bar (ported from standalone workbench) */}
          {(() => {
            const bloomOrder: Array<{ key: BloomLevel; bar: string; dot: string }> = [
              { key: 'remember', bar: 'bg-sky-500', dot: 'bg-sky-400' },
              { key: 'understand', bar: 'bg-blue-500', dot: 'bg-blue-400' },
              { key: 'apply', bar: 'bg-violet-500', dot: 'bg-violet-400' },
              { key: 'analyse', bar: 'bg-amber-500', dot: 'bg-amber-400' },
              { key: 'evaluate', bar: 'bg-orange-500', dot: 'bg-orange-400' },
              { key: 'create', bar: 'bg-rose-500', dot: 'bg-rose-400' },
            ];
            const higherPct = Math.round((higherOrderCount / totalLabs) * 100);
            return (
              <div className="rounded-xl bg-[#151618] border border-white/[.06] p-4 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#d6d9d5]">
                    Assessment Cognitive Breakdown
                  </span>
                  <span className="text-[11px] font-semibold text-[#8ae0b3]">
                    {higherPct}% Higher-Order (Analyse / Evaluate / Create)
                  </span>
                </div>
                <div className="h-3.5 w-full rounded-full bg-[#202124] flex overflow-hidden shadow-inner">
                  {bloomOrder.map(({ key, bar }) => {
                    const count = challenges.filter((c) => c.bloomLevel === key).length;
                    if (!count) return null;
                    const pct = (count / totalLabs) * 100;
                    return (
                      <div
                        key={key}
                        className={`${bar} transition-all duration-500`}
                        style={{ width: `${pct}%` }}
                        title={`${BLOOM_META[key].label}: ${count}/${challenges.length} (${Math.round(pct)}%)`}
                      />
                    );
                  })}
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-[#9ea39e]">
                  {bloomOrder.map(({ key, dot }) => {
                    const count = challenges.filter((c) => c.bloomLevel === key).length;
                    const pct = Math.round((count / totalLabs) * 100);
                    return (
                      <span key={key} className="inline-flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${dot}`} />
                        <span>{BLOOM_META[key].label}:</span>
                        <strong className={count > 0 ? 'text-[#e5e7e3] font-mono' : 'text-[#5b605a] font-mono'}>
                          {pct}% ({count})
                        </strong>
                      </span>
                    );
                  })}
                </div>
                <p className="text-[11px] text-[#929691] border-t border-white/[.05] pt-2">
                  <strong className="text-[#8ae0b3]">Pedagogical Recommendation:</strong>{' '}
                  {higherPct >= 50
                    ? 'Over half of the curriculum targets higher-order debugging and trade-off evaluation, building authentic AI-resilient mastery.'
                    : 'Consider shifting more labs from recall/apply into debugging (Analyse) and trade-off justification (Evaluate).'}
                </p>
              </div>
            );
          })()}

          {/* Search & Filter Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="h-3.5 w-3.5 text-[#6b706a] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search labs by title, topic, or flaw..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#151618] border border-white/[.08] text-xs text-[#e5e7e3] placeholder:text-[#6b706a] focus:outline-none focus:border-[#7cdda6]/50"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <button
                type="button"
                onClick={() => setBloomFilter('all')}
                className={`px-2.5 py-1 rounded-full font-semibold border transition ${
                  bloomFilter === 'all'
                    ? 'bg-[#7cdda6]/15 border-[#7cdda6]/35 text-[#7cdda6]'
                    : 'bg-[#202123] border-white/[.07] text-[#929691] hover:text-[#e5e7e3]'
                }`}
              >
                All Bloom
              </button>
              {availableBlooms.map((bl) => {
                const meta = BLOOM_META[bl];
                return (
                  <button
                    key={bl}
                    type="button"
                    onClick={() => setBloomFilter(bl)}
                    className={`px-2.5 py-1 rounded-full font-semibold border transition ${
                      bloomFilter === bl
                        ? `${meta.bg} ${meta.color}`
                        : 'bg-[#202123] border-white/[.07] text-[#929691] hover:text-[#e5e7e3]'
                    }`}
                  >
                    {meta.label}
                  </button>
                );
              })}

              <select
                value={riskFilter}
                onChange={(e) => setRiskFilter(e.target.value as 'all' | 'low' | 'medium_plus')}
                className="ml-1 px-2.5 py-1 rounded-lg bg-[#202123] border border-white/[.08] text-[#d6d9d5] text-[11px] font-medium focus:outline-none cursor-pointer"
                aria-label="Filter by AI-solvability risk"
              >
                <option value="all">All AI-Risk</option>
                <option value="low">Low (&lt;50%)</option>
                <option value="medium_plus">Medium+ (&ge;50%)</option>
              </select>
            </div>
          </div>

          {/* Interactive 6-Lab Matrix Table */}
          <div className="overflow-x-auto rounded-xl">
            <table className="w-full text-[12.5px] border-collapse">
              <thead>
                <tr className="border-b border-white/[.07] text-[11px] text-[#6b706a] uppercase tracking-wider">
                  <th className="text-left py-2.5 pr-4 font-semibold">Lab Challenge</th>
                  <th className="text-left py-2.5 pr-4 font-semibold">Bloom&rsquo;s Level</th>
                  <th className="text-left py-2.5 pr-4 font-semibold w-48">AI-Solvability</th>
                  <th className="text-left py-2.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredChallenges.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-[#929691] text-xs">
                      No labs match your current filter.{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setBloomFilter('all');
                          setRiskFilter('all');
                        }}
                        className="text-[#7cdda6] underline font-semibold ml-1"
                      >
                        Clear filters
                      </button>
                    </td>
                  </tr>
                ) : (
                  filteredChallenges.map((c) => {
                  const cBloom = BLOOM_META[c.bloomLevel];
                  const isActive = c.id === challenge.id;
                  const isMastered = masteredIds.includes(c.id);
                  return (
                    <tr
                      key={c.id}
                      onClick={() => onSelectChallenge?.(c.id)}
                      className={`border-b border-white/[.04] transition-colors ${
                        onSelectChallenge ? 'cursor-pointer' : ''
                      } ${isActive ? 'bg-[#7cdda6]/8' : 'hover:bg-white/[.025]'}`}
                    >
                      <td className="py-3 pr-4">
                        <div className="font-semibold text-[#e5e7e3] flex items-center gap-2">
                          <span>{c.title}</span>
                          {isActive && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#7cdda6]/20 text-[#7cdda6] font-bold">
                              Selected
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[#8a8f8a] mt-0.5">{c.targetTopic}</div>
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${cBloom.bg} ${cBloom.color}`}
                        >
                          {cBloom.label}
                        </span>
                      </td>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2.5">
                          <div className="flex-1 h-2 bg-[#2a2b2d] rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${solvabilityBarColor(c.aiSolvability.score)}`}
                              style={{ width: `${c.aiSolvability.score}%` }}
                            />
                          </div>
                          <span className={`font-mono font-bold text-[12px] w-10 text-right ${solvabilityColor(c.aiSolvability.score)}`}>
                            {c.aiSolvability.score}%
                          </span>
                        </div>
                      </td>
                      <td className="py-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                            isMastered
                              ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                              : 'bg-slate-800/70 border-white/[.08] text-[#9ea39e]'
                          }`}
                        >
                          {isMastered ? 'Mastered' : 'Pending'}
                        </span>
                      </td>
                    </tr>
                  );
                })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
