import React from 'react';

/**
 * Renders inline **bold** and `code` tokens cleanly without external markdown dependencies.
 */
export function renderInlineTokens(line: string, keyPrefix = 't'): React.ReactNode[] {
  const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={`${keyPrefix}-${i}`} className="text-white font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={`${keyPrefix}-${i}`}
          className="px-1.5 py-0.5 rounded bg-slate-800/90 text-[#7cdda6] font-mono text-[11px] border border-slate-700/70"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={`${keyPrefix}-${i}`}>{part}</React.Fragment>;
  });
}

export function FormattedText({ text }: { text: string }) {
  return <>{renderInlineTokens(text)}</>;
}

export function FormattedBlock({ text }: { text: string }) {
  return (
    <>
      {text.split('\n').map((line, idx) => (
        <div key={idx} className={line.trim() === '' ? 'h-2' : ''}>
          {renderInlineTokens(line, `l-${idx}`)}
        </div>
      ))}
    </>
  );
}
