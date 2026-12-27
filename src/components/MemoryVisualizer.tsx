'use client';

import React, { useEffect, useState } from 'react';
import { VIZ_DATA, VizVar } from '@/lib/visualizer-data';
import {
  AlertTriangle,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Code2,
  Cpu,
  Layers,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';

interface MemoryVisualizerProps {
  challengeId: string;
  initialStep?: number;
  initialIsBuggy?: boolean;
  onBackToStudio?: () => void;
}

const VAR_STYLES: Record<VizVar['color'], { card: string; label: string; val: string }> = {
  rose: {
    card: 'bg-rose-500/10 border-rose-500/35',
    label: 'text-rose-300',
    val: 'bg-rose-500/20 text-rose-200 border border-rose-500/40',
  },
  cyan: {
    card: 'bg-cyan-500/10 border-cyan-500/30',
    label: 'text-cyan-300',
    val: 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/40',
  },
  blue: {
    card: 'bg-blue-500/10 border-blue-500/30',
    label: 'text-blue-300',
    val: 'bg-blue-500/20 text-blue-200 border border-blue-500/40',
  },
  emerald: {
    card: 'bg-emerald-500/10 border-emerald-500/30',
    label: 'text-emerald-300',
    val: 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/40',
  },
  amber: {
    card: 'bg-amber-500/10 border-amber-500/30',
    label: 'text-amber-300',
    val: 'bg-amber-500/20 text-amber-200 border border-amber-500/40',
  },
  purple: {
    card: 'bg-purple-500/10 border-purple-500/30',
    label: 'text-purple-300',
    val: 'bg-purple-500/20 text-purple-200 border border-purple-500/40',
  },
};

export function MemoryVisualizer({
  challengeId,
  initialStep = 0,
  initialIsBuggy = true,
  onBackToStudio,
}: MemoryVisualizerProps) {
  const challengeDef = VIZ_DATA[challengeId] || VIZ_DATA.find_max;
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [isBuggy, setIsBuggy] = useState(initialIsBuggy);
  const [stepIdx, setStepIdx] = useState(initialStep);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<0.5 | 1 | 2>(1);

  const speedDelayMs = speed === 0.5 ? 2000 : speed === 2 ? 550 : 1100;

  // Reset when challenge changes
  useEffect(() => {
    setScenarioIdx(0);
    setIsBuggy(initialIsBuggy);
    setStepIdx(initialStep);
    setIsPlaying(false);
  }, [challengeId, initialStep, initialIsBuggy]);

  const trace = challengeDef.generateTrace(scenarioIdx, isBuggy);
  const totalSteps = trace.steps.length;
  const flawCount = trace.steps.filter((s) => s.invariantType === 'violated').length;
  const infoCount = trace.steps.filter((s) => s.invariantType === 'info').length;
  const okCount = trace.steps.filter((s) => s.invariantType === 'ok').length;
  const safeStepIdx = Math.min(Math.max(0, stepIdx), totalSteps - 1);
  const currentStep = trace.steps[safeStepIdx] || trace.steps[0];
  const arrToRender = currentStep.currentArr || trace.arr;

  const stepBy = (delta: number) => {
    setIsPlaying(false);
    setStepIdx((prev) => Math.min(totalSteps - 1, Math.max(0, prev + delta)));
  };

  useEffect(() => {
    if (!isPlaying) return;
    if (safeStepIdx >= totalSteps - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIdx((prev) => Math.min(totalSteps - 1, prev + 1));
    }, speedDelayMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, safeStepIdx, totalSteps, speedDelayMs]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') stepBy(1);
      else if (e.key === 'ArrowLeft') stepBy(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [totalSteps]);

  const badgeClass =
    currentStep.invariantType === 'violated'
      ? 'bg-rose-500/25 text-rose-200 border-rose-500/60 animate-pulse'
      : currentStep.invariantType === 'info'
      ? 'bg-cyan-500/25 text-cyan-200 border-cyan-400/50'
      : 'bg-emerald-500/25 text-emerald-200 border-emerald-400/50';

  return (
    <div className="w-full max-w-[1740px] mx-auto px-4 py-6 space-y-5">
      {/* Header Banner */}
      <div className="flex items-center gap-3 px-5 py-4 rounded-2xl bg-[#202123] border border-white/[.07]">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-400">
          <Cpu size={22} />
        </div>
        <div>
          <div className="text-[11px] font-semibold text-cyan-400 uppercase tracking-widest">
            Interactive Memory Frame Visualizer
          </div>
          <h2 className="text-[15px] font-bold text-[#f3f3ef] leading-tight mt-0.5 font-mono">
            {challengeDef.fnName}
          </h2>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <div className="hidden md:block text-[11px] text-[#929691]">
            Use <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-200">←</kbd>{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-200">→</kbd> keys to step
          </div>
          {onBackToStudio && (
            <button
              type="button"
              onClick={onBackToStudio}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2a2c30] hover:bg-[#34373c] text-slate-200 border border-white/[.08] text-xs font-semibold transition"
            >
              <ArrowLeft size={14} />
              <span>Back to Studio</span>
            </button>
          )}
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex items-center justify-between flex-wrap gap-3 p-3.5 rounded-2xl bg-[#1a1b1d] border border-white/[.07]">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 text-xs text-slate-300">
            <Layers size={15} className="text-[#7cdda6]" />
            <span className="font-semibold text-white">Scenario:</span>
          </div>
          <select
            value={scenarioIdx}
            onChange={(e) => {
              setScenarioIdx(Number(e.target.value) || 0);
              setStepIdx(0);
            }}
            className="bg-[#202123] text-slate-100 font-medium text-xs px-3 py-1.5 rounded-lg border border-white/[.08] focus:outline-none cursor-pointer"
          >
            {challengeDef.scenarios.map((sc, idx) => (
              <option key={idx} value={idx} className="bg-[#1b1c1e] text-slate-100">
                {sc.name}
              </option>
            ))}
          </select>

          <div className="flex items-center bg-[#151618] p-0.5 rounded-lg border border-white/[.08] text-xs gap-0.5">
            <button
              type="button"
              onClick={() => {
                setIsBuggy(true);
                setStepIdx(0);
              }}
              className={`px-3 py-1 rounded-md text-xs font-bold transition ${
                isBuggy
                  ? 'bg-rose-500/25 text-rose-200 border border-rose-500/50 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Buggy Trace
            </button>
            <button
              type="button"
              onClick={() => {
                setIsBuggy(false);
                setStepIdx(0);
              }}
              className={`px-3 py-1 rounded-md text-xs font-bold transition ${
                !isBuggy
                  ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-500/50 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Correct Trace
            </button>
          </div>
        </div>

        {/* Step Controls */}
        <div className="flex items-center gap-2.5">
          <div className="text-xs text-slate-200 font-mono flex items-center gap-1.5 bg-[#151618] px-3 py-1.5 rounded-lg border border-white/[.08]">
            <span className="text-slate-400">Step</span>
            <strong className="text-[#7cdda6] text-sm font-bold">{safeStepIdx + 1}</strong>
            <span className="text-slate-500">of</span>
            <span className="text-white font-bold">{totalSteps}</span>
          </div>

          <div className="flex items-center gap-1 bg-[#151618] p-1 rounded-lg border border-white/[.08]">
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setIsBuggy(true);
                setStepIdx(challengeDef.flawStepIdx ?? 0);
              }}
              className="flex items-center gap-1 px-2.5 py-1.5 text-rose-300 hover:text-rose-200 hover:bg-rose-500/15 rounded-md transition text-xs font-semibold"
              title="Switch to Buggy Trace and jump directly to the step where the flaw occurs"
            >
              <AlertTriangle size={13} />
              <span>Jump to Flaw</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (safeStepIdx >= totalSteps - 1) setStepIdx(0);
                setIsPlaying((prev) => !prev);
              }}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-md transition text-xs font-semibold ${
                isPlaying
                  ? 'bg-amber-500/20 text-amber-200 border border-amber-500/40'
                  : 'text-cyan-300 hover:text-cyan-200 hover:bg-cyan-500/15'
              }`}
              title="Auto-step through the execution trace"
            >
              {isPlaying ? <Pause size={13} /> : <Play size={13} />}
              <span>{isPlaying ? 'Pause' : 'Auto-Play'}</span>
            </button>
            <div className="flex items-center bg-[#0f1013] rounded-md border border-white/[.06] p-0.5 text-[10px] font-mono">
              {([0.5, 1, 2] as const).map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setSpeed(sp)}
                  className={`px-1.5 py-0.5 rounded transition ${
                    speed === sp
                      ? 'bg-cyan-500/25 text-cyan-200 font-bold'
                      : 'text-slate-500 hover:text-slate-200'
                  }`}
                  title={`Playback speed: ${sp}x`}
                >
                  {sp}x
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx(0);
              }}
              className="flex items-center gap-1 px-2.5 py-1.5 text-slate-300 hover:text-white hover:bg-[#25282f] rounded-md transition text-xs font-semibold"
            >
              <RotateCcw size={13} />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={() => stepBy(-1)}
              disabled={safeStepIdx === 0}
              className="flex items-center gap-1 px-3 py-1.5 text-slate-200 hover:text-white hover:bg-[#25282f] disabled:opacity-40 rounded-md transition text-xs font-semibold"
            >
              <ChevronLeft size={14} />
              <span>Previous</span>
            </button>
            <button
              type="button"
              onClick={() => stepBy(1)}
              disabled={safeStepIdx >= totalSteps - 1}
              className="flex items-center gap-1 px-3.5 py-1.5 bg-[#65c994] hover:bg-[#82deae] disabled:opacity-40 text-[#132319] rounded-md transition text-xs font-bold"
            >
              <span>Next</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Array Visualizer Panel */}
      <div className="p-5 rounded-2xl bg-[#1a1b1d] border border-white/[.07] space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-2 border-b border-white/[.06] pb-3">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-md bg-cyan-500/15 text-cyan-300 text-[11px] font-mono font-bold border border-cyan-500/30">
              ARRAY VISUALIZER
            </span>
            <span className="text-sm font-bold text-white font-mono">{challengeDef.fnName}</span>
          </div>
          <span className={`px-3 py-0.5 rounded-full text-xs font-bold border ${badgeClass}`}>
            {currentStep.invariantBadge}
          </span>
        </div>

        {/* Interactive Invariant Step Timeline */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5">
            {trace.steps.map((st, idx) => {
              const isCurrent = idx === safeStepIdx;
              const segColor =
                st.invariantType === 'violated'
                  ? 'bg-rose-500'
                  : st.invariantType === 'ok'
                  ? 'bg-emerald-500'
                  : 'bg-cyan-500';
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx(idx);
                  }}
                  title={`Step ${idx + 1}: ${st.invariantBadge}`}
                  className={`flex-1 h-2 rounded-full transition-all cursor-pointer ${segColor} ${
                    isCurrent
                      ? 'opacity-100 ring-2 ring-white/80 scale-y-125'
                      : idx < safeStepIdx
                      ? 'opacity-65 hover:opacity-90'
                      : 'opacity-25 hover:opacity-55'
                  }`}
                />
              );
            })}
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-500">
            <span>Timeline: click any segment to inspect that step</span>
            <div className="flex items-center gap-2.5">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-500 inline-block" />Flaw ({flawCount})</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-cyan-500 inline-block" />Step ({infoCount})</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />Valid ({okCount})</span>
            </div>
          </div>
        </div>

        {/* Consecutive Array Boxes with Pointers Above & Indices Below */}
        <div className="py-3 overflow-x-auto flex justify-center">
          <div className="inline-flex flex-col items-center space-y-1">
            {/* Pointers Row */}
            <div className="flex items-end justify-center">
              {arrToRender.map((_, i) => {
                const pointers: React.ReactNode[] = [];
                if (currentStep.activeIdx === i) {
                  pointers.push(
                    <div key="i" className="flex flex-col items-center">
                      <span className="px-2 py-0.5 rounded text-[11px] font-black bg-cyan-400 text-black shadow">i</span>
                      <span className="text-cyan-400 font-extrabold text-xs leading-none">▼</span>
                    </div>
                  );
                }
                if (currentStep.currentMaxIdx === i) {
                  pointers.push(
                    <div key="max" className="flex flex-col items-center">
                      <span className="px-2 py-0.5 rounded text-[11px] font-black bg-amber-400 text-black shadow">max</span>
                      <span className="text-amber-400 font-extrabold text-xs leading-none">▼</span>
                    </div>
                  );
                }
                if (currentStep.activeLow === i) {
                  pointers.push(
                    <div key="left" className="flex flex-col items-center">
                      <span className="px-2 py-0.5 rounded text-[11px] font-black bg-cyan-400 text-black shadow">left</span>
                      <span className="text-cyan-400 font-extrabold text-xs leading-none">▼</span>
                    </div>
                  );
                }
                if (currentStep.activeMid === i) {
                  pointers.push(
                    <div key="mid" className="flex flex-col items-center">
                      <span className="px-2 py-0.5 rounded text-[11px] font-black bg-purple-400 text-black shadow">mid</span>
                      <span className="text-purple-400 font-extrabold text-xs leading-none">▼</span>
                    </div>
                  );
                }
                if (currentStep.activeHigh === i) {
                  pointers.push(
                    <div key="right" className="flex flex-col items-center">
                      <span className="px-2 py-0.5 rounded text-[11px] font-black bg-violet-400 text-black shadow">right</span>
                      <span className="text-violet-400 font-extrabold text-xs leading-none">▼</span>
                    </div>
                  );
                }
                return (
                  <div key={i} className="w-20 sm:w-24 flex items-end justify-center gap-1 min-h-[2.4rem] pb-0.5">
                    {pointers}
                  </div>
                );
              })}
            </div>

            {/* Consecutive Boxes */}
            <div className="inline-flex rounded-xl overflow-hidden border-2 border-slate-600 bg-[#15171c] shadow-2xl">
              {arrToRender.map((val, i) => {
                const isActive = currentStep.activeIdx === i;
                const isMax = currentStep.currentMaxIdx === i;
                const isMid = currentStep.activeMid === i;

                let cellBg = 'bg-[#1c1f26] text-white';
                if (isActive && isMax) {
                  cellBg = 'bg-gradient-to-br from-[#0c4a6e] to-[#78350f] text-white ring-2 ring-inset ring-cyan-300';
                } else if (isActive) {
                  cellBg = 'bg-[#0c4a6e] text-cyan-100 ring-2 ring-inset ring-cyan-400';
                } else if (isMax) {
                  cellBg = 'bg-[#78350f] text-amber-100 ring-2 ring-inset ring-amber-400';
                } else if (isMid) {
                  cellBg = 'bg-[#4c1d95] text-purple-100 ring-2 ring-inset ring-purple-400';
                }

                return (
                  <div
                    key={i}
                    className={`w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center border-r-2 last:border-r-0 border-slate-600 transition-all duration-200 ${cellBg}`}
                  >
                    <span className="text-2xl sm:text-3xl font-extrabold font-mono tracking-tight">{String(val)}</span>
                  </div>
                );
              })}
            </div>

            {/* Indices Row */}
            <div className="flex items-center justify-center pt-1">
              {arrToRender.map((_, i) => {
                const isHighlighted =
                  currentStep.activeIdx === i || currentStep.currentMaxIdx === i || currentStep.activeMid === i;
                return (
                  <div key={i} className="w-20 sm:w-24 text-center">
                    <span
                      className={`text-xs sm:text-sm font-bold font-mono ${
                        isHighlighted ? 'text-cyan-300' : 'text-slate-400'
                      }`}
                    >
                      [{i}]
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Code Line + Plain English Explanation */}
        <div className="p-4 rounded-xl bg-[#151618] border border-white/[.07] space-y-2">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-mono text-cyan-300 font-semibold">
            <Code2 size={15} className="text-cyan-400 shrink-0" />
            <span>{currentStep.codeLine}</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{currentStep.explanation}</p>
        </div>

        {/* Live Variables Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {currentStep.vars.map((v, i) => {
            const style = VAR_STYLES[v.color] || VAR_STYLES.cyan;
            return (
              <div
                key={i}
                className={`p-3 rounded-xl border flex flex-col justify-between space-y-1.5 ${style.card}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-xs font-semibold ${style.label}`}>{v.label}</span>
                  <span className={`px-2 py-0.5 rounded text-xs font-mono font-bold ${style.val}`}>
                    {String(v.val)}
                  </span>
                </div>
                <div className="text-[11px] text-slate-300 leading-tight">{v.role}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
