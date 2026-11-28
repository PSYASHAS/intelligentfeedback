'use client';

/**
 * CodeEditorCM — CodeMirror 6-powered editor with syntax highlighting.
 * Loaded client-side only via dynamic import in CodeEditor.tsx.
 */

import React, { useCallback } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { oneDark } from '@codemirror/theme-one-dark';
import { javascript } from '@codemirror/lang-javascript';
import { java } from '@codemirror/lang-java';
import { python } from '@codemirror/lang-python';
import { cpp } from '@codemirror/lang-cpp';
import { rust } from '@codemirror/lang-rust';
import { go } from '@codemirror/lang-go';
import { php } from '@codemirror/lang-php';
import { EditorView, keymap } from '@codemirror/view';
import { indentWithTab } from '@codemirror/commands';
import { closeBrackets } from '@codemirror/autocomplete';
import { ProgrammingLanguage } from '@/lib/types';

interface CodeEditorCMProps {
  code: string;
  onChange: (value: string) => void;
  language: ProgrammingLanguage;
  onKeystroke: (key: string) => void;
  onPaste: (text: string) => void;
}

/** Map language IDs to CodeMirror extension factories */
function getLanguageExtension(lang: ProgrammingLanguage) {
  switch (lang) {
    case 'javascript':
      return javascript({ jsx: false });
    case 'typescript':
      return javascript({ typescript: true });
    case 'java':
      return java();
    case 'python':
      return python();
    case 'c':
    case 'cpp':
    case 'csharp':
      // CodeMirror's @codemirror/lang-cpp covers C, C++ and C#-ish syntax
      return cpp();
    case 'rust':
      return rust();
    case 'go':
      return go();
    case 'php':
      return php();
    case 'kotlin':
    case 'swift':
    case 'ruby':
      // No dedicated CM6 lang package — fall back to JS highlighting (close enough for keywords)
      return javascript();
    default:
      return javascript();
  }
}

const baseTheme = EditorView.theme({
  '&': {
    backgroundColor: 'transparent !important',
    height: '100%',
    fontSize: '11.5px',
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
  },
  '.cm-content': {
    caretColor: '#7cdda6',
    padding: '12px 12px',
    minHeight: '100%',
  },
  '.cm-scroller': { overflow: 'auto', lineHeight: '1.25rem' },
  '.cm-gutters': {
    backgroundColor: 'rgba(0,0,0,0.25)',
    borderRight: '1px solid rgba(255,255,255,0.06)',
    color: '#4a5568',
    minWidth: '2.75rem',
  },
  '.cm-lineNumbers .cm-gutterElement': { paddingRight: '10px', paddingLeft: '8px' },
  '.cm-cursor': { borderLeftColor: '#7cdda6' },
  '.cm-selectionBackground': { backgroundColor: 'rgba(99,102,241,0.25) !important' },
  '&.cm-focused .cm-selectionBackground': { backgroundColor: 'rgba(99,102,241,0.3) !important' },
  '.cm-activeLine': { backgroundColor: 'rgba(255,255,255,0.025)' },
  '.cm-activeLineGutter': { backgroundColor: 'rgba(255,255,255,0.025)' },
});

export function CodeEditorCM({ code, onChange, language, onKeystroke, onPaste }: CodeEditorCMProps) {
  const handleChange = useCallback(
    (value: string) => {
      onChange(value);
    },
    [onChange]
  );

  const extensions = [
    getLanguageExtension(language),
    oneDark,
    baseTheme,
    closeBrackets(),
    keymap.of([indentWithTab]),
    EditorView.domEventHandlers({
      keydown: (e) => {
        onKeystroke(e.key);
        return false; // don't consume
      },
      paste: (e) => {
        const text = e.clipboardData?.getData('text') ?? '';
        onPaste(text);
        return false;
      },
    }),
  ];

  return (
    <CodeMirror
      value={code}
      onChange={handleChange}
      extensions={extensions}
      theme="none"
      basicSetup={{
        lineNumbers: true,
        highlightActiveLineGutter: true,
        highlightActiveLine: true,
        foldGutter: false,
        dropCursor: false,
        allowMultipleSelections: false,
        indentOnInput: true,
        bracketMatching: true,
        autocompletion: false,
        rectangularSelection: false,
        crosshairCursor: false,
        highlightSelectionMatches: false,
      }}
      style={{ height: '100%' }}
    />
  );
}
