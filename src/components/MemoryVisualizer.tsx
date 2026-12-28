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

      {/* Main Memory Frame Visualizer Panel */}
      <div className="p-5 rounded-2xl bg-[#1a1b1d] border border-white/[.07] space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-2 border-b border-white/[.06] pb-3">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-md bg-cyan-500/15 text-cyan-300 text-[11px] font-mono font-bold border border-cyan-500/30">
              {challengeDef.layout === 'stack'
                ? 'STACK VISUALIZER'
                : challengeDef.layout === 'circular_queue'
                ? 'CIRCULAR QUEUE VISUALIZER'
                : challengeDef.layout === 'linked_list'
                ? 'LINKED LIST VISUALIZER'
                : challengeDef.layout === 'stack_compare'
                ? 'STACK VS ARRAY VISUALIZER'
                : challengeDef.layout === 'hash_table'
                ? 'HASH TABLE VISUALIZER'
                : challengeDef.layout === 'matrix'
                ? '2D MATRIX VISUALIZER'
                : challengeDef.layout === 'bst'
                ? 'BINARY SEARCH TREE VISUALIZER'
                : 'ARRAY VISUALIZER'}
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

        {/* Data Structure Specific Visual Stage */}
        {challengeDef.layout === 'stack' ? (
          <div className="py-3 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            {/* Operations Stream */}
            <div className="flex flex-col items-center space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Operations Input (<code className="text-cyan-300">ops[]</code>: ≥0 Push, -1 Pop)
              </span>
              <div className="inline-flex rounded-xl overflow-hidden border border-slate-600 bg-[#15171c]">
                {arrToRender.map((op, i) => {
                  const isCurrOp = currentStep.activeIdx === i;
                  return (
                    <div
                      key={i}
                      className={`px-3.5 py-2.5 border-r last:border-r-0 border-slate-700 text-center font-mono text-xs font-bold transition-all ${
                        isCurrOp ? 'bg-cyan-500/25 text-cyan-200 ring-2 ring-inset ring-cyan-400' : 'text-slate-300'
                      }`}
                    >
                      <div>{String(op) === '-1' ? 'POP' : `${op}`}</div>
                      <div className="text-[10px] text-slate-500">[{i}]</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Vertical LIFO Stack Frame */}
            <div className="flex flex-col items-center space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                LIFO Stack Memory (<code className="text-emerald-300">stack[]</code>)
              </span>
              <div className="flex flex-col-reverse gap-1.5 p-3 rounded-xl border-2 border-t-0 border-slate-500 bg-[#121418] min-w-[240px]">
                {(currentStep.stackArr || ['_', '_', '_', '_']).map((val, idx) => {
                  const isTop = currentStep.stackTop === idx;
                  const isEmptySlot = val === '_' || val === '0';
                  return (
                    <div
                      key={idx}
                      className={`flex items-center justify-between px-4 py-2 rounded-lg border font-mono text-sm font-bold transition-all ${
                        isTop && currentStep.invariantType === 'violated'
                          ? 'bg-rose-950/60 border-rose-500 text-rose-200 ring-2 ring-rose-500'
                          : isTop
                          ? 'bg-emerald-950/60 border-emerald-400 text-emerald-100 ring-2 ring-emerald-400'
                          : 'bg-[#1c1f26] border-slate-700 text-slate-200'
                      }`}
                    >
                      <span className="text-xs text-slate-400">[{idx}]</span>
                      <span className={`text-base ${isEmptySlot ? 'text-slate-600' : 'text-white'}`}>{String(val)}</span>
                      <span className="w-16 text-right text-[10px]">
                        {isTop ? (
                          <span className="px-1.5 py-0.5 rounded bg-amber-400 text-black font-black">◄ TOP</span>
                        ) : null}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="text-xs font-mono text-slate-300">
                top = <strong className={currentStep.stackTop !== undefined && currentStep.stackTop < 0 ? 'text-amber-300' : 'text-cyan-300'}>{currentStep.stackTop ?? -1}</strong>
                {currentStep.stackTop === -1 && <span className="ml-2 text-emerald-400">(EMPTY SENTINEL)</span>}
                {currentStep.stackTop !== undefined && currentStep.stackTop < -1 && <span className="ml-2 text-rose-400 font-bold">(UNDERFLOW!)</span>}
              </div>
            </div>
          </div>
        ) : challengeDef.layout === 'circular_queue' ? (
          <div className="py-3 space-y-5 flex flex-col items-center">
            {/* Operations Strip */}
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              <span className="text-[11px] font-bold text-slate-400 mr-1">ops[]:</span>
              {arrToRender.map((op, i) => (
                <span
                  key={i}
                  className={`px-2 py-1 rounded-md font-mono text-xs font-bold border ${
                    currentStep.activeIdx === i
                      ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200 ring-1 ring-cyan-400'
                      : 'bg-[#15171c] border-slate-700 text-slate-400'
                  }`}
                >
                  {String(op) === '-1' ? 'DEQ' : op}
                </span>
              ))}
            </div>

            {/* 4-Slot Ring Buffer */}
            <div className="flex flex-col items-center space-y-1.5">
              <div className="flex items-end justify-center">
                {(currentStep.queueArr || ['_', '_', '_', '_']).map((_, i) => {
                  const badges: React.ReactNode[] = [];
                  if (currentStep.queueFront === i) {
                    badges.push(
                      <div key="f" className="flex flex-col items-center">
                        <span className="px-2 py-0.5 rounded text-[10px] font-black bg-cyan-400 text-black">front</span>
                        <span className="text-cyan-400 font-extrabold text-xs leading-none">▼</span>
                      </div>
                    );
                  }
                  if (currentStep.queueRear === i) {
                    badges.push(
                      <div key="r" className="flex flex-col items-center">
                        <span className="px-2 py-0.5 rounded text-[10px] font-black bg-amber-400 text-black">rear</span>
                        <span className="text-amber-400 font-extrabold text-xs leading-none">▼</span>
                      </div>
                    );
                  }
                  return (
                    <div key={i} className="w-24 flex items-end justify-center gap-1 min-h-[2.2rem]">
                      {badges}
                    </div>
                  );
                })}
              </div>

              <div className="inline-flex rounded-xl overflow-hidden border-2 border-slate-600 bg-[#15171c] shadow-2xl">
                {(currentStep.queueArr || ['_', '_', '_', '_']).map((val, i) => {
                  const isF = currentStep.queueFront === i;
                  const isR = currentStep.queueRear === i;
                  return (
                    <div
                      key={i}
                      className={`w-24 h-20 flex flex-col items-center justify-center border-r-2 last:border-r-0 border-slate-600 transition-all ${
                        isF && isR
                          ? 'bg-gradient-to-br from-[#0c4a6e] to-[#78350f] text-white'
                          : isF
                          ? 'bg-[#0c4a6e] text-cyan-100'
                          : isR
                          ? 'bg-[#78350f]/70 text-amber-100'
                          : 'bg-[#1c1f26] text-slate-200'
                      }`}
                    >
                      <span className="text-2xl font-extrabold font-mono">{String(val)}</span>
                      <span className="text-[10px] font-mono text-slate-400 mt-0.5">[{i}]</span>
                    </div>
                  );
                })}
              </div>

              <div className="text-xs font-mono text-slate-400 flex items-center gap-3 pt-1">
                <span>Wrap rule: <code className="text-emerald-300">(idx + 1) % 4</code></span>
                <span>•</span>
                <span>Active Count: <strong className="text-cyan-300">{currentStep.queueCount ?? 0} / 4</strong></span>
                {currentStep.queueRear !== undefined && currentStep.queueRear >= 4 && (
                  <span className="text-rose-400 font-bold">• rear = {currentStep.queueRear} (OUT OF RING!)</span>
                )}
              </div>
            </div>
          </div>
        ) : challengeDef.layout === 'linked_list' ? (
          <div className="py-4 overflow-x-auto flex flex-col items-center justify-center space-y-3">
            {!currentStep.listNodes || currentStep.listNodes.length === 0 ? (
              <div className="px-6 py-4 rounded-xl border-2 border-dashed border-rose-500/50 bg-rose-950/20 font-mono text-sm text-rose-200">
                head = <strong>NULL</strong> (Empty List — 0 Nodes)
              </div>
            ) : (
              <div className="inline-flex items-center gap-2 flex-wrap justify-center">
                {currentStep.listNodes.map((node, i) => {
                  const isCurr = currentStep.currNodeIdx === i;
                  const isSkipped = Boolean(node.skipped);
                  return (
                    <React.Fragment key={i}>
                      <div className="flex flex-col items-center space-y-1">
                        <div className="min-h-[2rem] flex items-end gap-1">
                          {i === 0 && (
                            <span className="px-2 py-0.5 rounded text-[10px] font-black bg-emerald-400 text-black">head</span>
                          )}
                          {isCurr && (
                            <span className={`px-2 py-0.5 rounded text-[10px] font-black ${isSkipped ? 'bg-rose-500 text-white animate-pulse' : 'bg-cyan-400 text-black'}`}>
                              curr ▼
                            </span>
                          )}
                        </div>
                        <div
                          className={`flex rounded-xl overflow-hidden border-2 font-mono shadow-xl transition-all ${
                            isSkipped
                              ? 'border-rose-500 ring-2 ring-rose-500/60 bg-rose-950/40'
                              : isCurr
                              ? 'border-cyan-400 ring-2 ring-cyan-400/50 bg-[#0c4a6e]/40'
                              : 'border-slate-600 bg-[#1c1f26]'
                          }`}
                        >
                          <div className="px-4 py-3 border-r border-slate-600 text-center">
                            <div className="text-[10px] text-slate-400">val</div>
                            <div className="text-xl font-extrabold text-white">{node.val}</div>
                          </div>
                          <div className="px-3 py-3 bg-[#14161a] text-center flex flex-col justify-center">
                            <div className="text-[10px] text-slate-400">next</div>
                            <div className={`text-xs font-bold ${node.nextAddr === 'NULL' ? 'text-amber-300' : 'text-cyan-300'}`}>
                              {node.nextAddr}
                            </div>
                          </div>
                        </div>
                        <span className="text-[10px] font-mono text-slate-500">
                          {node.addr} {isSkipped && <span className="text-rose-400 font-bold">(SKIPPED!)</span>}
                        </span>
                      </div>
                      <span className="text-cyan-400 font-bold text-lg px-1">──▶</span>
                    </React.Fragment>
                  );
                })}
                <div className="px-3 py-2 rounded-lg bg-[#15171c] border border-slate-700 font-mono text-xs font-bold text-amber-300">
                  NULL
                </div>
              </div>
            )}
          </div>
        ) : challengeDef.layout === 'stack_compare' ? (
          <div className="py-3 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            <div className="p-3 rounded-xl bg-[#15171c] border border-slate-700 text-center space-y-2">
              <div className="text-[10px] font-bold uppercase text-slate-400">1. Input Array (arr[])</div>
              <div className="flex justify-center gap-1 font-mono">
                {arrToRender.map((v, i) => (
                  <span key={i} className="px-2.5 py-1.5 rounded bg-[#1c1f26] border border-slate-600 text-white font-bold text-sm">{String(v)}</span>
                ))}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#15171c] border border-cyan-500/40 text-center space-y-2">
              <div className="text-[10px] font-bold uppercase text-cyan-300">2. LIFO Stack (top = {currentStep.stackTop ?? -1})</div>
              <div className="flex justify-center gap-1 font-mono flex-wrap">
                {(currentStep.stackArr || []).map((v, i) => (
                  <span
                    key={i}
                    className={`px-2.5 py-1.5 rounded border font-bold text-sm ${
                      currentStep.stackTop === i
                        ? currentStep.invariantType === 'violated'
                          ? 'bg-rose-500/30 border-rose-400 text-rose-200'
                          : 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                        : 'bg-[#1c1f26] border-slate-600 text-slate-300'
                    }`}
                  >
                    {String(v)}
                  </span>
                ))}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#15171c] border border-emerald-500/40 text-center space-y-2">
              <div className="text-[10px] font-bold uppercase text-emerald-300">3. Output Buffer (result[])</div>
              <div className="flex justify-center gap-1 font-mono">
                {(currentStep.auxResultArr || []).map((v, i) => (
                  <span
                    key={i}
                    className={`px-2.5 py-1.5 rounded border font-bold text-sm ${
                      currentStep.activeIdx === i
                        ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                        : 'bg-[#1c1f26] border-slate-600 text-white'
                    }`}
                  >
                    {String(v)}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ) : challengeDef.layout === 'hash_table' ? (
          <div className="py-3 space-y-4 flex flex-col items-center">
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-mono">
              <span className="text-slate-400">Input Keys:</span>
              {arrToRender.map((k, i) => (
                <span
                  key={i}
                  className={`px-2.5 py-1 rounded-md border font-bold ${
                    currentStep.activeIdx === i
                      ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200'
                      : 'bg-[#15171c] border-slate-700 text-slate-300'
                  }`}
                >
                  {String(k)} <span className="text-[10px] text-slate-400">(%8={Number(k) % 8})</span>
                </span>
              ))}
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 w-full max-w-2xl">
              {(currentStep.hashBuckets || new Array(8).fill(-1)).map((val, idx) => {
                const isActive = currentStep.hashActiveBucket === idx;
                const isProbeStart = currentStep.hashProbeFrom === idx;
                const isEmpty = val === -1;
                return (
                  <div
                    key={idx}
                    className={`p-2.5 rounded-xl border-2 text-center font-mono transition-all ${
                      isActive && currentStep.invariantType === 'violated'
                        ? 'bg-rose-950/60 border-rose-500 ring-2 ring-rose-500 text-rose-100'
                        : isActive
                        ? 'bg-emerald-950/50 border-emerald-400 ring-2 ring-emerald-400 text-emerald-100'
                        : isProbeStart
                        ? 'bg-amber-950/40 border-amber-400 text-amber-200'
                        : 'bg-[#1c1f26] border-slate-700 text-slate-200'
                    }`}
                  >
                    <div className="text-[10px] text-slate-400">Bucket [{idx}]</div>
                    <div className={`text-lg font-extrabold mt-0.5 ${isEmpty ? 'text-slate-600' : 'text-white'}`}>
                      {isEmpty ? 'EMPTY' : String(val)}
                    </div>
                    {isProbeStart && <div className="text-[9px] text-amber-300 font-bold mt-0.5">COLLISION</div>}
                  </div>
                );
              })}
            </div>
          </div>
        ) : challengeDef.layout === 'matrix' ? (
          <div className="py-3 flex flex-col items-center space-y-3 overflow-x-auto">
            {(() => {
              const grid = currentStep.matrixGrid || [[1, 2, 3], [4, 5, 6]];
              const numRows = grid.length;
              const numCols = grid[0]?.length || 0;
              const displayRows = currentStep.matrixOutOfBounds && (currentStep.matrixRow ?? 0) >= numRows
                ? numRows + 1
                : numRows;
              return (
                <div className="space-y-1.5 font-mono">
                  <div className="flex items-center gap-1.5 pl-12">
                    {Array.from({ length: numCols }).map((_, c) => (
                      <div key={c} className="w-16 text-center text-[11px] font-bold text-slate-400">
                        col [{c}]
                      </div>
                    ))}
                  </div>
                  {Array.from({ length: displayRows }).map((_, r) => {
                    const isPhantomRow = r >= numRows;
                    return (
                      <div key={r} className="flex items-center gap-1.5">
                        <div className={`w-10 text-right pr-1 text-[11px] font-bold ${isPhantomRow ? 'text-rose-400' : 'text-slate-400'}`}>
                          r[{r}]
                        </div>
                        {Array.from({ length: numCols }).map((__, c) => {
                          const isCurr = currentStep.matrixRow === r && currentStep.matrixCol === c;
                          const oob = isPhantomRow || c >= numCols;
                          const cellVal = !oob ? grid[r][c] : 'OOB!';
                          return (
                            <div
                              key={c}
                              className={`w-16 h-14 rounded-xl border-2 flex items-center justify-center text-base font-extrabold transition-all ${
                                isCurr && oob
                                  ? 'bg-rose-950/70 border-rose-500 ring-2 ring-rose-500 text-rose-200 animate-pulse'
                                  : isCurr
                                  ? 'bg-cyan-950/70 border-cyan-400 ring-2 ring-cyan-400 text-cyan-100'
                                  : oob
                                  ? 'bg-rose-950/20 border-dashed border-rose-500/40 text-rose-400 text-xs'
                                  : 'bg-[#1c1f26] border-slate-600 text-white'
                              }`}
                            >
                              {cellVal}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        ) : challengeDef.layout === 'bst' ? (
          <div className="py-3 flex flex-col items-center space-y-3 overflow-x-auto">
            {!currentStep.bstNodes || currentStep.bstNodes.length === 0 ? (
              <div className="px-6 py-4 rounded-xl border-2 border-dashed border-rose-500/50 bg-rose-950/20 font-mono text-sm text-rose-200">
                root = <strong>NULL</strong> (Empty BST — target = {currentStep.bstTarget ?? 10})
              </div>
            ) : (
              <div className="relative w-full max-w-[540px] h-[240px] bg-[#15171c] rounded-2xl border border-slate-700/80 p-3">
                <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 540 240">
                  {(currentStep.bstEdges || []).map((edge, idx) => {
                    const from = currentStep.bstNodes!.find(n => n.val === edge.fromVal);
                    const to = currentStep.bstNodes!.find(n => n.val === edge.toVal);
                    if (!from || !to) return null;
                    const x1 = 42 + from.col * 76;
                    const y1 = 42 + from.row * 78;
                    const x2 = 42 + to.col * 76;
                    const y2 = 42 + to.row * 78;
                    return (
                      <line
                        key={idx}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={to.state === 'active' || to.state === 'visited' ? '#22d3ee' : '#475569'}
                        strokeWidth={to.state === 'active' || to.state === 'visited' ? '2.5' : '1.5'}
                      />
                    );
                  })}
                </svg>
                {currentStep.bstNodes.map((node) => {
                  const leftPx = 42 + node.col * 76;
                  const topPx = 42 + node.row * 78;
                  return (
                    <div
                      key={node.val}
                      style={{ left: `${leftPx}px`, top: `${topPx}px` }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full border-2 flex flex-col items-center justify-center font-mono text-sm font-extrabold transition-all shadow-lg ${
                        node.state === 'active'
                          ? 'bg-cyan-500 text-black border-white ring-4 ring-cyan-400/50 scale-110'
                          : node.state === 'visited'
                          ? 'bg-emerald-900/80 text-emerald-200 border-emerald-400'
                          : 'bg-[#1f242d] text-slate-200 border-slate-500'
                      }`}
                    >
                      {node.val}
                    </div>
                  );
                })}
                <div className="absolute bottom-2.5 right-3 text-[11px] font-mono px-2.5 py-1 rounded-lg bg-[#1c1f26] border border-slate-700 text-slate-300">
                  target = <strong className="text-amber-300">{currentStep.bstTarget}</strong> • curr ={' '}
                  <strong className={currentStep.bstCurrVal === 'NULL' && currentStep.invariantType === 'violated' ? 'text-rose-400' : 'text-cyan-300'}>
                    {String(currentStep.bstCurrVal ?? 'NULL')}
                  </strong>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Consecutive Array Boxes with Pointers Above & Indices Below */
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
        )}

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
