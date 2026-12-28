'use client';

import React, { useRef, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Play, RotateCcw, ShieldCheck, Terminal, Copy, Check } from 'lucide-react';
import { ProgrammingLanguage, SUPPORTED_LANGUAGES } from '@/lib/types';

/** CodeMirror editor — loaded client-side only (no SSR) */
const CodeEditorCM = dynamic(
  () => import('./CodeEditorCM').then((m) => m.CodeEditorCM),
  { ssr: false, loading: () => <div className="flex-1 p-3 font-mono text-xs text-slate-400">Loading editor…</div> }
);

interface CodeEditorProps {
  code: string;
  onChange: (value: string) => void;
  language: ProgrammingLanguage;
  onLanguageChange: (lang: ProgrammingLanguage) => void;
  codeMode: 'buggy' | 'correct';
  onCodeModeChange: (mode: 'buggy' | 'correct') => void;
  onExecute: () => void;
  onDefend: () => void;
  onReset: () => void;
  isExecuting: boolean;
  hasSavedDraft?: boolean;
  onKeystroke: (key: string) => void;
  onPaste: (text: string) => void;
}

export function CodeEditor({
  code,
  onChange,
  language,
  onLanguageChange,
  codeMode,
  onCodeModeChange,
  onExecute,
  onDefend,
  onReset,
  isExecuting,
  hasSavedDraft = false,
  onKeystroke,
  onPaste,
}: CodeEditorProps) {
  const [copied, setCopied] = React.useState(false);
  const [fontSize, setFontSize] = React.useState(12);
  const lineCount = code ? code.split('\n').length : 0;
  const charCount = code.length;
  const activeLangLabel = SUPPORTED_LANGUAGES.find((l) => l.id === language)?.shortName || language.toUpperCase();

  const copyToClipboard = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="h-full flex flex-col bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-slate-950/80 border-b border-slate-800 text-xs">
        <div className="flex items-center gap-2 flex-wrap">
          <Terminal className="h-4 w-4 text-indigo-400" />
          <span className="font-semibold text-slate-300">Workspace Editor</span>
          {hasSavedDraft && (
            <span
              className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
              title="Your edits are automatically saved in localStorage for this lab and language"
            >
              Draft saved
            </span>
          )}
          {/* Direct 5-Language Pill Selector */}
          <div className="flex items-center bg-slate-800/90 p-0.5 rounded-lg border border-slate-700" role="group" aria-label="Programming language selector">
            {SUPPORTED_LANGUAGES.map((lang) => (
              <button
                key={lang.id}
                type="button"
                onClick={() => onLanguageChange(lang.id)}
                title={lang.label}
                className={`px-2.5 py-1 rounded text-[11px] transition ${
                  language === lang.id
                    ? 'font-bold bg-[#65c994] text-[#132319] shadow-sm'
                    : 'font-medium text-slate-400 hover:text-slate-200'
                }`}
              >
                {lang.shortName}
              </button>
            ))}
          </div>

          {/* Solution Mode Toggle: Buggy Starter vs Predefined Correct Solution */}
          <div className="flex items-center bg-slate-800/90 p-0.5 rounded-lg border border-slate-700 ml-1">
            <button
              type="button"
              onClick={() => onCodeModeChange('buggy')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium transition ${
                codeMode === 'buggy'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Inspect starter code containing intentional beginner mistake"
            >
              <span>⚠️ Buggy Code (Mistake)</span>
            </button>
            <button
              type="button"
              onClick={() => onCodeModeChange('correct')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium transition ${
                codeMode === 'correct'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Load correct answer"
            >
              <span>✨ Correct Answer</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={copyToClipboard}
            className="flex items-center gap-1 px-2 py-1 rounded bg-slate-800/80 hover:bg-slate-700 text-slate-300 text-xs transition"
            title="Copy code"
          >
            {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
          <button
            onClick={onReset}
            className="flex items-center gap-1 px-2 py-1 rounded bg-slate-800/80 hover:bg-slate-700 text-slate-300 text-xs transition"
            title="Reset starter template"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
          <button
            onClick={onExecute}
            disabled={isExecuting}
            className="flex items-center gap-1.5 px-3 py-1 rounded bg-[#65c994] hover:bg-[#82deae] disabled:opacity-50 text-[#132319] font-bold text-xs transition shadow-sm"
            title={language === 'c' ? 'Compile C code directly to WebAssembly and run in browser' : 'Run solution against automated test suite'}
          >
            <Play className="h-3 w-3 fill-current" />
            <span>
              {isExecuting
                ? language === 'c'
                  ? 'Compiling...'
                  : 'Running...'
                : language === 'c'
                ? 'Compile & Run (WASM)'
                : 'Run Tests'}
            </span>
            <span className="ml-0.5 px-1 py-0.2 rounded text-[9px] font-extrabold bg-[#132319] text-[#65c994]">
              {language === 'c' ? 'WASM 1.0' : 'Test Engine'}
            </span>
            <kbd className="hidden xl:inline-block ml-0.5 px-1 py-0.2 rounded text-[9px] font-mono bg-[#132319]/20 text-[#132319]/80 border border-[#132319]/25">
              Ctrl+↵
            </kbd>
          </button>
          <button
            onClick={onDefend}
            className="flex items-center gap-1.5 px-3 py-1 rounded bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-xs transition shadow-sm"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Submit & Socratic Defend</span>
          </button>
        </div>
      </div>

      {/* Editor Body — CodeMirror 6 with syntax highlighting */}
      <div className="relative flex-1 min-h-0 overflow-hidden font-mono text-xs">
        <CodeEditorCM
          code={code}
          onChange={onChange}
          language={language}
          fontSize={fontSize}
          onKeystroke={onKeystroke}
          onPaste={onPaste}
        />
      </div>

      {/* Compact Editor Status Bar */}
      <div className="flex items-center justify-between gap-2 px-3 py-1.5 bg-slate-950/90 border-t border-slate-800 text-[10.5px] font-mono text-slate-400">
        <div className="flex items-center gap-3">
          <span>{activeLangLabel}</span>
          <span>{lineCount} lines</span>
          <span>{charCount} chars</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setFontSize((s) => Math.max(10, s - 1))}
            disabled={fontSize <= 10}
            className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 border border-slate-700 transition font-sans font-semibold"
            title="Decrease editor font size"
          >
            A−
          </button>
          <span className="w-8 text-center text-slate-300">{fontSize}px</span>
          <button
            type="button"
            onClick={() => setFontSize((s) => Math.min(18, s + 1))}
            disabled={fontSize >= 18}
            className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 border border-slate-700 transition font-sans font-semibold"
            title="Increase editor font size"
          >
            A+
          </button>
        </div>
      </div>
    </div>
  );
}
