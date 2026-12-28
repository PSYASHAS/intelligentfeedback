'use client';

import React, { useState, useEffect, useRef } from 'react';
import { ASSESSMENT_CHALLENGES } from '@/lib/assessment-bank';
import { 
  AssessmentChallenge, 
  ProgrammingLanguage, 
  IntelligentFeedbackReport, 
  TelemetryMetric 
} from '@/lib/types';
import { TelemetryTracker } from '@/lib/telemetry';
import { Navbar, ViewMode } from '@/components/Navbar';
import { ProblemStatement } from '@/components/ProblemStatement';
import { CodeEditor } from '@/components/CodeEditor';
import { TestRunnerPanel } from '@/components/TestRunnerPanel';
import { IntelligentFeedback } from '@/components/IntelligentFeedback';
import { SocraticDefenseModal } from '@/components/SocraticDefenseModal';
import { EducatorView } from '@/components/EducatorView';
import { MemoryVisualizer } from '@/components/MemoryVisualizer';
import { VIZ_DATA } from '@/lib/visualizer-data';
import {
  ChevronUp,
  ChevronDown,
  Code2,
  Sparkles,
  ShieldCheck,
  Compass,
  Search,
  Edit3,
  CheckCircle2,
  Award,
  ArrowRight,
} from 'lucide-react';

