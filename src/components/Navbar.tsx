'use client';

import React from 'react';
import { Brain, BookOpen, ChevronDown, GraduationCap, Code2, Trophy, Cpu } from 'lucide-react';
import { AssessmentChallenge } from '@/lib/types';

export type ViewMode = 'student' | 'visualizer' | 'educator';

interface NavbarProps {
  challenges: AssessmentChallenge[];
  currentChallengeId: string;
  onSelectChallenge: (id: string) => void;
  authenticityScore: number;
  mode: ViewMode;
  onModeChange: (mode: ViewMode) => void;
  masteredCount?: number;
  totalLabs?: number;
}

export function Navbar({
  challenges,
  currentChallengeId,
  onSelectChallenge,
  authenticityScore,
  mode,
  onModeChange,
  masteredCount = 0,
  totalLabs = challenges.length,
}: NavbarProps) {
  const current = challenges.find((c) => c.id === currentChallengeId);

  return (
    <header className="border-b border-white/[.07] bg-[#151618]/90 backdrop-blur-xl sticky top-0 z-40 px-5 py-3">
      <div className="max-w-[1740px] mx-auto flex flex-wrap xl:flex-nowrap items-center justify-between gap-3">
        {/* Brand */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <span className="font-bold text-[15px] tracking-tight text-[#f3f3ef] truncate">AI Resilient Assessment and Intelligent Feedback System<span className="text-[#7cdda6]">.</span></span>
            </div>
            <p className="text-[11px] text-[#929691] truncate">Grounded in Bloom's Taxonomy & AI-Resilient Assessment Design</p>
          </div>
        </div>

        {/* Challenge Selector */}
        <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#202123] border border-white/[.08] text-[#9ea39e] shrink-0">
          <BookOpen className="h-4 w-4 text-[#7cd9a7] shrink-0" />
          <span className="hidden 2xl:block text-[10px] font-semibold uppercase tracking-wider whitespace-nowrap">Lab Question</span>
          <select 
            value={currentChallengeId} 
            onChange={(e) => onSelectChallenge(e.target.value)} 
            className="max-w-[220px] xl:max-w-[260px] bg-transparent text-[#e5e7e3] text-xs font-medium outline-none cursor-pointer truncate"
          >
            {challenges.map((c) => (
              <option key={c.id} value={c.id} className="bg-[#1b1c1e] text-slate-100">
                {c.title}
              </option>
            ))}
          </select>
          <ChevronDown className="h-3.5 w-3.5" />
        </label>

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
          <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-[#202123] border border-white/[.08] text-xs">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-[#72daa4] opacity-50 animate-ping"/>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#72daa4]"/>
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
          </div>
        </div>
      </div>
    </header>
  );
}
