import { DefenseQuestion, AssessmentChallenge, SUPPORTED_LANGUAGES } from './types';
import { generateStructuredJSON } from './llm-client';

interface LLMQuestionsResponse {
  questions?: Array<{
    prompt?: string;
    targetedInsight?: 'code_rationale' | 'edge_case_stress' | 'alternative_tradeoff';
  }>;
}

interface LLMEvaluationResponse {
  verifiedMastery?: boolean;
  confidenceScore?: number;
  analysis?: string;
}

export class SocraticDefenseAgent {
  private static getLanguageName(langId?: string): string {
    if (!langId) return 'the selected language';
    return SUPPORTED_LANGUAGES.find((l) => l.id === langId)?.shortName || langId.toUpperCase();
  }

  /**
   * Generates tailored Socratic reflection questions that probe the student's actual submitted code.
   */
  public static async generateQuestions(
    challenge: AssessmentChallenge,
    studentCode: string,
    language = 'c'
  ): Promise<DefenseQuestion[]> {
    const langName = this.getLanguageName(language);

    const aiQuestions = await generateStructuredJSON<LLMQuestionsResponse>({
      systemPrompt: `You are a Socratic computer science examiner conducting a viva voce defense.
Generate 3 concise, probing questions directly referencing the student's actual submitted code and language (${langName}).
Return valid JSON matching:
{
  "questions": [
    { "targetedInsight": "code_rationale", "prompt": "..." },
    { "targetedInsight": "edge_case_stress", "prompt": "..." },
    { "targetedInsight": "alternative_tradeoff", "prompt": "..." }
  ]
}`,
      userPrompt: `Challenge: ${challenge.title}
Topic: ${challenge.targetTopic}
Description: ${challenge.description}
Language: ${langName}

Student's Code:
\`\`\`${langName.toLowerCase()}
${studentCode}
\`\`\``,
      temperature: 0.35,
    });

    if (aiQuestions?.questions && aiQuestions.questions.length > 0) {
      const valid = aiQuestions.questions
        .filter((q) => typeof q.prompt === 'string' && q.prompt.trim().length > 10)
        .slice(0, 3);

      if (valid.length > 0) {
        return valid.map((q, idx) => ({
          id: `q-ai-${idx + 1}`,
          questionNumber: idx + 1,
          targetedInsight: q.targetedInsight || 'code_rationale',
          prompt: q.prompt!.trim(),
        }));
      }
    }

    return this.buildDynamicQuestions(challenge, studentCode, langName);
  }

  private static buildDynamicQuestions(
    challenge: AssessmentChallenge,
    studentCode: string,
    langName: string
  ): DefenseQuestion[] {
    const hasGuard = /if\s*\(?\s*(?:!|size\s*<=|len\([^)]+\)\s*<=|\.length\s*<=|\.length\s*===\s*0)/.test(studentCode);
    const loopMatch = studentCode.match(/\b(?:for|while)\s*\(([^)]+)\)|\bfor\s+([^\n:]+):/);
    const loopExpr = (loopMatch?.[1] || loopMatch?.[2] || '').trim();

    let rationaleSnippet = '';
    let edgeSnippet = '';
    let tradeoffSnippet = '';

