export interface VizVar {
  label: string;
  val: string | number;
  role: string;
  color: 'rose' | 'cyan' | 'blue' | 'emerald' | 'amber' | 'purple';
  isBug?: boolean;
}

export type VizLayout = 'array' | 'stack' | 'circular_queue' | 'linked_list' | 'stack_compare' | 'hash_table' | 'matrix' | 'bst';

export interface VizListNode {
  val: number;
  addr: string;
  nextAddr: string;
  skipped?: boolean;
}

export interface VizBstNode {
  val: number;
  row: number;
  col: number; // 0..6 grid column for clean SVG/flex positioning
  state?: 'idle' | 'active' | 'visited' | 'bug';
}

export interface VizStep {
  codeLine: string;
  vars: VizVar[];
  activeIdx?: number;
  currentMaxIdx?: number;
  activeLow?: number;
  activeHigh?: number;
  activeMid?: number;
  activeRightIdx?: number;
  currentArr?: Array<string | number>;
  stackArr?: Array<string | number>;
  stackTop?: number;
  queueArr?: Array<string | number>;
  queueFront?: number;
  queueRear?: number;
  queueCount?: number;
  listNodes?: VizListNode[];
  currNodeIdx?: number;
  auxResultArr?: Array<string | number>;
  hashBuckets?: Array<string | number>;
  hashActiveBucket?: number;
  hashProbeFrom?: number;
  hashKey?: number;
  matrixGrid?: number[][];
  matrixRow?: number;
  matrixCol?: number;
  matrixOutOfBounds?: boolean;
  bstNodes?: VizBstNode[];
  bstEdges?: Array<{ fromVal: number; toVal: number }>;
  bstTarget?: number;
  bstCurrVal?: number | 'NULL';
  invariantBadge: string;
  invariantType: 'violated' | 'info' | 'ok';
  explanation: string;
}

export interface VizScenario {
  name: string;
  data: unknown;
}

export interface VizChallengeDef {
  fnName: string;
  layout?: VizLayout;
  flawStepIdx: number;
  scenarios: VizScenario[];
  generateTrace: (scenarioIdx: number, isBuggy: boolean) => {
    arr: Array<string | number>;
    steps: VizStep[];
  };
}

