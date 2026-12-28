'use client';

import React, { useState, useEffect } from 'react';
import { AssessmentChallenge } from '@/lib/types';
import { AlertTriangle, Brain, Eye, EyeOff, FlaskConical, Gauge, Scale } from 'lucide-react';
import { FormattedBlock, FormattedText } from './FormattedText';

interface ProblemStatementProps {
  challenge: AssessmentChallenge;
}

export function ProblemStatement({ challenge }: ProblemStatementProps) {
  const [showHint, setShowHint] = useState(true);

  useEffect(() => {
    setShowHint(true);
  }, [challenge.id]);

  const getBloomBadge = (level: string) => {
    switch (level) {
      case 'remember':
        return { label: 'Bloom: Remember', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' };
      case 'understand':
        return { label: 'Bloom: Understand', color: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' };
      case 'apply':
        return { label: 'Bloom: Apply', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' };
      case 'analyse':
        return { label: 'Bloom: Analyse', color: 'bg-amber-500/10 text-amber-400 border-amber-500/20' };
      case 'evaluate':
        return { label: 'Bloom: Evaluate', color: 'bg-purple-500/10 text-purple-400 border-purple-500/20' };
      default:
        return { label: 'Bloom: Create', color: 'bg-rose-500/10 text-rose-400 border-rose-500/20' };
    }
  };

  const bloom = getBloomBadge(challenge.bloomLevel);

  return (
    <div className="h-full flex flex-col overflow-y-auto pr-1 text-slate-300 space-y-4">
      {/* Title & Category Header */}
      <div>
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${bloom.color}`}>
            <Brain className="h-3.5 w-3.5" />
            {bloom.label}
          </span>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 font-medium">
            {challenge.difficulty}
          </span>
          {challenge.dataStructure && (
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/25 font-semibold uppercase tracking-wide">
              DS: {challenge.dataStructure.replace('_', ' ')}
            </span>
          )}
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-950/60 text-indigo-300 border border-indigo-500/30 font-medium">
            Topic: {challenge.targetTopic}
          </span>
        </div>
        <h1 className="text-lg font-bold text-white tracking-tight">{challenge.title}</h1>
      </div>

      {/* Description */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-4 text-xs leading-relaxed space-y-1">
        <div className="text-slate-200 font-sans leading-relaxed">
          <FormattedBlock text={challenge.description} />
        </div>
      </div>

      {/* Beginner Mistake Spotlight Card (Collapsible Hint Toggle) */}
      <div className="bg-gradient-to-r from-rose-950/30 to-slate-900 border border-rose-500/30 rounded-xl p-3.5 text-xs">
        <div className="flex items-center justify-between gap-2 font-semibold text-rose-300">
          <span className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-rose-400" />
            <span>Beginner Mistake Spotlight</span>
          </span>
          <button
            type="button"
            onClick={() => setShowHint((prev) => !prev)}
            className="flex items-center gap-1 px-2 py-0.5 rounded bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-[10px] font-semibold text-rose-200 transition"
          >
            {showHint ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
            <span>{showHint ? 'Hide Hint' : 'Reveal Hint'}</span>
          </button>
        </div>
        {showHint ? (
          <div className="mt-1.5">
            <p className="text-slate-300 leading-relaxed"><FormattedText text={challenge.flawExplanation.identifiedMistake} /></p>
            <p className="text-rose-300 font-medium mt-1.5 text-[11px]">
              <strong>Root Misconception:</strong> <FormattedText text={challenge.flawExplanation.rootCause} />
            </p>
          </div>
        ) : (
          <p className="text-[11px] text-slate-400 italic mt-1.5">
            Hint hidden for self-testing. Inspect the starter code and click &ldquo;Reveal Hint&rdquo; when ready.
          </p>
        )}
      </div>

      {/* Expected Test Cases Preview */}
      {challenge.testCases.length > 0 && (
        <div className="border border-slate-800 bg-slate-900/40 rounded-xl p-3.5 space-y-2">
          <h3 className="text-xs font-semibold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
            <FlaskConical className="h-3.5 w-3.5 text-emerald-400" />
            Target Test Cases ({challenge.testCases.length})
          </h3>
          <div className="space-y-1.5">
            {challenge.testCases.map((tc) => (
              <div
                key={tc.id}
                className="flex items-center justify-between gap-2 text-[11px] font-mono bg-slate-950/60 border border-slate-800/80 rounded-lg px-2.5 py-1.5"
              >
                <span className="text-slate-300 truncate" title={tc.inputDescription}>
                  {tc.inputDescription}
                </span>
                <span className="text-emerald-400 font-bold shrink-0">→ {tc.expectedOutput}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AI-Solvability Indicator (Akbar 2025 Paper Table 1) */}
      <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 text-xs space-y-2">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 font-semibold text-cyan-300">
            <Gauge className="h-4 w-4 text-cyan-400" />
            Estimated AI-Solvability:
          </span>
          <span className="font-bold text-cyan-400">{challenge.aiSolvability.score}% — {challenge.aiSolvability.category}</span>
        </div>
        <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
          <div className="bg-cyan-500 h-2 rounded-full" style={{ width: `${challenge.aiSolvability.score}%` }}></div>
        </div>
        <p className="text-[11px] text-slate-400 leading-relaxed"><FormattedText text={challenge.aiSolvability.suggestedImprovement} /></p>
      </div>

      {/* Rubric Criteria */}
      <div className="border border-slate-800 bg-slate-900/40 rounded-xl p-3.5">
        <h3 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <Scale className="h-3.5 w-3.5 text-indigo-400" />
          Evaluation Rubric
        </h3>
        <div className="space-y-2">
          {challenge.rubricCriteria.map((c, i) => (
            <div key={i} className="flex items-start justify-between text-xs gap-3">
              <div>
                <span className="font-medium text-slate-200">{c.name}</span>
                <p className="text-[11px] text-slate-400">{c.description}</p>
              </div>
              <span className="text-[11px] font-bold text-indigo-400 whitespace-nowrap">
                {c.weight}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
