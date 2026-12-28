'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Brain,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Code2,
  Trophy,
  Cpu,
  Keyboard,
  ClipboardPaste,
  AlertTriangle,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { AssessmentChallenge, TelemetryMetric } from '@/lib/types';

export type ViewMode = 'student' | 'visualizer' | 'educator';

interface NavbarProps {
  challenges: AssessmentChallenge[];
  currentChallengeId: string;
  onSelectChallenge: (id: string) => void;
  authenticityScore: number;
  telemetry?: TelemetryMetric | null;
  mode: ViewMode;
  onModeChange: (mode: ViewMode) => void;
  masteredCount?: number;
  masteredIds?: string[];
  totalLabs?: number;
}

export function Navbar({
  challenges,
  currentChallengeId,
  onSelectChallenge,
  authenticityScore,
  telemetry = null,
  mode,
  onModeChange,
  masteredCount = 0,
  masteredIds = [],
  totalLabs = challenges.length,
}: NavbarProps) {
  const currentIdx = Math.max(0, challenges.findIndex((c) => c.id === currentChallengeId));
  const hasPrev = currentIdx > 0;
  const hasNext = currentIdx < challenges.length - 1;
  const [showTelemetry, setShowTelemetry] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showTelemetry) return;
    const handleOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setShowTelemetry(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [showTelemetry]);

  const pastePct = Math.round((telemetry?.pasteRatio ?? 0) * 100);

  return (
    <header className="border-b border-white/[.07] bg-[#151618]/90 backdrop-blur-xl sticky top-0 z-40 px-5 py-2.5">
      <div className="max-w-[1740px] mx-auto space-y-2.5">
        {/* Top Row: Full Brand Heading & Subtitle */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <h1 className="font-bold text-[15px] sm:text-[16px] tracking-tight text-[#f3f3ef] leading-snug">
              Mistake-to-Mastery: AI-Resilient Coding Assessment Platform with Automated Formative Feedback<span className="text-[#7cdda6]">.</span>
            </h1>
            <p className="text-[11px] text-[#929691]">Grounded in Bloom&rsquo;s Taxonomy &amp; AI-Resilient Assessment Design</p>
          </div>
        </div>

        {/* Bottom Row: Lab Selector, View Mode Toggle, Mastery & Integrity */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-white/[.05]">

        {/* Challenge Selector with Prev / Next Navigation */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={!hasPrev}
            onClick={() => hasPrev && onSelectChallenge(challenges[currentIdx - 1].id)}
            className="p-2 rounded-xl bg-[#202123] hover:bg-[#2a2c30] disabled:opacity-35 disabled:cursor-not-allowed border border-white/[.08] text-[#c5c9c4] transition"
            title="Previous lab"
            aria-label="Previous lab"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#202123] border border-white/[.08] text-[#9ea39e] shrink-0">
            <BookOpen className="h-4 w-4 text-[#7cd9a7] shrink-0" />
            <span className="hidden 2xl:block text-[10px] font-semibold uppercase tracking-wider whitespace-nowrap">Lab Question</span>
            <select 
              value={currentChallengeId} 
              onChange={(e) => onSelectChallenge(e.target.value)} 
              className="max-w-[210px] xl:max-w-[270px] bg-transparent text-[#e5e7e3] text-xs font-medium outline-none cursor-pointer truncate"
            >
              {[
                { label: 'Arrays, Strings & Basics', ids: ['find_max', 'count_vowels', 'even_sum', 'reverse_list', 'sum_digits', 'binary_search'] },
                { label: 'Stack (LIFO)', match: (c: AssessmentChallenge) => c.dataStructure === 'stack' },
                { label: 'Queue (FIFO)', match: (c: AssessmentChallenge) => c.dataStructure === 'queue' },
                { label: 'Linked List', match: (c: AssessmentChallenge) => c.dataStructure === 'linked_list' },
                { label: 'Hash Table', match: (c: AssessmentChallenge) => c.dataStructure === 'hash_table' },
                { label: '2D Matrix', match: (c: AssessmentChallenge) => c.dataStructure === 'matrix' },
                { label: 'Binary Search Tree', match: (c: AssessmentChallenge) => c.dataStructure === 'bst' },
              ].map((group) => {
                const items = challenges.filter((c) =>
                  group.ids ? group.ids.includes(c.id) : group.match!(c)
                );
                if (items.length === 0) return null;
                return (
                  <optgroup key={group.label} label={group.label} className="bg-[#151618] text-[#7cdda6] font-bold">
                    {items.map((c) => (
                      <option key={c.id} value={c.id} className="bg-[#1b1c1e] text-slate-100 font-normal">
                        {masteredIds.includes(c.id) ? `✓ ${c.title}` : c.title}
                      </option>
                    ))}
                  </optgroup>
                );
              })}
            </select>
            <ChevronDown className="h-3.5 w-3.5" />
          </label>
          <button
            type="button"
            disabled={!hasNext}
            onClick={() => hasNext && onSelectChallenge(challenges[currentIdx + 1].id)}
            className="p-2 rounded-xl bg-[#202123] hover:bg-[#2a2c30] disabled:opacity-35 disabled:cursor-not-allowed border border-white/[.08] text-[#c5c9c4] transition"
            title="Next lab"
            aria-label="Next lab"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* View Mode Toggle */}
        <div className="flex items-center bg-[#202123] p-0.5 rounded-xl border border-white/[.08] gap-0.5 shrink-0 whitespace-nowrap">
          <button
            onClick={() => onModeChange('student')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
              mode === 'student'
                ? 'bg-[#7cdda6]/15 text-[#7cdda6] border border-[#7cdda6]/30 shadow-sm'
                : 'text-[#6b706a] hover:text-[#9ea39e]'
            }`}
            title="Student Studio — work on coding challenges"
          >
            <Code2 size={12} />
            Student Studio
          </button>
          <button
            onClick={() => onModeChange('visualizer')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
              mode === 'visualizer'
                ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shadow-sm'
                : 'text-[#6b706a] hover:text-[#9ea39e]'
            }`}
            title="Memory Frame Visualizer — step-by-step array & pointer trace"
          >
            <Cpu size={12} />
            Memory Visualizer
          </button>
          <button
            onClick={() => onModeChange('educator')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
              mode === 'educator'
                ? 'bg-violet-500/15 text-violet-300 border border-violet-500/30 shadow-sm'
                : 'text-[#6b706a] hover:text-[#9ea39e]'
            }`}
            title="Educator Design View — Bloom's, AI-solvability, rubric"
          >
            <GraduationCap size={12} />
            Educator View
          </button>
        </div>

        {/* Live Integrity & Mastery Status */}
        <div className="flex items-center gap-2 shrink-0 whitespace-nowrap">
          <div
            className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#202123] border border-white/[.08] text-xs"
            title="Labs mastered via passing tests and Socratic defense"
          >
            <Trophy className="h-3.5 w-3.5 text-amber-400" />
            <span className="font-semibold text-[#e5e7e3]">{masteredCount}/{totalLabs}</span>
            <span className="text-[#929691] text-[11px]">Mastered</span>
          </div>
          <div className="relative" ref={popoverRef}>
            <button
              type="button"
              onClick={() => setShowTelemetry((prev) => !prev)}
              className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-[#202123] hover:bg-[#27292c] border border-white/[.08] text-xs transition cursor-pointer"
              title="Inspect live keystroke and paste telemetry"
            >
              <span className="relative flex h-2 w-2">
                <span
                  className={`absolute inline-flex h-full w-full rounded-full opacity-50 animate-ping ${
                    telemetry?.burstAnomalyDetected ? 'bg-rose-400' : 'bg-[#72daa4]'
                  }`}
                />
                <span
                  className={`relative inline-flex h-2 w-2 rounded-full ${
                    telemetry?.burstAnomalyDetected ? 'bg-rose-400' : 'bg-[#72daa4]'
                  }`}
                />
              </span>
              <Brain className="h-3.5 w-3.5 text-[#9baba0]" />
              <span className="text-[#b3b7b2]">Integrity</span>
              <span
                className={`font-semibold ${
                  authenticityScore >= 80
                    ? 'text-[#82dfad]'
                    : authenticityScore >= 60
                    ? 'text-amber-400'
                    : 'text-rose-400'
                }`}
              >
                {authenticityScore}%
              </span>
            </button>

            {showTelemetry && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-[#1a1b1e] border border-white/[.1] shadow-2xl p-4 z-50 space-y-3 whitespace-normal text-xs">
                <div className="flex items-center justify-between border-b border-white/[.07] pb-2">
                  <span className="font-bold text-[#f3f3ef] text-[12px]">Live Editing Telemetry</span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      telemetry?.burstAnomalyDetected
                        ? 'bg-rose-500/15 border-rose-500/35 text-rose-300'
                        : 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                    }`}
                  >
                    {telemetry?.burstAnomalyDetected ? (
                      <>
                        <AlertTriangle className="h-3 w-3" />
                        <span>Burst Flagged</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-3 w-3" />
                        <span>Organic</span>
                      </>
                    )}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-lg bg-[#202124] border border-white/[.06] p-2.5">
                    <div className="flex items-center gap-1.5 text-[10px] text-[#929691]">
                      <Keyboard className="h-3 w-3 text-[#7cdda6]" />
                      <span>Keystrokes</span>
                    </div>
                    <div className="font-mono font-bold text-sm text-[#f3f3ef] mt-0.5">
                      {telemetry?.totalKeystrokes ?? 0}
                    </div>
                    <div className="text-[10px] text-[#6b706a]">
                      {telemetry?.backspaceCount ?? 0} backspaces
                    </div>
                  </div>

                  <div className="rounded-lg bg-[#202124] border border-white/[.06] p-2.5">
                    <div className="flex items-center gap-1.5 text-[10px] text-[#929691]">
                      <ClipboardPaste className="h-3 w-3 text-amber-400" />
                      <span>Paste Events</span>
                    </div>
                    <div className="font-mono font-bold text-sm text-[#f3f3ef] mt-0.5">
                      {telemetry?.pasteEvents ?? 0}
                    </div>
                    <div className="text-[10px] text-[#6b706a]">
                      {telemetry?.pastedCharCount ?? 0} chars pasted
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#9ea39e]">Paste Ratio</span>
                    <span
                      className={`font-mono font-bold ${
                        pastePct > 65
                          ? 'text-rose-400'
                          : pastePct > 35
                          ? 'text-amber-400'
                          : 'text-[#82dfad]'
                      }`}
                    >
                      {pastePct}%
                    </span>
                  </div>
                  <div className="h-2 bg-[#2a2b2e] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        pastePct > 65
                          ? 'bg-rose-500'
                          : pastePct > 35
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                      }`}
                      style={{ width: `${pastePct}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/[.07] text-[11px] text-[#929691]">
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-3 w-3 text-cyan-400" />
                    <span>Active Typing</span>
                  </span>
                  <span className="font-mono font-semibold text-[#e5e7e3]">
                    {telemetry?.activeTypingTimeSeconds ?? 0}s
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
        </div>
      </div>
    </header>
  );
}
