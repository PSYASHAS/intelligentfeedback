import vm from 'node:vm';
import { ProgrammingLanguage } from './types';

const CHALLENGE_FN_MAP: Record<string, string> = {
  find_max: 'findMax',
  count_vowels: 'countVowels',
  even_sum: 'sumEvenNumbers',
  reverse_list: 'reverseArray',
  sum_digits: 'sumDigits',
  binary_search: 'binarySearch',
  stack_ops: 'stackFinalTop',
  circular_queue: 'circularQueueFront',
  linked_list_sum: 'sumLinkedList',
  reverse_with_stack: 'reverseWithStack',
  hash_lookup: 'hashLookup',
  matrix_sum: 'sumMatrix',
  bst_search: 'bstSearch',
};

const PYTHON_FN_MAP: Record<string, string> = {
  find_max: 'findMax(numbers, size)',
  count_vowels: 'countVowels(text)',
  even_sum: 'sumEvenNumbers(arr, size)',
  reverse_list: 'reverseArray(arr, size, result)',
  sum_digits: 'sumDigits(n)',
  binary_search: 'binarySearch(arr, size, target)',
  stack_ops: 'stackFinalTop(ops, size, stack)',
  circular_queue: 'circularQueueFront(ops, size, queue)',
  linked_list_sum: 'sumLinkedList(head)',
  reverse_with_stack: 'reverseWithStack(arr, size, stack, result)',
  hash_lookup: 'hashLookup(arr, size, table, target)',
  matrix_sum: 'sumMatrix(mat, rows, cols)',
  bst_search: 'bstSearch(root, target)',
};

function getTargetFnName(challengeId: string): string {
  return CHALLENGE_FN_MAP[challengeId] || 'reverseArray';
}

function stripLineComment(line: string, commentToken: string): string {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    const prev = i > 0 ? line[i - 1] : '';
    if (ch === "'" && !inDouble && prev !== '\\') inSingle = !inSingle;
    else if (ch === '"' && !inSingle && prev !== '\\') inDouble = !inDouble;
    else if (!inSingle && !inDouble && line.startsWith(commentToken, i)) {
      return line.slice(0, i);
    }
  }
  return line;
}