export const VIZ_DATA: Record<string, VizChallengeDef> = {
  find_max: {
    fnName: 'findMax(numbers, size)',
    flawStepIdx: 1,
    scenarios: [
      { name: 'Scenario 1: [-12, -45, -7, -23] (All Negative — Flaw Exposed)', data: [-12, -45, -7, -23] },
      { name: 'Scenario 2: [-8, -3, -10] (All Negative — Flaw Exposed)', data: [-8, -3, -10] },
      { name: 'Scenario 3: [-50, -5, -20] (All Negative — Flaw Exposed)', data: [-50, -5, -20] },
    ],
    generateTrace(scenarioIdx, isBuggy) {
      const arr = (this.scenarios[scenarioIdx]?.data as number[]) || [-12, -45, -7, -23];
      const size = arr.length;
      const steps: VizStep[] = [];

      if (isBuggy) {
        steps.push({
          codeLine: 'int max = 0; // BUGGY STARTER CODE: Assumes inputs are positive',
          vars: [
            { label: 'Maximum (max)', val: 0, role: 'Unsafe assumption: 0', color: 'rose', isBug: true },
            { label: 'Loop Index (i)', val: 0, role: 'Will start checking at 0', color: 'cyan' },
            { label: 'Array Size', val: size, role: `Total numbers: ${size}`, color: 'blue' },
          ],
          activeIdx: 0,
          currentMaxIdx: -1,
          invariantBadge: 'BUGGY INITIALIZATION',
          invariantType: 'violated',
          explanation:
            "Initialization Bug: 'max' is initialized to 0. Since all numbers in this array are negative, 0 is greater than ALL of them!",
        });

        for (let i = 0; i < size; i++) {
          const val = arr[i];
          steps.push({
            codeLine: `if (numbers[${i}] > max) // (${val} > 0 -> FALSE)`,
            vars: [
              { label: 'Loop Index (i)', val: i, role: `Inspecting index ${i}`, color: 'cyan' },
              { label: 'Current Number', val, role: `${val} is NOT > 0`, color: 'emerald' },
              { label: 'Maximum (max)', val: 0, role: 'Stuck at 0! Condition is FALSE', color: 'rose', isBug: true },
              { label: 'Array Size', val: size, role: `Total numbers: ${size}`, color: 'blue' },
            ],
            activeIdx: i,
            currentMaxIdx: -1,
            invariantBadge: 'FLAW: MAX NOT UPDATED',
            invariantType: 'violated',
            explanation: `Checking index ${i}: Is ${val} > 0? No, condition is FALSE. Variable 'max' remains stuck at 0!`,
          });
        }

        const expected = Math.max(...arr);
        steps.push({
          codeLine: `return max; // Returns 0 (Wrong! True maximum is ${expected})`,
          vars: [
            { label: 'Returned Value', val: 0, role: `Incorrect result! Expected ${expected}`, color: 'rose', isBug: true },
            { label: 'Array Size', val: size, role: 'Finished traversal', color: 'blue' },
          ],
          activeIdx: -1,
          currentMaxIdx: -1,
          invariantBadge: 'TEST FAILED',
          invariantType: 'violated',
          explanation: `CRITICAL FAILURE: The buggy starter code returned 0 because no negative number exceeded 0. The correct answer was ${expected}!`,
        });
      } else {
        let currentMax = arr[0];
        let maxIdx = 0;

        steps.push({
          codeLine: `int max = numbers[0]; // CORRECT CODE: Anchored to first element (${arr[0]})`,
          vars: [
            { label: 'Maximum (max)', val: arr[0], role: 'Anchored to numbers[0]', color: 'amber' },
            { label: 'Loop Index (i)', val: 1, role: 'Starts loop at index 1', color: 'cyan' },
            { label: 'Array Size', val: size, role: `Total numbers: ${size}`, color: 'blue' },
          ],
          activeIdx: 0,
          currentMaxIdx: 0,
          invariantBadge: 'SAFE INITIALIZATION',
          invariantType: 'ok',
          explanation: `Safe Initialization: 'max' starts at numbers[0] (${arr[0]}). This guarantees max is an actual number from the array.`,
        });

        for (let i = 1; i < size; i++) {
          const val = arr[i];
          const isGreater = val > currentMax;
          const oldMax = currentMax;
          if (isGreater) {
            currentMax = val;
            maxIdx = i;
          }

          steps.push({
            codeLine: `if (numbers[${i}] > max) // (${val} > ${oldMax} -> ${isGreater ? 'TRUE' : 'FALSE'})`,
            vars: [
              { label: 'Loop Index (i)', val: i, role: `Inspecting index ${i}`, color: 'cyan' },
              { label: 'Current Number', val, role: `Element at index ${i}`, color: 'emerald' },
              {
                label: 'Maximum (max)',
                val: currentMax,
                role: isGreater ? `Updated: ${oldMax} -> ${currentMax}` : `Kept: ${currentMax}`,
                color: 'amber',
              },
              { label: 'Array Size', val: size, role: `Total numbers: ${size}`, color: 'blue' },
            ],
            activeIdx: i,
            currentMaxIdx: maxIdx,
            invariantBadge: isGreater ? 'NEW MAX FOUND' : 'INVARIANT HELD',
            invariantType: isGreater ? 'info' : 'ok',
            explanation:
              `Checking index ${i}: Comparing ${val} against current max (${oldMax}). ` +
              (isGreater
                ? `Since ${val} > ${oldMax}, 'max' is updated to ${val}!`
                : `${val} is not greater than ${oldMax}, so max stays ${oldMax}.`),
          });
        }

        steps.push({
          codeLine: `return max; // Returns ${currentMax} (Correct!)`,
          vars: [
            { label: 'Returned Value', val: currentMax, role: 'Successfully found true maximum', color: 'emerald' },
            { label: 'Array Size', val: size, role: 'Finished traversal', color: 'blue' },
          ],
          activeIdx: -1,
          currentMaxIdx: maxIdx,
          invariantBadge: 'PASSED (CORRECT)',
          invariantType: 'ok',
          explanation: `SUCCESS: The loop examined all elements and successfully returned the true maximum: ${currentMax}.`,
        });
      }

      return { arr, steps };
    },
  },

  count_vowels: {
    fnName: 'countVowels(text)',
    flawStepIdx: 1,
    scenarios: [
      { name: "Scenario 1: 'Apple' (Uppercase 'A' skipped by bug)", data: 'Apple' },
      { name: "Scenario 2: 'PROGRAMMING' (Uppercase 'O','A','I' skipped)", data: 'PROGRAMMING' },
      { name: "Scenario 3: 'AI_LAB' (All uppercase vowels skipped)", data: 'AI_LAB' },
    ],
    generateTrace(scenarioIdx, isBuggy) {
      const text = (this.scenarios[scenarioIdx]?.data as string) || 'Apple';
      const chars = text.split('');
      const steps: VizStep[] = [];

      if (isBuggy) {
        let count = 0;
        steps.push({
          codeLine: "int count = 0; // BUGGY STARTER CODE: Only tests lowercase a,e,i,o,u",
          vars: [
            { label: 'Vowel Count', val: 0, role: 'Counter initialized', color: 'rose', isBug: true },
            { label: 'Letter Index (i)', val: 0, role: 'Starting at letter 0', color: 'cyan' },
          ],
          activeIdx: 0,
          invariantBadge: 'CASE FLAW PRESENT',
          invariantType: 'violated',
          explanation:
            "Starter Bug: The code checks 'ch == 'a' || ch == 'e'...'. Because ASCII 'A' (65) != 'a' (97), uppercase letters will be skipped!",
        });

        for (let i = 0; i < chars.length; i++) {
          const ch = chars[i];
          const isLowerVowel = ['a', 'e', 'i', 'o', 'u'].includes(ch);
          const isUpperVowel = ['A', 'E', 'I', 'O', 'U'].includes(ch);
          if (isLowerVowel) count++;

          steps.push({
            codeLine: `if (text[${i}] == 'a' || ... ) // Letter: '${ch}' (ASCII ${ch.charCodeAt(0)})`,
            vars: [
              { label: 'Letter Index (i)', val: i, role: `Testing letter index ${i}`, color: 'cyan' },
              {
                label: 'Letter',
                val: `'${ch}'`,
                role: isUpperVowel ? 'Uppercase vowel SKIPPED!' : isLowerVowel ? 'Lowercase vowel found' : 'Consonant',
                color: isUpperVowel ? 'rose' : 'emerald',
                isBug: isUpperVowel,
              },
              {
                label: 'Vowel Count',
                val: count,
                role: isUpperVowel ? 'MISSED (Count not increased)' : `Count is ${count}`,
                color: isUpperVowel ? 'rose' : 'amber',
                isBug: isUpperVowel,
              },
            ],
            activeIdx: i,
            invariantBadge: isUpperVowel ? 'UPPERCASE VOWEL MISSED' : isLowerVowel ? 'VOWEL FOUND' : 'CONSONANT',
            invariantType: isUpperVowel ? 'violated' : isLowerVowel ? 'info' : 'ok',
            explanation: isUpperVowel
              ? `CASE BUG: '${ch}' is an uppercase vowel! The code only compared against lowercase 'a,e,i,o,u', so this vowel was ignored!`
              : isLowerVowel
              ? `Detected lowercase vowel '${ch}'. Count increased to ${count}.`
              : `'${ch}' is not a vowel.`,
          });
        }

        const trueVowels = chars.filter((c) => ['a', 'e', 'i', 'o', 'u'].includes(c.toLowerCase())).length;
        steps.push({
          codeLine: `return count; // Returns ${count} (Wrong! Expected: ${trueVowels})`,
          vars: [{ label: 'Returned Count', val: count, role: 'Wrong! Missed uppercase vowels', color: 'rose', isBug: true }],
          activeIdx: -1,
          invariantBadge: 'TEST FAILED',
          invariantType: 'violated',
          explanation: `FAILED: Returned ${count} instead of ${trueVowels}. Fix by calling tolower() from <ctype.h>.`,
        });
      } else {
        let count = 0;
        steps.push({
          codeLine: 'int count = 0; // CORRECT CODE: Uses tolower() for case insensitivity',
          vars: [
            { label: 'Vowel Count', val: 0, role: 'Counter initialized', color: 'amber' },
            { label: 'Letter Index (i)', val: 0, role: 'Starting at letter 0', color: 'cyan' },
          ],
          activeIdx: 0,
          invariantBadge: 'INVARIANT SAFE',
          invariantType: 'ok',
          explanation: 'Correct Code: Uses tolower() so uppercase and lowercase vowels are both recognized.',
        });

        for (let i = 0; i < chars.length; i++) {
          const ch = chars[i];
          const isVowel = ['a', 'e', 'i', 'o', 'u'].includes(ch.toLowerCase());
          const oldCount = count;
          if (isVowel) count++;

          steps.push({
            codeLine: `if (isVowel(tolower(text[${i}]))) // '${ch}' -> '${ch.toLowerCase()}'`,
            vars: [
              { label: 'Letter Index (i)', val: i, role: `Testing letter index ${i}`, color: 'cyan' },
              { label: 'Letter', val: `'${ch}'`, role: isVowel ? 'Vowel recognized!' : 'Consonant', color: 'emerald' },
              { label: 'Vowel Count', val: count, role: isVowel ? `Increased: ${oldCount} -> ${count}` : `Count is ${count}`, color: 'amber' },
            ],
            activeIdx: i,
            invariantBadge: isVowel ? 'VOWEL RECOGNIZED' : 'CONSONANT',
            invariantType: isVowel ? 'info' : 'ok',
            explanation: isVowel ? `Recognized vowel '${ch}'! Count increased to ${count}.` : `'${ch}' is not a vowel.`,
          });
        }

        steps.push({
          codeLine: `return count; // Returns ${count} (Correct!)`,
          vars: [{ label: 'Returned Count', val: count, role: 'All vowels correctly counted', color: 'emerald' }],
          activeIdx: -1,
          invariantBadge: 'PASSED (CORRECT)',
          invariantType: 'ok',
          explanation: `SUCCESS: Accurately recognized and counted all ${count} vowels.`,
        });
      }

      return { arr: chars.map((c) => `'${c}'`), steps };
    },
  },

  even_sum: {
    fnName: 'sumEvenNumbers(arr, size)',
    flawStepIdx: 0,
    scenarios: [
      { name: 'Scenario 1: [2, 4, 6] (Bug skips arr[0]=2, returns 10 instead of 12)', data: [2, 4, 6] },
      { name: 'Scenario 2: [10, 20, 30] (Bug skips arr[0]=10, returns 50 instead of 60)', data: [10, 20, 30] },
      { name: 'Scenario 3: [8, 2, 4] (Bug skips arr[0]=8, returns 6 instead of 14)', data: [8, 2, 4] },
    ],
    generateTrace(scenarioIdx, isBuggy) {
      const arr = (this.scenarios[scenarioIdx]?.data as number[]) || [2, 4, 6];
      const size = arr.length;
      const steps: VizStep[] = [];

      if (isBuggy) {
        let sum = 0;
        steps.push({
          codeLine: 'for (int i = 1; i <= size; i++) // BUGGY STARTER: Starts at i=1, skipping arr[0]!',
          vars: [
            { label: 'Even Sum', val: 0, role: 'Starting sum', color: 'rose', isBug: true },
            { label: 'Loop Index (i)', val: 1, role: 'SKIPPED INDEX 0!', color: 'rose', isBug: true },
            { label: 'Skipped Element', val: arr[0], role: `arr[0] (${arr[0]}) was NEVER visited!`, color: 'rose', isBug: true },
          ],
          activeIdx: 1,
          invariantBadge: 'arr[0] SKIPPED',
          invariantType: 'violated',
          explanation: `1-Based Indexing Bug: C arrays start at index 0! Because the code wrote 'int i = 1', the first number arr[0] (${arr[0]}) is never visited!`,
        });

        for (let i = 1; i < size; i++) {
          const val = arr[i];
          sum += val;
          steps.push({
            codeLine: `sum += arr[${i}]; // Adding arr[${i}] = ${val}`,
            vars: [
              { label: 'Loop Index (i)', val: i, role: `Reading index ${i}`, color: 'cyan' },
              { label: 'Current Item', val, role: `Element ${val}`, color: 'emerald' },
              { label: 'Even Sum', val: sum, role: `Sum is ${sum} (Missing arr[0] = ${arr[0]})`, color: 'rose', isBug: true },
            ],
            activeIdx: i,
            invariantBadge: 'MISSING FIRST NUMBER',
            invariantType: 'violated',
            explanation: `Added ${val} to sum. Notice that arr[0] (${arr[0]}) was skipped and is missing from this sum!`,
          });
        }

        const trueSum = arr.reduce((a, b) => a + b, 0);
        steps.push({
          codeLine: `return sum; // Returns ${sum} (Wrong! Expected: ${trueSum})`,
          vars: [{ label: 'Returned Sum', val: sum, role: `Wrong! Missed arr[0] = ${arr[0]}`, color: 'rose', isBug: true }],
          activeIdx: -1,
          invariantBadge: 'TEST FAILED',
          invariantType: 'violated',
          explanation: `FAILED: Returned ${sum} instead of ${trueSum} because arr[0] (${arr[0]}) was omitted. Change loop to start at i = 0.`,
        });
      } else {
        let sum = 0;
        steps.push({
          codeLine: 'for (int i = 0; i < size; i++) // CORRECT CODE: Traverses 0 to size - 1',
          vars: [
            { label: 'Even Sum', val: 0, role: 'Starting sum', color: 'amber' },
            { label: 'Loop Index (i)', val: 0, role: 'Starts at index 0', color: 'cyan' },
          ],
          activeIdx: 0,
          invariantBadge: '0-INDEXED TRAVERSAL',
          invariantType: 'ok',
          explanation: 'Correct Loop: Starts at index 0, visiting every element from beginning to end.',
        });

        for (let i = 0; i < size; i++) {
          const val = arr[i];
          const oldSum = sum;
          sum += val;
          steps.push({
            codeLine: `sum += arr[${i}]; // Adding arr[${i}] = ${val}`,
            vars: [
              { label: 'Loop Index (i)', val: i, role: `Index ${i}`, color: 'cyan' },
              { label: 'Current Item', val, role: `Element ${val}`, color: 'emerald' },
              { label: 'Even Sum', val: sum, role: `${oldSum} + ${val} = ${sum}`, color: 'amber' },
            ],
            activeIdx: i,
            invariantBadge: 'ELEMENT INCLUDED',
            invariantType: 'info',
            explanation: `Added arr[${i}] (${val}) to sum. Sum is now ${sum}.`,
          });
        }

        steps.push({
          codeLine: `return sum; // Returns ${sum} (Correct!)`,
          vars: [{ label: 'Returned Sum', val: sum, role: 'Correct sum of all elements', color: 'emerald' }],
          activeIdx: -1,
          invariantBadge: 'PASSED (CORRECT)',
          invariantType: 'ok',
          explanation: `SUCCESS: All elements included. Returned correct total: ${sum}.`,
        });
      }

      return { arr, steps };
    },
  },

  reverse_list: {
    fnName: 'reverseArray(arr, size, result)',
    flawStepIdx: 1,
    scenarios: [
      { name: 'Scenario 1: [1, 2, 3, 4] (Bug duplicates forward instead of reversing)', data: [1, 2, 3, 4] },
      { name: 'Scenario 2: [10, 20, 30] (Bug duplicates forward instead of reversing)', data: [10, 20, 30] },
    ],
    generateTrace(scenarioIdx, isBuggy) {
      const arr = (this.scenarios[scenarioIdx]?.data as number[]) || [1, 2, 3, 4];
      const size = arr.length;
      const steps: VizStep[] = [];

      if (isBuggy) {
        const currentResult: number[] = [];
        steps.push({
          codeLine: 'for (int i = 0; i < size; i++) result[i] = arr[i]; // BUGGY: Forward copy!',
          vars: [
            { label: 'Operation', val: 'Forward Copy', role: 'Bug: Copies in same order', color: 'rose', isBug: true },
            { label: 'Index (i)', val: 0, role: 'Starting at 0', color: 'cyan' },
          ],
          activeIdx: 0,
          currentArr: [...arr],
          invariantBadge: 'FORWARD COPY BUG',
          invariantType: 'violated',
          explanation:
            "Starter Bug: The code does 'result[i] = arr[i]'. This copies the array in forward order, creating an unreversed duplicate!",
        });

        for (let i = 0; i < size; i++) {
          currentResult[i] = arr[i];
          steps.push({
            codeLine: `result[${i}] = arr[${i}]; // result[${i}] = ${arr[i]}`,
            vars: [
              { label: 'Index (i)', val: i, role: `Index ${i}`, color: 'cyan' },
              { label: 'Source Item', val: arr[i], role: `Element ${arr[i]}`, color: 'emerald' },
              { label: 'Target Item', val: currentResult[i], role: 'Copied forward (Unreversed!)', color: 'rose', isBug: true },
            ],
            activeIdx: i,
            currentArr: [...arr],
            invariantBadge: 'UNREVERSED COPY',
            invariantType: 'violated',
            explanation: `Copied ${arr[i]} into result[${i}]. It should have been placed at index ${size - 1 - i}!`,
          });
        }

        steps.push({
          codeLine: `// Result: [${currentResult.join(', ')}] (Unreversed! Expected: [${[...arr].reverse().join(', ')}])`,
          vars: [{ label: 'Result Buffer', val: `[${currentResult.join(', ')}]`, role: 'Wrong! Unreversed copy', color: 'rose', isBug: true }],
          activeIdx: -1,
          currentArr: [...arr],
          invariantBadge: 'TEST FAILED',
          invariantType: 'violated',
          explanation: "FAILED: The array was duplicated rather than reversed. Fix by setting 'result[i] = arr[size - 1 - i];'.",
        });
      } else {
        const currentResult: number[] = [];
        steps.push({
          codeLine: 'for (int i = 0; i < size; i++) result[i] = arr[size - 1 - i]; // CORRECT',
          vars: [
            { label: 'Operation', val: 'Reverse Mapping', role: 'size - 1 - i indexing', color: 'amber' },
            { label: 'Index (i)', val: 0, role: 'Starting at 0', color: 'cyan' },
          ],
          activeIdx: 0,
          currentArr: [...arr],
          invariantBadge: 'REVERSE MAPPING',
          invariantType: 'ok',
          explanation: "Correct Code: Maps elements from the tail of 'arr' into the front of 'result'.",
        });

        for (let i = 0; i < size; i++) {
          const srcIdx = size - 1 - i;
          currentResult[i] = arr[srcIdx];
          steps.push({
            codeLine: `result[${i}] = arr[${srcIdx}]; // result[${i}] = ${arr[srcIdx]}`,
            vars: [
              { label: 'Target Index', val: i, role: `result[${i}]`, color: 'cyan' },
              { label: 'Source Index', val: srcIdx, role: `arr[${srcIdx}]`, color: 'purple' },
              { label: 'Copied Item', val: arr[srcIdx], role: `Placed into index ${i}`, color: 'emerald' },
            ],
            activeIdx: srcIdx,
            currentArr: [...arr],
            invariantBadge: 'TAIL-TO-HEAD MAPPING',
            invariantType: 'info',
            explanation: `Copied tail element arr[${srcIdx}] (${arr[srcIdx]}) into result[${i}].`,
          });
        }

        steps.push({
          codeLine: `// Result: [${currentResult.join(', ')}] (Successfully reversed!)`,
          vars: [{ label: 'Result Buffer', val: `[${currentResult.join(', ')}]`, role: 'Properly reversed', color: 'emerald' }],
          activeIdx: -1,
          currentArr: [...arr],
          invariantBadge: 'PASSED (CORRECT)',
          invariantType: 'ok',
          explanation: `SUCCESS: The array was successfully reversed to [${currentResult.join(', ')}].`,
        });
      }

      return { arr, steps };
    },
  },

  sum_digits: {
    fnName: 'sumDigits(n)',
    flawStepIdx: 1,
    scenarios: [
      { name: 'Scenario 1: -456 (Negative number fails while (n > 0))', data: -456 },
      { name: 'Scenario 2: -502 (Negative number fails while (n > 0))', data: -502 },
      { name: 'Scenario 3: -9 (Negative number fails while (n > 0))', data: -9 },
    ],
    generateTrace(scenarioIdx, isBuggy) {
      const origN = (this.scenarios[scenarioIdx]?.data as number) ?? -456;
      const steps: VizStep[] = [];

      if (isBuggy) {
        steps.push({
          codeLine: 'int total = 0; while (n > 0) // BUGGY: Skips on negative numbers!',
          vars: [
            { label: 'Input (n)', val: origN, role: 'Negative input', color: 'rose', isBug: true },
            { label: 'Digit Sum', val: 0, role: 'Starting at 0', color: 'rose', isBug: true },
          ],
          activeIdx: 0,
          invariantBadge: 'LOOP GUARD FLAW',
          invariantType: 'violated',
          explanation: `Starter Bug: The loop checks 'while (n > 0)' directly. For negative number ${origN}, the loop condition is immediately FALSE and terminates!`,
        });

        steps.push({
          codeLine: `while (${origN} > 0) -> FALSE! Loop terminates immediately.`,
          vars: [
            { label: 'while (n > 0)', val: 'FALSE', role: `${origN} is not > 0`, color: 'rose', isBug: true },
            { label: 'Digit Sum', val: 0, role: 'No digits extracted!', color: 'rose', isBug: true },
          ],
          activeIdx: 0,
          invariantBadge: 'PREMATURE LOOP EXIT',
          invariantType: 'violated',
          explanation: 'The loop condition failed on step 1. The loop never ran!',
        });

        const expected = String(Math.abs(origN))
          .split('')
          .reduce((a, b) => a + Number(b), 0);
        steps.push({
          codeLine: `return total; // Returns 0 (Wrong! Expected: ${expected})`,
          vars: [{ label: 'Returned Sum', val: 0, role: `Wrong! Expected ${expected}`, color: 'rose', isBug: true }],
          activeIdx: -1,
          invariantBadge: 'TEST FAILED',
          invariantType: 'violated',
          explanation: `FAILED: Returned 0 instead of ${expected}. Fix by normalizing negative inputs: 'if (n < 0) n = -n;'.`,
        });
      } else {
        const n = Math.abs(origN);
        let sum = 0;

        steps.push({
          codeLine: `if (n < 0) n = -n; // CORRECT: Normalized ${origN} -> ${n}`,
          vars: [
            { label: 'Normalized (n)', val: n, role: `Positive magnitude: ${n}`, color: 'cyan' },
            { label: 'Digit Sum', val: 0, role: 'Starting at 0', color: 'amber' },
          ],
          activeIdx: 0,
          invariantBadge: 'NEGATIVE GUARD OK',
          invariantType: 'ok',
          explanation: `Correct Code: Normalizes negative input to positive ${n} before entering the extraction loop.`,
        });

        let tempN = n;
        while (tempN > 0) {
          const digit = tempN % 10;
          const oldSum = sum;
          sum += digit;
          tempN = Math.floor(tempN / 10);

          steps.push({
            codeLine: `total += n % 10; n /= 10; // Extracted digit: ${digit}`,
            vars: [
              { label: 'Extracted Digit', val: digit, role: 'Last digit (% 10)', color: 'emerald' },
              { label: 'Digit Sum', val: sum, role: `${oldSum} + ${digit} = ${sum}`, color: 'amber' },
              { label: 'Remaining n', val: tempN, role: 'Divided by 10', color: 'blue' },
            ],
            activeIdx: 0,
            invariantBadge: 'DIGIT EXTRACTED',
            invariantType: 'info',
            explanation: `Extracted digit ${digit}. Sum is now ${sum}. Remaining number is ${tempN}.`,
          });
        }

        steps.push({
          codeLine: `return total; // Returns ${sum} (Correct!)`,
          vars: [{ label: 'Returned Sum', val: sum, role: 'Correct sum of digits', color: 'emerald' }],
          activeIdx: -1,
          invariantBadge: 'PASSED (CORRECT)',
          invariantType: 'ok',
          explanation: `SUCCESS: Accurately computed sum of digits for ${origN} = ${sum}.`,
        });
      }

      return { arr: [origN], steps };
    },
  },

  binary_search: {
    fnName: 'binarySearch(arr, size, target)',
    flawStepIdx: 2,
    scenarios: [
      { name: 'Scenario 1: [2, 4, 6, 8], target: 8 (Tail element missed when left==right)', data: { arr: [2, 4, 6, 8], target: 8 } },
      { name: 'Scenario 2: [7], target: 7 (Single element missed when left==right)', data: { arr: [7], target: 7 } },
      { name: 'Scenario 3: [1, 3, 5], target: 5 (Last element missed)', data: { arr: [1, 3, 5], target: 5 } },
    ],
    generateTrace(scenarioIdx, isBuggy) {
      const payload = (this.scenarios[scenarioIdx]?.data as { arr: number[]; target: number }) || {
        arr: [2, 4, 6, 8],
        target: 8,
      };
      const { arr, target } = payload;
      const size = arr.length;
      const steps: VizStep[] = [];

      if (isBuggy) {
        let left = 0;
        let right = size - 1;

        steps.push({
          codeLine: 'while (left < right) // BUGGY: Strict < exits early when left == right!',
          vars: [
            { label: 'Left Pointer', val: 0, role: 'Left bound', color: 'cyan' },
            { label: 'Right Pointer', val: right, role: 'Right bound', color: 'purple' },
            { label: 'Target', val: target, role: `Searching for ${target}`, color: 'amber' },
          ],
          activeLow: left,
          activeHigh: right,
          activeMid: -1,
          invariantBadge: 'INTERVAL FLAW (left < right)',
          invariantType: 'violated',
          explanation:
            "Starter Bug: The loop uses 'while (left < right)'. When only 1 element remains (left == right), the loop exits without checking it!",
        });

        while (left < right) {
          const mid = Math.floor((left + right) / 2);
          const midVal = arr[mid];

          steps.push({
            codeLine: `int mid = (left + right) / 2; // mid = ${mid}, arr[${mid}] = ${midVal}`,
            vars: [
              { label: 'Left', val: left, role: `Index ${left}`, color: 'cyan' },
              { label: 'Mid Index', val: mid, role: `arr[${mid}] = ${midVal}`, color: 'emerald' },
              { label: 'Right', val: right, role: `Index ${right}`, color: 'purple' },
            ],
            activeLow: left,
            activeHigh: right,
            activeMid: mid,
            invariantBadge: 'MIDPOINT CHECK',
            invariantType: 'info',
            explanation: `Checking midpoint arr[${mid}] = ${midVal}. Since ${midVal} < ${target}, left moves to ${mid + 1}.`,
          });

          if (midVal < target) left = mid + 1;
          else right = mid - 1;
        }

        steps.push({
          codeLine: `while (left < right) // (${left} < ${right} -> FALSE!) Exited without checking arr[${left}]!`,
          vars: [
            { label: 'Left', val: left, role: `left == right (${left})`, color: 'rose', isBug: true },
            { label: 'Right', val: right, role: `left == right (${right})`, color: 'rose', isBug: true },
            { label: 'Missed Target', val: arr[left], role: `arr[${left}] = ${arr[left]} was NEVER checked!`, color: 'rose', isBug: true },
          ],
          activeLow: left,
          activeHigh: right,
          activeMid: left,
          invariantBadge: 'EARLY EXIT: MISSED TARGET',
          invariantType: 'violated',
          explanation: `Premature Exit: left == right (${left}). Because the condition is '<' instead of '<=', it exits without checking arr[${left}] = ${arr[left]}!`,
        });

        steps.push({
          codeLine: `return -1; // Returns -1 (Wrong! Target ${target} was at index ${left})`,
          vars: [{ label: 'Returned Index', val: -1, role: `False Negative! Target was at index ${left}`, color: 'rose', isBug: true }],
          activeLow: left,
          activeHigh: right,
          activeMid: -1,
          invariantBadge: 'TEST FAILED',
          invariantType: 'violated',
          explanation: `FAILED: Returned -1 even though target ${target} was at index ${left}! Change loop to 'while (left <= right)'.`,
        });
      } else {
        let left = 0;
        let right = size - 1;

        steps.push({
          codeLine: 'while (left <= right) // CORRECT CODE: Tests single element when left == right',
          vars: [
            { label: 'Left Pointer', val: 0, role: 'Left bound', color: 'cyan' },
            { label: 'Right Pointer', val: right, role: 'Right bound', color: 'purple' },
            { label: 'Target', val: target, role: `Searching for ${target}`, color: 'amber' },
          ],
          activeLow: left,
          activeHigh: right,
          activeMid: -1,
          invariantBadge: 'CLOSED INTERVAL',
          invariantType: 'ok',
          explanation: "Correct Code: 'while (left <= right)' tests the final element even when left == right.",
        });

        while (left <= right) {
          const mid = Math.floor((left + right) / 2);
          const midVal = arr[mid];

          steps.push({
            codeLine: `int mid = (left + right) / 2; // mid = ${mid}, arr[${mid}] = ${midVal}`,
            vars: [
              { label: 'Left', val: left, role: `Index ${left}`, color: 'cyan' },
              { label: 'Mid Index', val: mid, role: `arr[${mid}] = ${midVal}`, color: 'emerald' },
              { label: 'Right', val: right, role: `Index ${right}`, color: 'purple' },
            ],
            activeLow: left,
            activeHigh: right,
            activeMid: mid,
            invariantBadge: 'MIDPOINT CHECK',
            invariantType: 'info',
            explanation: `Checking midpoint arr[${mid}] = ${midVal}.`,
          });

          if (midVal === target) {
            steps.push({
              codeLine: `return mid; // Target ${target} found at index ${mid}!`,
              vars: [{ label: 'Result Index', val: mid, role: `Target found at index ${mid}`, color: 'emerald' }],
              activeLow: left,
              activeHigh: right,
              activeMid: mid,
              invariantBadge: 'TARGET FOUND',
              invariantType: 'ok',
              explanation: `SUCCESS: Found target ${target} at index ${mid}!`,
            });
            break;
          } else if (midVal < target) {
            left = mid + 1;
          } else {
            right = mid - 1;
          }
        }
      }

      return { arr, steps };
    },
  },

  stack_ops: {
    fnName: 'stackFinalTop(ops, size, stack)',
    layout: 'stack',
    flawStepIdx: 4,
    scenarios: [
      { name: 'Scenario 1: [10, 20, -1] (Push 10, Push 20, Pop -> Off-by-One Read)', data: [10, 20, -1] },
      { name: 'Scenario 2: [-1, -1, 42] (Empty Underflow Guard Exposed)', data: [-1, -1, 42] },
      { name: 'Scenario 3: [7, -1] (Pop Until Empty -> Expected -1)', data: [7, -1] },
    ],
    generateTrace(scenarioIdx, isBuggy) {
      const ops = (this.scenarios[scenarioIdx]?.data as number[]) || [10, 20, -1];
      const steps: VizStep[] = [];
      const cap = 4;

      if (isBuggy) {
        let top = 0;
        const stk: Array<string | number> = ['0', '0', '0', '0'];
        steps.push({
          codeLine: 'int top = 0; // BUGGY SENTINEL: points to next free slot, not top item',
          vars: [
            { label: 'Top Index (top)', val: 0, role: 'Next free slot, NOT top element', color: 'rose', isBug: true },
            { label: 'Operation Index (i)', val: 0, role: 'Ready to process ops[0]', color: 'cyan' },
          ],
          activeIdx: 0,
          stackArr: [...stk],
          stackTop: 0,
          invariantBadge: 'BUGGY TOP = 0',
          invariantType: 'violated',
          explanation: "Buggy Initialization: 'top' starts at 0 instead of -1. If we return stack[top], we read an uninitialized slot!",
        });

        for (let i = 0; i < ops.length; i++) {
          const op = ops[i];
          if (op >= 0) {
            if (top >= 0 && top < cap) stk[top] = op;
            top++;
            steps.push({
              codeLine: `stack[${top - 1}] = ${op}; top++; // PUSH ${op} -> top is now ${top}`,
              vars: [
                { label: 'Operation (ops[i])', val: `PUSH ${op}`, role: `Stored ${op} at stack[${top - 1}]`, color: 'emerald' },
                { label: 'Top Index (top)', val: top, role: `Points ABOVE top item at [${top}]`, color: 'amber', isBug: true },
              ],
              activeIdx: i,
              stackArr: [...stk],
              stackTop: top,
              invariantBadge: 'PUSH (POST-INC)',
              invariantType: 'info',
              explanation: `Pushed ${op} into stack[${top - 1}], then incremented top to ${top} (which is empty!).`,
            });
          } else {
            top--;
            steps.push({
              codeLine: `top--; // UNGUARDED POP -> top becomes ${top}`,
              vars: [
                { label: 'Operation (ops[i])', val: 'POP (-1)', role: 'No empty check!', color: 'rose', isBug: true },
                { label: 'Top Index (top)', val: top, role: top < 0 ? 'UNDERFLOW! Negative index!' : `Decremented to ${top}`, color: 'rose', isBug: top < 0 },
              ],
              activeIdx: i,
              stackArr: [...stk],
              stackTop: top,
              invariantBadge: top < 0 ? 'STACK UNDERFLOW!' : 'POP (NO GUARD)',
              invariantType: top < 0 ? 'violated' : 'info',
              explanation:
                top < 0
                  ? `CRITICAL BUG: Popping when empty drove top to ${top}! Future pushes will corrupt memory before stack[0]!`
                  : `Decremented top to ${top}. Notice stack[${top}] still holds the popped value ${stk[top]}!`,
            });
          }
        }

        const leaked = top >= 0 && top < cap ? stk[top] : 'GARBAGE (0)';
        steps.push({
          codeLine: `return stack[top]; // Returns stack[${top}] = ${leaked} (WRONG!)`,
          vars: [
            { label: 'Returned Value', val: leaked, role: 'Off-by-one / underflow read!', color: 'rose', isBug: true },
            { label: 'Top Index (top)', val: top, role: 'Misaligned top pointer', color: 'rose', isBug: true },
          ],
          activeIdx: ops.length - 1,
          stackArr: [...stk],
          stackTop: top,
          invariantBadge: 'FLAW: OFF-BY-ONE PEEK',
          invariantType: 'violated',
          explanation: `BUG EXPOSED: Because top pointed to the next free slot (or underflowed to ${top}), stack[top] returns ${leaked} instead of the true stack top!`,
        });
      } else {
        let top = -1;
        const stk: Array<string | number> = ['_', '_', '_', '_'];
        steps.push({
          codeLine: 'int top = -1; // CORRECT SENTINEL: -1 unambiguously means EMPTY stack',
          vars: [
            { label: 'Top Index (top)', val: -1, role: 'Empty stack sentinel (-1)', color: 'emerald' },
            { label: 'Stack Size', val: 0, role: 'top + 1 = 0 elements', color: 'cyan' },
          ],
          activeIdx: 0,
          stackArr: [...stk],
          stackTop: -1,
          invariantBadge: 'EMPTY SENTINEL (-1)',
          invariantType: 'ok',
          explanation: "Correct Initialization: 'top = -1' guarantees top always equals (count - 1) and points directly to the live top element.",
        });

        for (let i = 0; i < ops.length; i++) {
          const op = ops[i];
          if (op >= 0) {
            top++;
            if (top < cap) stk[top] = op;
            steps.push({
              codeLine: `top++; stack[${top}] = ${op}; // PUSH ${op} -> top is ${top}`,
              vars: [
                { label: 'Operation (ops[i])', val: `PUSH ${op}`, role: `Pre-incremented top to ${top}`, color: 'emerald' },
                { label: 'Top Value', val: op, role: `stack[${top}] = ${op}`, color: 'cyan' },
              ],
              activeIdx: i,
              stackArr: [...stk],
              stackTop: top,
              invariantBadge: 'PUSH INVARIANT OK',
              invariantType: 'ok',
              explanation: `Pre-incremented top to ${top} and stored ${op}. stack[top] points directly to ${op}.`,
            });
          } else {
            if (top >= 0) {
              stk[top] = '_';
              top--;
              steps.push({
                codeLine: `if (top >= 0) top--; // SAFE POP -> top is now ${top}`,
                vars: [
                  { label: 'Operation (ops[i])', val: 'POP (-1)', role: 'Underflow guard passed', color: 'cyan' },
                  { label: 'Top Index (top)', val: top, role: top < 0 ? 'Stack now empty (-1)' : `New top is stack[${top}]`, color: 'emerald' },
                ],
                activeIdx: i,
                stackArr: [...stk],
                stackTop: top,
                invariantBadge: 'SAFE POP',
                invariantType: 'ok',
                explanation: `Popped top element safely. top is now ${top}.`,
              });
            } else {
              steps.push({
                codeLine: 'if (top >= 0) top--; // GUARDED: stack is empty (top == -1), pop ignored!',
                vars: [
                  { label: 'Operation (ops[i])', val: 'POP (-1)', role: 'Blocked by underflow guard!', color: 'emerald' },
                  { label: 'Top Index (top)', val: -1, role: 'Remains safely at -1', color: 'cyan' },
                ],
                activeIdx: i,
                stackArr: [...stk],
                stackTop: -1,
                invariantBadge: 'UNDERFLOW GUARDED',
                invariantType: 'ok',
                explanation: 'Underflow prevented! Because top == -1, the pop is safely ignored without corrupting negative memory.',
              });
            }
          }
        }

        const result = top < 0 ? -1 : stk[top];
        steps.push({
          codeLine: `return ${top < 0 ? '-1' : `stack[${top}]`}; // Returns ${result} (CORRECT!)`,
          vars: [
            { label: 'Final Top Value', val: result, role: top < 0 ? 'Empty stack returns -1' : `Valid LIFO peek at [${top}]`, color: 'emerald' },
            { label: 'Top Index (top)', val: top, role: 'Exact top position', color: 'cyan' },
          ],
          activeIdx: ops.length - 1,
          stackArr: [...stk],
          stackTop: top,
          invariantBadge: 'STACK VERIFIED',
          invariantType: 'ok',
          explanation: `SUCCESS: Returned ${result} with zero out-of-bounds or underflow hazards!`,
        });
      }

      return { arr: ops, steps };
    },
  },

  circular_queue: {
    fnName: 'circularQueueFront(ops, size, queue)',
    layout: 'circular_queue',
    flawStepIdx: 4,
    scenarios: [
      { name: 'Scenario 1: [10, 20, 30, 40, -1, -1, -1, -1, 50] (False-Full Bug!)', data: [10, 20, 30, 40, -1, -1, -1, -1, 50] },
      { name: 'Scenario 2: [1, 2, 3, 4, -1, -1, 5, 6, -1, -1] (Ring Wrap Reuse)', data: [1, 2, 3, 4, -1, -1, 5, 6, -1, -1] },
    ],
    generateTrace(scenarioIdx, isBuggy) {
      const ops = (this.scenarios[scenarioIdx]?.data as number[]) || [10, 20, 30, 40, -1, -1, -1, -1, 50];
      const steps: VizStep[] = [];
      const cap = 4;

      if (isBuggy) {
        let front = 0;
        let rear = 0;
        const q: Array<string | number> = ['_', '_', '_', '_'];
        steps.push({
          codeLine: 'int front = 0, rear = 0; // BUGGY LINEAR QUEUE: no count, no % 4 wrap!',
          vars: [
            { label: 'Front Index', val: 0, role: 'Starts at slot [0]', color: 'cyan' },
            { label: 'Rear Index', val: 0, role: 'Will stop forever at 4!', color: 'amber', isBug: true },
          ],
          activeIdx: 0,
          queueArr: [...q],
          queueFront: 0,
          queueRear: 0,
          queueCount: 0,
          invariantBadge: 'LINEAR QUEUE INIT',
          invariantType: 'info',
          explanation: 'Linear queue starts with front=0 and rear=0 on a 4-slot buffer. Without modulo % 4, dequeued slots cannot be reused.',
        });

        let sawFalseFull = false;
        for (let i = 0; i < ops.length; i++) {
          const op = ops[i];
          if (op >= 0) {
            if (rear < cap) {
              q[rear] = op;
              rear++;
              steps.push({
                codeLine: `queue[${rear - 1}] = ${op}; rear++; // Enqueued linearly -> rear = ${rear}`,
                vars: [
                  { label: 'Front', val: front, role: `queue[${front}]`, color: 'cyan' },
                  { label: 'Rear', val: rear, role: rear === 4 ? 'Hit cap 4! Next enqueue blocked!' : `Next slot [${rear}]`, color: rear === 4 ? 'rose' : 'amber', isBug: rear === 4 },
                ],
                activeIdx: i,
                queueArr: [...q],
                queueFront: front,
                queueRear: rear,
                queueCount: rear - front,
                invariantBadge: rear === 4 ? 'REAR HIT CAPACITY (4)' : `ENQUEUE ${op}`,
                invariantType: 'info',
                explanation: `Enqueued ${op} linearly at slot [${rear - 1}]. rear is now ${rear}.`,
              });
            } else {
              sawFalseFull = true;
              steps.push({
                codeLine: `if (rear < 4) // FALSE! (rear == 4) -> Enqueue ${op} DROPPED!`,
                vars: [
                  { label: 'Dropped Item', val: op, role: 'Slot [0] is FREE, yet rejected!', color: 'rose', isBug: true },
                  { label: 'Front / Rear', val: `${front} / ${rear}`, role: `${rear - front} active items, yet blocked!`, color: 'rose', isBug: true },
                ],
                activeIdx: i,
                queueArr: [...q],
                queueFront: front,
                queueRear: rear,
                queueCount: Math.max(0, rear - front),
                invariantBadge: 'FALSE-FULL BUG!',
                invariantType: 'violated',
                explanation: `FALSE-FULL BUG: Trying to enqueue ${op}, but rear == 4! Even though slots at the front were freed by dequeue, linear indexing cannot wrap back to [0]!`,
              });
            }
          } else {
            if (front < rear) {
              q[front] = '×';
              front++;
              steps.push({
                codeLine: `front++; // Dequeued -> front = ${front}, freed slot [${front - 1}] wasted!`,
                vars: [
                  { label: 'Front', val: front, role: `Slipped forward to ${front}`, color: 'cyan' },
                  { label: 'Wasted Slots', val: front, role: `Slots [0..${front - 1}] unreachable!`, color: 'amber' },
                ],
                activeIdx: i,
                queueArr: [...q],
                queueFront: front,
                queueRear: rear,
                queueCount: Math.max(0, rear - front),
                invariantBadge: 'DEQUEUE (LINEAR)',
                invariantType: 'info',
                explanation: `Dequeued item by advancing front to ${front}. Slot [${front - 1}] is now dead memory unless we wrap modulo 4.`,
              });
            }
          }
        }

        const out = front >= rear ? -1 : q[front];
        steps.push({
          codeLine: `return ${front >= rear ? '-1' : `queue[${front}]`}; // Returns ${out} (WRONG!)`,
          vars: [
            { label: 'Returned Front', val: out, role: sawFalseFull ? 'Later enqueues were dropped!' : 'Incorrect state', color: 'rose', isBug: true },
            { label: 'Front / Rear', val: `${front} / ${rear}`, role: 'Linear pointers exhausted buffer', color: 'rose', isBug: true },
          ],
          activeIdx: ops.length - 1,
          queueArr: [...q],
          queueFront: front,
          queueRear: rear,
          queueCount: Math.max(0, rear - front),
          invariantBadge: 'FLAW: BUFFER EXHAUSTED',
          invariantType: 'violated',
          explanation: `BUG EXPOSED: The linear queue abandoned freed slots and returned ${out} because rear never wrapped modulo 4.`,
        });
      } else {
        let front = 0;
        let rear = 0;
        let count = 0;
        const q: Array<string | number> = ['_', '_', '_', '_'];
        steps.push({
          codeLine: 'int front = 0, rear = 0, count = 0; // CIRCULAR RING BUFFER (cap = 4)',
          vars: [
            { label: 'Front', val: 0, role: 'Next dequeue index', color: 'cyan' },
            { label: 'Rear', val: 0, role: 'Next enqueue index', color: 'amber' },
            { label: 'Count', val: '0 / 4', role: 'Tracks active elements', color: 'emerald' },
          ],
          activeIdx: 0,
          queueArr: [...q],
          queueFront: 0,
          queueRear: 0,
          queueCount: 0,
          invariantBadge: 'RING BUFFER INIT',
          invariantType: 'ok',
          explanation: 'Tracking count (0..4) alongside modulo % 4 pointers lets front and rear wrap around the 4-slot ring seamlessly.',
        });

        for (let i = 0; i < ops.length; i++) {
          const op = ops[i];
          if (op >= 0) {
            if (count < cap) {
              const slot = rear;
              q[slot] = op;
              const wrapped = rear === 3;
              rear = (rear + 1) % cap;
              count++;
              steps.push({
                codeLine: `queue[${slot}] = ${op}; rear = (${slot} + 1) % 4 = ${rear}; count = ${count};`,
                vars: [
                  { label: `Enqueued [${slot}]`, val: op, role: wrapped ? 'Wrapped rear 3 -> 0!' : `Stored at [${slot}]`, color: 'emerald' },
                  { label: 'Front / Rear', val: `${front} / ${rear}`, role: `Modulo wrap keeps [0..3]`, color: 'cyan' },
                  { label: 'Count', val: `${count} / 4`, role: 'Active items', color: 'blue' },
                ],
                activeIdx: i,
                queueArr: [...q],
                queueFront: front,
                queueRear: rear,
                queueCount: count,
                invariantBadge: wrapped ? 'MODULO WRAP (3 → 0)' : `ENQUEUE ${op}`,
                invariantType: 'ok',
                explanation: wrapped
                  ? `Stored ${op} at slot [3] and wrapped rear back to (3 + 1) % 4 = 0!`
                  : `Stored ${op} at slot [${slot}]. rear advanced to ${rear}, count = ${count}.`,
              });
            }
          } else {
            if (count > 0) {
              const oldF = front;
              q[oldF] = '_';
              const wrapped = front === 3;
              front = (front + 1) % cap;
              count--;
              steps.push({
                codeLine: `front = (${oldF} + 1) % 4 = ${front}; count = ${count}; // Freed [${oldF}]`,
                vars: [
                  { label: `Freed Slot [${oldF}]`, val: '_', role: 'Reclaimed for future wrap!', color: 'emerald' },
                  { label: 'Front / Rear', val: `${front} / ${rear}`, role: wrapped ? 'Front wrapped 3 -> 0!' : `front is now ${front}`, color: 'cyan' },
                  { label: 'Count', val: `${count} / 4`, role: 'Active items', color: 'blue' },
                ],
                activeIdx: i,
                queueArr: [...q],
                queueFront: front,
                queueRear: rear,
                queueCount: count,
                invariantBadge: wrapped ? 'FRONT WRAPPED (3 → 0)' : 'SAFE DEQUEUE',
                invariantType: 'ok',
                explanation: `Dequeued slot [${oldF}] and moved front to ${front} via (% 4). Slot [${oldF}] is immediately reusable!`,
              });
            }
          }
        }

        const out = count === 0 ? -1 : q[front];
        steps.push({
          codeLine: `return ${count === 0 ? '-1' : `queue[${front}]`}; // Returns ${out} (CORRECT!)`,
          vars: [
            { label: 'Front Element', val: out, role: `queue[${front}] = ${out}`, color: 'emerald' },
            { label: 'Count', val: `${count} / 4`, role: 'Exact ring occupancy', color: 'cyan' },
          ],
          activeIdx: ops.length - 1,
          queueArr: [...q],
          queueFront: front,
          queueRear: rear,
          queueCount: count,
          invariantBadge: 'CIRCULAR QUEUE VERIFIED',
          invariantType: 'ok',
          explanation: `SUCCESS: Circular modulo wrap-around reused freed slots and returned front = ${out}!`,
        });
      }

      return { arr: ops, steps };
    },
  },

  linked_list_sum: {
    fnName: 'sumLinkedList(struct Node* head)',
    layout: 'linked_list',
    flawStepIdx: 3,
    scenarios: [
      { name: 'Scenario 1: [10 -> 20 -> 30 -> NULL] (Tail Node Skipped!)', data: [10, 20, 30] },
      { name: 'Scenario 2: [42 -> NULL] (Single Node -> Returns 0!)', data: [42] },
      { name: 'Scenario 3: [] (Empty List head == NULL -> Segfault!)', data: [] },
    ],
    generateTrace(scenarioIdx, isBuggy) {
      const vals = (this.scenarios[scenarioIdx]?.data as number[]) || [10, 20, 30];
      const baseNodes: VizListNode[] = vals.map((v, i) => ({
        val: v,
        addr: `0x${(0x1000 + i * 8).toString(16)}`,
        nextAddr: i + 1 < vals.length ? `0x${(0x1000 + (i + 1) * 8).toString(16)}` : 'NULL',
      }));
      const steps: VizStep[] = [];

      if (isBuggy) {
        if (vals.length === 0) {
          steps.push({
            codeLine: 'struct Node* curr = head; // head is NULL!',
            vars: [
              { label: 'head / curr', val: 'NULL', role: 'Empty list (0 nodes)', color: 'amber' },
              { label: 'sum', val: 0, role: 'Running total', color: 'blue' },
            ],
            listNodes: [],
            currNodeIdx: -1,
            invariantBadge: 'NULL HEAD POINTER',
            invariantType: 'info',
            explanation: 'Caller passed head == NULL (empty linked list), and there is no empty-list guard!',
          });
          steps.push({
            codeLine: 'while (curr->next != NULL) // SEGFAULT: Dereferencing NULL->next!',
            vars: [
              { label: 'Hazard', val: 'SIGSEGV', role: 'curr is NULL (0x0)!', color: 'rose', isBug: true },
            ],
            listNodes: [],
            currNodeIdx: -1,
            invariantBadge: 'NULL DEREFERENCE CRASH!',
            invariantType: 'violated',
            explanation: 'CRASH: Evaluating curr->next when curr == NULL triggers a segmentation fault (illegal memory read at address 0x4)!',
          });
        } else {
          let sum = 0;
          steps.push({
            codeLine: 'struct Node* curr = head; // Starts at first node',
            vars: [
              { label: 'curr', val: baseNodes[0].addr, role: `val = ${baseNodes[0].val}`, color: 'cyan' },
              { label: 'sum', val: 0, role: 'Running total', color: 'blue' },
            ],
            listNodes: baseNodes.map(n => ({ ...n })),
            currNodeIdx: 0,
            invariantBadge: 'INIT TRAVERSAL',
            invariantType: 'info',
            explanation: `Pointer curr starts at head (${baseNodes[0].addr}, val = ${baseNodes[0].val}).`,
          });

          for (let i = 0; i < baseNodes.length - 1; i++) {
            sum += baseNodes[i].val;
            steps.push({
              codeLine: `while (curr->next != NULL) { sum += ${baseNodes[i].val}; curr = curr->next; }`,
              vars: [
                { label: `Visited [${baseNodes[i].addr}]`, val: baseNodes[i].val, role: `next = ${baseNodes[i].nextAddr}`, color: 'emerald' },
                { label: 'sum', val: sum, role: `Added ${baseNodes[i].val}`, color: 'blue' },
                { label: 'Next curr', val: baseNodes[i + 1].addr, role: `Advancing to node ${i + 1}`, color: 'cyan' },
              ],
              listNodes: baseNodes.map(n => ({ ...n })),
              currNodeIdx: i,
              invariantBadge: 'NODE VISITED',
              invariantType: 'info',
              explanation: `Because curr->next (${baseNodes[i].nextAddr}) != NULL, added ${baseNodes[i].val} (sum = ${sum}) and moved curr forward.`,
            });
          }

          const lastIdx = baseNodes.length - 1;
          const tail = baseNodes[lastIdx];
          const trueSum = vals.reduce((a, b) => a + b, 0);
          steps.push({
            codeLine: `while (curr->next != NULL) // FALSE at tail (${tail.addr})! Skips ${tail.val}!`,
            vars: [
              { label: 'curr->next', val: 'NULL', role: `Stopped at tail node (${tail.val})!`, color: 'rose', isBug: true },
              { label: 'Returned sum', val: sum, role: `WRONG! True sum is ${trueSum}`, color: 'rose', isBug: true },
            ],
            listNodes: baseNodes.map((n, idx) => ({ ...n, skipped: idx === lastIdx })),
            currNodeIdx: lastIdx,
            invariantBadge: 'FLAW: TAIL NODE SKIPPED!',
            invariantType: 'violated',
            explanation: `BUG EXPOSED: At the final node (${tail.val}), curr->next IS NULL, so the loop exits BEFORE adding ${tail.val}! Returned ${sum} instead of ${trueSum}!`,
          });
        }
      } else {
        if (vals.length === 0) {
          steps.push({
            codeLine: 'if (head == NULL) return 0; // Guard prevents NULL dereference!',
            vars: [
              { label: 'head', val: 'NULL', role: 'Guarded cleanly before deref', color: 'emerald' },
              { label: 'Returned sum', val: 0, role: 'Empty list sum = 0', color: 'cyan' },
            ],
            listNodes: [],
            currNodeIdx: -1,
            invariantBadge: 'NULL GUARD PASSED',
            invariantType: 'ok',
            explanation: 'Empty list guard (head == NULL) immediately returns 0 without attempting any pointer dereference.',
          });
        } else {
          let sum = 0;
          steps.push({
            codeLine: 'if (head == NULL) return 0; struct Node* curr = head;',
            vars: [
              { label: 'curr', val: baseNodes[0].addr, role: `Starts at head (${baseNodes[0].val})`, color: 'cyan' },
              { label: 'sum', val: 0, role: 'Running total', color: 'blue' },
            ],
            listNodes: baseNodes.map(n => ({ ...n })),
            currNodeIdx: 0,
            invariantBadge: 'SAFE HEAD INIT',
            invariantType: 'ok',
            explanation: 'head != NULL verified. Pointer curr begins at head.',
          });

          for (let i = 0; i < baseNodes.length; i++) {
            sum += baseNodes[i].val;
            steps.push({
              codeLine: `while (curr != NULL) { sum += ${baseNodes[i].val}; curr = ${baseNodes[i].nextAddr}; }`,
              vars: [
                { label: `Visited [${baseNodes[i].addr}]`, val: baseNodes[i].val, role: i === baseNodes.length - 1 ? 'Tail node INCLUDED!' : 'Node visited', color: 'emerald' },
                { label: 'sum', val: sum, role: `Running sum = ${sum}`, color: 'cyan' },
                { label: 'Next curr', val: baseNodes[i].nextAddr, role: baseNodes[i].nextAddr === 'NULL' ? 'Loop ends next' : 'Chasing pointer', color: 'blue' },
              ],
              listNodes: baseNodes.map(n => ({ ...n })),
              currNodeIdx: i,
              invariantBadge: i === baseNodes.length - 1 ? 'TAIL NODE VISITED!' : 'POINTER CHASE OK',
              invariantType: 'ok',
              explanation: `Because curr (${baseNodes[i].addr}) != NULL, added ${baseNodes[i].val} (sum = ${sum}) and advanced curr to ${baseNodes[i].nextAddr}.`,
            });
          }

          steps.push({
            codeLine: `return sum; // curr == NULL -> Loop ends cleanly. Returns ${sum}!`,
            vars: [
              { label: 'curr', val: 'NULL', role: 'Reached end of chain safely', color: 'emerald' },
              { label: 'Final Sum', val: sum, role: 'All nodes summed!', color: 'emerald' },
            ],
            listNodes: baseNodes.map(n => ({ ...n })),
            currNodeIdx: -1,
            invariantBadge: 'LINKED LIST VERIFIED',
            invariantType: 'ok',
            explanation: `SUCCESS: Every node including the tail was visited. Returned exact sum = ${sum}!`,
          });
        }
      }

      return { arr: vals, steps };
    },
  },

  reverse_with_stack: {
    fnName: 'reverseWithStack(arr, size, stack, result)',
    layout: 'stack_compare',
    flawStepIdx: 3,
    scenarios: [
      { name: 'Scenario 1: [1, 2, 3, 4] (Stack LIFO vs Array Mirror Trade-off)', data: [1, 2, 3, 4] },
      { name: 'Scenario 2: [10, 20, 30] (Odd-Length Sequence)', data: [10, 20, 30] },
    ],
    generateTrace(scenarioIdx, isBuggy) {
      const arr = (this.scenarios[scenarioIdx]?.data as number[]) || [1, 2, 3, 4];
      const size = arr.length;
      const steps: VizStep[] = [];

      if (isBuggy) {
        const stk: Array<string | number> = new Array(size + 1).fill('_');
        const res: Array<string | number> = new Array(size).fill('_');
        for (let i = 0; i < size; i++) {
          stk[i] = arr[i];
        }
        steps.push({
          codeLine: `int top = 0; // Pushed all ${size} items via post-inc -> top is now ${size}!`,
          vars: [
            { label: 'Top Index (top)', val: size, role: `Points PAST stack[${size - 1}]!`, color: 'rose', isBug: true },
            { label: 'Stack Buffer', val: `[${arr.join(', ')}, ?]`, role: `stack[${size}] is uninitialized 0!`, color: 'amber', isBug: true },
          ],
          activeIdx: size - 1,
          stackArr: [...stk],
          stackTop: size,
          auxResultArr: [...res],
          invariantBadge: 'PUSH DONE (TOP = SIZE)',
          invariantType: 'info',
          explanation: `All ${size} items pushed via stack[top] = arr[i]; top++;. Now top equals ${size} (outside valid indices 0..${size - 1})!`,
        });

        for (let i = 0; i < size; i++) {
          const readIdx = size - i;
          const val = readIdx === size ? 0 : arr[readIdx];
          res[i] = val;
          steps.push({
            codeLine: `result[${i}] = stack[${readIdx}]; top--; // Reads ${readIdx === size ? 'GARBAGE (0)!' : val}`,
            vars: [
              { label: `Pop Index (top)`, val: readIdx, role: readIdx === size ? 'OUT OF BOUNDS READ!' : `Reading stack[${readIdx}]`, color: readIdx === size ? 'rose' : 'cyan', isBug: readIdx === size },
              { label: `result[${i}]`, val, role: readIdx === size ? 'Corrupted with 0!' : `Missed arr[0] at end!`, color: 'rose', isBug: readIdx === size },
            ],
            activeIdx: i,
            stackArr: [...stk],
            stackTop: readIdx,
            auxResultArr: [...res],
            invariantBadge: readIdx === size ? 'FLAW: STACK[SIZE] READ!' : 'SHIFTED POP OUTPUT',
            invariantType: 'violated',
            explanation:
              readIdx === size
                ? `BUG EXPOSED: result[0] read uninitialized stack[${size}] = 0 instead of ${arr[size - 1]}!`
                : `Because first pop read stack[${size}], every subsequent pop is shifted by 1 and arr[0] (${arr[0]}) is left behind!`,
          });
        }
      } else {
        const stk: Array<string | number> = new Array(size).fill('_');
        const res: Array<string | number> = new Array(size).fill('_');
        let top = -1;
        for (let i = 0; i < size; i++) {
          top++;
          stk[top] = arr[i];
        }
        steps.push({
          codeLine: `int top = -1; // Pre-inc push ends at top = ${top} (exact last item!)`,
          vars: [
            { label: 'Top Index (top)', val: top, role: `Points directly to ${stk[top]}`, color: 'emerald' },
            { label: 'Aux Space Used', val: 'O(N)', role: 'Compare Lab 4 vs In-Place O(1)', color: 'cyan' },
          ],
          activeIdx: size - 1,
          stackArr: [...stk],
          stackTop: top,
          auxResultArr: [...res],
          invariantBadge: 'PUSH ALIGNED (TOP = N-1)',
          invariantType: 'ok',
          explanation: `Starting top = -1 and using top++; stack[top] = arr[i]; aligns top = ${top} directly onto the final pushed value (${stk[top]}).`,
        });

        for (let i = 0; i < size; i++) {
          const val = stk[top];
          res[i] = val;
          stk[top] = '_';
          const poppedIdx = top;
          top--;
          steps.push({
            codeLine: `result[${i}] = stack[${poppedIdx}]; top--; // Popped ${val} -> result[${i}]`,
            vars: [
              { label: `Popped stack[${poppedIdx}]`, val, role: `Stored at result[${i}]`, color: 'emerald' },
              { label: 'Next top', val: top, role: top < 0 ? 'Stack empty!' : `Next item: ${stk[top]}`, color: 'cyan' },
            ],
            activeIdx: i,
            stackArr: [...stk],
            stackTop: top,
            auxResultArr: [...res],
            invariantBadge: i === size - 1 ? 'STACK REVERSAL COMPLETE' : 'LIFO POP OK',
            invariantType: 'ok',
            explanation: `Popped ${val} from stack[${poppedIdx}] into result[${i}], then decremented top to ${top}.`,
          });
        }
      }

      return { arr, steps };
    },
  },

  hash_lookup: {
    fnName: 'hashLookup(arr, size, table, target)',
    layout: 'hash_table',
    flawStepIdx: 2,
    scenarios: [
      { name: 'Scenario 1: {3, 11, 5}, target = 3 (Collision at Bucket [3]!)', data: { arr: [3, 11, 5], target: 3 } },
      { name: 'Scenario 2: {7, 15, 23}, target = 15 (Wrapped Probe [7] -> [0])', data: { arr: [7, 15, 23], target: 15 } },
    ],
    generateTrace(scenarioIdx, isBuggy) {
      const sc = (this.scenarios[scenarioIdx]?.data as { arr: number[]; target: number }) || { arr: [3, 11, 5], target: 3 };
      const { arr, target } = sc;
      const steps: VizStep[] = [];
      const table: Array<string | number> = new Array(8).fill(-1);

      if (isBuggy) {
        steps.push({
          codeLine: 'for (int k = 0; k < 8; k++) table[k] = -1; // Empty 8-bucket table',
          vars: [
            { label: 'Table Capacity', val: 8, role: 'Buckets [0..7] initialized to -1', color: 'cyan' },
            { label: 'Target Key', val: target, role: `Home bucket = ${target % 8}`, color: 'blue' },
          ],
          hashBuckets: [...table],
          invariantBadge: 'EMPTY HASH TABLE',
          invariantType: 'info',
          explanation: 'Initialized all 8 buckets to -1 (empty sentinel). Every incoming key hashes via key % 8.',
        });

        for (let i = 0; i < arr.length; i++) {
          const val = arr[i];
          const idx = val % 8;
          const prev = table[idx];
          const collided = prev !== -1;
          table[idx] = val;
          steps.push({
            codeLine: `idx = ${val} % 8 = ${idx}; table[${idx}] = ${val}; // ${collided ? `COLLISION! Overwrote ${prev}!` : 'Stored'}`,
            vars: [
              { label: 'Key (arr[i])', val, role: `Hash ${val} % 8 = ${idx}`, color: collided ? 'rose' : 'emerald', isBug: collided },
              { label: `Bucket [${idx}]`, val: table[idx], role: collided ? `OVERWROTE ${prev}!` : 'Stored cleanly', color: collided ? 'rose' : 'cyan', isBug: collided },
            ],
            activeIdx: i,
            hashBuckets: [...table],
            hashActiveBucket: idx,
            hashKey: val,
            invariantBadge: collided ? 'COLLISION OVERWRITE!' : `INSERT ${val} AT [${idx}]`,
            invariantType: collided ? 'violated' : 'info',
            explanation: collided
              ? `CRITICAL BUG: Key ${val} hashes to bucket [${idx}], which ALREADY holds ${prev}! Direct assignment erases ${prev} forever!`
              : `Hashed ${val} -> bucket [${idx}] (was -1) and stored ${val}.`,
          });
        }

        const h = target % 8;
        const found = table[h] === target ? h : -1;
        steps.push({
          codeLine: `return table[${h}] == ${target} ? ${h} : -1; // Returns ${found} (LOST KEY!)`,
          vars: [
            { label: `Bucket [${h}]`, val: table[h], role: `Expected ${target}, found ${table[h]}`, color: 'rose', isBug: true },
            { label: 'Returned Index', val: found, role: found === -1 ? 'WRONG! Key was overwritten!' : 'Found', color: found === -1 ? 'rose' : 'emerald', isBug: found === -1 },
          ],
          hashBuckets: [...table],
          hashActiveBucket: h,
          hashKey: target,
          invariantBadge: found === -1 ? 'FLAW: KEY LOST IN COLLISION' : 'FOUND',
          invariantType: found === -1 ? 'violated' : 'ok',
          explanation: `BUG EXPOSED: Lookup checked bucket [${h}] and saw ${table[h]} instead of ${target}, returning -1!`,
        });
      } else {
        steps.push({
          codeLine: 'for (int k = 0; k < 8; k++) table[k] = -1; // Linear Probing Ready',
          vars: [
            { label: 'Table Capacity', val: 8, role: 'Open addressing (modulo 8)', color: 'emerald' },
            { label: 'Target Key', val: target, role: `Start probe at ${target % 8}`, color: 'cyan' },
          ],
          hashBuckets: [...table],
          invariantBadge: 'OPEN ADDRESSING INIT',
          invariantType: 'ok',
          explanation: 'Initialized 8-bucket table to -1. Collisions will probe forward via (idx + 1) % 8.',
        });

        for (let i = 0; i < arr.length; i++) {
          const val = arr[i];
          const home = val % 8;
          let idx = home;
          let probeSteps = 0;
          while (probeSteps < 8 && table[idx] !== -1 && table[idx] !== val) {
            idx = (idx + 1) % 8;
            probeSteps++;
          }
          table[idx] = val;
          steps.push({
            codeLine:
              probeSteps > 0
                ? `idx = ${home} occupied -> probed +${probeSteps} -> table[${idx}] = ${val};`
                : `idx = ${val} % 8 = ${idx}; table[${idx}] = ${val};`,
            vars: [
              { label: 'Key (arr[i])', val, role: `Home [${home}] -> Placed [${idx}]`, color: 'emerald' },
              { label: 'Probe Hops', val: probeSteps, role: probeSteps > 0 ? 'Resolved collision cleanly!' : 'Direct hit', color: 'cyan' },
            ],
            activeIdx: i,
            hashBuckets: [...table],
            hashActiveBucket: idx,
            hashProbeFrom: probeSteps > 0 ? home : undefined,
            hashKey: val,
            invariantBadge: probeSteps > 0 ? `LINEAR PROBE [${home} → ${idx}]` : `INSERT [${idx}] OK`,
            invariantType: 'ok',
            explanation:
              probeSteps > 0
                ? `Bucket [${home}] was occupied, so linear probing stepped (idx + 1) % 8 to free bucket [${idx}] and preserved the earlier key!`
                : `Stored ${val} directly in empty home bucket [${idx}].`,
          });
        }

        const home = target % 8;
        let h = home;
        let probe = 0;
        let foundIdx = -1;
        while (probe < 8 && table[h] !== -1) {
          if (table[h] === target) {
            foundIdx = h;
            break;
          }
          h = (h + 1) % 8;
          probe++;
        }
        steps.push({
          codeLine: `while (probe < 8 && table[h] != -1) ... return ${foundIdx}; // Found ${target} at [${foundIdx}]!`,
          vars: [
            { label: 'Target Key', val: target, role: `Probed from [${home}] -> [${foundIdx}]`, color: 'emerald' },
            { label: 'Probe Steps', val: probe, role: 'O(1) expected lookup', color: 'cyan' },
          ],
          hashBuckets: [...table],
          hashActiveBucket: foundIdx,
          hashProbeFrom: probe > 0 ? home : undefined,
          hashKey: target,
          invariantBadge: 'LINEAR PROBE VERIFIED',
          invariantType: 'ok',
          explanation: `SUCCESS: Probed from home bucket [${home}] (${probe} step(s)) and located ${target} at bucket [${foundIdx}]!`,
        });
      }

      return { arr, steps };
    },
  },

  matrix_sum: {
    fnName: 'sumMatrix(mat, rows, cols)',
    layout: 'matrix',
    flawStepIdx: 1,
    scenarios: [
      { name: 'Scenario 1: 2x3 Rectangular [[1,2,3],[4,5,6]] (Buggy Swaps Bounds!)', data: [[1, 2, 3], [4, 5, 6]] },
      { name: 'Scenario 2: 3x2 Rectangular [[10,20],[30,40],[50,60]]', data: [[10, 20], [30, 40], [50, 60]] },
    ],
    generateTrace(scenarioIdx, isBuggy) {
      const mat = (this.scenarios[scenarioIdx]?.data as number[][]) || [[1, 2, 3], [4, 5, 6]];
      const rows = mat.length;
      const cols = mat[0].length;
      const steps: VizStep[] = [];

      if (isBuggy) {
        steps.push({
          codeLine: `for (int i = 0; i < cols (${cols}); i++) for (int j = 0; j < rows (${rows}); j++) // SWAPPED!`,
          vars: [
            { label: 'Dimensions', val: `${rows} × ${cols}`, role: `${rows} rows, ${cols} columns`, color: 'cyan' },
            { label: 'Buggy Outer Limit', val: `cols = ${cols}`, role: `Should be rows = ${rows}!`, color: 'rose', isBug: true },
          ],
          matrixGrid: mat,
          matrixRow: 0,
          matrixCol: 0,
          invariantBadge: 'SWAPPED ROW/COL BOUNDS',
          invariantType: 'violated',
          explanation: `Buggy Code uses i < cols (${cols}) on the outer row index and j < rows (${rows}) on the inner column index!`,
        });

        let sum = 0;
        let sawOob = false;
        for (let i = 0; i < cols; i++) {
          for (let j = 0; j < rows; j++) {
            const oob = i >= rows || j >= cols;
            if (oob) sawOob = true;
            const val = !oob ? mat[i][j] : 0;
            sum += val;
            if (oob || (i === 0 && j === 0)) {
              steps.push({
                codeLine: oob
                  ? `sum += mat[${i}][${j}]; // OUT OF BOUNDS! Row ${i} >= rows (${rows})!`
                  : `sum += mat[${i}][${j}]; // Valid (${val}), but skips col ${cols - 1}!`,
                vars: [
                  { label: 'Indices [i][j]', val: `[${i}][${j}]`, role: oob ? `Row ${i} does NOT exist!` : `Running sum = ${sum}`, color: oob ? 'rose' : 'cyan', isBug: oob },
                  { label: 'Running Sum', val: sum, role: oob ? 'Garbage / crash!' : `Still missing rightmost col`, color: oob ? 'rose' : 'blue', isBug: oob },
                ],
                matrixGrid: mat,
                matrixRow: i,
                matrixCol: j,
                matrixOutOfBounds: oob,
                invariantBadge: oob ? 'OUT-OF-BOUNDS READ!' : 'TRAVERSING WRONG SHAPE',
                invariantType: oob ? 'violated' : 'info',
                explanation: oob
                  ? `CRITICAL BUG: Outer index i = ${i} exceeded rows (${rows})! mat[${i}][${j}] reads invalid memory (or throws IndexError in Python/Java)!`
                  : `Because inner bound stops at rows (${rows}), column [${cols - 1}] will be skipped completely!`,
              });
            }
          }
        }

        const trueSum = mat.flat().reduce((a, b) => a + b, 0);
        if (!sawOob) {
          steps.push({
            codeLine: `return sum; // Returns ${sum} (WRONG! Skipped bottom rows; true sum = ${trueSum})`,
            vars: [
              { label: 'Returned Sum', val: sum, role: `Expected ${trueSum}`, color: 'rose', isBug: true },
            ],
            matrixGrid: mat,
            matrixOutOfBounds: true,
            invariantBadge: 'SKIPPED ROWS!',
            invariantType: 'violated',
            explanation: `BUG EXPOSED: Swapping bounds skipped rows beyond index ${cols - 1}, returning ${sum} instead of ${trueSum}!`,
          });
        }
      } else {
        steps.push({
          codeLine: `for (int i = 0; i < rows (${rows}); i++) for (int j = 0; j < cols (${cols}); j++)`,
          vars: [
            { label: 'Outer (rows)', val: rows, role: `Valid rows: 0 .. ${rows - 1}`, color: 'emerald' },
            { label: 'Inner (cols)', val: cols, role: `Valid cols: 0 .. ${cols - 1}`, color: 'cyan' },
          ],
          matrixGrid: mat,
          matrixRow: 0,
          matrixCol: 0,
          invariantBadge: 'ROW-MAJOR BOUNDS OK',
          invariantType: 'ok',
          explanation: `Correct bounds: outer loop iterates all ${rows} rows (i = 0..${rows - 1}), inner loop iterates all ${cols} columns (j = 0..${cols - 1}).`,
        });

        let sum = 0;
        for (let i = 0; i < rows; i++) {
          for (let j = 0; j < cols; j++) {
            sum += mat[i][j];
            steps.push({
              codeLine: `sum += mat[${i}][${j}]; // +${mat[i][j]} -> sum = ${sum}`,
              vars: [
                { label: `mat[${i}][${j}]`, val: mat[i][j], role: `Row ${i}, Col ${j}`, color: 'cyan' },
                { label: 'Running Sum', val: sum, role: 'Row-major cache friendly', color: 'emerald' },
              ],
              matrixGrid: mat,
              matrixRow: i,
              matrixCol: j,
              invariantBadge: i === rows - 1 && j === cols - 1 ? 'MATRIX SUM VERIFIED' : `VISIT [${i}][${j}]`,
              invariantType: 'ok',
              explanation: `Visited valid cell mat[${i}][${j}] = ${mat[i][j]}. Running sum is ${sum}.`,
            });
          }
        }
      }

      return { arr: mat.flat(), steps };
    },
  },

  bst_search: {
    fnName: 'bstSearch(struct TreeNode* root, int target)',
    layout: 'bst',
    flawStepIdx: 3,
    scenarios: [
      { name: 'Scenario 1: Missing Key target = 17 (Crashes on NULL->val!)', data: { target: 17, empty: false } },
      { name: 'Scenario 2: Found Key target = 12 (Left then Right)', data: { target: 12, empty: false } },
      { name: 'Scenario 3: Empty Tree root = NULL, target = 10', data: { target: 10, empty: true } },
    ],
    generateTrace(scenarioIdx, isBuggy) {
      const sc = (this.scenarios[scenarioIdx]?.data as { target: number; empty: boolean }) || { target: 17, empty: false };
      const { target, empty } = sc;

      const baseNodes: VizBstNode[] = empty
        ? []
        : [
            { val: 15, row: 0, col: 3 },
            { val: 10, row: 1, col: 1 },
            { val: 25, row: 1, col: 5 },
            { val: 5, row: 2, col: 0 },
            { val: 12, row: 2, col: 2 },
            { val: 20, row: 2, col: 4 },
            { val: 30, row: 2, col: 6 },
          ];
      const edges = empty
        ? []
        : [
            { fromVal: 15, toVal: 10 },
            { fromVal: 15, toVal: 25 },
            { fromVal: 10, toVal: 5 },
            { fromVal: 10, toVal: 12 },
            { fromVal: 25, toVal: 20 },
            { fromVal: 25, toVal: 30 },
          ];

      const steps: VizStep[] = [];
      const treeMap = new Map<number, { left?: number; right?: number }>([
        [15, { left: 10, right: 25 }],
        [10, { left: 5, right: 12 }],
        [25, { left: 20, right: 30 }],
        [5, {}],
        [12, {}],
        [20, {}],
        [30, {}],
      ]);

      const buildTraceNodes = (currVal: number | 'NULL', visited: Set<number>, isBugStep = false): VizBstNode[] =>
        baseNodes.map(n => ({
          ...n,
          state: currVal === n.val ? (isBugStep ? 'bug' : 'active') : visited.has(n.val) ? 'visited' : 'idle',
        }));

      if (isBuggy) {
        if (empty) {
          steps.push({
            codeLine: `while (curr->val != ${target}) // SEGFAULT: root is NULL!`,
            vars: [{ label: 'curr', val: 'NULL', role: 'Dereferencing NULL->val!', color: 'rose', isBug: true }],
            bstNodes: [],
            bstEdges: [],
            bstTarget: target,
            bstCurrVal: 'NULL',
            invariantBadge: 'NULL DEREFERENCE CRASH!',
            invariantType: 'violated',
            explanation: 'CRASH: Empty tree (root == NULL) enters while (curr->val != target) without checking curr != NULL first!',
          });
        } else {
          let curr: number | undefined = 15;
          const visited = new Set<number>();
          while (curr !== undefined) {
            visited.add(curr);
            if (curr === target) {
              steps.push({
                codeLine: `while (curr->val != ${target}) // Exits loop -> return 1;`,
                vars: [
                  { label: 'curr->val', val: curr, role: `Matched ${target}`, color: 'emerald' },
                  { label: 'Return', val: 1, role: 'Found', color: 'emerald' },
                ],
                bstNodes: buildTraceNodes(curr, visited),
                bstEdges: edges,
                bstTarget: target,
                bstCurrVal: curr,
                invariantBadge: 'TARGET FOUND',
                invariantType: 'ok',
                explanation: `Reached node ${curr} == target ${target}, returning 1.`,
              });
              break;
            }
            const children: { left?: number; right?: number } = treeMap.get(curr)!;
            const nextVal: number | undefined = target < curr ? children.left : children.right;
            steps.push({
              codeLine: `curr = ${curr}; ${target} ${target < curr ? '<' : '>'} ${curr} -> descend ${target < curr ? 'left' : 'right'} to ${nextVal ?? 'NULL'}`,
              vars: [
                { label: 'curr->val', val: curr, role: `Compare ${target} vs ${curr}`, color: 'cyan' },
                { label: 'Next Node', val: nextVal ?? 'NULL', role: nextVal ? 'Descending subtree' : 'Hit NULL leaf child!', color: nextVal ? 'blue' : 'amber', isBug: !nextVal },
              ],
              bstNodes: buildTraceNodes(curr, visited),
              bstEdges: edges,
              bstTarget: target,
              bstCurrVal: curr,
              invariantBadge: nextVal ? 'DESCEND SUBTREE' : 'NEXT IS NULL!',
              invariantType: 'info',
              explanation: nextVal
                ? `${target} ${target < curr ? '<' : '>'} ${curr}, so curr moves to ${nextVal} (note: un-chained ifs also re-test the new node!).`
                : `Reached leaf ${curr}. Next child is NULL!`,
            });
            curr = nextVal;
          }
          if (curr === undefined) {
            steps.push({
              codeLine: `while (curr->val != ${target}) // SEGFAULT: curr is NULL!`,
              vars: [
                { label: 'curr', val: 'NULL', role: `Key ${target} missing -> NULL deref!`, color: 'rose', isBug: true },
              ],
              bstNodes: buildTraceNodes('NULL', visited, true),
              bstEdges: edges,
              bstTarget: target,
              bstCurrVal: 'NULL',
              invariantBadge: 'FLAW: NULL->val CRASH!',
              invariantType: 'violated',
              explanation: `CRASH: Because ${target} is not in the BST, curr became NULL and while (curr->val != ${target}) crashed dereferencing NULL!`,
            });
          }
        }
      } else {
        if (empty) {
          steps.push({
            codeLine: 'while (curr != NULL) // FALSE immediately -> return 0;',
            vars: [
              { label: 'curr', val: 'NULL', role: 'Guarded cleanly before deref!', color: 'emerald' },
              { label: 'Return', val: 0, role: 'Not found (safe)', color: 'cyan' },
            ],
            bstNodes: [],
            bstEdges: [],
            bstTarget: target,
            bstCurrVal: 'NULL',
            invariantBadge: 'NULL GUARD VERIFIED',
            invariantType: 'ok',
            explanation: 'Because while (curr != NULL) checks NULL first, an empty tree safely returns 0 with zero crash!',
          });
        } else {
          let curr: number | undefined = 15;
          const visited = new Set<number>();
          while (curr !== undefined) {
            visited.add(curr);
            if (curr === target) {
              steps.push({
                codeLine: `if (curr->val == ${target}) return 1; // Found ${target}!`,
                vars: [
                  { label: 'curr->val', val: curr, role: `Exact match!`, color: 'emerald' },
                  { label: 'Return', val: 1, role: 'Target present', color: 'emerald' },
                ],
                bstNodes: buildTraceNodes(curr, visited),
                bstEdges: edges,
                bstTarget: target,
                bstCurrVal: curr,
                invariantBadge: 'BST MATCH FOUND',
                invariantType: 'ok',
                explanation: `SUCCESS: Found target ${target} via mutually exclusive else-if BST descent!`,
              });
              break;
            }
            const children: { left?: number; right?: number } = treeMap.get(curr)!;
            const goLeft: boolean = target < curr;
            const nextVal: number | undefined = goLeft ? children.left : children.right;
            steps.push({
              codeLine: goLeft
                ? `else if (${target} < ${curr}) curr = curr->left; // -> ${nextVal ?? 'NULL'}`
                : `else curr = curr->right; // (${target} > ${curr}) -> ${nextVal ?? 'NULL'}`,
              vars: [
                { label: 'curr->val', val: curr, role: `Safe non-NULL node`, color: 'emerald' },
                { label: 'Branch', val: goLeft ? 'LEFT' : 'RIGHT', role: `Next: ${nextVal ?? 'NULL'}`, color: 'cyan' },
              ],
              bstNodes: buildTraceNodes(curr, visited),
              bstEdges: edges,
              bstTarget: target,
              bstCurrVal: curr,
              invariantBadge: 'BST DESCENT STEP',
              invariantType: 'ok',
              explanation: `Checked curr != NULL, compared ${target} vs ${curr}, and took mutually exclusive ${goLeft ? 'left' : 'right'} branch to ${nextVal ?? 'NULL'}.`,
            });
            curr = nextVal;
          }
          if (curr === undefined) {
            steps.push({
              codeLine: `while (curr != NULL) // curr == NULL -> Exits safely! return 0;`,
              vars: [
                { label: 'curr', val: 'NULL', role: `Safely exited loop!`, color: 'emerald' },
                { label: 'Return', val: 0, role: `Target ${target} absent`, color: 'cyan' },
              ],
              bstNodes: buildTraceNodes('NULL', visited),
              bstEdges: edges,
              bstTarget: target,
              bstCurrVal: 'NULL',
              invariantBadge: 'SAFE NOT-FOUND RETURN',
              invariantType: 'ok',
              explanation: `SUCCESS: Reached NULL safely, loop terminated without dereferencing NULL, and returned 0!`,
            });
          }
        }
      }

      return { arr: baseNodes.map(n => n.val), steps };
    },
  },
};
