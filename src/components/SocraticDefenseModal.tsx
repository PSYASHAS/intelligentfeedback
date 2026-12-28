'use client';

import React, { useState } from 'react';
import { DefenseQuestion, AssessmentChallenge, ProgrammingLanguage } from '@/lib/types';
import { FormattedText } from './FormattedText';
import { 
  ShieldCheck, 
  HelpCircle, 
  CheckCircle2, 
  XCircle, 
  Send, 
  ArrowRight, 
  X, 
  Sparkles, 
  Award,
  AlertTriangle,
  Cpu,
  Download
} from 'lucide-react';

interface SocraticDefenseModalProps {
  isOpen: boolean;
  isSuspended?: boolean;
  onClose: () => void;
  challenge: AssessmentChallenge;
  studentCode: string;
  language: ProgrammingLanguage;
  onDefenseComplete: (finalScoreBonus: number) => void;
  onInspectVisualizer?: (target?: { isBuggy: boolean; stepIdx: number }) => void;
}

export function SocraticDefenseModal({
  isOpen,
  isSuspended = false,
  onClose,
  challenge,
  studentCode,
  language,
  onDefenseComplete,
  onInspectVisualizer,
}: SocraticDefenseModalProps) {
  const [questions, setQuestions] = useState<DefenseQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [studentAnswer, setStudentAnswer] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(false);
  const [sessionCompleted, setSessionCompleted] = useState(false);

  React.useEffect(() => {
    if (isOpen) {
      loadQuestions();
    } else {
      setQuestions([]);
      setCurrentIndex(0);
      setStudentAnswer('');
      setSessionCompleted(false);
    }
  }, [isOpen]);

  const loadQuestions = async () => {
    setIsLoadingQuestions(true);
    try {
      const res = await fetch('/api/defense', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'start',
          challengeId: challenge.id,
          code: studentCode,
          language,
        }),
      });
      const data = await res.json();
      if (data.questions) {
        setQuestions(data.questions);
      }
    } catch (err) {
      console.error('Failed to load defense questions', err);
    } finally {
      setIsLoadingQuestions(false);
    }
  };

  const submitAnswer = async () => {
    if (!studentAnswer.trim() || isSubmitting) return;

    setIsSubmitting(true);
    const currentQ = questions[currentIndex];

    try {
      const res = await fetch('/api/defense', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'evaluate',
          challengeId: challenge.id,
          code: studentCode,
          language,
          question: currentQ,
          answer: studentAnswer,
        }),
      });
      const data = await res.json();
      if (data.evaluation) {
        const updatedQuestions = [...questions];
        updatedQuestions[currentIndex] = {
          ...currentQ,
          studentAnswer,
          evaluation: data.evaluation,
        };
        setQuestions(updatedQuestions);
      }
    } catch (err) {
      console.error('Answer evaluation failed', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(currentIndex + 1);
      setStudentAnswer('');
    } else {
      // Completed all questions
      setSessionCompleted(true);
      const passedCount = questions.filter((q) => q.evaluation?.verifiedMastery).length;
      onDefenseComplete(passedCount * 10);
    }
  };

  if (!isOpen || isSuspended) return null;

  const currentQ = questions[currentIndex];
  const isCurrentEvaluated = Boolean(currentQ?.evaluation);

  const handleExportTranscript = () => {
    const verifiedCount = questions.filter((q) => q.evaluation?.verifiedMastery).length;
    const avgConf =
      questions.length > 0
        ? Math.round(
            questions.reduce((s, q) => s + (q.evaluation?.confidenceScore ?? 0), 0) /
              questions.length
          )
        : 0;
    const lines = [
      `# Socratic Viva Voce Defense Transcript`,
      ``,
      `- **Challenge:** ${challenge.title}`,
      `- **Language:** ${language.toUpperCase()}`,
      `- **Verified Questions:** ${verifiedCount} / ${questions.length}`,
      `- **Average Confidence:** ${avgConf}%`,
      ``,
      ...questions.flatMap((q, idx) => [
        `## Question ${idx + 1} (${q.targetedInsight.replace('_', ' ')})`,
        `**Prompt:** ${q.prompt}`,
        ``,
        `**Student Explanation:** ${q.studentAnswer || '(no answer)'}`,
        ``,
        `**Evaluation:** ${q.evaluation?.verifiedMastery ? 'Verified Conceptual Mastery' : 'Partial / Needs Clarification'} (${q.evaluation?.confidenceScore ?? 0}% Confidence)`,
        `**Analysis:** ${q.evaluation?.analysis || ''}`,
        ``,
      ]),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `socratic-defense-${challenge.id}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const verifiedCount = questions.filter((q) => q.evaluation?.verifiedMastery).length;
  const avgConfidence =
    questions.length > 0
      ? Math.round(
          questions.reduce((s, q) => s + (q.evaluation?.confidenceScore ?? 0), 0) /
            questions.length
        )
      : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="AI Socratic Viva Voce Defense"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col text-slate-100 max-h-[90vh]">
        {/* Header */}
        <div className="p-4 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-bold text-sm text-white flex items-center gap-2">
                <span>AI Socratic Viva Voce Defense</span>
                <span className="text-[10px] bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded border border-indigo-500/20 uppercase font-semibold">
                  Oral Verification
                </span>
              </h2>
              <p className="text-[11px] text-slate-400">Verifying genuine conceptual mastery & design rationale</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 3-Turn Progress Stepper (ported from standalone workbench) */}
        <div className="px-5 py-2.5 bg-[#0f1115] border-b border-slate-800 flex items-center justify-between text-[11px] font-semibold">
          {['Flaw Diagnosis', 'Memory & Bounds', 'Trade-offs'].map((label, idx) => {
            const isActive = !sessionCompleted && idx === currentIndex;
            const isDone = sessionCompleted || idx < currentIndex || (idx === currentIndex && isCurrentEvaluated);
            return (
              <React.Fragment key={label}>
                <div
                  className={`flex items-center gap-1.5 transition ${
                    isActive
                      ? 'text-emerald-400'
                      : isDone
                      ? 'text-emerald-300'
                      : 'text-slate-500'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold border ${
                      isActive || isDone
                        ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                        : 'bg-slate-900 border-slate-700 text-slate-500'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span>{label}</span>
                </div>
                {idx < 2 && (
                  <div
                    className={`h-0.5 flex-1 mx-3 transition-colors ${
                      idx < currentIndex || sessionCompleted ? 'bg-emerald-500/60' : 'bg-slate-800'
                    }`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {isLoadingQuestions ? (
            <div className="py-16 text-center text-slate-400">
              <div className="h-8 w-8 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-xs font-semibold text-slate-200">Synthesizing Socratic Defense Questions...</p>
              <p className="text-[11px] text-slate-500 mt-1">Analyzing your specific implementation choices.</p>
            </div>
          ) : sessionCompleted ? (
            /* Defense Session Completed Summary */
            <div className="text-center py-6 space-y-4">
              <div className="h-14 w-14 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/30">
                <Award className="h-8 w-8" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Defense Session Completed!</h3>
                <p className="text-xs text-slate-400 mt-1">
                  You answered all {questions.length} Socratic verification inquiries.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2.5 max-w-md mx-auto">
                <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
                  <div className="text-[10px] uppercase tracking-wider text-slate-500">Verified</div>
                  <div className="text-base font-bold text-emerald-400 font-mono">
                    {verifiedCount}/{questions.length}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
                  <div className="text-[10px] uppercase tracking-wider text-slate-500">Avg. Confidence</div>
                  <div className="text-base font-bold text-indigo-300 font-mono">{avgConfidence}%</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
                  <div className="text-[10px] uppercase tracking-wider text-slate-500">Status</div>
                  <div className={`text-xs font-bold mt-1 ${verifiedCount >= Math.ceil(questions.length / 2) ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {verifiedCount >= Math.ceil(questions.length / 2) ? 'Mastered' : 'Review'}
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-left bg-slate-950/70 p-4 rounded-xl border border-slate-800 text-xs">
                {questions.map((q, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 py-1.5 border-b border-slate-800/60 last:border-0">
                    {q.evaluation?.verifiedMastery ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 text-amber-400 flex-shrink-0 mt-0.5" />
                    )}
                    <div>
                      <span className="font-semibold text-slate-200">Question {idx + 1}: </span>
                      <span className="text-slate-400"><FormattedText text={q.prompt} /></span>
                      <p className="text-[11px] text-indigo-300 mt-0.5">
                        Verdict: {q.evaluation?.analysis}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-center gap-2.5 flex-wrap">
                <button
                  type="button"
                  onClick={handleExportTranscript}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs transition"
                >
                  <Download className="h-3.5 w-3.5 text-[#7cdda6]" />
                  <span>Export Transcript (.md)</span>
                </button>
                <button
                  onClick={onClose}
                  className="px-6 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition shadow-lg"
                >
                  Return to Workspace
                </button>
              </div>
            </div>
          ) : currentQ ? (
            /* Active Question State */
            <div className="space-y-4">
              {/* Progress Steps */}
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold text-slate-300">
                  Question {currentIndex + 1} of {questions.length}
                </span>
                <div className="flex items-center gap-2">
                  {onInspectVisualizer && (
                    <button
                      type="button"
                      onClick={() => onInspectVisualizer()}
                      className="flex items-center gap-1 px-2.5 py-0.5 rounded bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 text-[10px] font-semibold transition"
                    >
                      <Cpu className="h-3 w-3" />
                      <span>Inspect in Memory Visualizer</span>
                    </button>
                  )}
                  <span className="uppercase text-[10px] tracking-wider px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-semibold border border-slate-700">
                    Insight: {currentQ.targetedInsight.replace('_', ' ')}
                  </span>
                </div>
              </div>

              {/* Question Card */}
              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-200 leading-relaxed font-sans shadow-inner">
                <div className="flex items-start gap-2.5">
                  <HelpCircle className="h-4 w-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <p className="font-medium text-slate-100"><FormattedText text={currentQ.prompt} /></p>
                </div>
              </div>

              {/* Student Answer Box */}
              {!isCurrentEvaluated ? (
                <div className="space-y-2">
                  <label className="text-[11px] text-slate-400 font-medium block">
                    Your Architectural Justification:
                  </label>
                  {/* Key Concept Inspiration Chips */}
                  <div className="flex items-center gap-1.5 flex-wrap pb-0.5">
                    <span className="text-[10px] text-amber-300 font-semibold flex items-center gap-1">
                      <Sparkles className="h-3 w-3" />
                      Key Concepts:
                    </span>
                    {(() => {
                      const chipMap: Record<string, string[]> = {
                        find_max: ['numbers[0]', 'negative numbers', 'sentinel', 'O(n) time'],
                        count_vowels: ['ASCII', 'tolower()', 'null terminator', 'case-insensitive'],
                        even_sum: ['0-based indexing', 'i < size', 'out-of-bounds', 'modulo % 2'],
                        reverse_list: ['size - 1 - i', 'mirror index', 'O(n) buffer', 'in-place O(1)'],
                        sum_digits: ['negative guard', 'modulo % 10', 'INT_MIN overflow', 'O(log10 n)'],
                        binary_search: ['left <= right', 'closed interval', 'overflow-safe mid', 'O(log n)'],
                        stack_ops: ['top = -1', 'LIFO invariant', 'underflow guard', 'O(1) push/pop'],
                        circular_queue: ['(rear + 1) % 4', 'false-full bug', 'count disambiguation', 'O(1) dequeue'],
                        linked_list_sum: ['curr != NULL', 'tail node skipped', 'NULL dereference', 'cache locality'],
                        reverse_with_stack: ['LIFO push/pop', 'top == size - 1', 'O(N) stack space', 'in-place O(1) swap'],
                        hash_lookup: ['linear probing', '(idx + 1) % 8', 'collision overwrite', 'O(1) lookup'],
                        matrix_sum: ['i < rows', 'j < cols', 'rectangular bounds', 'row-major cache'],
                        bst_search: ['curr != NULL', 'else if branching', 'O(log N) balanced', 'skewed O(N)'],
                      };
                      const chips = chipMap[challenge.id] || ['invariant', 'edge cases', 'O(n) time', 'O(1) space'];
                      return chips.map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          onClick={() =>
                            setStudentAnswer((prev) =>
                              prev.trim() ? `${prev.trim()} ${chip}` : `Because of ${chip}, `
                            )
                          }
                          className="px-2 py-0.5 rounded-full bg-slate-800/90 hover:bg-emerald-500/20 text-slate-300 hover:text-emerald-200 border border-slate-700 hover:border-emerald-500/40 text-[10px] font-medium transition"
                        >
                          + {chip}
                        </button>
                      ));
                    })()}
                  </div>
                  <textarea
                    value={studentAnswer}
                    onChange={(e) => setStudentAnswer(e.target.value)}
                    onKeyDown={(e) => {
                      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && studentAnswer.trim() && !isSubmitting) {
                        e.preventDefault();
                        submitAnswer();
                      }
                    }}
                    placeholder="Articulate your engineering reasoning, data structure tradeoffs, and invariant guarantees... (Ctrl+Enter to submit)"
                    className="w-full h-28 p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500/50 placeholder:text-slate-600 font-sans"
                  />
                  <div className="flex justify-end">
                    <button
                      onClick={submitAnswer}
                      disabled={!studentAnswer.trim() || isSubmitting}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold text-xs transition shadow-md"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>{isSubmitting ? 'Evaluating Reason...' : 'Submit Defense'}</span>
                    </button>
                  </div>
                </div>
              ) : (
                /* Evaluated Answer Display */
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                    <span className="text-[11px] text-slate-500 block mb-1">Your Submission:</span>
                    <p className="text-slate-300">{currentQ.studentAnswer}</p>
                  </div>

                  <div
                    className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${
                      currentQ.evaluation?.verifiedMastery
                        ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-200'
                        : 'bg-amber-950/20 border-amber-500/30 text-amber-200'
                    }`}
                  >
                    <div className="flex items-center justify-between font-semibold">
                      <span className="flex items-center gap-1.5">
                        {currentQ.evaluation?.verifiedMastery ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        ) : (
                          <AlertTriangle className="h-4 w-4 text-amber-400" />
                        )}
                        <span>
                          {currentQ.evaluation?.verifiedMastery
                            ? 'Verified Conceptual Mastery'
                            : currentQ.evaluation?.isConfused
                            ? 'Socratic Guidance Provided'
                            : 'Partial / Needs Clarification'}
                        </span>
                      </span>
                      <span className="font-mono text-[11px]">
                        {currentQ.evaluation?.confidenceScore}% Confidence
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      <FormattedText text={currentQ.evaluation?.analysis || ''} />
                    </p>

                    {!currentQ.evaluation?.verifiedMastery && currentQ.evaluation?.visualizerHint && onInspectVisualizer && (
                      <div className="pt-2 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onInspectVisualizer({
                            isBuggy: currentQ.evaluation!.visualizerHint!.isBuggy,
                            stepIdx: currentQ.evaluation!.visualizerHint!.stepIdx,
                          })}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-[11px] shadow-md transition"
                        >
                          <Cpu className="h-3.5 w-3.5" />
                          <span>Go to Corrected Step in Memory Visualizer ({currentQ.evaluation.visualizerHint.label})</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2 gap-2">
                    {!currentQ.evaluation?.verifiedMastery ? (
                      <button
                        type="button"
                        onClick={() => {
                          const updated = [...questions];
                          updated[currentIndex] = { ...currentQ, studentAnswer: undefined, evaluation: undefined };
                          setQuestions(updated);
                          setStudentAnswer('');
                        }}
                        className="px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 border border-amber-500/35 font-semibold text-xs transition"
                      >
                        Try Answering Again
                      </button>
                    ) : <span />}
                    <button
                      onClick={handleNext}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition shadow-md"
                    >
                      <span>
                        {currentIndex + 1 < questions.length ? 'Next Question' : 'Complete Defense'}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