function replaceFunctionSignatures(code: string): string {
  return code
    .replace(
      /(?:public\s+|private\s+|protected\s+)?(?:static\s+)?(?:pub\s+)?(?:export\s+)?(?:int|fn|func|fun|void|function)\s+(?:findMax|find_max|FindMax)\s*\([^)]*\)[^\{;\n]*(?=\{)/g,
      'function findMax(numbers, size) '
    )
    .replace(
      /(?:public\s+|private\s+|protected\s+)?(?:static\s+)?(?:pub\s+)?(?:export\s+)?(?:int|fn|func|fun|void|function)\s+(?:countVowels|count_vowels|CountVowels)\s*\([^)]*\)[^\{;\n]*(?=\{)/g,
      'function countVowels(text) '
    )
    .replace(
      /(?:public\s+|private\s+|protected\s+)?(?:static\s+)?(?:pub\s+)?(?:export\s+)?(?:int|fn|func|fun|void|function)\s+(?:sumEvenNumbers|sum_even_numbers|SumEvenNumbers)\s*\([^)]*\)[^\{;\n]*(?=\{)/g,
      'function sumEvenNumbers(arr, size) '
    )
    .replace(
      /(?:public\s+|private\s+|protected\s+)?(?:static\s+)?(?:pub\s+)?(?:export\s+)?(?:void|fn|func|fun|function)\s+(?:reverseArray|reverse_array|ReverseArray)\s*\([^)]*\)[^\{;\n]*(?=\{)/g,
      'function reverseArray(arr, size, result) '
    )
    .replace(
      /(?:public\s+|private\s+|protected\s+)?(?:static\s+)?(?:pub\s+)?(?:export\s+)?(?:int|fn|func|fun|function)\s+(?:sumDigits|sum_digits|SumDigits)\s*\(([^)]*)\)[^\{;\n]*(?=\{)/g,
      (_, params) => (/\bnInput\b/.test(params) ? 'function sumDigits(nInput) ' : 'function sumDigits(n) ')
    )
    .replace(
      /(?:public\s+|private\s+|protected\s+)?(?:static\s+)?(?:pub\s+)?(?:export\s+)?(?:int|fn|func|fun|function)\s+(?:binarySearch|binary_search|BinarySearch)\s*\([^)]*\)[^\{;\n]*(?=\{)/g,
      'function binarySearch(arr, size, target) '
    )
    .replace(
      /(?:public\s+|private\s+|protected\s+)?(?:static\s+)?(?:pub\s+)?(?:export\s+)?(?:int|fn|func|fun|function)\s+(?:stackFinalTop|stack_final_top|StackFinalTop)\s*\([^)]*\)[^\{;\n]*(?=\{)/g,
      'function stackFinalTop(ops, size, stack) '
    )
    .replace(
      /(?:public\s+|private\s+|protected\s+)?(?:static\s+)?(?:pub\s+)?(?:export\s+)?(?:int|fn|func|fun|function)\s+(?:circularQueueFront|circular_queue_front|CircularQueueFront)\s*\([^)]*\)[^\{;\n]*(?=\{)/g,
      'function circularQueueFront(ops, size, queue) '
    )
    .replace(
      /(?:public\s+|private\s+|protected\s+)?(?:static\s+)?(?:pub\s+)?(?:export\s+)?(?:int|fn|func|fun|function)\s+(?:sumLinkedList|sum_linked_list|SumLinkedList)\s*\([^)]*\)[^\{;\n]*(?=\{)/g,
      'function sumLinkedList(head) '
    )
    .replace(
      /(?:public\s+|private\s+|protected\s+)?(?:static\s+)?(?:pub\s+)?(?:export\s+)?(?:void|fn|func|fun|function)\s+(?:reverseWithStack|reverse_with_stack|ReverseWithStack)\s*\([^)]*\)[^\{;\n]*(?=\{)/g,
      'function reverseWithStack(arr, size, stack, result) '
    )
    .replace(
      /(?:public\s+|private\s+|protected\s+)?(?:static\s+)?(?:pub\s+)?(?:export\s+)?(?:int|fn|func|fun|function)\s+(?:hashLookup|hash_lookup|HashLookup)\s*\([^)]*\)[^\{;\n]*(?=\{)/g,
      'function hashLookup(arr, size, table, target) '
    )
    .replace(
      /(?:public\s+|private\s+|protected\s+)?(?:static\s+)?(?:pub\s+)?(?:export\s+)?(?:int|fn|func|fun|function)\s+(?:sumMatrix|sum_matrix|SumMatrix)\s*\([^)]*\)[^\{;\n]*(?=\{)/g,
      'function sumMatrix(mat, rows, cols) '
    )
    .replace(
      /(?:public\s+|private\s+|protected\s+)?(?:static\s+)?(?:pub\s+)?(?:export\s+)?(?:int|fn|func|fun|function)\s+(?:bstSearch|bst_search|BstSearch)\s*\([^)]*\)[^\{;\n]*(?=\{)/g,
      'function bstSearch(root, target) '
    );
}

function applyIntegerDivision(js: string): string {
  const withoutComments = js
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .map((line) => stripLineComment(line, '//'))
    .join('\n');

  return withoutComments
    .replace(/(\w+)\s*\/=\s*([^;\n]+)/g, '$1 = Math.trunc(($1) / ($2))')
    .replace(
      /([A-Za-z_]\w*|\([^()]+\)|\d+)\s*\/\s*([A-Za-z_]\w*|\([^()]+\)|\d+)/g,
      'Math.trunc(($1) / ($2))'
    );
}

function transpileTypeScript(code: string): string {
  try {
    // Use real TypeScript compiler diagnostics when available
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const ts = require('typescript') as typeof import('typescript');
    const result = ts.transpileModule(code, {
      reportDiagnostics: true,
      compilerOptions: {
        target: ts.ScriptTarget.ES2020,
        module: ts.ModuleKind.None,
      },
    });
    if (result.diagnostics && result.diagnostics.length > 0) {
      const diag = result.diagnostics[0];
      const msg = ts.flattenDiagnosticMessageText(diag.messageText, '\n');
      const line =
        diag.file && typeof diag.start === 'number'
          ? diag.file.getLineAndCharacterOfPosition(diag.start).line + 1
          : null;
      throw new Error(line ? `Line ${line}: ${msg}` : msg);
    }
    return result.outputText.replace(/\bexport\s+/g, '');
  } catch (err: any) {
    if (err?.code !== 'MODULE_NOT_FOUND') {
      throw err;
    }
  }

  return code
    .replace(/\bexport\s+/g, '')
    .replace(/(\b\w+)\s*:\s*(?:number\[\]|string\[\]|(?:number|string|boolean|void|any)\b)/g, '$1')
    .replace(
      /(function\s+\w+\s*\([^)]*\))\s*:\s*[A-Za-z0-9_<>\[\]\s|]+(\s*\{)/g,
      '$1$2'
    );
}

function validateSemicolonSyntax(code: string, language: ProgrammingLanguage) {
  const needsSemicolons = ['c', 'cpp', 'java'].includes(language);
  if (!needsSemicolons) return;

  const lines = code.split('\n');
  let inBlockComment = false;

  for (let idx = 0; idx < lines.length; idx++) {
    let line = lines[idx];
    if (inBlockComment) {
      const endIdx = line.indexOf('*/');
      if (endIdx === -1) continue;
      line = line.slice(endIdx + 2);
      inBlockComment = false;
    }

    // Strip inline block comments
    line = line.replace(/\/\*[\s\S]*?\*\//g, '');
    const startBlock = line.indexOf('/*');
    if (startBlock !== -1) {
      line = line.slice(0, startBlock);
      inBlockComment = true;
    }

    line = stripLineComment(line, '//').trim();
    if (!line) continue;
    if (
      line.startsWith('#') ||
      line.startsWith('<?') ||
      line.startsWith('?>') ||
      line.startsWith('@') ||
      line.endsWith('{') ||
      line.endsWith('}') ||
      line.endsWith(';') ||
      line.endsWith(',') ||
      line.endsWith(':') ||
      /^(?:if|else\s+if|else|for|while|switch)\b/.test(line)
    ) {
      continue;
    }

    // Multi-line signatures or statements ending with ')' before '{' on next line
    const nextNonEmpty = lines
      .slice(idx + 1)
      .map((l) => stripLineComment(l, '//').trim())
      .find((l) => l.length > 0);
    if (line.endsWith(')') && nextNonEmpty?.startsWith('{')) {
      continue;
    }

    throw new Error(`Syntax error on line ${idx + 1}: expected ';' at end of statement ("${line}")`);
  }
}

function transpileCStyle(code: string, language: ProgrammingLanguage): string {
  let js = code
    .replace(/#include\s*<.*?>/g, '')
    .replace(/#include\s*".*?"/g, '')
    .replace(/using\s+namespace\s+\w+\s*;/g, '')
    .replace(/^\s*import\s+[^;]+;/gm, '')
    .replace(/^\s*using\s+[^;]+;/gm, '')
    .replace(/struct\s+(?:Node|TreeNode)\s*\{[\s\S]*?\}\s*;/g, '')
    .replace(/public\s+static\s+class\s+(?:Node|TreeNode)\s*\{[\s\S]*?\}\s*\}/g, '');

  if (language === 'java') {
    const classRegex = /^\s*(?:public\s+|internal\s+)?class\s+\w+\s*\{/m;
    if (classRegex.test(js)) {
      js = js.replace(classRegex, '').replace(/\}\s*$/, '');
    }
  }

  js = replaceFunctionSignatures(js)
    .replace(/->/g, '.')
    .replace(/\b(?:NULL|nullptr)\b/g, 'null')
    .replace(/std::tolower\s*\(/g, '__tolower(')
    .replace(/\btolower\s*\(/g, '__tolower(')
    .replace(/Character\.toLowerCase\s*\(/g, '__tolower(')
    .replace(/(?:char|Char)\.ToLower\s*\(/g, '__tolower(')
    .replace(/\.ToLower\s*\(\s*\)/g, '.toLowerCase()')
    .replace(/(\w+)\.charAt\s*\(([^)]+)\)/g, '$1[$2]')
    .replace(/\.toCharArray\s*\(\s*\)/g, ".split('')")
    .replace(/\[i\]\s*!=\s*['"]\\0['"]/g, '.length > i')
    .replace(/text\[i\]\s*!=\s*['"]\\0['"]/g, 'i < text.length')
    .replace(/text\[i\]\s*!=\s*0/g, 'i < text.length')
    .replace(/strlen\s*\(([^)]+)\)/g, '($1).length')
    .replace(/\.size\s*\(\s*\)/g, '.length')
    .replace(/\.length\s*\(\s*\)/g, '.length')
    .replace(/\.Length\b/g, '.length')
    .replace(/\bforeach\s*\(\s*(?:var|char|int|string|String)\s+(\w+)\s+in\s+([^)]+)\)/g, 'for (let $1 of $2)')
    .replace(/\b(?:const\s+)?(?:struct\s+(?:Node|TreeNode)\s*\*|(?:Node|TreeNode)\s*\*|(?:Node|TreeNode)\b|std::(?:vector\s*<[^>]+>|string)|vector\s*<[^>]+>|string|String|int\[\]\[\]|int\[\]|size_t|int|char|float|double|long|boolean|bool|var)\s*&?\s+/g, 'let ');

  return applyIntegerDivision(js);
}

function transpileGo(code: string): string {
  let js = code
    .replace(/^\s*package\s+\w+\s*$/gm, '')
    .replace(/^\s*import\s*\([\s\S]*?\)\s*$/gm, '')
    .replace(/^\s*import\s+"[^"]+"\s*$/gm, '');

  js = replaceFunctionSignatures(js)
    .replace(/unicode\.ToLower\s*\(/g, '__tolower(')
    .replace(/strings\.ToLower\s*\(([^)]+)\)/g, 'String($1).toLowerCase()')
    .replace(/\blen\s*\(([^)]+)\)/g, '($1).length')
    .replace(/for\s+_,\s*(\w+)\s*:=\s*range\s+([^\{]+)\{/g, 'for (let $1 of $2) {')
    .replace(/for\s+(\w+)\s*:=\s*([^;]+);\s*([^;]+);\s*([^\{]+)\{/g, 'for (let $1 = $2; $3; $4) {')
    .replace(/\bfor\s+(?!\()([^;\{]+)\{/g, 'while ($1) {')
    .replace(/\bvar\s+(\w+)\s+\w+\s*=/g, 'let $1 =')
    .replace(/^(\s*)(\w+)\s*:=/gm, '$1let $2 =')
    .replace(/\belse\s+if\s+([^\{]+)\{/g, 'else if ($1) {')
    .replace(/\bif\s+([^\{]+)\{/g, 'if ($1) {');

  return applyIntegerDivision(js);
}

function transpileRust(code: string): string {
  let js = replaceFunctionSignatures(code)
    .replace(/\blet\s+(?:mut\s+)?(\w+)\s*:\s*[A-Za-z0-9_]+\s*=/g, 'let $1 =')
    .replace(/\blet\s+mut\s+/g, 'let ')
    .replace(/\s+as\s+(?:i32|usize|isize)\b/g, '')
    .replace(/\.to_ascii_lowercase\s*\(\s*\)/g, '.toLowerCase()')
    .replace(/\.to_lowercase\s*\(\s*\)/g, '.toLowerCase()')
    .replace(/\.chars\s*\(\s*\)/g, '')
    .replace(/\.len\s*\(\s*\)/g, '.length')
    .replace(/for\s+(\w+)\s+in\s+([^.\s]+)\.\.=([^\{]+)\{/g, 'for (let $1 = $2; $1 <= $3; $1++) {')
    .replace(/for\s+(\w+)\s+in\s+([^.\s]+)\.\.([^\{]+)\{/g, 'for (let $1 = $2; $1 < $3; $1++) {')
    .replace(/for\s+(\w+)\s+in\s+([^\{]+)\{/g, 'for (let $1 of $2) {')
    .replace(/\bwhile\s+([^\{]+)\{/g, 'while ($1) {')
    .replace(/\belse\s+if\s+([^\{]+)\{/g, 'else if ($1) {')
    .replace(/\bif\s+([^\{]+)\{/g, 'if ($1) {');

  return applyIntegerDivision(js);
}

function transpileKotlin(code: string): string {
  let js = replaceFunctionSignatures(code)
    .replace(/\b(?:val|var)\s+/g, 'let ')
    .replace(/\.lowercaseChar\s*\(\s*\)/g, '.toLowerCase()')
    .replace(/\.lowercase\s*\(\s*\)/g, '.toLowerCase()')
    .replace(/(\w+)\.size\b/g, '$1.length')
    .replace(/for\s*\(\s*(\w+)\s+in\s+([^)]+?)\s+until\s+([^)]+)\s*\)/g, 'for (let $1 = $2; $1 < $3; $1++)')
    .replace(/for\s*\(\s*(\w+)\s+in\s+([^)]+?)\.\.([^)]+)\s*\)/g, 'for (let $1 = $2; $1 <= $3; $1++)')
    .replace(/for\s*\(\s*(\w+)\s+in\s+([^)]+)\s*\)/g, 'for (let $1 of $2)');

  return applyIntegerDivision(js);
}

function transpileSwift(code: string): string {
  let js = replaceFunctionSignatures(code)
    .replace(/\b(?:var|let)\s+/g, 'let ')
    .replace(/\.lowercased\s*\(\s*\)/g, '.toLowerCase()')
    .replace(/\.count\b/g, '.length')
    .replace(/for\s+(\w+)\s+in\s+([^.\s]+)\.\.\.([^\{]+)\{/g, 'for (let $1 = $2; $1 <= $3; $1++) {')
    .replace(/for\s+(\w+)\s+in\s+([^.\s]+)\.\.<([^\{]+)\{/g, 'for (let $1 = $2; $1 < $3; $1++) {')
    .replace(/for\s+(\w+)\s+in\s+([^\{]+)\{/g, 'for (let $1 of $2) {')
    .replace(/\bwhile\s+([^\{]+)\{/g, 'while ($1) {')
    .replace(/\belse\s+if\s+([^\{]+)\{/g, 'else if ($1) {')
    .replace(/\bif\s+([^\{]+)\{/g, 'if ($1) {');

  return applyIntegerDivision(js);
}

function transpilePhp(code: string): string {
  let js = code
    .replace(/<\?php/gi, '')
    .replace(/\?>/g, '')
    .replace(/&\$/g, '$')
    .replace(/\$([A-Za-z_]\w*)/g, '$1')
    .replace(/\bintdiv\s*\(([^,]+),\s*([^)]+)\)/g, 'Math.trunc(($1) / ($2))')
    .replace(/\b(?:count|strlen)\s*\(([^)]+)\)/g, '($1).length')
    .replace(/\bstrtolower\s*\(([^)]+)\)/g, 'String($1).toLowerCase()')
    .replace(/\bisset\s*\(([^)]+)\)/g, '($1 !== undefined)')
    .replace(/for\s*\(\s*(\w+)\s*=/g, 'for (let $1 =');

  // Ensure local scalar assignments declare with let on first assignment
  const declared = new Set<string>(['numbers', 'size', 'text', 'arr', 'result', 'i', 'n', 'target']);
  js = js
    .split('\n')
    .map((line) => {
      const m = line.match(/^(\s*)([A-Za-z_]\w*)\s*=(?!=)\s*(.+)$/);
      if (m && !declared.has(m[2])) {
        declared.add(m[2]);
        return `${m[1]}let ${m[2]} = ${m[3]}`;
      }
      return line;
    })
    .join('\n');

  return js;
}

function transpilePythonExpr(expr: string): string {
  return expr
    .replace(/\bis\s+not\s+None\b/g, '!== null')
    .replace(/\bis\s+None\b/g, '=== null')
    .replace(/\bTrue\b/g, 'true')
    .replace(/\bFalse\b/g, 'false')
    .replace(/\bNone\b/g, 'null')
    .replace(/\band\b/g, '&&')
    .replace(/\bor\b/g, '||')
    .replace(/\bnot\s+/g, '!')
    .replace(/\blen\s*\(([^)]+)\)/g, '($1).length')
    .replace(/\babs\s*\(([^)]+)\)/g, 'Math.abs($1)')
    .replace(/\.lower\s*\(\s*\)/g, '.toLowerCase()')
    .replace(
      /([A-Za-z_]\w*|\([^()]+\)|\d+)\s*\/\/\s*([A-Za-z_]\w*|\([^()]+\)|\d+)/g,
      'Math.floor(($1) / ($2))'
    )
    .replace(/(\w+)\s+not\s+in\s+\(([^)]+)\)/g, '![$2].includes($1)')
    .replace(/(\w+)\s+in\s+\(([^)]+)\)/g, '[$2].includes($1)')
    .replace(/(\w+)\s+in\s+\[([^\]]+)\]/g, '[$2].includes($1)')
    .replace(/(\w+)\s+in\s+(['"][^'"]+['"])/g, '$2.includes($1)');
}

function transpilePython(code: string, challengeId: string): string {
  const rawLines = code.split('\n');
  const out: string[] = [];
  const indentStack: number[] = [0];
  const declared = new Set<string>(['numbers', 'size', 'text', 'arr', 'result', 'n', 'target', 'ops', 'stack', 'queue', 'head', 'table', 'mat', 'rows', 'cols', 'root']);

  for (const rawLine of rawLines) {
    const clean = stripLineComment(rawLine, '#').replace(/\s+$/, '');
    if (!clean.trim()) continue;

    const indent = clean.match(/^(\s*)/)?.[1].length ?? 0;
    const trimmed = clean.trim();

    while (indent < indentStack[indentStack.length - 1]) {
      indentStack.pop();
      out.push('}');
    }

    if (/^def\s+\w+\s*\([^)]*\)\s*(?:->\s*[^:]+)?\s*:/.test(trimmed)) {
      const signature = PYTHON_FN_MAP[challengeId] || `${getTargetFnName(challengeId)}()`;
      out.push(`function ${signature} {`);
      indentStack.push(indent + 1);
      continue;
    }

    if (trimmed.startsWith('elif ') && trimmed.endsWith(':')) {
      const cond = transpilePythonExpr(trimmed.slice(5, -1).trim());
      out.push(`else if (${cond}) {`);
      indentStack.push(indent + 1);
      continue;
    }

    if (trimmed === 'else:') {
      out.push('else {');
      indentStack.push(indent + 1);
      continue;
    }

    if (trimmed.startsWith('if ') && trimmed.endsWith(':')) {
      const cond = transpilePythonExpr(trimmed.slice(3, -1).trim());
      out.push(`if (${cond}) {`);
      indentStack.push(indent + 1);
      continue;
    }

    if (trimmed.startsWith('while ') && trimmed.endsWith(':')) {
      const cond = transpilePythonExpr(trimmed.slice(6, -1).trim());
      out.push(`while (${cond}) {`);
      indentStack.push(indent + 1);
      continue;
    }

    const rangeTwo = trimmed.match(/^for\s+(\w+)\s+in\s+range\s*\(\s*([^,]+)\s*,\s*([^)]+)\s*\)\s*:$/);
    if (rangeTwo) {
      const [, v, start, end] = rangeTwo;
      out.push(`for (let ${v} = ${transpilePythonExpr(start)}; ${v} < ${transpilePythonExpr(end)}; ${v}++) {`);
      declared.add(v);
      indentStack.push(indent + 1);
      continue;
    }

    const rangeOne = trimmed.match(/^for\s+(\w+)\s+in\s+range\s*\(\s*([^)]+)\s*\)\s*:$/);
    if (rangeOne) {
      const [, v, end] = rangeOne;
      out.push(`for (let ${v} = 0; ${v} < ${transpilePythonExpr(end)}; ${v}++) {`);
      declared.add(v);
      indentStack.push(indent + 1);
      continue;
    }

    const forEach = trimmed.match(/^for\s+(\w+)\s+in\s+(.+)\s*:$/);
    if (forEach) {
      const [, v, iterable] = forEach;
      out.push(`for (let ${v} of ${transpilePythonExpr(iterable)}) {`);
      declared.add(v);
      indentStack.push(indent + 1);
      continue;
    }

    let stmt = transpilePythonExpr(trimmed);
    const assignMatch = stmt.match(/^([A-Za-z_]\w*)\s*=(?!=)\s*(.+)$/);
    if (assignMatch && !declared.has(assignMatch[1])) {
      declared.add(assignMatch[1]);
      stmt = `let ${assignMatch[1]} = ${assignMatch[2]}`;
    }
    out.push(`${stmt};`);
  }

  while (indentStack.length > 1) {
    indentStack.pop();
    out.push('}');
  }

  return out.join('\n');
}

function transpileRuby(code: string, challengeId: string): string {
  const rawLines = code.split('\n');
  const out: string[] = [];
  const declared = new Set<string>(['numbers', 'size', 'text', 'arr', 'result', 'n', 'target', 'ops', 'stack', 'queue', 'head', 'table', 'mat', 'rows', 'cols', 'root']);

  for (const rawLine of rawLines) {
    const clean = stripLineComment(rawLine, '#').trim();
    if (!clean) continue;

    if (/^def\s+\w+\s*\([^)]*\)/.test(clean)) {
      const signature = PYTHON_FN_MAP[challengeId] || `${getTargetFnName(challengeId)}()`;
      out.push(`function ${signature} {`);
      continue;
    }

    if (clean === 'end') {
      out.push('}');
      continue;
    }

    if (clean === 'else') {
      out.push('} else {');
      continue;
    }

    if (clean.startsWith('elsif ')) {
      const cond = clean.slice(6).replace(/\.downcase/g, '.toLowerCase()');
      out.push(`} else if (${cond}) {`);
      continue;
    }

    if (clean.startsWith('if ')) {
      const cond = clean.slice(3).replace(/\.downcase/g, '.toLowerCase()');
      out.push(`if (${cond}) {`);
      continue;
    }

    if (clean.startsWith('while ')) {
      const cond = clean.slice(6).replace(/\.downcase/g, '.toLowerCase()');
      out.push(`while (${cond}) {`);
      continue;
    }

    const forExcl = clean.match(/^for\s+(\w+)\s+in\s+([^\s.]+)\.\.\.([^\s]+)$/);
    if (forExcl) {
      const [, v, start, end] = forExcl;
      declared.add(v);
      out.push(`for (let ${v} = ${start}; ${v} < ${end}; ${v}++) {`);
      continue;
    }

    const forIncl = clean.match(/^for\s+(\w+)\s+in\s+([^\s.]+)\.\.([^\s]+)$/);
    if (forIncl) {
      const [, v, start, end] = forIncl;
      declared.add(v);
      out.push(`for (let ${v} = ${start}; ${v} <= ${end}; ${v}++) {`);
      continue;
    }

    const eachChar = clean.match(/^(.+?)\.each_char\s+do\s+\|(\w+)\|$/);
    if (eachChar) {
      const [, expr, v] = eachChar;
      declared.add(v);
      out.push(`for (let ${v} of ${expr.replace(/\.downcase/g, '.toLowerCase()')}) {`);
      continue;
    }

    let stmt = clean.replace(/\.downcase/g, '.toLowerCase()');
    const assignMatch = stmt.match(/^([A-Za-z_]\w*)\s*=(?!=)\s*(.+)$/);
    if (assignMatch && !declared.has(assignMatch[1])) {
      declared.add(assignMatch[1]);
      stmt = `let ${assignMatch[1]} = ${assignMatch[2]}`;
    }
    out.push(`${stmt};`);
  }

  return applyIntegerDivision(out.join('\n'));
}

export function compileAndRunSolution(
  code: string,
  language: ProgrammingLanguage,
  challengeId: string
) {
  validateSemicolonSyntax(code, language);
  let js = code;

  switch (language) {
    case 'javascript':
      js = code;
      break;
    case 'c':
    case 'cpp':
    case 'java':
      js = transpileCStyle(code, language);
      break;
    case 'python':
      js = transpilePython(code, challengeId);
      break;
    default:
      js = transpileCStyle(code, 'c');
  }

  const fnName = getTargetFnName(challengeId);
  const helper = `const __tolower = (c) => (typeof c === 'number' ? String.fromCharCode(c).toLowerCase() : String(c).toLowerCase());`;
  const wrappedCode = `'use strict';\n${helper}\n${js};\n(typeof ${fnName} === 'function' ? ${fnName} : null);`;

  const context = vm.createContext({});
  const compiledFn = vm.runInContext(wrappedCode, context, { timeout: 1000 });

  if (typeof compiledFn !== 'function') {
    throw new Error(`Expected function "${fnName}" was not defined or could not be parsed.`);
  }

  // Wrap each test invocation in vm timeout by executing via a short-lived script call inside the context
  return (...args: unknown[]) => {
    context.__args = args;
    context.__fn = compiledFn;
    try {
      return vm.runInContext('__fn(...__args)', context, { timeout: 1000 });
    } catch (err: any) {
      if (err?.code === 'ERR_SCRIPT_EXECUTION_TIMEOUT') {
        throw new Error('Execution timed out after 1000ms (possible infinite loop).');
      }
      throw err;
    }
  };
}