    switch (challenge.id) {
      case 'find_max':
        rationaleSnippet = `In your ${langName} implementation of \`findMax\`, why does anchoring \`max\` to the first array element (\`numbers[0]\`) guarantee correctness compared to initializing \`max = 0\`?`;
        edgeSnippet = `What happens in your ${langName} code when given an all-negative array like \`{-8, -3, -10}\`, a single-element array \`{-42}\`, or an empty array (${hasGuard ? 'which your guard checks' : 'without an empty-input guard'})?`;
        tradeoffSnippet = `What is the time and auxiliary space complexity of your linear scan in ${langName}, and why is \`numbers[0]\` safer than a hardcoded sentinel like \`-999999\` or \`INT_MIN\`?`;
        break;
      case 'count_vowels':
        rationaleSnippet = `In your ${langName} \`countVowels\` function, why must uppercase characters (e.g., \`'A'\` = 65 vs \`'a'\` = 97 in ASCII) be normalized before checking against lowercase vowels?`;
        edgeSnippet = `What happens in your loop${loopExpr ? ` (\`${loopExpr}\`)` : ''} when the input is all uppercase (\`"PROGRAMMING"\`), mixed case (\`"Apple"\`), empty (\`""\`), or contains digits and punctuation?`;
        tradeoffSnippet = `Compare normalizing characters with \`tolower\` / \`toLowerCase\` against checking all 10 uppercase and lowercase vowel literals or using a 256-entry lookup table in terms of readability and O(1) vs O(n) cost.`;
        break;
      case 'even_sum':
        rationaleSnippet = `In your ${langName} \`sumEvenNumbers\` loop${loopExpr ? ` (\`${loopExpr}\`)` : ''}, why must array traversal begin at index \`0\` and stop strictly before \`size\` (\`i < size\`)?`;
        edgeSnippet = `Explain what goes wrong across languages (e.g., C/C++ undefined memory read vs Java \`ArrayIndexOutOfBoundsException\`) if a loop uses 1-based bounds \`i = 1; i <= size\`, and how your code handles negative even numbers like \`-2\`.`;
        tradeoffSnippet = `Your current ${langName} solution runs in O(n) time and O(1) auxiliary space. Could this filtering sum be written with a \`while\` loop or pointer arithmetic in C without changing asymptotic complexity?`;
        break;
      case 'reverse_list':
        rationaleSnippet = `In your ${langName} \`reverseArray\` function, explain how the mirror index expression \`size - 1 - i\` maps tail elements to the front of \`result[]\` without overwriting unread values.`;
        edgeSnippet = `Trace your loop on an odd-length array like \`{10, 20, 30}\`, a single-element array \`{100}\`, and an empty input. Why does \`size - 1 - i\` stay within valid \`0 .. size - 1\` bounds?`;
        tradeoffSnippet = `Your buffer-based approach uses O(n) auxiliary space for \`result[]\`. How would an in-place two-pointer swap (\`left\` and \`right\`) reduce auxiliary space to O(1), and what tradeoff does it introduce?`;
        break;
      case 'sum_digits':
        rationaleSnippet = `In your ${langName} \`sumDigits\` code, why is normalizing negative inputs (\`if (n < 0) n = -n;\`) essential before entering \`while (n > 0)\`?`;
        edgeSnippet = `Trace your implementation step-by-step on \`n = -456\`, \`n = 0\`, and \`n = -9\`. What happens in 32-bit signed arithmetic if \`n\` equals \`INT_MIN\` (-2147483648)?`;
        tradeoffSnippet = `What is the time complexity of extracting base-10 digits via \`% 10\` and \`/ 10\` in terms of the magnitude of \`n\` (O(log10 n) / O(d) digits), and how does that compare to converting \`n\` to a string?`;
        break;
      case 'binary_search':
        rationaleSnippet = `In your ${langName} \`binarySearch\` implementation, why does initializing \`right = size - 1\` require \`while (left <= right)\` rather than strict \`left < right\`?`;
        edgeSnippet = `Trace what happens on a single-element array \`{7}\` (target \`7\`), a tail element \`{2, 4, 6, 8}\` (target \`8\`), and a missing target \`25\`. Why does \`left + (right - left) / 2\` prevent integer overflow?`;
        tradeoffSnippet = `Compare your iterative O(log n) time / O(1) space binary search with a recursive binary search (O(log n) call-stack space) or a half-open \`[left, right)\` interval variant.`;
        break;
      case 'stack_ops':
        rationaleSnippet = `In your ${langName} \`stackFinalTop\` implementation, why does initializing \`top = -1\` (pre-increment push) prevent the off-by-one read caused by \`top = 0\` (post-increment)?`;
        edgeSnippet = `Trace what happens when \`ops\` starts with empty pops \`{-1, -1, 42}\` or ends empty \`{7, -1}\`. What memory hazard occurs if \`pop\` decrements \`top\` without checking \`top >= 0\`?`;
        tradeoffSnippet = `Compare an array-backed stack (O(1) push/pop, fixed capacity, high cache locality) against a linked-list-backed stack (dynamic capacity, O(N) extra pointer memory).`;
        break;
      case 'circular_queue':
        rationaleSnippet = `In your ${langName} \`circularQueueFront\` code, why does a linear queue (\`rear++\` without \`% 4\`) hit a "false-full" state after 4 enqueues and 4 dequeues?`;
        edgeSnippet = `How does tracking \`count\` alongside \`rear = (rear + 1) % 4\` and \`front = (front + 1) % 4\` disambiguate an empty queue from a full queue when \`front == rear\`?`;
        tradeoffSnippet = `Why is a circular ring buffer O(1) for both enqueue and dequeue, whereas shifting elements left on every array dequeue degrades to O(N) time?`;
        break;
      case 'linked_list_sum':
        rationaleSnippet = `In your ${langName} \`sumLinkedList\` traversal, why does \`while (curr != NULL)\` visit the tail node whereas \`while (curr->next != NULL)\` skips it?`;
        edgeSnippet = `Explain what happens at runtime if \`head\` is \`NULL\` (empty list) or a single-node list \`[42 -> NULL]\` when a loop tests \`curr->next != NULL\` first.`;
        tradeoffSnippet = `Compare traversing a singly linked list against a contiguous array: both are O(N) time, but how do random access (O(1) vs O(N)), insertion cost, and CPU cache locality differ?`;
        break;
      case 'reverse_with_stack':
        rationaleSnippet = `In your ${langName} \`reverseWithStack\` solution, why must push (\`top++\` before write) and pop (read \`stack[top]\` before \`top--\`) stay strictly symmetric?`;
        edgeSnippet = `Trace \`{1, 2, 3, 4}\` through your push loop and pop loop. What happens to \`result[0]\` if \`top\` finishes at \`size\` instead of \`size - 1\`?`;
        tradeoffSnippet = `You solved the exact same reversal task from Lab 4 using a Stack here: compare Lab 4 (\`arr[size - 1 - i]\`, O(N) extra buffer), Lab 10 (Stack + result, O(N) extra space), and an in-place two-pointer swap (O(1) auxiliary space).`;
        break;
      case 'hash_lookup':
        rationaleSnippet = `In your ${langName} \`hashLookup\` implementation, why does direct \`table[idx] = arr[i]\` lose data on colliding keys like \`3\` and \`11\` (\`% 8 == 3\`), and how does linear probing fix it?`;
        edgeSnippet = `Trace looking up \`15\` after inserting \`{7, 15, 23}\`. Why must your lookup loop stop only at \`-1\` (empty) or after 8 hops rather than stopping on any non-matching value?`;
        tradeoffSnippet = `Compare Hash Table O(1) average lookup against Binary Search O(log N) (Lab 6) and linear array scan O(N) in terms of memory load factor, sorting requirements, and clustering.`;
        break;
      case 'matrix_sum':
        rationaleSnippet = `In your ${langName} \`sumMatrix\` nested loops, why did swapping \`rows\` and \`cols\` pass 2×2 and 3×3 square matrices yet fail 2×3 rectangular matrices?`;
        edgeSnippet = `Trace \`mat[i][j]\` when \`rows = 2, cols = 3\` if the outer loop checks \`i < cols\`. What invalid row or skipped column occurs?`;
        tradeoffSnippet = `Compare row-major traversal (\`mat[i][j]\`, outer \`i < rows\`) against column-major traversal (\`mat[i][j]\`, outer \`j < cols\`) in C memory layout and CPU cache efficiency.`;
        break;
      case 'bst_search':
        rationaleSnippet = `In your ${langName} \`bstSearch\` loop, why does \`while (curr != NULL)\` prevent crashes on absent keys, and why must \`target < curr->val\` / \`target > curr->val\` use \`else if\` instead of two separate \`if\`s?`;
        edgeSnippet = `Trace searching for missing key \`17\` in \`[15, 10, 25, 5, 12, 20, 30]\` and searching an empty tree \`root = NULL\`. What happens at runtime without the \`curr != NULL\` guard?`;
        tradeoffSnippet = `Compare BST search (O(log N) when balanced, O(N) when skewed from sorted inserts) against sorted-array Binary Search (Lab 6) and Linked List traversal (Lab 9).`;
        break;
      default: {
        const initMatch = studentCode.match(/\b(?:let|const|var|int|long|double|float)?\s*([A-Za-z_]\w*)\s*(?::?=)\s*([^;\n]+)/);
        rationaleSnippet = initMatch
          ? `In your ${langName} code, you initialized \`${initMatch[1]} = ${initMatch[2].trim()}\`. Why is that initial state valid (or risky) for all inputs in "${challenge.targetTopic}"?`
          : `Explain the core invariant in your ${langName} implementation for "${challenge.title}" and why each step preserves it.`;
        edgeSnippet = loopExpr
          ? `Looking at your loop \`${loopExpr}\` (${hasGuard ? 'with' : 'without'} an explicit empty-input guard), what happens on boundary inputs such as empty arrays/strings, single-element inputs, or extreme values?`
          : `What happens in your ${langName} function when given empty, single-element, or adversarial boundary inputs?`;
        tradeoffSnippet = `What is the time and auxiliary space complexity of your current ${langName} approach, and what alternative implementation could trade readability or memory for performance?`;
      }
    }

    return [
      {
        id: 'q-dyn-1',
        questionNumber: 1,
        targetedInsight: 'code_rationale',
        prompt: rationaleSnippet,
      },
      {
        id: 'q-dyn-2',
        questionNumber: 2,
        targetedInsight: 'edge_case_stress',
        prompt: edgeSnippet,
      },
      {
        id: 'q-dyn-3',
        questionNumber: 3,
        targetedInsight: 'alternative_tradeoff',
        prompt: tradeoffSnippet,
      },
    ];
  }

