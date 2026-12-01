export interface VizVar {
  label: string;
  val: string | number;
  role: string;
  color: 'rose' | 'cyan' | 'blue' | 'emerald' | 'amber' | 'purple';
  isBug?: boolean;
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
};