export default function AssessmentStudio() {
  const [currentChallengeId, setCurrentChallengeId] = useState<string>(ASSESSMENT_CHALLENGES[0].id);
  const currentChallenge = ASSESSMENT_CHALLENGES.find((c) => c.id === currentChallengeId)!;

  const [language, setLanguage] = useState<ProgrammingLanguage>('c');
  const [codeMode, setCodeMode] = useState<'buggy' | 'correct'>('buggy');
  
  // View mode: student workspace vs educator analytics
  const [mode, setMode] = useState<ViewMode>('student');

  // Mastery progress per lab (persisted to localStorage)
  const [masteredIds, setMasteredIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('m2m_mastered_labs_v1');
      if (saved) setMasteredIds(JSON.parse(saved));
    } catch {
      // ignore storage errors
    }
  }, []);

  const markLabMastered = (challengeId: string) => {
    setMasteredIds((prev) => {
      if (prev.includes(challengeId)) return prev;
      const next = [...prev, challengeId];
      try {
        localStorage.setItem('m2m_mastered_labs_v1', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };
  const [code, setCode] = useState<string>(currentChallenge.starterCode.c);
  const [hasSavedDraft, setHasSavedDraft] = useState<boolean>(false);

  const getDraftKey = (challengeId: string, lang: ProgrammingLanguage) =>
    `m2m_draft_v1_${challengeId}_${lang}`;

  const saveDraft = (challengeId: string, lang: ProgrammingLanguage, nextCode: string) => {
    try {
      localStorage.setItem(getDraftKey(challengeId, lang), nextCode);
      setHasSavedDraft(true);
    } catch {
      // ignore storage errors
    }
  };

  const clearDraft = (challengeId: string, lang: ProgrammingLanguage) => {
    try {
      localStorage.removeItem(getDraftKey(challengeId, lang));
    } catch {
      // ignore storage errors
    }
    setHasSavedDraft(false);
  };

  // Execution & Feedback states
  const [isExecuting, setIsExecuting] = useState(false);
  const [testResults, setTestResults] = useState<any[]>([]);
  const [testSummary, setTestSummary] = useState<{ passed: number; failed: number; total: number } | null>(null);
  const [showTestDrawer, setShowTestDrawer] = useState(false);
  const [wasmReport, setWasmReport] = useState<any>(null);
  const [executionEngine, setExecutionEngine] = useState<string>('wasm');

  const [isLoadingFeedback, setIsLoadingFeedback] = useState(false);
  const [feedbackReport, setFeedbackReport] = useState<IntelligentFeedbackReport | null>(null);

  // Socratic Defense modal state
  const [isDefenseOpen, setIsDefenseOpen] = useState(false);
  const [resumeDefensePending, setResumeDefensePending] = useState(false);
  const [vizFlawStep, setVizFlawStep] = useState(0);
  const [vizIsBuggy, setVizIsBuggy] = useState(true);

  // Telemetry Tracker instance & live snapshot for Navbar inspector
  const telemetryRef = useRef<TelemetryTracker>(new TelemetryTracker());
  const [telemetrySnapshot, setTelemetrySnapshot] = useState<TelemetryMetric>({
    totalKeystrokes: 0,
    pasteEvents: 0,
    pastedCharCount: 0,
    activeTypingTimeSeconds: 0,
    backspaceCount: 0,
    pasteRatio: 0,
    burstAnomalyDetected: false,
  });

  // Reset code (or restore saved draft) when challenge or language changes
  useEffect(() => {
    const starter = currentChallenge.starterCode[language] || currentChallenge.starterCode.c;
    const correct = currentChallenge.correctCode?.[language] || starter;
    let restored: string | null = null;
    try {
      restored = localStorage.getItem(getDraftKey(currentChallengeId, language));
    } catch {
      restored = null;
    }

    if (restored !== null && restored !== starter) {
      setCode(restored);
      setCodeMode(restored === correct ? 'correct' : 'buggy');
      setHasSavedDraft(true);
    } else {
      setCodeMode('buggy');
      setCode(starter);
      setHasSavedDraft(false);
    }
    setTestResults([]);
    setTestSummary(null);
    setFeedbackReport(null);
    setShowTestDrawer(false);
    telemetryRef.current = new TelemetryTracker();
    setTelemetrySnapshot(telemetryRef.current.getMetrics(0));
  }, [currentChallengeId, language]);

  // Subtle 3D Card Tilt on Hover
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(hover: none)').matches) return;

    const cards = document.querySelectorAll('.tilt-card');
    const handlers: Array<{ card: Element; enter: () => void; move: (e: any) => void; leave: () => void }> = [];

    cards.forEach((card) => {
      let bounds: DOMRect | null = null;
      const el = card as HTMLElement;

      const enter = () => {
        bounds = el.getBoundingClientRect();
        el.classList.remove('tilt-reset');
      };

      const move = (e: MouseEvent) => {
        if (!bounds) bounds = el.getBoundingClientRect();
        const mouseX = e.clientX - bounds.left;
        const mouseY = e.clientY - bounds.top;
        const halfWidth = bounds.width / 2;
        const halfHeight = bounds.height / 2;

        const rotateX = ((mouseY - halfHeight) / halfHeight) * -3.5;
        const rotateY = ((mouseX - halfWidth) / halfWidth) * 3.5;

        el.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.01, 1.01, 1.01)`;
        el.style.boxShadow = `0 ${Math.abs(rotateX) * 2 + 12}px 32px rgba(0, 0, 0, 0.38), 0 0 20px rgba(101, 201, 148, 0.06)`;
      };

      const leave = () => {
        bounds = null;
        el.classList.add('tilt-reset');
        el.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
        el.style.boxShadow = '';
      };

      el.addEventListener('mouseenter', enter);
      el.addEventListener('mousemove', move);
      el.addEventListener('mouseleave', leave);
      handlers.push({ card, enter, move, leave });
    });

    return () => {
      handlers.forEach(({ card, enter, move, leave }) => {
        card.removeEventListener('mouseenter', enter);
        card.removeEventListener('mousemove', move);
        card.removeEventListener('mouseleave', leave);
      });
    };
  }, [currentChallengeId]);

  const handleKeystroke = (key: string) => {
    telemetryRef.current.recordKeystroke(key);
    setTelemetrySnapshot(telemetryRef.current.getMetrics(code.length));
  };

  const handlePaste = (pastedText: string) => {
    telemetryRef.current.recordPaste(pastedText);
    setTelemetrySnapshot(telemetryRef.current.getMetrics(code.length));
  };

  const handleCodeChange = (nextCode: string) => {
    setCode(nextCode);
    const starter = currentChallenge.starterCode[language] || currentChallenge.starterCode.c;
    if (nextCode === starter) {
      clearDraft(currentChallengeId, language);
    } else {
      saveDraft(currentChallengeId, language, nextCode);
    }
  };

  const handleResetCode = () => {
    setCodeMode('buggy');
    setCode(currentChallenge.starterCode[language] || currentChallenge.starterCode.c);
    clearDraft(currentChallengeId, language);
    setTestResults([]);
    setTestSummary(null);
    setFeedbackReport(null);
    setShowTestDrawer(false);
  };

  const handleCodeModeChange = async (mode: 'buggy' | 'correct') => {
    setCodeMode(mode);
    if (mode === 'correct') {
      const correctCodeStr = currentChallenge.correctCode?.[language] || currentChallenge.starterCode[language];
      setCode(correctCodeStr);
      saveDraft(currentChallengeId, language, correctCodeStr);
      setTestResults([]);
      setTestSummary(null);
      setFeedbackReport(null);
      setShowTestDrawer(false);
    } else {
      setCode(currentChallenge.starterCode[language] || currentChallenge.starterCode.c);
      clearDraft(currentChallengeId, language);
      setTestResults([]);
      setTestSummary(null);
      setFeedbackReport(null);
      setShowTestDrawer(false);
    }
  };

  // Run tests & request intelligent feedback
  const handleRunTests = async () => {
    setIsExecuting(true);
    setShowTestDrawer(true);

    try {
      // 1. Execute tests
      const execRes = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          language,
          challengeId: currentChallenge.id,
        }),
      });

      const execData = await execRes.json();
      setTestResults(execData.results || []);
      setTestSummary(execData.summary || null);
      setWasmReport(execData.wasmReport || null);
      setExecutionEngine(execData.executionEngine || 'wasm');

      // 2. Fetch Intelligent Feedback
      setIsLoadingFeedback(true);
      const telemetryMetrics = telemetryRef.current.getMetrics(code.length);
      setTelemetrySnapshot(telemetryMetrics);

      const feedbackRes = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          language,
          challengeId: currentChallenge.id,
          testResults: execData.summary,
          executionResults: execData.results || [],
          telemetry: telemetryMetrics,
        }),
      });

      const feedbackData = await feedbackRes.json();
      if (feedbackData.report) {
        setFeedbackReport(feedbackData.report);
      }
    } catch (err) {
      console.error('Execution / Feedback pipeline failed', err);
    } finally {
      setIsExecuting(false);
      setIsLoadingFeedback(false);
    }
  };

  // Ctrl+Enter / Cmd+Enter shortcut to run tests from Student Studio
  useEffect(() => {
    if (mode !== 'student') return;
    const onShortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !isExecuting && !isDefenseOpen) {
        e.preventDefault();
        handleRunTests();
      }
    };
    window.addEventListener('keydown', onShortcut);
    return () => window.removeEventListener('keydown', onShortcut);
  });

  const handleLaunchDefense = () => {
    setIsDefenseOpen(true);
  };

  const handleDefenseComplete = (bonusScore: number) => {
    if (bonusScore > 0 || (testSummary && testSummary.passed === testSummary.total && testSummary.total > 0)) {
      markLabMastered(currentChallenge.id);
    }
    if (feedbackReport) {
      setFeedbackReport((prev) =>
        prev
          ? {
              ...prev,
              overallScore: Math.min(100, prev.overallScore + bonusScore),
              authenticityConfidence: Math.min(100, prev.authenticityConfidence + 15),
              masteryStage: 'mastered',
            }
          : prev
      );
    }
  };

  return (
    <div className="studio-app min-h-screen flex flex-col text-slate-100">
      {/* Navbar */}
      <Navbar
        challenges={ASSESSMENT_CHALLENGES}
        currentChallengeId={currentChallengeId}
        onSelectChallenge={setCurrentChallengeId}
        authenticityScore={feedbackReport?.authenticityConfidence ?? 90}
        telemetry={telemetrySnapshot}
        mode={mode}
        onModeChange={setMode}
        masteredCount={masteredIds.length}
        masteredIds={masteredIds}
        totalLabs={ASSESSMENT_CHALLENGES.length}
      />

      {/* Main Studio Layout */}
      <main className="studio-main flex-1 w-full mx-auto">
        {mode === 'educator' ? (
          <EducatorView
            challenge={currentChallenge}
            challenges={ASSESSMENT_CHALLENGES}
            masteredIds={masteredIds}
            onSelectChallenge={setCurrentChallengeId}
          />
        ) : mode === 'visualizer' ? (
          <MemoryVisualizer
            challengeId={currentChallenge.id}
            initialStep={vizFlawStep}
            initialIsBuggy={vizIsBuggy}
            onBackToStudio={() => setMode('student')}
          />
        ) : (
          <>
        <div className="studio-intro">
          <div>
            <div className="eyebrow"><span className="live-dot" /> YOUR LEARNING STUDIO <span className="eyebrow-sep">/</span> SEMESTER 1 CODING</div>
            <h1>Think it through.<br className="mobile-break" /> <span>Build it yourself.</span></h1>
            <p>A quiet space to solve hard problems, test your thinking, and see how far you’ve come.</p>
          </div>
          <div className="studio-promise">
            <div className="promise-icon"><Sparkles size={17} /></div>
            <div>
              <strong>Made for deep work</strong>
              <span>One problem at a time. Real understanding.</span>
            </div>
          </div>
        </div>

        {/* Mistake-to-Mastery 4-Stage Progression Stepper (ported from standalone workbench) */}
        {(() => {
          const isMastered = masteredIds.includes(currentChallenge.id) || feedbackReport?.masteryStage === 'mastered';
          const activeStage = isMastered
            ? 'mastered'
            : feedbackReport?.masteryStage === 'practised' || (testSummary && testSummary.total > 0 && testSummary.passed === testSummary.total)
            ? 'practised'
            : feedbackReport?.masteryStage === 'corrected' || codeMode === 'correct' || hasSavedDraft
            ? 'corrected'
            : 'identified';
          const stageOrder = ['identified', 'corrected', 'practised', 'mastered'] as const;
          const activeIdx = stageOrder.indexOf(activeStage);
          const steps = [
            { id: 'identified', label: '1. Identified', Icon: Search },
            { id: 'corrected', label: '2. Corrected', Icon: Edit3 },
            { id: 'practised', label: '3. Practised', Icon: CheckCircle2 },
            { id: 'mastered', label: '4. Mastered', Icon: Award },
          ] as const;

          return (
            <div className="mb-4 bg-[#1b1c1e] border border-[#303236] rounded-2xl px-4 py-3 shadow-xl flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-[#243d30] text-[#8ae0b3]">
                  <Compass className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-[#9a9e99] block">Progression Workflow</span>
                  <h2 className="text-xs sm:text-sm font-bold text-white leading-tight">Mistake-to-Mastery Stepper</h2>
                </div>
              </div>
              <div className="flex items-center flex-wrap gap-2 text-xs">
                {steps.map((st, idx) => {
                  const Icon = st.Icon;
                  const isCurrent = idx === activeIdx;
                  const isDone = idx < activeIdx;
                  return (
                    <React.Fragment key={st.id}>
                      <div
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs transition ${
                          isCurrent
                            ? 'font-bold bg-[#65c994] text-[#132319] shadow-md ring-2 ring-[#65c994]/40'
                            : isDone
                            ? 'font-semibold bg-[#243d30] text-[#8ae0b3] border border-[#3b644b]'
                            : 'text-slate-400 bg-[#202124] border border-[#343639]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{st.label}</span>
                      </div>
                      {idx < steps.length - 1 && (
                        <ArrowRight className={`w-3 h-3 ${isDone ? 'text-[#65c994]' : 'text-[#545b57]'}`} />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          );
        })()}

        <div className="workspace-label">
          <div><Code2 size={15}/><span>WORKSPACE</span></div>
          <span className="workspace-challenge">{currentChallenge.title}<i>·</i>{currentChallenge.difficulty}</span>
        </div>

        <div className="studio-grid">
          {/* Left Column: Problem & Invariant Specs */}
          <section className="studio-panel problem-panel tilt-card">
            <ProblemStatement challenge={currentChallenge} />
          </section>

          {/* Center Column: Code Editor & Execution Runner */}
          <section className="editor-column">
            <div className="flex-1 min-h-0">
              <CodeEditor
                code={code}
                onChange={handleCodeChange}
                language={language}
                onLanguageChange={setLanguage}
                codeMode={codeMode}
                onCodeModeChange={handleCodeModeChange}
                onExecute={handleRunTests}
                onDefend={handleLaunchDefense}
                onReset={handleResetCode}
                isExecuting={isExecuting}
                hasSavedDraft={hasSavedDraft}
                onKeystroke={handleKeystroke}
                onPaste={handlePaste}
              />
            </div>

            {/* Test Results Drawer */}
            <div className="test-panel">
              <button
                onClick={() => setShowTestDrawer(!showTestDrawer)}
                className="test-toggle"
              >
                <span>Test Suite Execution ({testSummary ? `${testSummary.passed}/${testSummary.total}` : 'Ready'})</span>
                {showTestDrawer ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
              </button>
              {showTestDrawer && (
                <div className="max-h-56 overflow-y-auto">
                  <TestRunnerPanel
                    testResults={testResults}
                    summary={testSummary}
                    isExecuting={isExecuting}
                    wasmReport={wasmReport}
                    executionEngine={executionEngine}
                  />
                </div>
              )}
            </div>
          </section>

          {/* Right Column: Intelligent Feedback Engine */}
          <section className="studio-panel feedback-panel tilt-card">
            <IntelligentFeedback
              report={feedbackReport}
              isLoading={isLoadingFeedback}
              challengeTitle={currentChallenge.title}
              language={language}
              studentCode={code}
              testSummary={testSummary}
              onInspectVisualizer={() => {
                const flawStep = VIZ_DATA[currentChallenge.id]?.flawStepIdx ?? 0;
                setVizIsBuggy(codeMode === 'buggy');
                setVizFlawStep(codeMode === 'buggy' ? flawStep : 0);
                setMode('visualizer');
              }}
            />
          </section>
        </div>
          </>
        )}
      </main>

      {/* Floating Resume Socratic Defense Pill */}
      {resumeDefensePending && isDefenseOpen && (
        <button
          type="button"
          onClick={() => {
            setResumeDefensePending(false);
          }}
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-2xl border border-emerald-400/40 animate-bounce"
        >
          <ShieldCheck className="h-4 w-4" />
          <span>Resume Socratic Defense</span>
        </button>
      )}

      {/* Socratic Defense Modal */}
      <SocraticDefenseModal
        isOpen={isDefenseOpen}
        isSuspended={resumeDefensePending}
        onClose={() => {
          setIsDefenseOpen(false);
          setResumeDefensePending(false);
        }}
        challenge={currentChallenge}
        studentCode={code}
        language={language}
        onDefenseComplete={handleDefenseComplete}
        onInspectVisualizer={(target) => {
          const flawStep = VIZ_DATA[currentChallenge.id]?.flawStepIdx ?? 0;
          setVizIsBuggy(target ? target.isBuggy : codeMode === 'buggy');
          setVizFlawStep(target ? target.stepIdx : flawStep);
          setResumeDefensePending(true);
          setMode('visualizer');
        }}
      />
    </div>
  );
}