  private static editDistance(a: string, b: string): number {
    const m = a.length;
    const n = b.length;
    const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      let prev = dp[0];
      dp[0] = i;
      for (let j = 1; j <= n; j++) {
        const tmp = dp[j];
        dp[j] = a[i - 1] === b[j - 1] ? prev : 1 + Math.min(prev, dp[j], dp[j - 1]);
        prev = tmp;
      }
    }
    return dp[n];
  }

  private static fuzzyMatchesAny(token: string, targets: Array<{ word: string; maxDist: number }>): boolean {
    if (!token) return false;
    for (const t of targets) {
      if (token === t.word) return true;
      if (Math.abs(token.length - t.word.length) <= t.maxDist && this.editDistance(token, t.word) <= t.maxDist) {
        return true;
      }
    }
    return false;
  }

  /**
   * Typo-tolerant detector for "idk", "i don't understand", "i dony knoe", etc.
   */
  public static detectStudentConfusion(answer: string): boolean {
    const lower = (answer || '').trim().toLowerCase();
    if (!lower) return true;

    const directRegex = [
      /\b(idk|idkk|idc|dunno|duno|no\s*idea|no\s*clue|not\s*sure|unsure|clueless|confused|confusing|lost|blank)\b/i,
      /\b(help\s*me|tell\s*me|teach\s*me|explain\s*(?:it|this|to\s*me)?|what\s*(?:does|is)\s*this)\b/i,
      /\b(i\s*(?:don'?t|do\s*not|didn'?t|did\s*not|can'?t|cannot|cnt|dnt|dont|didnt|dony|didny)\s*(?:understand|understnd|undertsand|know|knoe|knw|get|grasp|remember))\b/i,
      /^(?:what|why|how|huh)\??$/i,
    ];
    if (directRegex.some((r) => r.test(lower))) return true;

    const tokens = lower.replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(Boolean);
    const hasNeg = tokens.some((tok) =>
      this.fuzzyMatchesAny(tok, [
        { word: 'dont', maxDist: 1 },
        { word: 'didnt', maxDist: 1 },
        { word: 'doesnt', maxDist: 1 },
        { word: 'cant', maxDist: 1 },
        { word: 'not', maxDist: 1 },
        { word: 'no', maxDist: 0 },
      ])
    );
    const hasKnowOrUnderstand = tokens.some((tok) =>
      this.fuzzyMatchesAny(tok, [
        { word: 'know', maxDist: 1 },
        { word: 'understand', maxDist: 2 },
        { word: 'comprehend', maxDist: 2 },
        { word: 'grasp', maxDist: 1 },
        { word: 'sure', maxDist: 1 },
        { word: 'clue', maxDist: 1 },
        { word: 'idea', maxDist: 1 },
      ])
    );
    if (hasNeg && hasKnowOrUnderstand) return true;

    const singleConfusion = tokens.some((tok) =>
      this.fuzzyMatchesAny(tok, [
        { word: 'confused', maxDist: 2 },
        { word: 'confusing', maxDist: 2 },
        { word: 'clueless', maxDist: 2 },
        { word: 'unsure', maxDist: 1 },
        { word: 'dunno', maxDist: 1 },
        { word: 'explain', maxDist: 1 },
      ])
    );
    return singleConfusion && tokens.length <= 10;
  }

  public static getGuidanceAndVisualizerStep(
    challengeId: string,
    insight: DefenseQuestion['targetedInsight']
  ): { guidance: string; visualizerHint: { isBuggy: boolean; stepIdx: number; label: string } } {
    const map: Record<
      string,
      Record<DefenseQuestion['targetedInsight'], { stepIdx: number; label: string; guidance: string }>
    > = {
      find_max: {
        code_rationale: {
          stepIdx: 0,
          label: 'Step 1 (Corrected): max = numbers[0]',
          guidance:
            'Initializing `max = numbers[0]` guarantees `max` starts as a real array element (-12) instead of `0`. In an all-negative array like [-12, -45, -7], `0` is greater than every element, so `max = 0` would never update!',
        },
        edge_case_stress: {
          stepIdx: 2,
          label: 'Step 3 (Corrected): Comparing Negative Elements',
          guidance:
            'On [-12, -45, -7], once `max` starts at -12, comparing `-7 > -12` updates `max` to -7. For empty arrays (`size <= 0`), an explicit guard returns 0 before reading `numbers[0]`.',
        },
        alternative_tradeoff: {
          stepIdx: 4,
          label: 'Step 5 (Corrected): Linear O(N) Scan Complete',
          guidance:
            'An unsorted array requires checking all N elements (`O(N)` time, `O(1)` space). Using `numbers[0]` avoids arbitrary sentinels like `-999999` that break if smaller values appear.',
        },
      },
      count_vowels: {
        code_rationale: {
          stepIdx: 1,
          label: "Step 2 (Corrected): tolower('A') -> 'a'",
          guidance:
            "In C, `'A'` (ASCII 65) != `'a'` (ASCII 97). Calling `tolower(text[i])` normalizes uppercase letters to lowercase before checking vowels.",
        },
        edge_case_stress: {
          stepIdx: 5,
          label: 'Step 6 (Corrected): Safe Traversal Before \\0',
          guidance:
            "Checking `text[i] != '\\0'` stops cleanly at the string null terminator, avoiding buffer over-reads while counting both lowercase and uppercase vowels.",
        },
        alternative_tradeoff: {
          stepIdx: 6,
          label: 'Step 7 (Corrected): O(N) Case-Normalized Scan',
          guidance:
            '`tolower()` runs in O(1) per character (ASCII table lookup), keeping total time strictly O(N) with O(1) auxiliary space.',
        },
      },
      even_sum: {
        code_rationale: {
          stepIdx: 1,
          label: 'Step 2 (Corrected): Visiting 0-Based arr[0]',
          guidance:
            'C arrays start at index `0`, so starting at `i = 1` skipped `arr[0]`. Starting at `i = 0` and stopping at `i < size` visits indices `0 .. size - 1`.',
        },
        edge_case_stress: {
          stepIdx: 3,
          label: 'Step 4 (Corrected): Safe Upper Bound i < size',
          guidance:
            'Using `i <= size` reads `arr[size]` one slot past the allocated array. Strict `i < size` prevents out-of-bounds reads while `num % 2 == 0` handles negative evens too.',
        },
        alternative_tradeoff: {
          stepIdx: 0,
          label: 'Step 1 (Corrected): 0-Indexed Loop Header',
          guidance:
            'Whether written with `for`, `while`, or pointer increments, scanning every element once takes O(N) time and O(1) extra space.',
        },
      },
      reverse_list: {
        code_rationale: {
          stepIdx: 1,
          label: 'Step 2 (Corrected): Mirror Map result[0] = arr[size - 1]',
          guidance:
            'Mapping `result[i] = arr[size - 1 - i]` pairs index `0` with `size - 1`, `1` with `size - 2`, and so on, reversing instead of copying forward.',
        },
        edge_case_stress: {
          stepIdx: 4,
          label: 'Step 5 (Corrected): Last Element arr[0] -> result[size - 1]',
          guidance:
            'For `i` in `0 .. size - 1`, `size - 1 - i` stays strictly inside `0 .. size - 1` even for 1-element and odd-length arrays.',
        },
        alternative_tradeoff: {
          stepIdx: 5,
          label: 'Step 6 (Corrected): O(N) Buffer vs In-Place O(1)',
          guidance:
            'Filling `result[]` uses O(N) auxiliary space; swapping `arr[left]` and `arr[right]` in-place reduces space to O(1) while mutating the input array.',
        },
      },
      sum_digits: {
        code_rationale: {
          stepIdx: 0,
          label: 'Step 1 (Corrected): Negative Input Guard',
          guidance:
            'Negating `n` when `n < 0` turns `-456` into `456` so `while (n > 0)` actually runs instead of skipping and returning `0`.',
        },
        edge_case_stress: {
          stepIdx: 1,
          label: 'Step 2 (Corrected): Digit Extraction (% 10, /= 10)',
          guidance:
            '`n % 10` extracts the last decimal digit and `n /= 10` drops it. Note that `-INT_MIN` overflows 32-bit signed `int` unless cast to `long`/`unsigned`.',
        },
        alternative_tradeoff: {
          stepIdx: 4,
          label: 'Step 5 (Corrected): O(log10 N) Time Complexity',
          guidance:
            'Dividing by 10 each step runs once per base-10 digit (`floor(log10 n) + 1`), taking O(log10 n) time and O(1) space.',
        },
      },
      binary_search: {
        code_rationale: {
          stepIdx: 0,
          label: 'Step 1 (Corrected): Closed Interval while (left <= right)',
          guidance:
            'When `right = size - 1`, the interval `[left, right]` still contains 1 unchecked element when `left == right`, so `<=` is required.',
        },
        edge_case_stress: {
          stepIdx: 3,
          label: 'Step 4 (Corrected): Checking Single Remaining Element',
          guidance:
            'At `left == right`, `left <= right` checks the final element (e.g. target `8`), and `left + (right - left) / 2` avoids `(left + right)` integer overflow.',
        },
        alternative_tradeoff: {
          stepIdx: 4,
          label: 'Step 5 (Corrected): O(log N) Iterative Binary Search',
          guidance:
            'Iterative binary search halves the search range each step in O(log N) time and O(1) space (whereas recursion uses O(log N) call stack space).',
        },
      },
      stack_ops: {
        code_rationale: {
          stepIdx: 0,
          label: 'Step 1 (Corrected): top = -1 Empty Sentinel',
          guidance:
            'Initializing `top = -1` and using `top++; stack[top] = val;` ensures `top` always points directly to the current top element instead of the next free slot.',
        },
        edge_case_stress: {
          stepIdx: 3,
          label: 'Step 4 (Corrected): Underflow-Guarded Pop',
          guidance:
            'Checking `if (top >= 0)` before `top--` prevents negative-index underflow on empty pops, and returning `-1` when `top < 0` prevents garbage reads.',
        },
        alternative_tradeoff: {
          stepIdx: 4,
          label: 'Step 5 (Corrected): Array vs Linked Stack',
          guidance:
            'An array stack gives O(1) push/pop with contiguous cache locality; a linked stack removes fixed capacity limits at the cost of per-node pointer memory.',
        },
      },
      circular_queue: {
        code_rationale: {
          stepIdx: 4,
          label: 'Step 5 (Corrected): Modulo Wrap rear = (3 + 1) % 4 = 0',
          guidance:
            'Modulo `% 4` wraps `rear` from index `3` back to `0` so freed front slots are reused instead of hitting a false-full wall at `rear == 4`.',
        },
        edge_case_stress: {
          stepIdx: 8,
          label: 'Step 9 (Corrected): count Disambiguates front == rear',
          guidance:
            'Because both a completely empty and a completely full ring buffer have `front == rear`, tracking `count` (0..4) unambiguously tells them apart.',
        },
        alternative_tradeoff: {
          stepIdx: 9,
          label: 'Step 10 (Corrected): O(1) Ring Reuse vs O(N) Shift',
          guidance:
            'Circular indexing keeps both enqueue and dequeue at O(1) time without shifting remaining array items left on every dequeue.',
        },
      },
      linked_list_sum: {
        code_rationale: {
          stepIdx: 3,
          label: 'Step 4 (Corrected): Tail Node Visited via while (curr != NULL)',
          guidance:
            'Using `while (curr != NULL)` adds the tail node (`30`) *before* advancing `curr` to `NULL`, whereas `curr->next != NULL` stops early and skips the tail!',
        },
        edge_case_stress: {
          stepIdx: 0,
          label: 'Step 1 (Corrected): Empty Head Guard (head == NULL)',
          guidance:
            'Guarding `if (head == NULL) return 0;` and testing `curr != NULL` first guarantees we never dereference `NULL->next`.',
        },
        alternative_tradeoff: {
          stepIdx: 4,
          label: 'Step 5 (Corrected): Pointer Chase Completed',
          guidance:
            'Linked lists allow O(1) head/known-node insertion without shifting, but lack O(1) random access and have lower cache locality than contiguous arrays.',
        },
      },
      reverse_with_stack: {
        code_rationale: {
          stepIdx: 0,
          label: 'Step 1 (Corrected): top = N - 1 Before First Pop',
          guidance:
            'Pre-incrementing `top` from `-1` leaves `top == size - 1` (the last pushed element), so popping `stack[top]` then `top--` reads all elements without out-of-bounds `stack[size]`.',
        },
        edge_case_stress: {
          stepIdx: 1,
          label: 'Step 2 (Corrected): First LIFO Pop -> result[0]',
          guidance:
            'Popping `stack[size - 1]` places the last input item into `result[0]`, continuing down to `stack[0]` -> `result[size - 1]`.',
        },
        alternative_tradeoff: {
          stepIdx: 4,
          label: 'Step 5 (Corrected): Stack O(N) vs Two-Pointer O(1)',
          guidance:
            'Using a Stack or Lab 4 buffer takes O(N) auxiliary space; an in-place two-pointer swap reverses in O(N) time using only O(1) extra space.',
        },
      },
      hash_lookup: {
        code_rationale: {
          stepIdx: 2,
          label: 'Step 3 (Corrected): Linear Probe [3 → 4] Preserves Collisions',
          guidance:
            'When `11 % 8 == 3` collides with `3` already in bucket `[3]`, linear probing steps `(idx + 1) % 8` to bucket `[4]`, keeping both keys intact!',
        },
        edge_case_stress: {
          stepIdx: 4,
          label: 'Step 5 (Corrected): Probing Until Match or -1 (Max 8 Hops)',
          guidance:
            'Lookup must keep probing past colliding keys until hitting `target`, an empty `-1` slot (proof target is absent), or 8 bounded hops.',
        },
        alternative_tradeoff: {
          stepIdx: 0,
          label: 'Step 1 (Corrected): O(1) Expected Hash Lookup',
          guidance:
            'Hash tables achieve O(1) expected lookup without sorting (unlike O(log N) Binary Search), at the cost of extra bucket memory and potential clustering.',
        },
      },
      matrix_sum: {
        code_rationale: {
          stepIdx: 0,
          label: 'Step 1 (Corrected): Outer rows, Inner cols Bounds',
          guidance:
            'In `mat[i][j]`, `i` indexes the row (`0..rows-1`) and `j` indexes the column (`0..cols-1`). Swapping them only passes when `rows == cols`!',
        },
        edge_case_stress: {
          stepIdx: 3,
          label: 'Step 4 (Corrected): Visiting Column [2] on 2×3 Grid',
          guidance:
            'Fixing `i < rows` and `j < cols` visits every valid column `[0..2]` across both rows without stepping out of bounds onto nonexistent row `[2]`.',
        },
        alternative_tradeoff: {
          stepIdx: 6,
          label: 'Step 7 (Corrected): Row-Major Cache Locality',
          guidance:
            'Iterating `i` outer and `j` inner reads contiguous row memory sequentially, maximizing CPU cache-line hits compared to column-major access.',
        },
      },
      bst_search: {
        code_rationale: {
          stepIdx: 1,
          label: 'Step 2 (Corrected): Mutually Exclusive else-if Descent',
          guidance:
            'Using `if (==) ... else if (<) ... else ...` guarantees at most ONE child pointer step per iteration, whereas two separate `if`s can jump twice!',
        },
        edge_case_stress: {
          stepIdx: 3,
          label: 'Step 4 (Corrected): Safe NULL Exit Returns 0',
          guidance:
            'Checking `while (curr != NULL)` before accessing `curr->val` safely exits and returns `0` on missing keys or an empty `NULL` root.',
        },
        alternative_tradeoff: {
          stepIdx: 0,
          label: 'Step 1 (Corrected): O(log N) Balanced vs O(N) Skewed BST',
          guidance:
            'Balanced BST search halves remaining nodes like Binary Search (O(log N)), whereas inserting sorted keys skews the tree into an O(N) chain.',
        },
      },
    };

    const entry = map[challengeId]?.[insight] || {
      stepIdx: 0,
      label: 'Step 1 (Corrected): Inspect Fixed Invariant',
      guidance:
        'Trace how the corrected implementation preserves loop bounds, null/empty guards, and expected edge-case behavior step by step.',
    };

    return {
      guidance: entry.guidance,
      visualizerHint: {
        isBuggy: false,
        stepIdx: entry.stepIdx,
        label: entry.label,
      },
    };
  }

  /**
   * Evaluates a student's Socratic defense response against the question, challenge, and submitted code.
   */
  public static async evaluateAnswer(
    question: DefenseQuestion,
    answer: string,
    context?: {
      challenge?: AssessmentChallenge;
      code?: string;
      language?: string;
    }
  ): Promise<{
    verifiedMastery: boolean;
    confidenceScore: number;
    analysis: string;
    isConfused?: boolean;
    visualizerHint?: { isBuggy: boolean; stepIdx: number; label: string };
  }> {
    const trimmed = answer.trim();
    const langName = this.getLanguageName(context?.language);
    const challengeId = context?.challenge?.id || 'find_max';
    const { guidance, visualizerHint } = this.getGuidanceAndVisualizerStep(
      challengeId,
      question.targetedInsight
    );

    // 1. Typo-tolerant detection of "idk", "i dont understand", "i dony knoe", etc.
    if (this.detectStudentConfusion(trimmed)) {
      return {
        verifiedMastery: false,
        confidenceScore: 15,
        isConfused: true,
        analysis: `Honesty is the foundation of real mastery! Here is how this step works: ${guidance} Click below to jump directly to this exact step in the Corrected Code inside the Memory Visualizer.`,
        visualizerHint,
      };
    }

    const aiEval = await generateStructuredJSON<LLMEvaluationResponse>({
      systemPrompt: `You are evaluating a student's oral/written defense of their code.
Judge conceptual accuracy, specificity to the question and code, and technical correctness.
If the student admits they don't know or don't understand, set verifiedMastery=false and confidenceScore <= 25.
Return valid JSON matching:
{
  "verifiedMastery": true or false,
  "confidenceScore": integer 0 to 100,
  "analysis": "2-3 sentences explaining what the student got right or what gap remains."
}`,
      userPrompt: `Challenge: ${context?.challenge?.title || 'Coding Assessment'}
Language: ${langName}
Question (${question.targetedInsight}): ${question.prompt}
${context?.code ? `\nStudent Code:\n\`\`\`\n${context.code}\n\`\`\`\n` : ''}
Student Answer:
${trimmed}`,
      temperature: 0.2,
    });

    if (
      aiEval &&
      typeof aiEval.verifiedMastery === 'boolean' &&
      typeof aiEval.confidenceScore === 'number' &&
      typeof aiEval.analysis === 'string' &&
      aiEval.analysis.trim().length > 0
    ) {
      return {
        verifiedMastery: aiEval.verifiedMastery,
        confidenceScore: Math.max(0, Math.min(100, Math.round(aiEval.confidenceScore))),
        analysis: aiEval.analysis.trim(),
        visualizerHint: aiEval.verifiedMastery ? undefined : visualizerHint,
      };
    }

    const dyn = this.evaluateAnswerDynamically(question, trimmed, context?.challenge);
    return {
      ...dyn,
      visualizerHint: dyn.verifiedMastery ? undefined : visualizerHint,
    };
  }

  private static evaluateAnswerDynamically(
    question: DefenseQuestion,
    answer: string,
    challenge?: AssessmentChallenge
  ): { verifiedMastery: boolean; confidenceScore: number; analysis: string } {
    const words = answer.toLowerCase().split(/\s+/).filter(Boolean);
    const hasCausalReasoning = /\b(because|since|therefore|so that|causes|leads to|ensures|guarantees|prevents|otherwise|if)\b/i.test(
      answer
    );
    const technicalTerms = [
      'index',
      'bounds',
      'out-of-bounds',
      '0-based',
      'loop',
      'array',
      'string',
      'element',
      'first',
      'last',
      'zero',
      'negative',
      'empty',
      'size',
      'length',
      'memory',
      'space',
      'time',
      'o(n)',
      'o(1)',
      'o(log n)',
      'logarithmic',
      'complexity',
      'ascii',
      'case',
      'lowercase',
      'uppercase',
      'tolower',
      'vowel',
      'null',
      'undefined',
      'overflow',
      'swap',
      'two-pointer',
      'in-place',
      'buffer',
      'mirror',
      'reverse',
      'modulo',
      'digit',
      'remainder',
      'midpoint',
      'binary',
      'sorted',
      'interval',
      'closed',
      'even',
      'sentinel',
      'pointer',
      'guard',
      'return',
      'initialize',
      'initial',
      'stack',
      'lifo',
      'top',
      'underflow',
      'sentinel',
      'queue',
      'fifo',
      'circular',
      'modulo',
      'wrap',
      'count',
      'front',
      'rear',
      'linked',
      'node',
      'head',
      'tail',
      'dereference',
      'next',
      'cache',
      'locality',
      'o(n)',
      'hash',
      'collision',
      'probe',
      'probing',
      'bucket',
      'overwrite',
      'matrix',
      'row',
      'column',
      'rectangular',
      'square',
      'bst',
      'tree',
      'subtree',
      'balanced',
      'skewed',
      'else',
    ];

    const matchedConcepts = technicalTerms.filter((term) => answer.toLowerCase().includes(term));

    // Also reward overlap with keywords in the question itself (> 4 chars)
    const promptKeywords = Array.from(
      new Set(
        (question.prompt + ' ' + (challenge?.targetTopic || ''))
          .toLowerCase()
          .replace(/[^a-z0-9\s]/g, ' ')
          .split(/\s+/)
          .filter((w) => w.length >= 4)
      )
    );
    const relevantOverlap = promptKeywords.filter((kw) => answer.toLowerCase().includes(kw));

    let score = 35;
    if (words.length >= 12) score += 20;
    else if (words.length >= 6) score += 10;

    if (hasCausalReasoning) score += 18;
    score += Math.min(18, matchedConcepts.length * 6);
    score += Math.min(12, relevantOverlap.length * 4);
    score = Math.max(20, Math.min(96, score));

    const verifiedMastery = words.length >= 8 && (hasCausalReasoning || matchedConcepts.length >= 2) && score >= 65;

    const analysis = verifiedMastery
      ? `Your explanation demonstrates clear reasoning (${matchedConcepts.slice(0, 3).join(', ') || 'relevant domain concepts'}) and directly addresses the ${question.targetedInsight.replace('_', ' ')} prompt.`
      : `Your response is too brief or lacks explicit causal reasoning. Expand on *why* your implementation behaves that way on edge cases (mentioning concrete terms like ${
          promptKeywords.slice(0, 3).join(', ') || 'bounds, initialization, or complexity'
        }).`;

    return {
      verifiedMastery,
      confidenceScore: score,
      analysis,
    };
  }
}
