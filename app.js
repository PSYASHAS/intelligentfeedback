/**
 * Mistake-to-Mastery Platform (app.js)
 * Grounded in: "Beyond Detection: Designing AI-Resilient Assessments with Automated Feedback" (Akbar 2025)
 * Focus: 1st Semester C Programming Language (C99 / C11), Bloom's Taxonomy, AI-Solvability, and 4-Part Formative Feedback.
 */

// --- BLOOM'S TAXONOMY METADATA ---
const BLOOM_LEVELS = {
  remember: { name: 'Remember', order: 1, color: 'bg-blue-500/10 text-blue-400 border-blue-500/20', desc: 'Recall C syntax, headers & primitives' },
  understand: { name: 'Understand', order: 2, color: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20', desc: 'Trace pointer/array bounds & logic execution' },
  apply: { name: 'Apply', order: 3, color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', desc: 'Implement standard algorithms in C' },
  analyse: { name: 'Analyse', order: 4, color: 'bg-amber-500/10 text-amber-400 border-amber-500/20', desc: 'Debug memory boundaries, off-by-one & logic flaws' },
  evaluate: { name: 'Evaluate', order: 5, color: 'bg-purple-500/10 text-purple-400 border-purple-500/20', desc: 'Judge memory footprint & algorithmic efficiency' },
  create: { name: 'Create', order: 6, color: 'bg-rose-500/10 text-rose-400 border-rose-500/20', desc: 'Design original modular programs in C' }
};

// --- SEMESTER 1 (BEGINNER) C CODING CHALLENGES ---
const BEGINNER_CHALLENGES = {
  find_max: {
    id: 'find_max',
    title: 'Lab 1: Find Maximum Number in an Array (C Language)',
    targetTopic: 'Arrays, Loop Traversal, and Integer Limits in C',
    bloomLevel: 'analyse',
    difficulty: 'Semester 1 — Basic C',
    aiSolvability: 52,
    aiSolvabilityCategory: 'Medium (50–64%)',
    description: `A 1st-semester student wrote a C function \`int findMax(int numbers[], int size)\` to find the largest integer in an array.\n\nHowever, their C code contains a **classic beginner mistake**: it works for positive numbers like \`{3, 7, 2, 9}\`, but fails completely when all numbers in the array are negative (e.g., \`{-8, -3, -10}\`).\n\n**Your Tasks:**\n1. **Identify the mistake**: Why does initializing \`int max = 0;\` fail when all integers are negative?\n2. **Correct the code**: Update line 12 so that \`max\` is initialized using the first element of the array.\n3. **Test edge cases**: Verify your fix handles all-negative arrays and single-element arrays in C.`,
    starterCode: `#include <stdio.h>

/**
 * Lab 1: Find the largest number in the array.
 * Notice the beginner mistake below:
 */
int findMax(int numbers[], int size) {
    if (size <= 0) {
        return 0; // Empty array guard
    }

    // MISTAKE HERE: Initializing to 0 fails when all numbers are negative!
    int max = 0;

    for (int i = 0; i < size; i++) {
        if (numbers[i] > max) {
            max = numbers[i];
        }
    }

    return max;
} `,
    correctCode: `#include <stdio.h>

/**
 * Lab 1: Correct Solution - Find Maximum Number in an Array
 * Initializing max with numbers[0] handles both positive and negative integers.
 */
int findMax(int numbers[], int size) {
    if (size <= 0) {
        return 0; // Empty array guard
    }

    // CORRECT: Initializing to numbers[0] handles negative numbers properly
    int max = numbers[0];

    for (int i = 1; i < size; i++) {
        if (numbers[i] > max) {
            max = numbers[i];
        }
    }

    return max;
}`,
    flawExplanation: {
      identifiedMistake: "Line 12 initializes `int max = 0;`. If all numbers in the array are negative (e.g. {-8, -3, -10}), `max` remains 0, which is incorrect because 0 was never in the array!",
      rootCause: "Mental model assumption that numbers are always positive, failing to consider negative integers.",
      remediationSuggestion: "Initialize `int max = numbers[0];` (the first element of the array) instead of 0."
    },
    testCases: [
      { id: 1, name: 'Positive numbers {3, 7, 2, 9}', input: '{3, 7, 2, 9}, size = 4', expected: '9', execute: (fn) => fn([3, 7, 2, 9], 4), check: (act) => act === 9 },
      { id: 2, name: 'All negative numbers {-8, -3, -10}', input: '{-8, -3, -10}, size = 3', expected: '-3', execute: (fn) => fn([-8, -3, -10], 3), check: (act) => act === -3 },
      { id: 3, name: 'Single negative number {-42}', input: '{-42}, size = 1', expected: '-42', execute: (fn) => fn([-42], 1), check: (act) => act === -42 },
      { id: 4, name: 'Mixed numbers {-5, 0, 12, -2}', input: '{-5, 0, 12, -2}, size = 4', expected: '12', execute: (fn) => fn([-5, 0, 12, -2], 4), check: (act) => act === 12 }
    ],
    educatorFeedback: {
      strength: "Tests array indexing `numbers[i]`, loop condition `i < size`, and conditional updates in C.",
      limitation: "Asking only for standard max code is easy for AI (85% solvability).",
      enhancement: "By providing the negative-number bug and asking students to explain why `max = numbers[0]` is safer (Analyse), AI solvability drops to 52%."
    },
    reflectionPrompt: "In C, why is initializing `int max = numbers[0];` safer than writing `int max = -999999;`?"
  },

  count_vowels: {
    id: 'count_vowels',
    title: 'Lab 2: Count Vowels in a String (C Character Handling)',
    targetTopic: 'C Strings (char arrays), <ctype.h>, and ASCII Encoding',
    bloomLevel: 'apply',
    difficulty: 'Semester 1 — Basic C',
    aiSolvability: 68,
    aiSolvabilityCategory: 'Medium-High (65–74%)',
    description: `Write a C function \`int countVowels(char text[])\` that counts vowels (a, e, i, o, u) in a null-terminated C string.\n\n**The Beginner Mistake in Starter Code:**\nThe starter C code only checks lowercase characters: \`ch == 'a' || ch == 'e' ...\`. In C, character comparisons compare ASCII integer values (\`'A'\` is 65, while \`'a'\` is 97). Because \`'A' == 'a'\` is false, the function completely misses uppercase vowels in words like \`"Apple"\` and \`"PROGRAMMING"\`.\n\n**Your Tasks:**\n1. Ensure case insensitivity using the \`tolower()\` function from \`<ctype.h>\` (or by checking uppercase characters).\n2. Verify that both uppercase and lowercase vowels are counted correctly.`,
    starterCode: `#include <stdio.h>
#include <ctype.h>

/**
 * Lab 2: Count vowels (a, e, i, o, u) in a C string.
 * Bug: The code fails on uppercase letters like "Apple" and "PROGRAMMING".
 */
int countVowels(char text[]) {
    int count = 0;

    // Traverses until the null-terminator '\0'
    for (int i = 0; text[i] != '\\0'; i++) {
        char ch = text[i];
        
        // MISTAKE: Only checks lowercase 'a', 'e', 'i', 'o', 'u'
        // Misses uppercase vowels like 'A', 'E', 'I', 'O', 'U'
        if (ch == 'a' || ch == 'e' || ch == 'i' || ch == 'o' || ch == 'u') {
            count++;
        }
    }

    return count;
}`,
    correctCode: `#include <stdio.h>
#include <ctype.h>

/**
 * Lab 2: Correct Solution - Count Vowels in a String
 * Handles case insensitivity using tolower() from <ctype.h>.
 */
int countVowels(char text[]) {
    int count = 0;

    // Traverses until the null-terminator '\\0'
    for (int i = 0; text[i] != '\\0'; i++) {
        char ch = tolower(text[i]);
        
        // CORRECT: Checks lowercase and uppercase vowels uniformly
        if (ch == 'a' || ch == 'e' || ch == 'i' || ch == 'o' || ch == 'u') {
            count++;
        }
    }

    return count;
}`,
    flawExplanation: {
      identifiedMistake: "Line 16 only checks lowercase characters ('a', 'e', 'i', 'o', 'u'). It misses uppercase vowels, returning 1 instead of 2 for 'Apple', and 0 instead of 3 for 'PROGRAMMING'.",
      rootCause: "In C, characters are numeric ASCII values ('A' is 65, 'a' is 97). Because 'A' == 'a' evaluates to false, uppercase letters are skipped.",
      remediationSuggestion: "Use `tolower()` from `<ctype.h>` on line 14: `char ch = tolower(text[i]);`."
    },
    testCases: [
      { id: 1, name: 'Simple lowercase: "hello"', input: '"hello"', expected: '2', execute: (fn) => fn('hello'), check: (act) => act === 2 },
      { id: 2, name: 'Mixed case: "Apple"', input: '"Apple"', expected: '2', execute: (fn) => fn('Apple'), check: (act) => act === 2 },
      { id: 3, name: 'All uppercase: "PROGRAMMING"', input: '"PROGRAMMING"', expected: '3', execute: (fn) => fn('PROGRAMMING'), check: (act) => act === 3 },
      { id: 4, name: 'No vowels: "rhythm"', input: '"rhythm"', expected: '0', execute: (fn) => fn('rhythm'), check: (act) => act === 0 }
    ],
    educatorFeedback: {
      strength: "Reinforces null-terminator loop traversal `text[i] != '\\0'` and `<ctype.h>` library usage.",
      limitation: "AI writes clean C string loops without effort.",
      enhancement: "Testing mixed-case inputs tests student understanding of character representation in C (ASCII byte values)."
    },
    reflectionPrompt: "In C, what is the ASCII value difference between uppercase 'A' and lowercase 'a', and what does `tolower('A')` return?"
  },

  even_sum: {
    id: 'even_sum',
    title: 'Lab 3: Sum of Even Numbers (1-Based Indexing in C)',
    targetTopic: '0-Based Array Bounds and Modulo Operator in C',
    bloomLevel: 'analyse',
    difficulty: 'Semester 1 — Basic C',
    aiSolvability: 58,
    aiSolvabilityCategory: 'Medium (50–64%)',
    description: `Implement \`int sumEvenNumbers(int arr[], int size)\` to calculate the sum of all positive even integers in an array.\n\n**The Beginner Mistake in Starter Code:**\nA student wrote \`for (int i = 1; i <= size; i++)\`. Because C arrays are 0-indexed, starting at \`i = 1\` **skips the very first element \`arr[0]\`**, and accessing \`arr[size]\` accesses unallocated memory out of bounds! For \`{2, 4, 6}\`, the code skips 2 and returns 10 instead of 12.\n\n**Your Tasks:**\n1. Correct the loop starting index to 0: \`int i = 0\`.\n2. Fix the termination condition to \`i < size\` so all elements from index 0 to size-1 are traversed.`,
    starterCode: `#include <stdio.h>

/**
 * Lab 3: Sum of positive even numbers in C.
 * Bug: Loop starts at i = 1, skipping the first element arr[0]!
 */
int sumEvenNumbers(int arr[], int size) {
    int total = 0;

    // MISTAKE HERE: Starting at i = 1 skips arr[0]!
    // And i <= size causes out-of-bounds array access!
    for (int i = 1; i <= size; i++) {
        int num = arr[i];

        if (num > 0 && num % 2 == 0) {
            total += num;
        }
    }

    return total;
}`,
    correctCode: `#include <stdio.h>

/**
 * Lab 3: Correct Solution - Sum of Even Numbers
 * Uses standard 0-based indexing (i = 0; i < size; i++).
 */
int sumEvenNumbers(int arr[], int size) {
    int total = 0;

    // CORRECT: Loop starts at 0 and ends strictly before size
    for (int i = 0; i < size; i++) {
        int num = arr[i];

        if (num > 0 && num % 2 == 0) {
            total += num;
        }
    }

    return total;
}`,
    flawExplanation: {
      identifiedMistake: "Line 12 starts at `int i = 1` and stops at `i <= size`. This skips `arr[0]`, returning 10 instead of 12 for {2, 4, 6} and 10 instead of 18 for {8, 10}.",
      rootCause: "Confusing 1-based natural counting with 0-based programming array indexing in C.",
      remediationSuggestion: "Change loop header on line 12 to standard 0-based traversal: `for (int i = 0; i < size; i++)`."
    },
    testCases: [
      { id: 1, name: 'Even numbers {2, 4, 6}', input: '{2, 4, 6}, size = 3', expected: '12', execute: (fn) => fn([2, 4, 6], 3), check: (act) => act === 12 },
      { id: 2, name: 'First item is even {8, 10}', input: '{8, 10}, size = 2', expected: '18', execute: (fn) => fn([8, 10], 2), check: (act) => act === 18 },
      { id: 3, name: 'Mixed with odd {1, 2, 3, 4, 5}', input: '{1, 2, 3, 4, 5}, size = 5', expected: '6', execute: (fn) => fn([1, 2, 3, 4, 5], 5), check: (act) => act === 6 },
      { id: 4, name: 'Includes negative evens {-2, 4, -6, 8}', input: '{-2, 4, -6, 8}, size = 4', expected: '12', execute: (fn) => fn([-2, 4, -6, 8], 4), check: (act) => act === 12 }
    ],
    educatorFeedback: {
      strength: "Targets 0-based indexing mental models and accumulator patterns in C.",
      limitation: "Standard loop problems are easily generated by LLMs.",
      enhancement: "Providing the 1-based index bug and asking students to diagnose why `arr[0]` is lost shifts task to Analyse (Level 4)."
    },
    reflectionPrompt: "In C, if an array has 3 elements, what are the valid index numbers, and what happens if you read `arr[3]`?"
  },

  reverse_list: {
    id: 'reverse_list',
    title: 'Lab 4: Reverse an Array in C (Without Library Functions)',
    targetTopic: 'Array Indices, Backward Loops, and Pointer Bounds in C',
    bloomLevel: 'evaluate',
    difficulty: 'Semester 1 — Intermediate C',
    aiSolvability: 46,
    aiSolvabilityCategory: 'Low (<50%)',
    description: `Implement \`void reverseArray(int arr[], int size, int result[])\` to copy the elements of \`arr\` into \`result\` in reverse order.\n\n**The Beginner Mistake in Starter Code:**\nThe loop currently iterates forward (\`for (int i = 0; i < size; i++)\`), which simply makes a duplicate copy of the array (\`{1, 2, 3, 4}\`) instead of reversing it to \`{4, 3, 2, 1}\`.\n\n**Your Tasks:**\n1. Modify the assignment so that \`result[i] = arr[size - 1 - i];\`.\n2. Verify that elements are stored in reverse order in the \`result\` buffer.`,
    starterCode: `#include <stdio.h>

/**
 * Lab 4: Reverse an array into result[] without using library functions.
 * Bug: Forward loop copies elements in original order instead of reverse.
 */
void reverseArray(int arr[], int size, int result[]) {
    // MISTAKE: Forward loop (0 to size - 1) copies forward instead of reversing!
    for (int i = 0; i < size; i++) {
        result[i] = arr[i]; // Copies forward!
    }
}`,
    correctCode: `#include <stdio.h>

/**
 * Lab 4: Correct Solution - Reverse an Array
 * Copies elements backwards into the result buffer using size - 1 - i.
 */
void reverseArray(int arr[], int size, int result[]) {
    // CORRECT: Backward indexing correctly reverses elements into result
    for (int i = 0; i < size; i++) {
        result[i] = arr[size - 1 - i];
    }
}`,
    flawExplanation: {
      identifiedMistake: "Line 9 iterates from 0 to size - 1 and assigns `result[i] = arr[i];`, producing an exact forward copy {1, 2, 3, 4} instead of reversing to {4, 3, 2, 1}.",
      rootCause: "Confusion between forward accumulation and backward indexing using `size - 1 - i`.",
      remediationSuggestion: "Change line 10 to: `result[i] = arr[size - 1 - i];`."
    },
    testCases: [
      { id: 1, name: 'Reversing {1, 2, 3, 4}', input: '{1, 2, 3, 4}, size = 4', expected: '[4, 3, 2, 1]', execute: (fn) => { const r = []; fn([1, 2, 3, 4], 4, r); return r; }, check: (act) => JSON.stringify(act) === JSON.stringify([4, 3, 2, 1]) },
      { id: 2, name: 'Odd-length array {10, 20, 30}', input: '{10, 20, 30}, size = 3', expected: '[30, 20, 10]', execute: (fn) => { const r = []; fn([10, 20, 30], 3, r); return r; }, check: (act) => JSON.stringify(act) === JSON.stringify([30, 20, 10]) },
      { id: 3, name: 'Single item {100}', input: '{100}, size = 1', expected: '[100]', execute: (fn) => { const r = []; fn([100], 1, r); return r; }, check: (act) => JSON.stringify(act) === JSON.stringify([100]) },
      { id: 4, name: 'Two elements {5, 99}', input: '{5, 99}, size = 2', expected: '[99, 5]', execute: (fn) => { const r = []; fn([5, 99], 2, r); return r; }, check: (act) => JSON.stringify(act) === JSON.stringify([99, 5]) }
    ],
    educatorFeedback: {
      strength: "Demands conceptual understanding of array index arithmetic `size - 1 - i` in C.",
      limitation: "Students may just copy elements forward if they do not trace indices.",
      enhancement: "Comparing `result[size - 1 - i]` with in-place two-pointer swapping pushes cognitive level to Evaluate (Level 5)."
    },
    reflectionPrompt: "In C, explain how the index formula `size - 1 - i` maps the first element (i=0) to the last element of the array."
  },

  sum_digits: {
    id: 'sum_digits',
    title: 'Lab 5: Sum of Digits (Modulo & Negative Guard in C)',
    targetTopic: 'While Loops, Modulo (% 10), and Negative Input Handling',
    bloomLevel: 'apply',
    difficulty: 'Semester 1 — Basic C',
    aiSolvability: 54,
    aiSolvabilityCategory: 'Medium (50–64%)',
    description: `Write a C function \`int sumDigits(int n)\` that returns the sum of all decimal digits of an integer \`n\` (treating negative inputs by magnitude, so \`-456\` returns \`4 + 5 + 6 = 15\`).\n\n**The Beginner Mistake in Starter Code:**\nThe starter code runs \`while (n > 0)\` directly. For positive numbers like \`1234\` it returns \`10\`, but for negative integers like \`-456\`, \`n > 0\` is false immediately and it returns \`0\`!\n\n**Your Tasks:**\n1. Normalize negative inputs before the loop: \`if (n < 0) { n = -n; }\`.\n2. Verify \`1234\` -> \`10\`, \`-456\` -> \`15\`, \`0\` -> \`0\`, and \`-9\` -> \`9\`.`,
    starterCode: `#include <stdio.h>

/**
 * Lab 5: Sum all digits of an integer.
 * Bug: Fails on negative integers because while (n > 0) never runs!
 */
int sumDigits(int n) {
    int total = 0;

    // MISTAKE HERE: Negative inputs skip this loop completely and return 0!
    while (n > 0) {
        total += n % 10;
        n = n / 10;
    }

    return total;
}`,
    correctCode: `#include <stdio.h>

/**
 * Lab 5: Correct Solution - Sum of Digits
 * Normalizes negative integers before extracting digits with % 10 and / 10.
 */
int sumDigits(int n) {
    if (n < 0) {
        n = -n;
    }

    int total = 0;

    while (n > 0) {
        total += n % 10;
        n = n / 10;
    }

    return total;
}`,
    flawExplanation: {
      identifiedMistake: "The loop condition `while (n > 0)` is skipped whenever `n` is negative, returning 0 for `-456` instead of 15.",
      rootCause: "Assuming inputs are non-negative without normalizing the sign prior to entering the loop.",
      remediationSuggestion: "Add `if (n < 0) { n = -n; }` before the `while (n > 0)` loop."
    },
    testCases: [
      { id: 1, name: 'Positive integer 1234', input: 'n = 1234', expected: '10', execute: (fn) => fn(1234), check: (act) => act === 10 },
      { id: 2, name: 'Negative integer -456', input: 'n = -456', expected: '15', execute: (fn) => fn(-456), check: (act) => act === 15 },
      { id: 3, name: 'Zero input 0', input: 'n = 0', expected: '0', execute: (fn) => fn(0), check: (act) => act === 0 },
      { id: 4, name: 'Single negative digit -9', input: 'n = -9', expected: '9', execute: (fn) => fn(-9), check: (act) => act === 9 }
    ],
    educatorFeedback: {
      strength: "Tests base-10 digit extraction (% 10 and integer / 10) and sign boundary normalization.",
      limitation: "Positive-only digit sum loops are easily solved by LLMs.",
      enhancement: "Evaluating negative inputs (-456, -9) and zero tests loop entry invariants (54% AI-solvability)."
    },
    reflectionPrompt: "Why does `while (n > 0)` fail on negative integers like -456, and why is normalizing `if (n < 0) n = -n;` safer than `while (n != 0)` across languages?"
  },

  binary_search: {
    id: 'binary_search',
    title: 'Lab 6: Binary Search (Loop Boundary & Midpoint Invariant in C)',
    targetTopic: 'Divide-and-Conquer Search, Closed Intervals, and Midpoint Calculation',
    bloomLevel: 'analyse',
    difficulty: 'Semester 1 — Intermediate C',
    aiSolvability: 48,
    aiSolvabilityCategory: 'Low (<50%)',
    description: `Implement \`int binarySearch(int arr[], int size, int target)\` to return the 0-based index of \`target\` in a sorted array \`arr\`, or \`-1\` if not found.\n\n**The Beginner Mistake in Starter Code:**\nThe starter code uses \`while (left < right)\` instead of \`while (left <= right)\`. It exits early whenever the search window narrows to a single element (\`left == right\`), causing single-element arrays like \`{7}\` and tail elements like \`{2, 4, 6, 8}\` (target \`8\`) to return \`-1\`!\n\n**Your Tasks:**\n1. Update the loop guard to \`while (left <= right)\`.\n2. Verify middle, tail, single-element, and missing-target cases.`,
    starterCode: `#include <stdio.h>

/**
 * Lab 6: Binary search in a sorted array.
 * Bug: while (left < right) exits early when left == right!
 */
int binarySearch(int arr[], int size, int target) {
    int left = 0;
    int right = size - 1;

    // MISTAKE HERE: Strict '<' skips checking when left == right!
    while (left < right) {
        int mid = left + (right - left) / 2;

        if (arr[mid] == target) {
            return mid;
        }
        if (arr[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }

    return -1;
}`,
    correctCode: `#include <stdio.h>

/**
 * Lab 6: Correct Solution - Binary Search
 * Closed interval [left, right] requires while (left <= right).
 */
int binarySearch(int arr[], int size, int target) {
    int left = 0;
    int right = size - 1;

    // CORRECT: Check closed interval [left, right] including left == right
    while (left <= right) {
        int mid = left + (right - left) / 2;

        if (arr[mid] == target) {
            return mid;
        }
        if (arr[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }

    return -1;
}`,
    flawExplanation: {
      identifiedMistake: "The loop condition `while (left < right)` exits before checking the 1-element interval when `left == right`, returning `-1` for `{7}` (target `7`) and `{2, 4, 6, 8}` (target `8`).",
      rootCause: "Mixing a closed-interval initialization (`right = size - 1`) with an open-interval loop guard (`left < right`).",
      remediationSuggestion: "Change the loop guard to `while (left <= right)`."
    },
    testCases: [
      { id: 1, name: 'Middle target {1, 3, 5, 7, 9}, target = 5', input: '{1, 3, 5, 7, 9}, size = 5, target = 5', expected: '2', execute: (fn) => fn([1, 3, 5, 7, 9], 5, 5), check: (act) => act === 2 },
      { id: 2, name: 'Last element {2, 4, 6, 8}, target = 8', input: '{2, 4, 6, 8}, size = 4, target = 8', expected: '3', execute: (fn) => fn([2, 4, 6, 8], 4, 8), check: (act) => act === 3 },
      { id: 3, name: 'Single element {7}, target = 7', input: '{7}, size = 1, target = 7', expected: '0', execute: (fn) => fn([7], 1, 7), check: (act) => act === 0 },
      { id: 4, name: 'Missing target {10, 20, 30, 40}, target = 25', input: '{10, 20, 30, 40}, size = 4, target = 25', expected: '-1', execute: (fn) => fn([10, 20, 30, 40], 4, 25), check: (act) => act === -1 }
    ],
    educatorFeedback: {
      strength: "Targets closed-interval invariants (`left <= right`) and overflow-safe midpoint arithmetic (`left + (right - left) / 2`).",
      limitation: "Standard binary search code is common online.",
      enhancement: "Diagnosing why `left < right` fails specifically on single-element intervals pushes cognitive demand to Analyse (48% AI-solvability)."
    },
    reflectionPrompt: "Why does `while (left < right)` fail when `right = size - 1` and the search narrows to a single element, and why is `left + (right - left) / 2` safer than `(left + right) / 2`?"
  }
};

// --- SUPPORTED LANGUAGES & MULTI-LANGUAGE TEMPLATES ---
const LANGUAGE_LABELS = {
  c: 'C',
  cpp: 'C++',
  python: 'Python',
  java: 'Java',
  javascript: 'JavaScript'
};

const MULTI_LANG_TEMPLATES = {
  find_max: {
    cpp: {
      buggy: `#include <vector>\nusing namespace std;\n\nint findMax(const vector<int>& numbers, int size) {\n    if (size <= 0) return 0;\n\n    // MISTAKE HERE: Initializing to 0 fails when all numbers are negative!\n    int max = 0;\n\n    for (int i = 0; i < size; i++) {\n        if (numbers[i] > max) max = numbers[i];\n    }\n    return max;\n}`,
      correct: `#include <vector>\nusing namespace std;\n\nint findMax(const vector<int>& numbers, int size) {\n    if (size <= 0) return 0;\n\n    // CORRECT: Initializing to numbers[0] handles negative numbers properly\n    int max = numbers[0];\n\n    for (int i = 1; i < size; i++) {\n        if (numbers[i] > max) max = numbers[i];\n    }\n    return max;\n}`
    },
    java: {
      buggy: `public class Solution {\n    public static int findMax(int[] numbers, int size) {\n        if (numbers == null || size <= 0) return 0;\n\n        // MISTAKE HERE: Initializing to 0 fails when all numbers are negative!\n        int max = 0;\n\n        for (int i = 0; i < size; i++) {\n            if (numbers[i] > max) max = numbers[i];\n        }\n        return max;\n    }\n}`,
      correct: `public class Solution {\n    public static int findMax(int[] numbers, int size) {\n        if (numbers == null || size <= 0) return 0;\n\n        // CORRECT: Initializing to numbers[0] handles negative numbers properly\n        int max = numbers[0];\n\n        for (int i = 1; i < size; i++) {\n            if (numbers[i] > max) max = numbers[i];\n        }\n        return max;\n    }\n}`
    },
    python: {
      buggy: `def find_max(numbers: list, size: int) -> int:\n    if not numbers or size <= 0:\n        return 0\n    # MISTAKE: Initializing to 0 fails for negative numbers\n    max_val = 0\n    for i in range(size):\n        if numbers[i] > max_val:\n            max_val = numbers[i]\n    return max_val`,
      correct: `def find_max(numbers: list, size: int) -> int:\n    if not numbers or size <= 0:\n        return 0\n    # CORRECT: Initializing to numbers[0] handles negative numbers\n    max_val = numbers[0]\n    for i in range(1, size):\n        if numbers[i] > max_val:\n            max_val = numbers[i]\n    return max_val`
    },
    javascript: {
      buggy: `function findMax(numbers, size) {\n    if (!numbers || size <= 0) return 0;\n    // MISTAKE: Initializing to 0 fails for negative numbers\n    let max = 0;\n    for (let i = 0; i < size; i++) {\n        if (numbers[i] > max) max = numbers[i];\n    }\n    return max;\n}`,
      correct: `function findMax(numbers, size) {\n    if (!numbers || size <= 0) return 0;\n    let max = numbers[0];\n    for (let i = 1; i < size; i++) {\n        if (numbers[i] > max) max = numbers[i];\n    }\n    return max;\n}`
    },
  },
  count_vowels: {
    cpp: {
      buggy: `#include <string>\n#include <cctype>\nusing namespace std;\n\nint countVowels(const string& text) {\n    int count = 0;\n    for (size_t i = 0; i < text.length(); i++) {\n        char ch = text[i];\n        if (ch == 'a' || ch == 'e' || ch == 'i' || ch == 'o' || ch == 'u') {\n            count++;\n        }\n    }\n    return count;\n}`,
      correct: `#include <string>\n#include <cctype>\nusing namespace std;\n\nint countVowels(const string& text) {\n    int count = 0;\n    for (size_t i = 0; i < text.length(); i++) {\n        char ch = std::tolower(text[i]);\n        if (ch == 'a' || ch == 'e' || ch == 'i' || ch == 'o' || ch == 'u') {\n            count++;\n        }\n    }\n    return count;\n}`
    },
    java: {
      buggy: `public class Solution {\n    public static int countVowels(String text) {\n        int count = 0;\n        for (int i = 0; i < text.length(); i++) {\n            char ch = text.charAt(i);\n            if (ch == 'a' || ch == 'e' || ch == 'i' || ch == 'o' || ch == 'u') {\n                count++;\n            }\n        }\n        return count;\n    }\n}`,
      correct: `public class Solution {\n    public static int countVowels(String text) {\n        int count = 0;\n        for (int i = 0; i < text.length(); i++) {\n            char ch = Character.toLowerCase(text.charAt(i));\n            if (ch == 'a' || ch == 'e' || ch == 'i' || ch == 'o' || ch == 'u') {\n                count++;\n            }\n        }\n        return count;\n    }\n}`
    },
    python: {
      buggy: `def count_vowels(text: str) -> int:\n    count = 0\n    for ch in text:\n        if ch in ('a', 'e', 'i', 'o', 'u'):\n            count += 1\n    return count`,
      correct: `def count_vowels(text: str) -> int:\n    count = 0\n    for ch in text.lower():\n        if ch in ('a', 'e', 'i', 'o', 'u'):\n            count += 1\n    return count`
    },
    javascript: {
      buggy: `function countVowels(text) {\n    let count = 0;\n    for (let i = 0; i < text.length; i++) {\n        let ch = text[i];\n        if (ch === 'a' || ch === 'e' || ch === 'i' || ch === 'o' || ch === 'u') count++;\n    }\n    return count;\n}`,
      correct: `function countVowels(text) {\n    let count = 0;\n    for (let i = 0; i < text.length; i++) {\n        let ch = text[i].toLowerCase();\n        if (ch === 'a' || ch === 'e' || ch === 'i' || ch === 'o' || ch === 'u') count++;\n    }\n    return count;\n}`
    },
  },
  even_sum: {
    cpp: {
      buggy: `#include <vector>\nusing namespace std;\n\nint sumEvenNumbers(const vector<int>& arr, int size) {\n    int total = 0;\n    for (int i = 1; i <= size; i++) {\n        int num = arr[i];\n        if (num > 0 && num % 2 == 0) total += num;\n    }\n    return total;\n}`,
      correct: `#include <vector>\nusing namespace std;\n\nint sumEvenNumbers(const vector<int>& arr, int size) {\n    int total = 0;\n    for (int i = 0; i < size; i++) {\n        int num = arr[i];\n        if (num > 0 && num % 2 == 0) total += num;\n    }\n    return total;\n}`
    },
    java: {
      buggy: `public class Solution {\n    public static int sumEvenNumbers(int[] arr, int size) {\n        int total = 0;\n        for (int i = 1; i <= size; i++) {\n            int num = arr[i];\n            if (num > 0 && num % 2 == 0) total += num;\n        }\n        return total;\n    }\n}`,
      correct: `public class Solution {\n    public static int sumEvenNumbers(int[] arr, int size) {\n        int total = 0;\n        for (int i = 0; i < size; i++) {\n            int num = arr[i];\n            if (num > 0 && num % 2 == 0) total += num;\n        }\n        return total;\n    }\n}`
    },
    python: {
      buggy: `def sum_even_numbers(arr: list, size: int) -> int:\n    total = 0\n    for i in range(1, size + 1):\n        if i < len(arr) and arr[i] > 0 and arr[i] % 2 == 0:\n            total += arr[i]\n    return total`,
      correct: `def sum_even_numbers(arr: list, size: int) -> int:\n    total = 0\n    for i in range(size):\n        if i < len(arr) and arr[i] > 0 and arr[i] % 2 == 0:\n            total += arr[i]\n    return total`
    },
    javascript: {
      buggy: `function sumEvenNumbers(arr, size) {\n    let total = 0;\n    for (let i = 1; i <= size; i++) {\n        let num = arr[i];\n        if (num > 0 && num % 2 === 0) total += num;\n    }\n    return total;\n}`,
      correct: `function sumEvenNumbers(arr, size) {\n    let total = 0;\n    for (let i = 0; i < size; i++) {\n        let num = arr[i];\n        if (num > 0 && num % 2 === 0) total += num;\n    }\n    return total;\n}`
    },
  },
  reverse_list: {
    cpp: {
      buggy: `#include <vector>\nusing namespace std;\n\nvoid reverseArray(const vector<int>& arr, int size, vector<int>& result) {\n    for (int i = 0; i < size; i++) {\n        result[i] = arr[i];\n    }\n}`,
      correct: `#include <vector>\nusing namespace std;\n\nvoid reverseArray(const vector<int>& arr, int size, vector<int>& result) {\n    for (int i = 0; i < size; i++) {\n        result[i] = arr[size - 1 - i];\n    }\n}`
    },
    java: {
      buggy: `public class Solution {\n    public static void reverseArray(int[] arr, int size, int[] result) {\n        for (int i = 0; i < size; i++) {\n            result[i] = arr[i];\n        }\n    }\n}`,
      correct: `public class Solution {\n    public static void reverseArray(int[] arr, int size, int[] result) {\n        for (int i = 0; i < size; i++) {\n            result[i] = arr[size - 1 - i];\n        }\n    }\n}`
    },
    python: {
      buggy: `def reverse_array(arr: list, size: int, result: list) -> None:\n    for i in range(size):\n        result[i] = arr[i]`,
      correct: `def reverse_array(arr: list, size: int, result: list) -> None:\n    for i in range(size):\n        result[i] = arr[size - 1 - i]`
    },
    javascript: {
      buggy: `function reverseArray(arr, size, result) {\n    for (let i = 0; i < size; i++) {\n        result[i] = arr[i];\n    }\n}`,
      correct: `function reverseArray(arr, size, result) {\n    for (let i = 0; i < size; i++) {\n        result[i] = arr[size - 1 - i];\n    }\n}`
    },
  },
  sum_digits: {
    cpp: {
      buggy: `int sumDigits(int n) {\n    int total = 0;\n    while (n > 0) {\n        total += n % 10;\n        n = n / 10;\n    }\n    return total;\n}`,
      correct: `int sumDigits(int n) {\n    if (n < 0) n = -n;\n    int total = 0;\n    while (n > 0) {\n        total += n % 10;\n        n = n / 10;\n    }\n    return total;\n}`
    },
    java: {
      buggy: `public class Solution {\n    public static int sumDigits(int n) {\n        int total = 0;\n        while (n > 0) {\n            total += n % 10;\n            n = n / 10;\n        }\n        return total;\n    }\n}`,
      correct: `public class Solution {\n    public static int sumDigits(int n) {\n        if (n < 0) n = -n;\n        int total = 0;\n        while (n > 0) {\n            total += n % 10;\n            n = n / 10;\n        }\n        return total;\n    }\n}`
    },
    python: {
      buggy: `def sum_digits(n: int) -> int:\n    total = 0\n    while n > 0:\n        total += n % 10\n        n = n // 10\n    return total`,
      correct: `def sum_digits(n: int) -> int:\n    if n < 0:\n        n = -n\n    total = 0\n    while n > 0:\n        total += n % 10\n        n = n // 10\n    return total`
    },
    javascript: {
      buggy: `function sumDigits(n) {\n    let total = 0;\n    while (n > 0) {\n        total += n % 10;\n        n = Math.trunc(n / 10);\n    }\n    return total;\n}`,
      correct: `function sumDigits(n) {\n    if (n < 0) n = -n;\n    let total = 0;\n    while (n > 0) {\n        total += n % 10;\n        n = Math.trunc(n / 10);\n    }\n    return total;\n}`
    },
  },
  binary_search: {
    cpp: {
      buggy: `#include <vector>\nusing namespace std;\n\nint binarySearch(const vector<int>& arr, int size, int target) {\n    int left = 0;\n    int right = size - 1;\n    while (left < right) {\n        int mid = left + (right - left) / 2;\n        if (arr[mid] == target) return mid;\n        if (arr[mid] < target) left = mid + 1;\n        else right = mid - 1;\n    }\n    return -1;\n}`,
      correct: `#include <vector>\nusing namespace std;\n\nint binarySearch(const vector<int>& arr, int size, int target) {\n    int left = 0;\n    int right = size - 1;\n    while (left <= right) {\n        int mid = left + (right - left) / 2;\n        if (arr[mid] == target) return mid;\n        if (arr[mid] < target) left = mid + 1;\n        else right = mid - 1;\n    }\n    return -1;\n}`
    },
    java: {
      buggy: `public class Solution {\n    public static int binarySearch(int[] arr, int size, int target) {\n        int left = 0;\n        int right = size - 1;\n        while (left < right) {\n            int mid = left + (right - left) / 2;\n            if (arr[mid] == target) return mid;\n            if (arr[mid] < target) left = mid + 1;\n            else right = mid - 1;\n        }\n        return -1;\n    }\n}`,
      correct: `public class Solution {\n    public static int binarySearch(int[] arr, int size, int target) {\n        int left = 0;\n        int right = size - 1;\n        while (left <= right) {\n            int mid = left + (right - left) / 2;\n            if (arr[mid] == target) return mid;\n            if (arr[mid] < target) left = mid + 1;\n            else right = mid - 1;\n        }\n        return -1;\n    }\n}`
    },
    python: {
      buggy: `def binary_search(arr: list, size: int, target: int) -> int:\n    left = 0\n    right = size - 1\n    while left < right:\n        mid = left + (right - left) // 2\n        if arr[mid] == target:\n            return mid\n        if arr[mid] < target:\n            left = mid + 1\n        else:\n            right = mid - 1\n    return -1`,
      correct: `def binary_search(arr: list, size: int, target: int) -> int:\n    left = 0\n    right = size - 1\n    while left <= right:\n        mid = left + (right - left) // 2\n        if arr[mid] == target:\n            return mid\n        if arr[mid] < target:\n            left = mid + 1\n        else:\n            right = mid - 1\n    return -1`
    },
    javascript: {
      buggy: `function binarySearch(arr, size, target) {\n    let left = 0;\n    let right = size - 1;\n    while (left < right) {\n        let mid = left + Math.floor((right - left) / 2);\n        if (arr[mid] === target) return mid;\n        if (arr[mid] < target) left = mid + 1;\n        else right = mid - 1;\n    }\n    return -1;\n}`,
      correct: `function binarySearch(arr, size, target) {\n    let left = 0;\n    let right = size - 1;\n    while (left <= right) {\n        let mid = left + Math.floor((right - left) / 2);\n        if (arr[mid] === target) return mid;\n        if (arr[mid] < target) left = mid + 1;\n        else right = mid - 1;\n    }\n    return -1;\n}`
    },
  }
};

// --- APPLICATION STATE ---
let currentChallengeKey = 'find_max';
let currentChallenge = BEGINNER_CHALLENGES.find_max;
let currentMode = 'student'; // 'student' | 'educator'
let currentCodeMode = 'buggy'; // 'buggy' | 'correct'
let currentLanguage = 'c';

const masteryTracker = {
  find_max: 'identified',
  count_vowels: 'identified',
  even_sum: 'identified',
  reverse_list: 'identified',
  sum_digits: 'identified',
  binary_search: 'identified'
};

let currentFeedbackReport = null;

// --- INITIALIZATION ---
function init() {
  updateLanguagePills();
  renderChallenge(currentChallenge);
  setupLineNumbers();
  updateMasteryBadge();
  init3DCardTilt();
  initOrRenderVisualizer();
  lucide.createIcons();
}

function switchChallenge(key) {
  currentChallengeKey = key;
  currentChallenge = BEGINNER_CHALLENGES[key] || BEGINNER_CHALLENGES.find_max;
  currentCodeMode = 'buggy';
  const btnBuggy = document.getElementById('btnBuggyMode');
  const btnCorrect = document.getElementById('btnCorrectMode');
  if (btnBuggy) btnBuggy.className = "px-2.5 py-1 rounded-md text-[11px] font-medium transition bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-sm";
  if (btnCorrect) btnCorrect.className = "px-2.5 py-1 rounded-md text-[11px] font-medium transition text-slate-400 hover:text-slate-200";

  renderChallenge(currentChallenge);
  resetStarterCode();
  resetFeedbackUI();
  updateMasteryBadge();
  renderEducatorBreakdown();
  if (typeof currentDrawerTab !== 'undefined' && currentDrawerTab === 'memory') initOrRenderVisualizer();
  lucide.createIcons();
}

function setViewMode(mode) {
  currentMode = mode;
  const studentBtn = document.getElementById('modeStudentBtn');
  const educatorBtn = document.getElementById('modeEducatorBtn');
  const studentStudio = document.getElementById('studentStudioView');
  const educatorStudio = document.getElementById('educatorStudioView');

  if (mode === 'student') {
    studentBtn.className = "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#65c994] text-[#132319] shadow transition";
    educatorBtn.className = "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-[#282a2c] transition";
    studentStudio.classList.remove('hidden');
    educatorStudio.classList.add('hidden');
  } else {
    educatorBtn.className = "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#65c994] text-[#132319] shadow transition";
    studentBtn.className = "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-[#282a2c] transition";
    studentStudio.classList.add('hidden');
    educatorStudio.classList.remove('hidden');
    renderEducatorBreakdown();
  }
  lucide.createIcons();
}

function renderChallenge(c) {
  const langLabel = LANGUAGE_LABELS[currentLanguage] || 'C';
  const displayTitle = currentLanguage === 'c' 
    ? c.title 
    : c.title.replace(/\b(?:C Language|C Character Handling|in C|in a C String|in an Array \(C Language\))\b/gi, `(${langLabel})`);

  const titleEl = document.getElementById('problemTitle');
  if (titleEl) titleEl.innerText = displayTitle;

  const topicEl = document.getElementById('topicBadgeText');
  if (topicEl) {
    topicEl.innerText = 'Topic: ' + c.targetTopic.replace(/\bin C\b/gi, `in ${langLabel}`);
  }
  
  const labName = document.getElementById('workspaceLabName');
  if (labName) labName.innerText = displayTitle;

  const langBadge = document.getElementById('workspaceLanguageBadge');
  if (langBadge) langBadge.innerText = langLabel;

  const runBtnLabel = document.getElementById('runBtnLabel');
  if (runBtnLabel) {
    runBtnLabel.innerText = currentLanguage === 'c' ? 'Compile & Run (WASM)' : `Run Tests (${langLabel})`;
  }

  const bloomMeta = BLOOM_LEVELS[c.bloomLevel] || BLOOM_LEVELS.apply;
  const bloomBadge = document.getElementById('bloomBadge');
  if (bloomBadge) {
    bloomBadge.className = `inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${bloomMeta.color}`;
    bloomBadge.innerHTML = `<i data-lucide="brain" class="w-3.5 h-3.5"></i><span>Bloom: ${bloomMeta.name}</span>`;
  }

  const diffBadge = document.getElementById('difficultyBadge');
  if (diffBadge) diffBadge.innerText = c.difficulty.replace(/\bBasic C\b/gi, `Basic ${langLabel}`);

  const probDesc = document.getElementById('problemDescription');
  if (probDesc) probDesc.innerText = c.description;

  // Mistake Spotlight Card
  const mistakeEl = document.getElementById('mistakeIdentifiedPreview');
  if (mistakeEl) mistakeEl.innerText = c.flawExplanation.identifiedMistake;

  // Dynamic Edge Cases Preview
  const previewContainer = document.getElementById('testCasePreviewContainer');
  if (previewContainer && c.testCases) {
    previewContainer.innerHTML = c.testCases.map(tc => `
      <div class="p-2.5 rounded-xl bg-[#101113] border border-[#303236] flex items-center justify-between">
        <span class="text-slate-400">${tc.name}: <code class="text-slate-200">${tc.input}</code></span>
        <span class="text-[#82dfad] font-semibold">Exp: ${tc.expected}</span>
      </div>
    `).join('');
  }

  // Reflection Modal prompt text
  const reflectionText = document.getElementById('reflectionQuestionText');
  if (reflectionText && c.reflectionPrompt) {
    reflectionText.innerText = c.reflectionPrompt;
  }

  resetStarterCode();
}

function updateLanguagePills() {
  document.querySelectorAll('.lang-pill').forEach(btn => {
    const lang = btn.getAttribute('data-lang');
    if (lang === currentLanguage) {
      btn.className = "lang-pill px-3 py-1 rounded text-xs font-bold bg-[#65c994] text-[#132319] shadow transition";
    } else {
      btn.className = "lang-pill px-3 py-1 rounded text-xs font-medium text-slate-400 hover:text-slate-200 transition";
    }
  });

  const langLabel = LANGUAGE_LABELS[currentLanguage] || 'C';
  const langBadge = document.getElementById('workspaceLanguageBadge');
  if (langBadge) langBadge.innerText = langLabel;

  const runBtnLabel = document.getElementById('runBtnLabel');
  if (runBtnLabel) {
    runBtnLabel.innerText = currentLanguage === 'c' ? 'Compile & Run (WASM)' : `Run Tests (${langLabel})`;
  }
}

function switchLanguage(lang) {
  currentLanguage = lang || 'c';
  updateLanguagePills();
  setRunButtonState('idle');
  renderChallenge(currentChallenge);
  setCodeMode(currentCodeMode);
}

function getCodeForLanguage(challengeKey, lang, mode) {
  if (lang === 'c') {
    const ch = BEGINNER_CHALLENGES[challengeKey];
    return mode === 'correct' ? (ch.correctCode || ch.starterCode) : ch.starterCode;
  }
  const tpl = MULTI_LANG_TEMPLATES[challengeKey]?.[lang];
  if (tpl) {
    return mode === 'correct' ? tpl.correct : tpl.buggy;
  }
  const ch = BEGINNER_CHALLENGES[challengeKey];
  return mode === 'correct' ? (ch.correctCode || ch.starterCode) : ch.starterCode;
}

function setCodeMode(mode) {
  currentCodeMode = mode;
  const btnBuggy = document.getElementById('btnBuggyMode');
  const btnCorrect = document.getElementById('btnCorrectMode');
  const editor = document.getElementById('codeEditor');

  if (mode === 'correct') {
    if (btnBuggy) btnBuggy.className = "px-2.5 py-1 rounded-md text-[11px] font-medium transition text-slate-400 hover:text-slate-200";
    if (btnCorrect) btnCorrect.className = "px-2.5 py-1 rounded-md text-[11px] font-medium transition bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm";
    
    editor.value = getCodeForLanguage(currentChallengeKey, currentLanguage, 'correct');
    updateLineNumbers();
    resetFeedbackUI();
  } else {
    if (btnBuggy) btnBuggy.className = "px-2.5 py-1 rounded-md text-[11px] font-medium transition bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-sm";
    if (btnCorrect) btnCorrect.className = "px-2.5 py-1 rounded-md text-[11px] font-medium transition text-slate-400 hover:text-slate-200";

    editor.value = getCodeForLanguage(currentChallengeKey, currentLanguage, 'buggy');
    updateLineNumbers();
    resetFeedbackUI();
  }
}

function resetStarterCode() {
  setCodeMode('buggy');
}

function setupLineNumbers() {
  const editor = document.getElementById('codeEditor');
  const gutter = document.getElementById('lineNumbers');

  const syncGutterScroll = () => {
    if (gutter && editor) {
      gutter.scrollTop = editor.scrollTop;
    }
  };

  if (editor) {
    editor.addEventListener('scroll', syncGutterScroll);
    editor.addEventListener('input', () => {
      updateLineNumbers();
      syncGutterScroll();
    });
    editor.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const start = editor.selectionStart;
        const end = editor.selectionEnd;
        editor.value = editor.value.substring(0, start) + '    ' + editor.value.substring(end);
        editor.selectionStart = editor.selectionEnd = start + 4;
        updateLineNumbers();
        syncGutterScroll();
      }
    });
  }

  updateLineNumbers();
}

function updateLineNumbers() {
  const editor = document.getElementById('codeEditor');
  if (!editor) return;
  const lines = editor.value.split('\n').length;
  const gutter = document.getElementById('lineNumbers');
  if (!gutter) return;

  gutter.innerHTML = Array.from({ length: lines }, (_, i) => `<div class="h-6 leading-6 text-right">${i + 1}</div>`).join('') + '<div class="h-10"></div>';
  gutter.scrollTop = editor.scrollTop;
}

// --- MISTAKE-TO-MASTERY TRACKER STATE ---
function updateMasteryBadge() {
  const stage = masteryTracker[currentChallengeKey] || 'identified';
  const steps = ['identified', 'corrected', 'practised', 'mastered'];

  steps.forEach((s) => {
    const el = document.getElementById(`step-${s}`);
    if (el) {
      if (s === stage) {
        el.className = "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[#65c994] text-[#132319] shadow-md ring-2 ring-[#65c994]/40 transition";
      } else if (steps.indexOf(s) < steps.indexOf(stage)) {
        el.className = "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#243d30] text-[#8ae0b3] border border-[#3b644b] transition";
      } else {
        el.className = "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs text-slate-400 bg-[#202124] border border-[#343639] transition";
      }
    }
  });
}

function advanceMastery(nextStage) {
  masteryTracker[currentChallengeKey] = nextStage;
  updateMasteryBadge();
}

// --- MULTI-LANGUAGE EXECUTION TRANSPILER ---
function stripLineCommentForLang(line, commentToken) {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    const prev = i > 0 ? line[i - 1] : '';
    if (ch === "'" && !inDouble && prev !== '\\') inSingle = !inSingle;
    else if (ch === '"' && !inSingle && prev !== '\\') inDouble = !inDouble;
    else if (!inSingle && !inDouble && line.startsWith(commentToken, i)) return line.slice(0, i);
  }
  return line;
}

function replaceMultiLangSignatures(code) {
  return code
    .replace(/(?:public\s+|private\s+|protected\s+)?(?:static\s+)?(?:pub\s+)?(?:export\s+)?(?:int|fn|func|fun|void|function)\s+(?:findMax|find_max|FindMax)\s*\([^)]*\)[^\{;\n]*(?=\{)/g, 'function findMax(numbers, size) ')
    .replace(/(?:public\s+|private\s+|protected\s+)?(?:static\s+)?(?:pub\s+)?(?:export\s+)?(?:int|fn|func|fun|void|function)\s+(?:countVowels|count_vowels|CountVowels)\s*\([^)]*\)[^\{;\n]*(?=\{)/g, 'function countVowels(text) ')
    .replace(/(?:public\s+|private\s+|protected\s+)?(?:static\s+)?(?:pub\s+)?(?:export\s+)?(?:int|fn|func|fun|void|function)\s+(?:sumEvenNumbers|sum_even_numbers|SumEvenNumbers)\s*\([^)]*\)[^\{;\n]*(?=\{)/g, 'function sumEvenNumbers(arr, size) ')
    .replace(/(?:public\s+|private\s+|protected\s+)?(?:static\s+)?(?:pub\s+)?(?:export\s+)?(?:void|fn|func|fun|function)\s+(?:reverseArray|reverse_array|ReverseArray)\s*\([^)]*\)[^\{;\n]*(?=\{)/g, 'function reverseArray(arr, size, result) ')
    .replace(/(?:public\s+|private\s+|protected\s+)?(?:static\s+)?(?:pub\s+)?(?:export\s+)?(?:int|fn|func|fun|function)\s+(?:sumDigits|sum_digits|SumDigits)\s*\(([^)]*)\)[^\{;\n]*(?=\{)/g, (_, p) => (/\bnInput\b/.test(p) ? 'function sumDigits(nInput) ' : 'function sumDigits(n) '))
    .replace(/(?:public\s+|private\s+|protected\s+)?(?:static\s+)?(?:pub\s+)?(?:export\s+)?(?:int|fn|func|fun|function)\s+(?:binarySearch|binary_search|BinarySearch)\s*\([^)]*\)[^\{;\n]*(?=\{)/g, 'function binarySearch(arr, size, target) ');
}

function applyIntDivForApp(js) {
  const withoutComments = js
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .map((line) => stripLineCommentForLang(line, '//'))
    .join('\n');
  return withoutComments
    .replace(/(\w+)\s*\/=\s*([^;\n]+)/g, '$1 = Math.trunc(($1) / ($2))')
    .replace(/([A-Za-z_]\w*|\([^()]+\)|\d+)\s*\/\s*([A-Za-z_]\w*|\([^()]+\)|\d+)/g, 'Math.trunc(($1) / ($2))');
}

function transpilePythonToJs(code, challengeKey) {
  const fnMap = {
    find_max: 'findMax(numbers, size)',
    count_vowels: 'countVowels(text)',
    even_sum: 'sumEvenNumbers(arr, size)',
    reverse_list: 'reverseArray(arr, size, result)',
    sum_digits: 'sumDigits(n)',
    binary_search: 'binarySearch(arr, size, target)'
  };
  const expr = (s) => s
    .replace(/\bTrue\b/g, 'true').replace(/\bFalse\b/g, 'false').replace(/\bNone\b/g, 'null')
    .replace(/\band\b/g, '&&').replace(/\bor\b/g, '||').replace(/\bnot\s+/g, '!')
    .replace(/\blen\s*\(([^)]+)\)/g, '($1).length')
    .replace(/\babs\s*\(([^)]+)\)/g, 'Math.abs($1)')
    .replace(/\.lower\s*\(\s*\)/g, '.toLowerCase()')
    .replace(/([A-Za-z_]\w*|\([^()]+\)|\d+)\s*\/\/\s*([A-Za-z_]\w*|\([^()]+\)|\d+)/g, 'Math.floor(($1) / ($2))')
    .replace(/(\w+)\s+not\s+in\s+\(([^)]+)\)/g, '![$2].includes($1)')
    .replace(/(\w+)\s+in\s+\(([^)]+)\)/g, '[$2].includes($1)')
    .replace(/(\w+)\s+in\s+\[([^\]]+)\]/g, '[$2].includes($1)')
    .replace(/(\w+)\s+in\s+(['"][^'"]+['"])/g, '$2.includes($1)');

  const out = [];
  const indentStack = [0];
  const declared = new Set(['numbers', 'size', 'text', 'arr', 'result', 'n', 'target']);
  for (const rawLine of code.split('\n')) {
    const clean = stripLineCommentForLang(rawLine, '#').replace(/\s+$/, '');
    if (!clean.trim()) continue;
    const indent = (clean.match(/^(\s*)/) || ['', ''])[1].length;
    const t = clean.trim();
    while (indent < indentStack[indentStack.length - 1]) {
      indentStack.pop();
      out.push('}');
    }
    if (/^def\s+\w+\s*\([^)]*\)/.test(t)) {
      out.push(`function ${fnMap[challengeKey]} {`);
      indentStack.push(indent + 1);
    } else if (t.startsWith('elif ') && t.endsWith(':')) {
      out.push(`else if (${expr(t.slice(5, -1).trim())}) {`);
      indentStack.push(indent + 1);
    } else if (t === 'else:') {
      out.push('else {');
      indentStack.push(indent + 1);
    } else if (t.startsWith('if ') && t.endsWith(':')) {
      out.push(`if (${expr(t.slice(3, -1).trim())}) {`);
      indentStack.push(indent + 1);
    } else if (t.startsWith('while ') && t.endsWith(':')) {
      out.push(`while (${expr(t.slice(6, -1).trim())}) {`);
      indentStack.push(indent + 1);
    } else if (/^for\s+(\w+)\s+in\s+range\s*\(\s*([^,]+)\s*,\s*([^)]+)\s*\)\s*:$/.test(t)) {
      const m = t.match(/^for\s+(\w+)\s+in\s+range\s*\(\s*([^,]+)\s*,\s*([^)]+)\s*\)\s*:$/);
      declared.add(m[1]);
      out.push(`for (let ${m[1]} = ${expr(m[2])}; ${m[1]} < ${expr(m[3])}; ${m[1]}++) {`);
      indentStack.push(indent + 1);
    } else if (/^for\s+(\w+)\s+in\s+range\s*\(\s*([^)]+)\s*\)\s*:$/.test(t)) {
      const m = t.match(/^for\s+(\w+)\s+in\s+range\s*\(\s*([^)]+)\s*\)\s*:$/);
      declared.add(m[1]);
      out.push(`for (let ${m[1]} = 0; ${m[1]} < ${expr(m[2])}; ${m[1]}++) {`);
      indentStack.push(indent + 1);
    } else if (/^for\s+(\w+)\s+in\s+(.+)\s*:$/.test(t)) {
      const m = t.match(/^for\s+(\w+)\s+in\s+(.+)\s*:$/);
      declared.add(m[1]);
      out.push(`for (let ${m[1]} of ${expr(m[2])}) {`);
      indentStack.push(indent + 1);
    } else {
      let stmt = expr(t);
      const am = stmt.match(/^([A-Za-z_]\w*)\s*=(?!=)\s*(.+)$/);
      if (am && !declared.has(am[1])) {
        declared.add(am[1]);
        stmt = `let ${am[1]} = ${am[2]}`;
      }
      out.push(`${stmt};`);
    }
  }
  while (indentStack.length > 1) {
    indentStack.pop();
    out.push('}');
  }
  return out.join('\n');
}

function transpileRubyToJs(code, challengeKey) {
  const fnMap = {
    find_max: 'findMax(numbers, size)',
    count_vowels: 'countVowels(text)',
    even_sum: 'sumEvenNumbers(arr, size)',
    reverse_list: 'reverseArray(arr, size, result)',
    sum_digits: 'sumDigits(n)',
    binary_search: 'binarySearch(arr, size, target)'
  };
  const out = [];
  const declared = new Set(['numbers', 'size', 'text', 'arr', 'result', 'n', 'target']);
  for (const rawLine of code.split('\n')) {
    const t = stripLineCommentForLang(rawLine, '#').trim();
    if (!t) continue;
    if (/^def\s+\w+\s*\([^)]*\)/.test(t)) {
      out.push(`function ${fnMap[challengeKey]} {`);
    } else if (t === 'end') {
      out.push('}');
    } else if (t === 'else') {
      out.push('} else {');
    } else if (t.startsWith('elsif ')) {
      out.push(`} else if (${t.slice(6).replace(/\.downcase/g, '.toLowerCase()')}) {`);
    } else if (t.startsWith('if ')) {
      out.push(`if (${t.slice(3).replace(/\.downcase/g, '.toLowerCase()')}) {`);
    } else if (t.startsWith('while ')) {
      out.push(`while (${t.slice(6).replace(/\.downcase/g, '.toLowerCase()')}) {`);
    } else if (/^for\s+(\w+)\s+in\s+([^\s.]+)\.\.\.([^\s]+)$/.test(t)) {
      const m = t.match(/^for\s+(\w+)\s+in\s+([^\s.]+)\.\.\.([^\s]+)$/);
      declared.add(m[1]);
      out.push(`for (let ${m[1]} = ${m[2]}; ${m[1]} < ${m[3]}; ${m[1]}++) {`);
    } else if (/^for\s+(\w+)\s+in\s+([^\s.]+)\.\.([^\s]+)$/.test(t)) {
      const m = t.match(/^for\s+(\w+)\s+in\s+([^\s.]+)\.\.([^\s]+)$/);
      declared.add(m[1]);
      out.push(`for (let ${m[1]} = ${m[2]}; ${m[1]} <= ${m[3]}; ${m[1]}++) {`);
    } else if (/^(.+?)\.each_char\s+do\s+\|(\w+)\|$/.test(t)) {
      const m = t.match(/^(.+?)\.each_char\s+do\s+\|(\w+)\|$/);
      declared.add(m[2]);
      out.push(`for (let ${m[2]} of ${m[1].replace(/\.downcase/g, '.toLowerCase()')}) {`);
    } else {
      let stmt = t.replace(/\.downcase/g, '.toLowerCase()');
      const am = stmt.match(/^([A-Za-z_]\w*)\s*=(?!=)\s*(.+)$/);
      if (am && !declared.has(am[1])) {
        declared.add(am[1]);
        stmt = `let ${am[1]} = ${am[2]}`;
      }
      out.push(`${stmt};`);
    }
  }
  return out.join('\n');
}

function compileAndRunSolution(code, language, challengeKey) {
  let js = code;
  if (language === 'javascript') {
    js = code;
  } else if (language === 'typescript') {
    js = code
      .replace(/\bexport\s+/g, '')
      .replace(/(\b\w+)\s*:\s*(?:number\[\]|string\[\]|(?:number|string|boolean|void|any)\b)/g, '$1')
      .replace(/(function\s+\w+\s*\([^)]*\))\s*:\s*[A-Za-z0-9_<>\[\]\s|]+(\s*\{)/g, '$1$2');
  } else if (language === 'python') {
    js = transpilePythonToJs(code, challengeKey);
  } else if (language === 'ruby') {
    js = applyIntDivForApp(transpileRubyToJs(code, challengeKey));
  } else if (language === 'go') {
    js = applyIntDivForApp(replaceMultiLangSignatures(
      code.replace(/^\s*package\s+\w+\s*$/gm, '').replace(/^\s*import\s*\([\s\S]*?\)\s*$/gm, '').replace(/^\s*import\s+"[^"]+"\s*$/gm, '')
    )
      .replace(/unicode\.ToLower\s*\(/g, '__tolower(')
      .replace(/strings\.ToLower\s*\(([^)]+)\)/g, 'String($1).toLowerCase()')
      .replace(/\blen\s*\(([^)]+)\)/g, '($1).length')
      .replace(/for\s+_,\s*(\w+)\s*:=\s*range\s+([^\{]+)\{/g, 'for (let $1 of $2) {')
      .replace(/for\s+(\w+)\s*:=\s*([^;]+);\s*([^;]+);\s*([^\{]+)\{/g, 'for (let $1 = $2; $3; $4) {')
      .replace(/\bfor\s+(?!\()([^;\{]+)\{/g, 'while ($1) {')
      .replace(/\bvar\s+(\w+)\s+\w+\s*=/g, 'let $1 =')
      .replace(/^(\s*)(\w+)\s*:=/gm, '$1let $2 =')
      .replace(/\belse\s+if\s+([^\{]+)\{/g, 'else if ($1) {')
      .replace(/\bif\s+([^\{]+)\{/g, 'if ($1) {'));
  } else if (language === 'rust') {
    js = applyIntDivForApp(replaceMultiLangSignatures(code)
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
      .replace(/\bif\s+([^\{]+)\{/g, 'if ($1) {'));
  } else if (language === 'kotlin') {
    js = applyIntDivForApp(replaceMultiLangSignatures(code)
      .replace(/\b(?:val|var)\s+/g, 'let ')
      .replace(/\.lowercaseChar\s*\(\s*\)/g, '.toLowerCase()')
      .replace(/\.lowercase\s*\(\s*\)/g, '.toLowerCase()')
      .replace(/(\w+)\.size\b/g, '$1.length')
      .replace(/for\s*\(\s*(\w+)\s+in\s+([^)]+?)\s+until\s+([^)]+)\s*\)/g, 'for (let $1 = $2; $1 < $3; $1++)')
      .replace(/for\s*\(\s*(\w+)\s+in\s+([^)]+?)\.\.([^)]+)\s*\)/g, 'for (let $1 = $2; $1 <= $3; $1++)')
      .replace(/for\s*\(\s*(\w+)\s+in\s+([^)]+)\s*\)/g, 'for (let $1 of $2)'));
  } else if (language === 'swift') {
    js = applyIntDivForApp(replaceMultiLangSignatures(code)
      .replace(/\b(?:var|let)\s+/g, 'let ')
      .replace(/\.lowercased\s*\(\s*\)/g, '.toLowerCase()')
      .replace(/\.count\b/g, '.length')
      .replace(/for\s+(\w+)\s+in\s+([^.\s]+)\.\.\.([^\{]+)\{/g, 'for (let $1 = $2; $1 <= $3; $1++) {')
      .replace(/for\s+(\w+)\s+in\s+([^.\s]+)\.\.<([^\{]+)\{/g, 'for (let $1 = $2; $1 < $3; $1++) {')
      .replace(/for\s+(\w+)\s+in\s+([^\{]+)\{/g, 'for (let $1 of $2) {')
      .replace(/\bwhile\s+([^\{]+)\{/g, 'while ($1) {')
      .replace(/\belse\s+if\s+([^\{]+)\{/g, 'else if ($1) {')
      .replace(/\bif\s+([^\{]+)\{/g, 'if ($1) {'));
  } else if (language === 'php') {
    const declared = new Set(['numbers', 'size', 'text', 'arr', 'result', 'i', 'n', 'target']);
    js = code
      .replace(/<\?php/gi, '').replace(/\?>/g, '').replace(/&\$/g, '$').replace(/\$([A-Za-z_]\w*)/g, '$1')
      .replace(/\bintdiv\s*\(([^,]+),\s*([^)]+)\)/g, 'Math.trunc(($1) / ($2))')
      .replace(/\b(?:count|strlen)\s*\(([^)]+)\)/g, '($1).length')
      .replace(/\bstrtolower\s*\(([^)]+)\)/g, 'String($1).toLowerCase()')
      .replace(/for\s*\(\s*(\w+)\s*=/g, 'for (let $1 =')
      .split('\n').map((l) => {
        const m = l.match(/^(\s*)([A-Za-z_]\w*)\s*=(?!=)\s*(.+)$/);
        if (m && !declared.has(m[2])) { declared.add(m[2]); return `${m[1]}let ${m[2]} = ${m[3]}`; }
        return l;
      }).join('\n');
  } else {
    js = applyIntDivForApp(replaceMultiLangSignatures(
      code
        .replace(/#include\s*<.*?>/g, '').replace(/#include\s*".*?"/g, '')
        .replace(/using\s+namespace\s+\w+\s*;/g, '')
        .replace(/^\s*import\s+[^;]+;/gm, '').replace(/^\s*using\s+[^;]+;/gm, '')
        .replace(language === 'java' || language === 'csharp' ? /^\s*(?:public\s+|internal\s+)?class\s+\w+\s*\{/m : /$^/, '')
        .replace(language === 'java' || language === 'csharp' ? /\}\s*$/ : /$^/, '')
    )
      .replace(/std::tolower\s*\(/g, '__tolower(')
      .replace(/\btolower\s*\(/g, '__tolower(')
      .replace(/Character\.toLowerCase\s*\(/g, '__tolower(')
      .replace(/(?:char|Char)\.ToLower\s*\(/g, '__tolower(')
      .replace(/\.ToLower\s*\(\s*\)/g, '.toLowerCase()')
      .replace(/(\w+)\.charAt\s*\(([^)]+)\)/g, '$1[$2]')
      .replace(/\[i\]\s*!=\s*['"]\\0['"]/g, '.length > i')
      .replace(/text\[i\]\s*!=\s*['"]\\0['"]/g, 'i < text.length')
      .replace(/text\[i\]\s*!=\s*0/g, 'i < text.length')
      .replace(/strlen\s*\(([^)]+)\)/g, '($1).length')
      .replace(/\.size\s*\(\s*\)/g, '.length')
      .replace(/\.length\s*\(\s*\)/g, '.length')
      .replace(/\.Length\b/g, '.length')
      .replace(/\b(?:const\s+)?(?:std::)?(?:vector\s*<[^>]+>|string|String|int\[\]|size_t|int|char|float|double|long|boolean|bool|var)\s*&?\s+/g, 'let '));
  }

  const fnName = challengeKey === 'find_max' ? 'findMax' :
                 challengeKey === 'count_vowels' ? 'countVowels' :
                 challengeKey === 'even_sum' ? 'sumEvenNumbers' :
                 challengeKey === 'sum_digits' ? 'sumDigits' :
                 challengeKey === 'binary_search' ? 'binarySearch' : 'reverseArray';

  const helper = `const __tolower = (c) => (typeof c === 'number' ? String.fromCharCode(c).toLowerCase() : String(c).toLowerCase());`;
  const sandbox = new Function(`${helper}\n${js};\nreturn ${fnName};`);
  return sandbox();
}

// --- DRAWER TAB SWITCHER (WASM, TERMINAL, WAT, RAM) ---
let currentDrawerTab = 'invariants';

function switchDrawerTab(tab) {
  currentDrawerTab = tab;
  const tabBtnInvariants = document.getElementById('tabBtnInvariants');
  const tabBtnTerminal = document.getElementById('tabBtnTerminal');
  const tabBtnWat = document.getElementById('tabBtnWat');
  const tabBtnMemory = document.getElementById('tabBtnMemory');

  const tabViewInvariants = document.getElementById('tabViewInvariants');
  const tabViewTerminal = document.getElementById('tabViewTerminal');
  const tabViewWat = document.getElementById('tabViewWat');
  const tabViewMemory = document.getElementById('tabViewMemory');

  const activeCls = "flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-[#65c994] text-[#132319] shadow transition";
  const inactiveCls = "flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200 transition";

  if (tabBtnInvariants) tabBtnInvariants.className = tab === 'invariants' ? activeCls : inactiveCls;
  if (tabBtnTerminal) tabBtnTerminal.className = tab === 'terminal' ? activeCls : inactiveCls;
  if (tabBtnWat) tabBtnWat.className = tab === 'wat' ? activeCls : inactiveCls;
  if (tabBtnMemory) tabBtnMemory.className = tab === 'memory' ? activeCls : inactiveCls;

  if (tabViewInvariants) tabViewInvariants.className = tab === 'invariants' ? "space-y-2 max-h-56 overflow-y-auto" : "hidden";
  if (tabViewTerminal) tabViewTerminal.className = tab === 'terminal' ? "" : "hidden";
  if (tabViewWat) tabViewWat.className = tab === 'wat' ? "" : "hidden";
  if (tabViewMemory) tabViewMemory.className = tab === 'memory' ? "" : "hidden";
  if (tab === 'memory') initOrRenderVisualizer();

  if (window.lucide) lucide.createIcons();
}


// --- RUN BUTTON STATE & EXECUTION FEEDBACK ---
function setRunButtonState(state, customMessage) {
  const btn = document.getElementById('runTestsBtn');
  const label = document.getElementById('runBtnLabel');
  const iconWrapper = document.getElementById('runBtnIconWrapper');
  const toast = document.getElementById('runToastNotification');
  const toastMsg = document.getElementById('toastMessage');
  const toastIcon = document.getElementById('toastIcon');

  if (state === 'loading') {
    if (btn) {
      btn.disabled = true;
      btn.className = "flex items-center gap-2 px-4 py-1.5 rounded-lg bg-[#3da374] text-[#132319] font-extrabold text-xs sm:text-sm shadow-inner ring-2 ring-emerald-300 ring-offset-2 ring-offset-[#1b1c1e] cursor-wait transition-all";
    }
    if (iconWrapper) {
      iconWrapper.innerHTML = '<i data-lucide="loader-2" class="w-4 h-4 animate-spin text-[#132319]"></i>';
    }
    if (label) {
      label.innerText = currentLanguage === 'c' ? 'Compiling WASM...' : 'Evaluating Tests...';
    }
    if (toast) {
      toast.className = "fixed top-5 right-5 z-50 transform translate-y-0 opacity-100 transition-all duration-300 flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#1b1d22] border border-emerald-500/50 text-white text-xs sm:text-sm shadow-2xl shadow-emerald-950/60";
      if (toastMsg) toastMsg.innerText = currentLanguage === 'c' ? "⚡ Compiling C to WebAssembly & verifying unit invariants..." : "⚡ Evaluating solution invariants & diagnosing code...";
      if (toastIcon) toastIcon.innerHTML = '<i data-lucide="loader-2" class="w-4 h-4 animate-spin text-emerald-400"></i>';
    }
    if (window.lucide) lucide.createIcons();
  } else if (state === 'success') {
    if (btn) {
      btn.disabled = true;
      btn.className = "flex items-center gap-2 px-4 py-1.5 rounded-lg bg-[#22c55e] text-black font-extrabold text-xs sm:text-sm shadow-lg shadow-emerald-950/60 scale-105 transition-all";
    }
    if (iconWrapper) {
      iconWrapper.innerHTML = '<i data-lucide="check-check" class="w-4 h-4 text-black"></i>';
    }
    if (label) {
      label.innerText = '✓ Invariants Checked!';
    }
    if (toast) {
      toast.className = "fixed top-5 right-5 z-50 transform translate-y-0 opacity-100 transition-all duration-300 flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#13281c] border border-emerald-400 text-white text-xs sm:text-sm shadow-2xl shadow-black/80";
      if (toastMsg) toastMsg.innerText = customMessage || "✓ Test run completed! Feedback and invariants updated.";
      if (toastIcon) toastIcon.innerHTML = '<i data-lucide="check" class="w-4 h-4 text-emerald-300"></i>';
    }
    if (window.lucide) lucide.createIcons();

    // Automatically switch to Unit Invariants drawer so the user sees results immediately
    switchDrawerTab('invariants');

    setTimeout(() => {
      setRunButtonState('idle');
    }, 1300);
  } else if (state === 'error') {
    if (btn) {
      btn.disabled = false;
      btn.className = "flex items-center gap-2 px-4 py-1.5 rounded-lg bg-rose-500 text-white font-extrabold text-xs sm:text-sm shadow-lg shadow-rose-950/60 transition-all";
    }
    if (iconWrapper) {
      iconWrapper.innerHTML = '<i data-lucide="alert-triangle" class="w-4 h-4 text-white"></i>';
    }
    if (label) {
      label.innerText = 'Compilation Error';
    }
    if (toast) {
      toast.className = "fixed top-5 right-5 z-50 transform translate-y-0 opacity-100 transition-all duration-300 flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-rose-950 border border-rose-500 text-white text-xs sm:text-sm shadow-2xl shadow-black/80";
      if (toastMsg) toastMsg.innerText = customMessage || "Compilation error detected. Check Clang Terminal.";
      if (toastIcon) toastIcon.innerHTML = '<i data-lucide="alert-octagon" class="w-4 h-4 text-rose-300"></i>';
    }
    if (window.lucide) lucide.createIcons();

    setTimeout(() => {
      setRunButtonState('idle');
    }, 1600);
  } else {
    // idle
    if (btn) {
      btn.disabled = false;
      btn.className = "flex items-center gap-2 px-4 py-1.5 rounded-lg bg-[#65c994] hover:bg-[#82deae] active:scale-95 text-[#132319] font-bold text-xs sm:text-sm transition-all duration-150 shadow-lg shadow-emerald-950/40 select-none cursor-pointer";
    }
    if (iconWrapper) {
      iconWrapper.innerHTML = '<i data-lucide="play" class="w-4 h-4 fill-current"></i>';
    }
    if (label) {
      label.innerText = currentLanguage === 'c' ? 'Compile & Run (WASM)' : 'Run Tests & Diagnose';
    }
    if (toast) {
      toast.className = "fixed top-5 right-5 z-50 transform -translate-y-12 opacity-0 pointer-events-none transition-all duration-300 flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#1b1d22] border border-emerald-500/50 text-white text-xs sm:text-sm shadow-2xl";
    }
    if (window.lucide) lucide.createIcons();
  }
}

// --- TEST RUNNER & FORMATIVE FEEDBACK GENERATOR (WASM + MULTI-LANG) ---
async function runTestsAndEvaluate() {
  setRunButtonState('loading');
  const code = document.getElementById('codeEditor').value;
  const drawerBody = document.getElementById('testResultsBody');
  const title = document.getElementById('testDrawerTitle');
  const terminalBody = document.getElementById('terminalBody');
  const watBody = document.getElementById('watBody');
  const memoryBody = document.getElementById('memoryBody');
  const badgeWarnings = document.getElementById('badgeWarnings');
  const compStatus = document.getElementById('compilationStatusText');

  // 1. REAL IN-BROWSER C TO WEBASSEMBLY COMPILATION
  if (currentLanguage === 'c' && typeof CWasmEngine !== 'undefined') {
    const wasmEngine = new CWasmEngine();
    try {
      const wasmResult = await wasmEngine.compileAndRunTests(code, currentChallengeKey, currentChallenge.testCases);

      // Populate WebAssembly Disassembly (WAT)
      if (watBody) watBody.innerText = wasmResult.watText;

      // Populate Linear Memory RAM Inspector
      if (memoryBody) memoryBody.innerText = wasmResult.memoryHex;

      // Populate Clang Terminal Diagnostic
      if (terminalBody) terminalBody.innerText = wasmResult.terminalOutput;

      // Update compilation status badge
      if (compStatus) {
        compStatus.innerText = `WASM 1.0 (${wasmResult.binarySize}B in ${wasmResult.compileTimeMs}ms)`;
      }

      // Update compiler warning badge
      if (badgeWarnings) {
        if (wasmResult.warnings && wasmResult.warnings.length > 0) {
          badgeWarnings.innerText = String(wasmResult.warnings.length);
          badgeWarnings.classList.remove('hidden');
        } else {
          badgeWarnings.classList.add('hidden');
        }
      }

      // Render Test Cards
      let passedCount = 0;
      const cards = wasmResult.results.map((res) => {
        if (res.pass) passedCount++;
        return `
          <div class="p-3 rounded-xl border text-xs sm:text-sm font-code transition ${res.pass ? 'bg-emerald-950/20 border-emerald-500/30 text-slate-200' : 'bg-rose-950/20 border-rose-500/30 text-slate-200'}">
            <div class="flex items-center justify-between font-sans mb-1.5">
              <span class="font-bold flex items-center gap-1.5 ${res.pass ? 'text-emerald-400' : 'text-rose-400'}">
                <i data-lucide="${res.pass ? 'check-circle-2' : 'x-circle'}" class="w-4 h-4"></i>
                ${res.name}
              </span>
              <span class="text-xs font-bold px-2 py-0.5 rounded-full uppercase ${res.pass ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}">
                ${res.pass ? 'PASS' : 'FAIL'}
              </span>
            </div>
            <div class="text-xs text-slate-300 space-y-1">
              <div><span class="text-slate-500 font-sans">Input: </span><code class="text-slate-200">${res.input}</code></div>
              <div><span class="text-slate-500 font-sans">Expected: </span><span class="text-emerald-400 font-semibold">${res.expected}</span></div>
              <div><span class="text-slate-500 font-sans">Actual: </span><span class="${res.pass ? 'text-emerald-400' : 'text-rose-400 font-bold'}">${res.actual}</span></div>
            </div>
          </div>
        `;
      });

      if (drawerBody) drawerBody.innerHTML = cards.join('');
      const total = currentChallenge.testCases.length;
      if (title) title.innerText = `Unit Invariants (${passedCount}/${total} Passed)`;

      generateFormativeFeedback(code, passedCount, total);

      if (passedCount === total) {
        advanceMastery('practised');
      } else if (passedCount > 0) {
        advanceMastery('corrected');
      }

      if (window.lucide) lucide.createIcons();
      setRunButtonState('success');
      return;
    } catch (compileErr) {
      const errLine = compileErr.line || 1;
      const errCol = compileErr.col || 1;
      const errMsg = compileErr.message || 'C Compilation Error';
      const lines = code.split('\n');
      const offendingLine = lines[errLine - 1] || '';
      const caret = ' '.repeat(Math.max(0, errCol - 1)) + '^';

      const clangError = [
        `$ clang -Wall -Wextra -std=c99 -pedantic solution.c -o solution.wasm`,
        `solution.c:${errLine}:${errCol}: error: ${errMsg}`,
        `    ${offendingLine}`,
        `    ${caret}`,
        `1 error generated. Compilation terminated.`
      ].join('\n');

      if (terminalBody) terminalBody.innerText = clangError;
      if (compStatus) compStatus.innerText = 'Compilation Failed (1 Error)';
      if (badgeWarnings) {
        badgeWarnings.innerText = '!';
        badgeWarnings.classList.remove('hidden');
      }

      if (drawerBody) {
        drawerBody.innerHTML = `
          <div class="p-3.5 rounded-xl bg-rose-950/30 border border-rose-500/40 text-rose-300 text-xs sm:text-sm">
            <strong class="font-bold flex items-center gap-1.5 mb-1 text-rose-400">
              <i data-lucide="alert-octagon" class="w-4 h-4"></i>
              Clang Compilation / Syntax Error (Line ${errLine}:${errCol})
            </strong>
            <p class="font-mono text-xs text-rose-200 mt-1">${errMsg}</p>
            <p class="text-xs text-slate-400 mt-2 font-sans">Check the <strong>Clang Terminal</strong> tab for caret diagnostics.</p>
          </div>
        `;
      }
      if (title) title.innerText = 'Compilation Error';

      // Show formative feedback on compiler error
      generateFormativeFeedback(code, 0, currentChallenge.testCases.length, compileErr);
      if (window.lucide) lucide.createIcons();
      setRunButtonState('error', 'C Syntax / Clang Error');
      return;
    }
  }

  // 2. MULTI-LANGUAGE SANDBOX RUNNER (For JS, Python, Rust, Go, etc.)
  let studentFn = null;
  try {
    studentFn = compileAndRunSolution(code, currentLanguage, currentChallengeKey);
    if (terminalBody) {
      terminalBody.innerText = `$ ${currentLanguage} --eval solution\nCompilation clean. Executing unit test suite.`;
    }
    if (compStatus) compStatus.innerText = `${LANGUAGE_LABELS[currentLanguage]} Execution`;
  } catch (err) {
    if (drawerBody) {
      drawerBody.innerHTML = `
        <div class="p-3.5 rounded-xl bg-rose-950/30 border border-rose-500/40 text-rose-300 text-xs sm:text-sm">
          <strong class="font-bold flex items-center gap-1.5 mb-1 text-rose-400">
            <i data-lucide="alert-octagon" class="w-4 h-4"></i>
            ${LANGUAGE_LABELS[currentLanguage] || 'Code'} Compilation / Syntax Error
          </strong>
          <span>${err.message}</span>
        </div>`;
    }
    if (title) title.innerText = `Compilation Error`;
    if (window.lucide) lucide.createIcons();
    setRunButtonState('error', 'Compilation Error in ' + (LANGUAGE_LABELS[currentLanguage] || 'Code'));
    return;
  }

  let passedCount = 0;
  const cards = currentChallenge.testCases.map((tc) => {
    let passed = false;
    let actualOutput = 'Error';
    try {
      const rawVal = tc.execute(studentFn);
      passed = tc.check(rawVal);
      actualOutput = typeof rawVal === 'object' ? JSON.stringify(rawVal) : String(rawVal);
    } catch (e) {
      actualOutput = 'Runtime Error: ' + e.message;
      passed = false;
    }
    if (passed) passedCount++;

    return `
      <div class="p-3 rounded-xl border text-xs sm:text-sm font-code transition ${passed ? 'bg-emerald-950/20 border-emerald-500/30 text-slate-200' : 'bg-rose-950/20 border-rose-500/30 text-slate-200'}">
        <div class="flex items-center justify-between font-sans mb-1.5">
          <span class="font-bold flex items-center gap-1.5 ${passed ? 'text-emerald-400' : 'text-rose-400'}">
            <i data-lucide="${passed ? 'check-circle-2' : 'x-circle'}" class="w-4 h-4"></i>
            ${tc.name}
          </span>
          <span class="text-xs font-bold px-2 py-0.5 rounded-full uppercase ${passed ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}">
            ${passed ? 'PASS' : 'FAIL'}
          </span>
        </div>
        <div class="text-xs text-slate-300 space-y-1">
          <div><span class="text-slate-500 font-sans">Input: </span><code class="text-slate-200">${tc.input}</code></div>
          <div><span class="text-slate-500 font-sans">Expected: </span><span class="text-emerald-400 font-semibold">${tc.expected}</span></div>
          <div><span class="text-slate-500 font-sans">Actual: </span><span class="${passed ? 'text-emerald-400' : 'text-rose-400 font-bold'}">${actualOutput}</span></div>
        </div>
      </div>
    `;
  });

  if (drawerBody) drawerBody.innerHTML = cards.join('');
  const total = currentChallenge.testCases.length;
  if (title) title.innerText = `Unit Invariants (${passedCount}/${total} Passed)`;
  if (window.lucide) lucide.createIcons();

  generateFormativeFeedback(code, passedCount, total);

  if (passedCount === total) {
    advanceMastery('practised');
  } else if (passedCount > 0) {
    advanceMastery('corrected');
  }
  setRunButtonState('success');
}

// --- 4-PART FORMATIVE FEEDBACK ENGINE (MULTI-LANGUAGE) ---
function generateFormativeFeedback(code, passed, total, compileError = null) {
  const langName = LANGUAGE_LABELS[currentLanguage] || 'C';
  let wellDone = "";
  let problem = "";
  let why = "";
  let improvement = "";
  let nextStep = "";

  if (compileError) {
    wellDone = `Your ${langName} code was submitted to the in-browser Clang / WebAssembly compiler.`;
    problem = `Compilation failed on line ${compileError.line || 1}, col ${compileError.col || 1}: "${compileError.message || 'Syntax Error'}".`;
    why = "In C99/C11, the compiler strictly enforces punctuation: all statements must terminate with a semicolon ';', types must match, and parentheses/braces must balance.";
    improvement = `Examine line ${compileError.line || 1} in the code editor, resolve the syntax mismatch, and click 'Compile & Run (WASM)'.`;
    nextStep = "Click the 'Clang Terminal' tab below to view the compiler error and caret pointer ^.";

    currentFeedbackReport = {
      passed: 0,
      total,
      score: 0,
      wellDone,
      problem,
      why,
      improvement,
      nextStep
    };
    renderFormativeFeedbackUI();
    return;
  }

  // ================= LAB 1: FIND MAX =================
  if (currentChallengeKey === 'find_max') {
    const hasMaxZero = /(?:max|max_val|maxVal)\s*(?::?=)\s*0\b/.test(code);

    if (passed === total) {
      wellDone = `Outstanding! In ${langName}, you initialized the maximum variable to \`numbers[0]\` to safely handle negative integers and maintained clean loop bounds.`;
      problem = "None detected. All positive, negative, and single-element arrays pass cleanly.";
      why = "By setting the baseline maximum to the first element `numbers[0]`, your comparison invariant holds true across both positive and negative numbers.";
      improvement = "Ready for the Socratic reflection: explain why this approach avoids magic numbers like `-999999`.";
      nextStep = "Click 'Mastery Check' to record your reasoning and claim Mastered status 🏆";
    } else if (hasMaxZero) {
      wellDone = `Your ${langName} loop iterates through the array and compares elements against the running maximum. It works for positive numbers like {3, 7, 2, 9}.`;
      problem = "Failed on all-negative arrays: `{-8, -3, -10}` returned `0` instead of `-3`, and `{-42}` returned `0` instead of `-42`.";
      why = "You initialized the maximum variable to `0`. Because 0 is larger than all negative integers, `numbers[i] > max` is never true, so it remains 0—a value not even in the array!";
      improvement = "Initialize the maximum variable using the first element of the array (`numbers[0]`) so it starts with a real value from the dataset.";
      nextStep = "Update the initialization to `numbers[0]` and click 'Run Tests & Diagnose'.";
    } else {
      wellDone = `Good effort setting up the ${langName} function structure and array traversal.`;
      problem = `Passed ${passed} of ${total} test cases. Check edge case handling for negative integers.`;
      why = "Ensure your comparison logic `numbers[i] > max` accurately tracks the largest value.";
      improvement = "Initialize the maximum variable to `numbers[0]` and loop from index `1` to `size - 1`.";
      nextStep = "Test with `{-8, -3, -10}` and verify the output is `-3`.";
    }
  }

  // ================= LAB 2: COUNT VOWELS =================
  else if (currentChallengeKey === 'count_vowels') {
    const hasToLower = /tolower|toLower|ToLower|lower\(|lowercase|downcase|strtolower/i.test(code);
    const checksUpperExplicitly = /['"]A['"]|['"]E['"]|['"]I['"]|['"]O['"]|['"]U['"]/.test(code);

    if (passed === total) {
      wellDone = hasToLower
        ? `Outstanding! In ${langName}, you normalized character casing so both uppercase ('A', 'E') and lowercase vowels are counted uniformly.`
        : `Great job! Your ${langName} condition handles both uppercase and lowercase vowels accurately.`;
      problem = "None! Handled lowercase (\"hello\"), mixed case (\"Apple\"), all uppercase (\"PROGRAMMING\"), and no vowels (\"rhythm\") cleanly.";
      why = "Normalizing characters to lowercase converts uppercase ASCII/Unicode values ('A' [65] -> 'a' [97]) before equality checks.";
      improvement = "Clean tip: Normalizing case once per character avoids duplicating 10 separate vowel comparisons!";
      nextStep = "Click 'Mastery Check' to explain character representation and claim Mastered status 🏆";
    } else if (!hasToLower && !checksUpperExplicitly) {
      wellDone = `Your ${langName} loop traverses the string and counts lowercase vowels (like in "hello" [2] and "rhythm" [0]).`;
      problem = "Failed on uppercase inputs: \"Apple\" returned 1 instead of 2 (missed capital 'A'), and \"PROGRAMMING\" returned 0 instead of 3 (missed 'O', 'A', 'I').";
      why = "Characters are distinct by case ('A' is 65 and 'a' is 97, so `'A' == 'a'` is false). Checking only lowercase `'a', 'e', 'i', 'o', 'u'` skips uppercase vowels.";
      improvement = `Normalize each character to lowercase in ${langName} (e.g., \`tolower()\` in C/C++, \`toLowerCase()\` in JS/Java, \`.lower()\` in Python) before testing vowels.`;
      nextStep = "Add lowercase normalization and click 'Run Tests & Diagnose'.";
    } else {
      wellDone = "String traversal loop is in place.";
      problem = `Passed ${passed} of ${total} tests. Review the failing inputs in the test results below.`;
      why = "Ensure you check for all 5 vowels (a, e, i, o, u) and handle both uppercase and lowercase forms.";
      improvement = "Normalize each character to lowercase before checking `'a', 'e', 'i', 'o', 'u'`.";
      nextStep = "Re-run tests after verifying character comparison checks.";
    }
  }

  // ================= LAB 3: EVEN SUM =================
  else if (currentChallengeKey === 'even_sum') {
    const hasOneBasedIndex = /for\s*\([^;]*\bi\s*:?=\s*1\b|range\s*\(\s*1\b|\b1\s*\.\.=?\.?\s*size\b|\b1\s+until\b/.test(code);

    if (passed === total) {
      wellDone = `Great work in ${langName}! Your loop starts at index 0 and accurately sums positive even integers while filtering out odd and negative numbers.`;
      problem = "No errors detected. Handled even numbers, negative evens, and mixed inputs correctly.";
      why = "0-based indexing (`0` up to `size - 1`) guarantees that every element—from `arr[0]` to `arr[size - 1]`—is safely visited without out-of-bounds access.";
      improvement = "Good practice: Strict `< size` loop bounds prevent off-by-one errors across every mainstream language.";
      nextStep = "Complete the Mastery Check reflection on 0-based array indexing.";
    } else if (hasOneBasedIndex) {
      wellDone = "Your even-number filter (`num > 0 && num % 2 == 0`) correctly identifies positive even integers.";
      problem = "Failed on `{2, 4, 6}` (returned 10 instead of 12) and `{8, 10}` (returned 10 instead of 18). The very first item at `arr[0]` was skipped!";
      why = "Arrays are 0-indexed: the first element is at `arr[0]`. Starting at `1` skips `arr[0]` completely, and looping through `size` inclusively reads out of bounds!";
      improvement = `Change the ${langName} loop to start at \`0\` and stop strictly before \`size\`.`;
      nextStep = "Fix the loop bounds to `0 .. size - 1` and click 'Run Tests & Diagnose'.";
    } else {
      wellDone = "Accumulator setup is ready.";
      problem = `Passed ${passed} of ${total} tests.`;
      why = "Ensure you check both `num > 0` and `num % 2 == 0`.";
      improvement = "Verify that negative even numbers (like -2, -6) are not added to the total.";
      nextStep = "Test with `{-2, 4, -6, 8}` to verify that only 4 and 8 are summed.";
    }
  }

  // ================= LAB 5: SUM DIGITS =================
  else if (currentChallengeKey === 'sum_digits') {
    const hasPosGuardOnly = /\b(?:while|for)\s*\(?\s*n\s*>\s*0\b/.test(code) && !/\bn\s*<\s*0\b/.test(code);

    if (passed === total) {
      wellDone = `Great work in ${langName}! You normalized negative inputs before extracting digits with \`% 10\` and integer division.`;
      problem = "None detected. Positive, negative, zero, and single-digit inputs all passed cleanly.";
      why = "Normalizing `if (n < 0) n = -n;` ensures negative numbers enter `while (n > 0)` and sum their positive digit magnitudes cleanly.";
      improvement = "Clean logic! Note that in 32-bit C, `INT_MIN` is the only edge case where `-n` would overflow signed `int`.";
      nextStep = "Click 'Mastery Check' to explain sign normalization and modulo arithmetic.";
    } else if (hasPosGuardOnly) {
      wellDone = `Your ${langName} loop correctly sums digits for positive numbers like \`1234\` (returns \`10\`) and handles \`0\`.`;
      problem = "Failed on negative integers: `-456` returned `0` instead of `15`, and `-9` returned `0` instead of `9`.";
      why = "The loop guard `n > 0` evaluates to false immediately when `n` is negative, so the digit-extraction loop never executes.";
      improvement = "Normalize negative inputs before the loop: add `if (n < 0) { n = -n; }` (or equivalent in your language).";
      nextStep = "Add the negative-number normalization guard and click 'Run Tests & Diagnose'.";
    } else {
      wellDone = `Function structure in ${langName} is set up.`;
      problem = `Passed ${passed} of ${total} tests.`;
      why = "Verify both sign normalization (`n < 0`) and integer division when stripping the last digit (`n = n / 10`).";
      improvement = "Ensure `% 10` extracts the last digit and integer division drops it on every iteration.";
      nextStep = "Test with `-456` and `1234` and re-run.";
    }
  }

  // ================= LAB 6: BINARY SEARCH =================
  else if (currentChallengeKey === 'binary_search') {
    const usesStrictLT = /\b(?:while|for)\s*\(?\s*left\s*<\s*right\b/.test(code);

    if (passed === total) {
      wellDone = `Excellent ${langName} binary search! Using \`left <= right\` checks the full closed interval \`[left, right]\`.`;
      problem = "Zero flaws. Middle targets, tail elements, single-element arrays, and missing targets all passed.";
      why = "Because `right` starts at `size - 1`, the interval is closed. Checking `left <= right` ensures the final 1-element window (`left == right`) is inspected before returning `-1`.";
      improvement = "Using `left + (right - left) / 2` also prevents integer overflow on large arrays.";
      nextStep = "Click 'Mastery Check' to defend closed vs half-open binary search intervals.";
    } else if (usesStrictLT) {
      wellDone = `Your ${langName} midpoint calculation and \`left\` / \`right\` narrowing logic find middle targets like \`5\` in \`{1, 3, 5, 7, 9}\`.`;
      problem = "Failed on tail and single-element tests: `{2, 4, 6, 8}` (target `8`) returned `-1` instead of `3`, and `{7}` (target `7`) returned `-1` instead of `0`.";
      why = "Your loop uses `left < right` while `right` starts at `size - 1`. Whenever the search window shrinks to 1 element (`left == right`), the loop exits without checking `arr[left]`!";
      improvement = "Change the loop condition from `left < right` to `left <= right`.";
      nextStep = "Update `left < right` to `left <= right` and click 'Run Tests & Diagnose'.";
    } else {
      wellDone = `Binary search skeleton in ${langName} is in place.`;
      problem = `Passed ${passed} of ${total} tests.`;
      why = "Check that `left <= right`, `mid` uses integer division, and `left = mid + 1` / `right = mid - 1` advance strictly.";
      improvement = "Trace `{7}` with `target = 7` and `{2, 4, 6, 8}` with `target = 8` step by step.";
      nextStep = "Re-run diagnostics after verifying your bounds.";
    }
  }

  // ================= LAB 4: REVERSE LIST =================
  else {
    const hasForwardLoop = /result\s*\[\s*(?:\$)?i\s*\]\s*=\s*(?:\$)?arr\s*\[\s*(?:\$)?i\s*\]/.test(code);

    if (passed === total) {
      wellDone = `Superb ${langName} solution! You reversed the array by calculating \`arr[size - 1 - i]\` and populated \`result\` correctly.`;
      problem = "Zero flaws. Odd-length, single-element, and multi-element arrays reversed correctly.";
      why = "Using the index mapping `result[i] = arr[size - 1 - i]` places the last element into index 0, reversing the sequence in a clean single pass.";
      improvement = "Next-level tip: You could also reverse in-place by swapping `arr[start]` and `arr[end]` with a temporary variable to save memory!";
      nextStep = "Proceed to the reflection to evaluate memory usage between new buffer vs in-place swap.";
    } else if (hasForwardLoop) {
      wellDone = "Array initialization and function signature are ready.";
      problem = "The array is not reversed. For `{1, 2, 3, 4}`, your code produced `{1, 2, 3, 4}` (an exact forward copy).";
      why = "Your assignment sets `result[i] = arr[i]`. This copies items from left to right in original order instead of reverse.";
      improvement = "Map the index from the back: `result[i] = arr[size - 1 - i]` so that when `i = 0`, it takes `arr[size - 1]` (the last element).";
      nextStep = "Update the assignment to `arr[size - 1 - i]` and click 'Run Tests & Diagnose'.";
    } else {
      wellDone = "Function structure is in place.";
      problem = `Passed ${passed} of ${total} tests.`;
      why = "Make sure each index `i` reads from `size - 1 - i`.";
      improvement = "Check your index formula: `result[i] = arr[size - 1 - i]`.";
      nextStep = "Re-run tests after adjusting the index calculation.";
    }
  }

  currentFeedbackReport = {
    passed,
    total,
    score: Math.round((passed / total) * 100),
    wellDone,
    problem,
    why,
    improvement,
    nextStep
  };

  renderFormativeFeedbackUI();
}

function renderFormativeFeedbackUI() {
  const container = document.getElementById('formativeFeedbackContent');
  if (!currentFeedbackReport) return;

  const f = currentFeedbackReport;
  const isPerfect = f.passed === f.total;

  container.innerHTML = `
    <div class="space-y-4 animate-in fade-in duration-200">
      <!-- Status Banner -->
      <div class="flex items-center justify-between p-4 rounded-2xl border ${isPerfect ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200 shadow-lg' : 'bg-amber-950/30 border-amber-500/40 text-amber-200 shadow-lg'}">
        <div class="flex items-center gap-3">
          <div class="p-2 rounded-xl ${isPerfect ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}">
            <i data-lucide="${isPerfect ? 'check-circle-2' : 'alert-circle'}" class="w-6 h-6"></i>
          </div>
          <div>
            <h4 class="font-extrabold text-sm sm:text-base">${isPerfect ? 'All Tests Passed! Ready for Mastery Reflection' : 'Mistake Diagnosed — Fix Required'}</h4>
            <p class="text-xs text-slate-300 mt-0.5">${f.passed} of ${f.total} automated test invariants passing</p>
          </div>
        </div>
        <span class="font-mono text-lg font-extrabold px-3 py-1 rounded-xl bg-slate-950/80 border ${isPerfect ? 'text-emerald-400 border-emerald-500/30' : 'text-amber-400 border-amber-500/30'}">${f.score}%</span>
      </div>

      <!-- 1. What did I do well? -->
      <div class="bg-[#101113] border border-emerald-500/30 rounded-2xl p-4 sm:p-5 space-y-2 shadow-md">
        <div class="flex items-center gap-2">
          <div class="p-1 rounded-md bg-[#243d30] text-[#8ae0b3]">
            <i data-lucide="thumbs-up" class="w-4 h-4"></i>
          </div>
          <span class="text-xs uppercase font-extrabold text-[#8ae0b3] tracking-wider">1. What did I do well?</span>
        </div>
        <p class="text-sm text-slate-100 leading-relaxed font-normal">${f.wellDone}</p>
      </div>

      <!-- 2. What is the problem? -->
      <div class="bg-[#101113] border border-rose-500/30 rounded-2xl p-4 sm:p-5 space-y-2 shadow-md">
        <div class="flex items-center gap-2">
          <div class="p-1 rounded-md bg-rose-500/20 text-rose-400">
            <i data-lucide="help-circle" class="w-4 h-4"></i>
          </div>
          <span class="text-xs uppercase font-extrabold text-rose-400 tracking-wider">2. What is the problem?</span>
        </div>
        <p class="text-sm text-slate-100 leading-relaxed font-normal">${f.problem}</p>
      </div>

      <!-- 3. Why did it happen? -->
      <div class="bg-[#101113] border border-amber-500/30 rounded-2xl p-4 sm:p-5 space-y-2 shadow-md">
        <div class="flex items-center gap-2">
          <div class="p-1 rounded-md bg-amber-500/20 text-amber-400">
            <i data-lucide="zap" class="w-4 h-4"></i>
          </div>
          <span class="text-xs uppercase font-extrabold text-amber-400 tracking-wider">3. Why did it happen? (Root Misconception)</span>
        </div>
        <p class="text-sm text-slate-100 leading-relaxed font-normal">${f.why}</p>
      </div>

      <!-- 4. How can I improve? & Next Step -->
      <div class="bg-gradient-to-br from-[#243d30]/30 to-[#101113] border border-[#3b644b]/40 rounded-2xl p-4 sm:p-5 space-y-2.5 shadow-md">
        <div class="flex items-center gap-2">
          <div class="p-1 rounded-md bg-[#243d30] text-[#8ae0b3]">
            <i data-lucide="compass" class="w-4 h-4"></i>
          </div>
          <span class="text-xs uppercase font-extrabold text-[#8ae0b3] tracking-wider">4. How can I improve?</span>
        </div>
        <p class="text-sm text-slate-100 leading-relaxed font-normal">${f.improvement}</p>
        <div class="mt-3 pt-3 border-t border-[#3b644b]/30 flex items-start gap-2 text-xs sm:text-sm text-[#a8e7c3]">
          <strong class="font-bold text-[#8ae0b3] flex-shrink-0">Next Action:</strong>
          <span>${f.nextStep}</span>
        </div>
      </div>
    </div>
  `;
  lucide.createIcons();
}

function resetFeedbackUI() {
  currentFeedbackReport = null;
  document.getElementById('formativeFeedbackContent').innerHTML = `
    <div class="py-12 text-center text-slate-500 space-y-2.5">
      <div class="p-3 rounded-2xl bg-[#101113] inline-block border border-[#303236]">
        <i data-lucide="sparkles" class="w-8 h-8 text-[#8ae0b3]"></i>
      </div>
      <p class="text-slate-200 font-semibold text-sm">Ready to Diagnose Your C Solution</p>
      <p class="text-xs text-[#90948f] max-w-sm mx-auto leading-relaxed">
        Click <strong class="text-[#8ae0b3] font-semibold">Compile & Run (WASM)</strong> above to compile your C code to real WebAssembly and receive structured formative feedback.
      </p>
    </div>
  `;
  const title = document.getElementById('testDrawerTitle');
  if (title) title.innerText = 'Unit Invariants';
  const testResultsBody = document.getElementById('testResultsBody');
  if (testResultsBody) testResultsBody.innerHTML = '<p class="text-slate-500 text-center py-2 text-xs">Click "Compile & Run (WASM)" to evaluate your C code.</p>';
  const terminalBody = document.getElementById('terminalBody');
  if (terminalBody) terminalBody.innerText = `$ clang -Wall -Wextra -std=c99 -pedantic solution.c -o solution.wasm\nTarget: wasm32-unknown-wasi (Linear Memory 64KB)\nReady to compile. Press "Compile & Run (WASM)" above.`;
  const watBody = document.getElementById('watBody');
  if (watBody) watBody.innerText = ';; WebAssembly Text representation (WAT)\n;; Disassembled WASM 1.0 instructions will be generated upon compilation.';
  const memoryBody = document.getElementById('memoryBody');
  if (memoryBody) memoryBody.innerText = ';; WebAssembly Linear Memory (Page 0: 64KB)\n;; Offset 0x1000 holds array and string buffers. Run compilation to inspect raw byte addresses.';
  const badgeWarnings = document.getElementById('badgeWarnings');
  if (badgeWarnings) badgeWarnings.classList.add('hidden');
  const compStatus = document.getElementById('compilationStatusText');
  if (compStatus) compStatus.innerText = 'WASM In-Browser Clang JIT';
  switchDrawerTab('invariants');
  if (window.lucide) lucide.createIcons();
}

// --- EDUCATOR DESIGN STUDIO & BLOOM'S BREAKDOWN ---
function renderEducatorBreakdown() {
  const current = currentChallenge;
  document.getElementById('eduQuestionTitle').innerText = current.title;
  document.getElementById('eduTargetTopic').innerText = 'Topic: ' + current.targetTopic;
  document.getElementById('eduBloomLevel').innerText = current.bloomLevel.toUpperCase();
  
  // Solvability meter
  const meter = document.getElementById('eduSolvabilityMeter');
  const badge = document.getElementById('eduSolvabilityBadge');
  meter.style.width = `${current.aiSolvability}%`;
  badge.innerText = `${current.aiSolvability}% — ${current.aiSolvabilityCategory}`;

  if (current.aiSolvability > 74) {
    badge.className = "font-bold text-rose-400";
    meter.className = "h-3 rounded-full bg-rose-500 transition-all duration-300";
  } else if (current.aiSolvability >= 65) {
    badge.className = "font-bold text-amber-400";
    meter.className = "h-3 rounded-full bg-amber-500 transition-all duration-300";
  } else if (current.aiSolvability >= 50) {
    badge.className = "font-bold text-cyan-400";
    meter.className = "h-3 rounded-full bg-cyan-500 transition-all duration-300";
  } else {
    badge.className = "font-bold text-emerald-400";
    meter.className = "h-3 rounded-full bg-emerald-500 transition-all duration-300";
  }

  // Educator Design Feedback Cards
  document.getElementById('eduFeedbackStrength').innerText = current.educatorFeedback.strength;
  document.getElementById('eduFeedbackLimitation').innerText = current.educatorFeedback.limitation;
  document.getElementById('eduFeedbackEnhancement').innerText = current.educatorFeedback.enhancement;

  lucide.createIcons();
}

// --- SOCRATIC MASTERY REFLECTION MODAL (ADAPTIVE MULTI-TURN DEFENSE EXAMINER) ---
const SOCRATIC_DEFENSE_BANK = {
  find_max: {
    turns: [
      {
        turn: 1,
        title: "Flaw Diagnosis & Root Cause",
        question: "Welcome, Scholar. In an array of negative numbers like [-12, -45, -7], why does initializing 'int max = 0' cause the function to return 0 instead of -7?",
        chips: ["0 is outside the array domain", "numbers[i] > 0 is always false", "0 is greater than any negative number"],
        keywords: ["0", "zero", "negative", "domain", "outside", "greater", "never", "false", "smaller", "larger"],
        feedback: "Initializing to 0 creates an invariant failure on negative arrays because 0 does not belong to the array domain. (+35 pts)",
        guidance: "In an array of negative numbers like [-12, -45, -7], zero (0) is greater than all elements. Since max is initialized to 0, numbers[i] > max evaluates to false for every single element. Thus max never updates and wrongly returns 0! An initial value must always be drawn from the array domain itself (such as max = numbers[0]).",
        vizStep: 1,
        vizLabel: "Step 2: numbers[0] > 0 Flaw",
        score: 35
      },
      {
        turn: 2,
        title: "Memory & Boundary Invariants",
        question: "Now examine memory safety. If we fix the code using 'max = numbers[0]', what happens if the caller passes an empty array where size == 0? What memory hazard arises, and how must your code defend against it?",
        chips: ["Buffer over-read at index 0", "Out of bounds memory access", "Guard clause: if (size <= 0) return 0"],
        keywords: ["out of bounds", "bounds", "buffer", "over-read", "segmentation", "guard", "size <= 0", "empty", "memory", "undefined"],
        feedback: "Accessing numbers[0] on an empty array triggers an undefined buffer over-read. Guarding against size <= 0 ensures memory safety. (+35 pts)",
        guidance: "When an array is empty (size == 0), no elements exist in memory. Accessing numbers[0] attempts to dereference an unallocated address, triggering an undefined buffer over-read or segmentation crash. Defensive programming requires a guard clause: if (size <= 0) return 0; before indexing the array.",
        vizStep: 0,
        vizLabel: "Step 1: max Initialization",
        score: 35
      },
      {
        turn: 3,
        title: "Algorithmic Evaluation & Trade-offs",
        question: "Finally, evaluate algorithmic optimality: What is the asymptotic time and space complexity of scanning this contiguous array? Can a divide-and-conquer strategy improve upon O(N) comparisons on an unsorted array?",
        chips: ["O(N) time and O(1) space", "Linear scan is optimal for unsorted array", "Divide-and-conquer still requires O(N) operations"],
        keywords: ["o(n)", "linear", "o(1)", "optimal", "unsorted", "divide", "comparisons", "space", "time", "must inspect"],
        feedback: "Finding the extremum of an unsorted sequence has an information-theoretic lower bound of Ω(N). Linear scan is optimal. (+30 pts)",
        guidance: "In an unsorted array, the maximum element could reside at any position—even the very last one. Therefore, any correct algorithm must inspect all N elements at least once. Finding the maximum has an information lower bound of Ω(N) time and O(1) auxiliary space; divide-and-conquer cannot beat O(N).",
        vizStep: 1,
        vizLabel: "Step 2: Linear Scan Execution",
        score: 30
      }
    ]
  },

  count_vowels: {
    turns: [
      {
        turn: 1,
        title: "Flaw Diagnosis & Character Encoding",
        question: "Welcome to your oral defense. In C character processing, why does checking 'ch == 'a' || ch == 'e'...' completely fail on words like 'Apple' and 'PROGRAMMING'?",
        chips: ["ASCII 'A' (65) != 'a' (97)", "Case sensitive comparison", "Only checks lowercase ASCII values"],
        keywords: ["ascii", "case", "uppercase", "65", "97", "lower", "capital", "integer", "comparison"],
        feedback: "C characters are evaluated by their ASCII numeric values (65 vs 97). Comparing only lowercase integers misses uppercase vowels entirely. (+35 pts)",
        guidance: "In C, characters are stored as ASCII integers: uppercase 'A' is 65, while lowercase 'a' is 97! Because 65 != 97, checking only for lowercase characters misses uppercase vowels completely. Normalizing characters via tolower() or checking both cases is required.",
        vizStep: 1,
        vizLabel: "Step 2: Uppercase 'A' Missed",
        score: 35
      },
      {
        turn: 2,
        title: "Memory & String Terminators",
        question: "Now inspect the string traversal invariant. C strings are null-terminated ('\\0'). What happens if a loop fails to check for '\\0' and relies solely on an arbitrary length limit? What memory hazard occurs?",
        chips: ["Buffer overflow / over-read", "Reads garbage memory past '\\0'", "Undefined behavior past string terminator"],
        keywords: ["null", "\\0", "terminator", "buffer", "over-read", "overflow", "garbage", "undefined", "memory"],
        feedback: "Failing to stop at the null-terminator causes buffer over-read into adjacent stack memory, leading to undefined behavior or crashes. (+35 pts)",
        guidance: "C strings do not store length metadata; they rely strictly on a null terminator byte ('\\0') to mark the end. If your loop iterates past '\\0', it reads arbitrary garbage from adjacent stack memory (buffer over-read), leading to corrupted counts or segmentation faults.",
        vizStep: 0,
        vizLabel: "Step 1: String Pointer Invariant",
        score: 35
      },
      {
        turn: 3,
        title: "Algorithmic Complexity & Overhead",
        question: "Evaluate the algorithmic performance: Using tolower() from <ctype.h> inside the loop incurs function overhead. Does this alter the O(N) time or space complexity of vowel counting?",
        chips: ["O(N) time remains linear", "O(1) auxiliary space", "tolower is O(1) per character"],
        keywords: ["o(n)", "linear", "o(1)", "constant", "space", "time", "overhead", "complexity"],
        feedback: "Since tolower() operates in O(1) time via lookup tables, the total algorithm remains strictly O(N) time and O(1) space. (+30 pts)",
        guidance: "Calling tolower() inside the loop runs in O(1) constant time per character (implemented via an ASCII lookup table). Because O(1) work is performed across each of the N characters, the overall time complexity remains strictly linear O(N) with O(1) auxiliary space.",
        vizStep: 1,
        vizLabel: "Step 2: Linear Character Traversal",
        score: 30
      }
    ]
  },

  even_sum: {
    turns: [
      {
        turn: 1,
        title: "Flaw Diagnosis & 0-Based Indexing",
        question: "In the starter code for Lab 3, the loop was written as 'for (int i = 1; i <= size; i++)'. Why did this produce 10 instead of 12 for the array {2, 4, 6}?",
        chips: ["C arrays are 0-indexed", "arr[0]=2 was completely skipped", "Loop started at index 1 instead of 0"],
        keywords: ["0-indexed", "0-based", "zero", "index 0", "arr[0]", "skipped", "missed", "first element", "start at 0"],
        feedback: "C arrays are 0-indexed. Starting at i = 1 skipped arr[0] (value 2), computing 4 + 6 = 10 instead of 12. (+35 pts)",
        guidance: "C arrays are strictly 0-indexed: the first element resides at arr[0], not arr[1]. By starting the loop at i = 1, the first element (arr[0] = 2) was completely skipped, computing 4 + 6 = 10 instead of 12! Loops scanning an array must start at index 0.",
        vizStep: 0,
        vizLabel: "Step 1: Loop Skips arr[0]",
        score: 35
      },
      {
        turn: 2,
        title: "Buffer Bounds & Out-of-Bounds Hazard",
        question: "In that same loop, 'i <= size' was used. In C memory layout, what happens when i equals size? What security or stability hazard does this create?",
        chips: ["Out of bounds access at arr[size]", "Off-by-one buffer overflow", "Accesses unallocated stack memory"],
        keywords: ["overflow", "out of bounds", "unallocated", "arr[size]", "off-by-one", "hazard", "security", "crash", "garbage"],
        feedback: "An array of length N only has valid indices from 0 to N-1. Accessing arr[size] reads past the buffer, triggering an off-by-one memory hazard. (+35 pts)",
        guidance: "An array of size N has valid indices from 0 up to N - 1. The loop condition i <= size allows i to reach index size, which accesses memory one slot past the allocated array buffer (an off-by-one buffer overflow). The loop condition must strictly be i < size.",
        vizStep: 3,
        vizLabel: "Step 4: Out-of-Bounds arr[size]",
        score: 35
      },
      {
        turn: 3,
        title: "Parity Modulo & Negative Numbers",
        question: "Consider negative even numbers, e.g. {-4, -2, 6}. How does the C modulo operator '%' behave with negative operands, and does 'numbers[i] % 2 == 0' correctly identify them?",
        chips: ["-4 % 2 == 0 evaluates to true", "C99 preserves dividend sign", "Modulo 2 produces 0 for both positive and negative evens"],
        keywords: ["negative", "modulo", "abs", "c99", "remainder", "dividend", "sign", "-4 % 2", "0 for even"],
        feedback: "In C99, negative numbers have negative remainders, but even numbers yield remainder 0 regardless of sign! Checking == 0 is safe for both positive and negative evens. (+30 pts)",
        guidance: "In C99+, the % operator preserves the sign of the dividend: -4 % 2 == 0, and -3 % 2 == -1. Fortunately, checking numbers[i] % 2 == 0 correctly catches all even numbers because 0 has no sign! However, checking == 1 for odd numbers would fail for negative odds.",
        vizStep: 0,
        vizLabel: "Step 1: Parity Invariant",
        score: 30
      }
    ]
  },

  reverse_list: {
    turns: [
      {
        turn: 1,
        title: "Flaw Diagnosis & Array Copying",
        question: "In Lab 4, the buggy loop assigned 'reversed[i] = original[i]'. Why did this completely fail to reverse the array {1, 2, 3, 4, 5}?",
        chips: ["It copied elements in forward order", "reversed[i] must map to original[size - 1 - i]", "Identical copy instead of inverted order"],
        keywords: ["forward", "duplicate", "same order", "identical", "copy", "did not invert", "size - 1 - i"],
        feedback: "Assigning reversed[i] = original[i] performs an identity copy. Reversal requires pairing index i with (size - 1 - i). (+35 pts)",
        guidance: "The starter loop ran reversed[i] = original[i], which simply copies elements into the exact same positions rather than inverting their order. To reverse, the element at index i must map to (size - 1 - i).",
        vizStep: 1,
        vizLabel: "Step 2: Forward Copy Flaw",
        score: 35
      },
      {
        turn: 2,
        title: "Index Mapping & Buffer Safety",
        question: "When reversing, if a programmer writes 'reversed[i] = original[size - i]', what happens on the very first iteration (i = 0)? What memory violation occurs?",
        chips: ["Accesses original[size] (out of bounds)", "Off-by-one buffer over-read", "Must subtract 1: size - 1 - i"],
        keywords: ["size - 1", "out of bounds", "overflow", "segmentation", "arr[size]", "first iteration", "off-by-one", "over-read"],
        feedback: "At i = 0, original[size - i] evaluates to original[size], which is past the allocated buffer. The correct index is size - 1 - i. (+35 pts)",
        guidance: "Attempting to reverse using original[size - i] with i = 0 attempts to read original[size]. Since valid indices are 0 to size - 1, original[size] is an out-of-bounds buffer over-read that reads undefined memory. You must offset by 1: size - 1 - i.",
        vizStep: 0,
        vizLabel: "Step 1: Index Boundary Mapping",
        score: 35
      },
      {
        turn: 3,
        title: "Architectural Space Trade-offs",
        question: "Can we reverse an array in-place without allocating a second 'reversed' array? What are the time and auxiliary space complexities of an in-place two-pointer swap?",
        chips: ["In-place uses O(1) auxiliary space", "Two pointers: swap(arr[left], arr[right])", "O(N) time with N/2 swaps"],
        keywords: ["in-place", "two pointers", "swap", "o(1) space", "left and right", "n/2", "auxiliary", "constant space"],
        feedback: "An in-place two-pointer swap operates in O(N) time with strictly O(1) auxiliary space, eliminating the memory overhead of a second array. (+30 pts)",
        guidance: "Allocating a separate reversed array requires O(N) additional auxiliary memory. An architectural improvement is an in-place two-pointer swap (left and right), which uses O(1) auxiliary space and half as many loop iterations (N/2 swaps).",
        vizStep: 1,
        vizLabel: "Step 2: Two-Pointer Swap",
        score: 30
      }
    ]
  },

  sum_digits: {
    turns: [
      {
        turn: 1,
        title: "Flaw Diagnosis & While Guard",
        question: "In Lab 5, the while loop condition was 'while (n > 0)'. Why did calling sum_digits(-456) instantly return 0 without summing the digits 4 + 5 + 6 = 15?",
        chips: ["-456 > 0 evaluates to false immediately", "Loop body never executes for negative inputs", "Must use abs(n) or n != 0"],
        keywords: ["false", "immediate", "negative", "never runs", "skips", "abs", "-456 > 0", "never executes"],
        feedback: "For negative numbers, n > 0 is immediately false, so the loop never executes. Taking abs(n) or checking while (n != 0) is required. (+35 pts)",
        guidance: "The starter loop condition was while (n > 0). If a negative number like -456 is passed, -456 > 0 is immediately FALSE, so the loop never executes and returns 0! The code must handle the sign first, such as n = abs(n) or checking while (n != 0).",
        vizStep: 1,
        vizLabel: "Step 2: Negative Guard Skips Loop",
        score: 35
      },
      {
        turn: 2,
        title: "Integer Limits & Overflow Boundary",
        question: "Consider passing INT_MIN (-2147483648) in C. What happens if you execute 'n = abs(n)' on a 32-bit signed two's complement integer? What hardware hazard occurs?",
        chips: ["abs(INT_MIN) causes integer overflow", "+2147483648 exceeds INT_MAX", "Undefined behavior in signed 32-bit arithmetic"],
        keywords: ["int_min", "int_max", "overflow", "signed", "two's complement", "undefined behavior", "2147483648", "cannot represent"],
        feedback: "In two's complement, INT_MIN has no positive counterpart within 32-bit signed integers (INT_MAX is 2147483647). abs(INT_MIN) triggers undefined integer overflow! (+35 pts)",
        guidance: "In two's complement 32-bit signed integers, INT_MIN is -2,147,483,648 while INT_MAX is +2,147,483,647. Calling abs(INT_MIN) causes integer overflow because positive 2,147,483,648 cannot be represented in a 32-bit signed int! You must cast to long or unsigned before taking the absolute value.",
        vizStep: 0,
        vizLabel: "Step 1: Signed Integer Limits",
        score: 35
      },
      {
        turn: 3,
        title: "Logarithmic Complexity Analysis",
        question: "Each loop iteration performs 'n /= 10'. In terms of the input value N, what is the asymptotic time complexity of sum_digits(N)? Why is it logarithmic?",
        chips: ["O(log10 N) time complexity", "Number of digits equals floor(log10 N) + 1", "Dividing by 10 each step shrinks value exponentially"],
        keywords: ["log", "log10", "divided by 10", "number of digits", "logarithmic", "o(log n)", "shrink"],
        feedback: "Dividing by 10 on each step means the loop executes proportional to the number of decimal digits: floor(log10 N) + 1. The complexity is strictly O(log10 N). (+30 pts)",
        guidance: "Each iteration divides n by 10 (n /= 10). The number of times you can divide a number N by 10 until it reaches 0 is proportional to its number of decimal digits, which is floor(log10(N)) + 1. Hence, the algorithm runs in O(log10 N) time.",
        vizStep: 1,
        vizLabel: "Step 2: Logarithmic Shrinking",
        score: 30
      }
    ]
  },

  binary_search: {
    turns: [
      {
        turn: 1,
        title: "Flaw Diagnosis & Early Termination",
        question: "In Lab 6, the search loop was written as 'while (left < right)'. Why does this fail to find the target when searching for 7 in {1, 3, 5, 7}?",
        chips: ["Fails when target is at index where left == right", "Loop terminates before checking arr[left]", "Correct loop condition is left <= right"],
        keywords: ["left == right", "exits early", "3 < 3", "false", "single element", "left <= right", "terminates before", "misses last"],
        feedback: "Using left < right causes early exit when left == right, missing the target at the final remaining index. The loop condition must be left <= right. (+35 pts)",
        guidance: "The starter loop condition while (left < right) exits whenever left == right. If the target element is located at that final index (or if the array only has 1 element), the loop terminates before checking arr[left], returning a false -1! The correct invariant is while (left <= right).",
        vizStep: 4,
        vizLabel: "Step 5: left == right Exits Early",
        score: 35
      },
      {
        turn: 2,
        title: "Arithmetic Overflow in Midpoint Formula",
        question: "The starter code calculated 'mid = (left + right) / 2'. Why did this famous line of code create a critical bug in standard libraries for over a decade? What is the safe formula?",
        chips: ["left + right can overflow INT_MAX", "Wraps to negative number -> segfault", "Safe formula: left + (right - left) / 2"],
        keywords: ["overflow", "int_max", "left + (right - left)", "exceeds", "wrap around", "negative mid", "safe formula"],
        feedback: "If (left + right) exceeds INT_MAX, it overflows into a negative integer, causing out-of-bounds array access. The safe formula is left + (right - left) / 2. (+35 pts)",
        guidance: "Computing mid = (left + right) / 2 can cause integer overflow if left + right exceeds INT_MAX (2,147,483,648), wrapping around to a negative number and causing an out-of-bounds segfault! The overflow-safe formula is mid = left + (right - left) / 2.",
        vizStep: 1,
        vizLabel: "Step 2: Midpoint Formula",
        score: 35
      },
      {
        turn: 3,
        title: "Preconditions & Logarithmic Search Space",
        question: "What essential precondition must hold for binary search to function correctly? Why cannot binary search be applied to an unsorted contiguous array?",
        chips: ["Array must be sorted in monotonic order", "Halving search space relies on order invariant", "Unsorted arrays require linear O(N) scan"],
        keywords: ["sorted", "halved", "divide and conquer", "log", "o(log n)", "monotonic", "unsorted", "order"],
        feedback: "Binary search strictly requires a sorted sequence so that comparisons determine which half can be safely eliminated. On unsorted data, no half can be eliminated without inspection. (+30 pts)",
        guidance: "Binary search requires the precondition that the array is sorted. Each comparison halves the remaining search interval (from N, to N/2, N/4, ..., down to 1), yielding an O(log N) runtime. On an unsorted array, halving is invalid because you cannot know which half holds the target.",
        vizStep: 1,
        vizLabel: "Step 2: Monotonic Search Space",
        score: 30
      }
    ]
  }
};

let socraticState = {
  turn: 1,
  history: [],
  scores: { turn1: 0, turn2: 0, turn3: 0 }
};

// Socratic Answer Semantic Evaluator
function evaluateSocraticAnswer(answer, turnData) {
  const t = (answer || '').trim().toLowerCase();

  // 1. Detect admission of confusion, asking for help, or not understanding
  const confusionPatterns = [
    /(didnt|didn'?t|dont|don'?t|do\s+not|did\s+not)\s+(under\w*|get|know|grasp)/i,
    /\b(idk|i\s+dont\s+know|no\s+idea|no\s+clue|not\s+sure|unsure)\b/i,
    /\b(confused|confusing|lost|puzzled)\b/i,
    /\b(explain|help\s+me|tell\s+me|what\s+does\s+this\s+mean|what\s+is\s+this)\b/i,
    /\b(why\s+does\s+this|how\s+does\s+this)\b/i
  ];
  const isConfused = confusionPatterns.some(p => p.test(t));
  if (isConfused) {
    return {
      tier: 'confused',
      score: 8,
      theme: 'amber',
      badge: 'Socratic Guidance Provided (+8 pts)',
      feedback: 'Honesty is the foundation of genuine mastery. ' + (turnData.guidance || turnData.feedback),
      vizStep: turnData.vizStep !== undefined ? turnData.vizStep : 0,
      vizLabel: turnData.vizLabel || 'Flaw Step'
    };
  }

  // 2. Keyword matching against conceptual domain keywords
  let matchCount = 0;
  const matchedWords = [];
  for (const kw of (turnData.keywords || [])) {
    if (t.includes(kw.toLowerCase())) {
      matchCount++;
      matchedWords.push(kw);
    }
  }

  if (matchCount >= 2) {
    return {
      tier: 'exemplary',
      score: turnData.score || 35,
      theme: 'emerald',
      badge: 'Oral Defense Validated (+' + (turnData.score || 35) + ' pts)',
      feedback: 'Exemplary diagnosis! ' + (turnData.feedback || ''),
      vizStep: turnData.vizStep !== undefined ? turnData.vizStep : 0,
      vizLabel: turnData.vizLabel || 'Step Visualized'
    };
  } else if (matchCount === 1) {
    const partialScore = Math.round((turnData.score || 35) * 0.6);
    return {
      tier: 'partial',
      score: partialScore,
      theme: 'cyan',
      badge: 'Partial Defense (+' + partialScore + ' pts)',
      feedback: 'Solid reasoning regarding "' + matchedWords[0] + '"! However, to achieve full defense mastery, consider the complete boundary condition: ' + (turnData.chips[0] || 'the domain invariant') + '. ' + (turnData.guidance ? turnData.guidance.slice(0, 160) + '...' : ''),
      vizStep: turnData.vizStep !== undefined ? turnData.vizStep : 0,
      vizLabel: turnData.vizLabel || 'Boundary Step'
    };
  } else {
    return {
      tier: 'gap',
      score: 10,
      theme: 'rose',
      badge: 'Conceptual Gap Detected (+10 pts)',
      feedback: 'Dr. Socrates observes a conceptual gap. Your explanation does not address the required invariant. ' + (turnData.guidance || 'Review the Memory Frame Visualizer to trace variable behavior.'),
      vizStep: turnData.vizStep !== undefined ? turnData.vizStep : 0,
      vizLabel: turnData.vizLabel || 'Flaw Step'
    };
  }
}

function openReflectionModal() {
  const modal = document.getElementById('reflectionModal');
  if (!modal) return;
  modal.classList.remove('hidden');

  // Reset Socratic state
  socraticState.turn = 1;
  socraticState.history = [];
  socraticState.scores = { turn1: 0, turn2: 0, turn3: 0 };

  const inputSec = document.getElementById('socraticInputSection');
  const dossierSec = document.getElementById('socraticDossierSection');
  if (inputSec) inputSec.classList.remove('hidden');
  if (dossierSec) dossierSec.classList.add('hidden');

  const alert = document.getElementById('socraticFeedbackAlert');
  if (alert) alert.classList.add('hidden');

  const input = document.getElementById('socraticInput');
  if (input) input.value = '';

  renderSocraticTurnView();
  if (window.lucide) lucide.createIcons();
}

function resumeSocraticDefense() {
  const modal = document.getElementById('reflectionModal');
  if (!modal) return;
  modal.classList.remove('hidden');

  const inputSec = document.getElementById('socraticInputSection');
  const dossierSec = document.getElementById('socraticDossierSection');
  if (socraticState.turn <= 3 && socraticState.history.length < 3) {
    if (inputSec) inputSec.classList.remove('hidden');
    if (dossierSec) dossierSec.classList.add('hidden');
    renderSocraticTurnView();
    const input = document.getElementById('socraticInput');
    if (input) input.focus();
  } else {
    renderDefenseDossier();
  }

  if (window.lucide) lucide.createIcons();
}

function closeReflectionModal() {
  const modal = document.getElementById('reflectionModal');
  if (modal) modal.classList.add('hidden');
  dismissReturnToSocraticPill();
}

function renderSocraticTurnView() {
  const bank = SOCRATIC_DEFENSE_BANK[currentChallengeKey] || SOCRATIC_DEFENSE_BANK.find_max;
  const currentTurnData = bank.turns[socraticState.turn - 1];

  // 1. Update Stepper Badges
  const t1 = document.getElementById('socraticTurn1Badge');
  const t2 = document.getElementById('socraticTurn2Badge');
  const t3 = document.getElementById('socraticTurn3Badge');
  const l1 = document.getElementById('socraticLine1');
  const l2 = document.getElementById('socraticLine2');

  if (t1) t1.className = socraticState.turn === 1 ? "flex items-center gap-1.5 text-cyan-400 font-bold" : (socraticState.turn > 1 ? "flex items-center gap-1.5 text-emerald-400 font-semibold" : "flex items-center gap-1.5 text-slate-500 font-medium");
  if (t2) t2.className = socraticState.turn === 2 ? "flex items-center gap-1.5 text-cyan-400 font-bold" : (socraticState.turn > 2 ? "flex items-center gap-1.5 text-emerald-400 font-semibold" : "flex items-center gap-1.5 text-slate-500 font-medium");
  if (t3) t3.className = socraticState.turn === 3 ? "flex items-center gap-1.5 text-cyan-400 font-bold" : "flex items-center gap-1.5 text-slate-500 font-medium";

  if (l1) l1.className = socraticState.turn > 1 ? "h-0.5 flex-1 mx-3 bg-emerald-500/60" : "h-0.5 flex-1 mx-3 bg-[#2a2d34]";
  if (l2) l2.className = socraticState.turn > 2 ? "h-0.5 flex-1 mx-3 bg-emerald-500/60" : "h-0.5 flex-1 mx-3 bg-[#2a2d34]";

  // 2. Render Chat Thread
  const chatThread = document.getElementById('socraticChatThread');
  if (chatThread) {
    let html = '';

    // History bubbles
    socraticState.history.forEach(h => {
      // Examiner Question Bubble
      html += `
        <div class="flex items-start gap-3">
          <div class="w-8 h-8 rounded-lg bg-[#1a382a] text-emerald-400 flex items-center justify-center shrink-0 font-bold border border-emerald-500/30">
            <i data-lucide="graduation-cap" class="w-4 h-4"></i>
          </div>
          <div class="p-3.5 rounded-2xl bg-[#1a1d23] border border-[#2d3038] text-slate-200 max-w-[88%] space-y-1">
            <span class="text-[11px] font-bold text-emerald-400 block">Dr. Socrates (Turn ${h.turn})</span>
            <p class="leading-relaxed">${h.question}</p>
          </div>
        </div>
      `;

      // Student Answer Bubble
      html += `
        <div class="flex items-start justify-end gap-3">
          <div class="p-3.5 rounded-2xl bg-[#1e293b] border border-blue-500/40 text-blue-100 max-w-[88%] space-y-1 text-right">
            <span class="text-[11px] font-bold text-blue-300 block">Your Defense</span>
            <p class="leading-relaxed text-left">${h.answer}</p>
          </div>
          <div class="w-8 h-8 rounded-lg bg-blue-600/30 text-blue-300 flex items-center justify-center shrink-0 font-bold border border-blue-500/40">
            <i data-lucide="user" class="w-4 h-4"></i>
          </div>
        </div>
      `;

      // Dynamic Examiner Feedback Banner
      let bannerBorder = "border-emerald-500/40 bg-emerald-950/40 text-emerald-200";
      let icon = "check-circle-2";
      let iconColor = "text-emerald-400";

      if (h.tier === 'confused') {
        bannerBorder = "border-amber-500/40 bg-amber-950/40 text-amber-200";
        icon = "lightbulb";
        iconColor = "text-amber-400";
      } else if (h.tier === 'gap') {
        bannerBorder = "border-rose-500/40 bg-rose-950/40 text-rose-200";
        icon = "alert-triangle";
        iconColor = "text-rose-400";
      } else if (h.tier === 'partial') {
        bannerBorder = "border-cyan-500/40 bg-cyan-950/40 text-cyan-200";
        icon = "alert-circle";
        iconColor = "text-cyan-400";
      }

      // Bridge Button to Visualizer
      let bridgeBtnHtml = '';
      if (h.tier === 'confused' || h.tier === 'gap' || h.tier === 'partial') {
        const stepNum = (h.vizStep !== undefined ? h.vizStep : 0);
        const labelText = h.vizLabel || ("Step " + (stepNum + 1) + " Flaw");
        bridgeBtnHtml = `
          <div class="pt-2 pl-5">
            <button onclick="jumpToVisualizerStep(${stepNum}, true)" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-md shadow-blue-950/40 transition hover:scale-[1.02] cursor-pointer">
              <i data-lucide="eye" class="w-3.5 h-3.5"></i>
              <span>Show in Memory Visualizer (${labelText})</span>
              <i data-lucide="arrow-right" class="w-3 h-3"></i>
            </button>
          </div>
        `;
      }

      html += `
        <div class="p-3 rounded-xl border ${bannerBorder} text-xs space-y-1.5">
          <div class="flex items-center justify-between font-bold">
            <div class="flex items-center gap-1.5">
              <i data-lucide="${icon}" class="w-4 h-4 ${iconColor} shrink-0"></i>
              <span class="${iconColor}">${h.badge || 'Feedback'}</span>
            </div>
            <span class="font-mono text-[11px] opacity-80">${h.score} / ${h.maxScore} pts</span>
          </div>
          <p class="leading-relaxed opacity-95 pl-5">${h.feedback}</p>
          ${bridgeBtnHtml}
        </div>
      `;
    });

    // Current Question Bubble
    if (currentTurnData) {
      html += `
        <div class="flex items-start gap-3 animate-in fade-in duration-200">
          <div class="w-8 h-8 rounded-lg bg-[#1a382a] text-emerald-400 flex items-center justify-center shrink-0 font-bold border border-emerald-500/30">
            <i data-lucide="graduation-cap" class="w-4 h-4"></i>
          </div>
          <div class="p-3.5 rounded-2xl bg-[#1a1d23] border border-[#2d3038] text-slate-200 max-w-[88%] space-y-1">
            <div class="flex items-center justify-between">
              <span class="text-[11px] font-bold text-emerald-400">Dr. Socrates (Turn ${socraticState.turn} of 3)</span>
              <span class="text-[10px] uppercase tracking-wider font-extrabold text-slate-400 bg-[#25282f] px-2 py-0.5 rounded">${currentTurnData.title}</span>
            </div>
            <p class="leading-relaxed text-sm text-slate-100 font-medium">${currentTurnData.question}</p>
          </div>
        </div>
      `;
    }

    chatThread.innerHTML = html;
    chatThread.scrollTop = chatThread.scrollHeight;
  }

  // 3. Render Quick Chips
  const promptChips = document.getElementById('socraticPromptChips');
  if (promptChips && currentTurnData) {
    promptChips.innerHTML = currentTurnData.chips.map(chip => `
      <button onclick="insertSocraticChip('${chip.replace(/'/g, "\\'")}')" class="px-2.5 py-1 rounded-lg bg-[#252830] hover:bg-[#323640] text-slate-300 text-[11px] border border-[#3c404c] transition flex items-center gap-1 cursor-pointer">
        <i data-lucide="plus" class="w-3 h-3 text-cyan-400"></i>
        <span>${chip}</span>
      </button>
    `).join('');
  }

  // 4. Update Submit Button Label
  const submitLabel = document.getElementById('socraticSubmitLabel');
  if (submitLabel) {
    submitLabel.innerText = socraticState.turn === 3 ? "Submit Final Defense" : "Submit Defense (Turn " + socraticState.turn + ")";
  }

  if (window.lucide) lucide.createIcons();
}

function insertSocraticChip(text) {
  const input = document.getElementById('socraticInput');
  if (!input) return;
  if (!input.value.trim()) {
    input.value = text;
  } else {
    input.value += ", " + text;
  }
  input.focus();
}

function submitSocraticTurn() {
  const input = document.getElementById('socraticInput');
  const alert = document.getElementById('socraticFeedbackAlert');
  if (!input) return;

  const answer = input.value.trim();
  if (answer.length < 5) {
    if (alert) {
      alert.className = "p-2.5 rounded-lg border bg-amber-950/40 border-amber-500/50 text-amber-200 text-xs font-medium";
      alert.innerText = "Please provide a more complete defense explanation to demonstrate authentic mastery.";
      alert.classList.remove('hidden');
    }
    return;
  }

  if (alert) alert.classList.add('hidden');

  const bank = SOCRATIC_DEFENSE_BANK[currentChallengeKey] || SOCRATIC_DEFENSE_BANK.find_max;
  const currentTurnData = bank.turns[socraticState.turn - 1];

  // Authentically evaluate response
  const evalResult = evaluateSocraticAnswer(answer, currentTurnData);

  // Record score & history
  socraticState.scores['turn' + socraticState.turn] = evalResult.score;
  socraticState.history.push({
    turn: socraticState.turn,
    question: currentTurnData.question,
    answer: answer,
    feedback: evalResult.feedback,
    tier: evalResult.tier,
    score: evalResult.score,
    maxScore: currentTurnData.score,
    badge: evalResult.badge,
    theme: evalResult.theme,
    vizStep: evalResult.vizStep,
    vizLabel: evalResult.vizLabel
  });

  input.value = '';

  if (socraticState.turn < 3) {
    socraticState.turn++;
    renderSocraticTurnView();
  } else {
    // Defense Completed! Reveal Dossier
    renderDefenseDossier();
  }
}

function renderDefenseDossier() {
  const inputSec = document.getElementById('socraticInputSection');
  const dossierSec = document.getElementById('socraticDossierSection');
  if (inputSec) inputSec.classList.add('hidden');
  if (!dossierSec) return;

  dossierSec.classList.remove('hidden');

  const s1 = socraticState.scores.turn1 || 0;
  const s2 = socraticState.scores.turn2 || 0;
  const s3 = socraticState.scores.turn3 || 0;
  const totalScore = s1 + s2 + s3;

  const passed = totalScore >= 70;

  if (passed) {
    dossierSec.innerHTML = `
      <div class="py-4 space-y-4">
        <div class="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center shadow-xl shadow-emerald-950/60 animate-bounce">
          <i data-lucide="award" class="w-8 h-8"></i>
        </div>

        <div class="space-y-1">
          <span class="px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
            Oral Defense Passed with Distinction (${totalScore} / 100)
          </span>
          <h3 class="text-xl sm:text-2xl font-black text-white">Concept Mastered Verified</h3>
          <p class="text-xs sm:text-sm text-slate-300 max-w-md mx-auto">
            Dr. Socrates has authenticated your conceptual, memory, and algorithmic reasoning for <strong>${currentChallenge.title}</strong>.
          </p>
        </div>

        <!-- Rubric Score Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left max-w-lg mx-auto pt-2">
          <div class="p-3 rounded-xl bg-[#191c21] border border-emerald-500/30 space-y-1">
            <span class="text-[10px] uppercase font-bold text-slate-400">1. Flaw Diagnosis</span>
            <div class="text-lg font-black font-mono text-emerald-400">${s1} / 35</div>
            <span class="text-[11px] text-slate-300">Root cause analyzed</span>
          </div>
          <div class="p-3 rounded-xl bg-[#191c21] border border-emerald-500/30 space-y-1">
            <span class="text-[10px] uppercase font-bold text-slate-400">2. Memory Safety</span>
            <div class="text-lg font-black font-mono text-emerald-400">${s2} / 35</div>
            <span class="text-[11px] text-slate-300">Bounds & hazards guarded</span>
          </div>
          <div class="p-3 rounded-xl bg-[#191c21] border border-emerald-500/30 space-y-1">
            <span class="text-[10px] uppercase font-bold text-slate-400">3. Trade-offs</span>
            <div class="text-lg font-black font-mono text-emerald-400">${s3} / 30</div>
            <span class="text-[11px] text-slate-300">Asymptotics verified</span>
          </div>
        </div>

        <div class="pt-3 flex items-center justify-center gap-3">
          <button onclick="claimMasteryAndClose()" class="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-black font-extrabold text-sm shadow-xl shadow-emerald-950/60 transition flex items-center gap-2 cursor-pointer">
            <i data-lucide="check-circle" class="w-4 h-4"></i>
            <span>Claim Mastery & Close</span>
          </button>
        </div>
      </div>
    `;

    // Advance mastery state
    advanceMastery('mastered');
  } else {
    // Review Needed
    dossierSec.innerHTML = `
      <div class="py-4 space-y-4">
        <div class="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-tr from-amber-600 to-rose-600 text-white flex items-center justify-center shadow-xl shadow-amber-950/60">
          <i data-lucide="book-open" class="w-8 h-8"></i>
        </div>

        <div class="space-y-1">
          <span class="px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/40">
            Defense Incomplete — Review Needed (${totalScore} / 100)
          </span>
          <h3 class="text-xl sm:text-2xl font-black text-white">Conceptual Review Required</h3>
          <p class="text-xs sm:text-sm text-slate-300 max-w-md mx-auto">
            Dr. Socrates detected conceptual gaps in your oral defense. In production environments, unverified boundary invariants cause critical crashes. Review the Socratic guidance notes in the dialogue above.
          </p>
        </div>

        <!-- Rubric Score Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left max-w-lg mx-auto pt-2">
          <div class="p-3 rounded-xl bg-[#191c21] border ${s1 >= 25 ? 'border-emerald-500/30' : 'border-amber-500/40'} space-y-1">
            <span class="text-[10px] uppercase font-bold text-slate-400">1. Flaw Diagnosis</span>
            <div class="text-lg font-black font-mono ${s1 >= 25 ? 'text-emerald-400' : 'text-amber-400'}">${s1} / 35</div>
            <span class="text-[11px] text-slate-300">${s1 >= 25 ? 'Passed' : 'Needs Review'}</span>
          </div>
          <div class="p-3 rounded-xl bg-[#191c21] border ${s2 >= 25 ? 'border-emerald-500/30' : 'border-amber-500/40'} space-y-1">
            <span class="text-[10px] uppercase font-bold text-slate-400">2. Memory Safety</span>
            <div class="text-lg font-black font-mono ${s2 >= 25 ? 'text-emerald-400' : 'text-amber-400'}">${s2} / 35</div>
            <span class="text-[11px] text-slate-300">${s2 >= 25 ? 'Passed' : 'Needs Review'}</span>
          </div>
          <div class="p-3 rounded-xl bg-[#191c21] border ${s3 >= 20 ? 'border-emerald-500/30' : 'border-amber-500/40'} space-y-1">
            <span class="text-[10px] uppercase font-bold text-slate-400">3. Trade-offs</span>
            <div class="text-lg font-black font-mono ${s3 >= 20 ? 'text-emerald-400' : 'text-amber-400'}">${s3} / 30</div>
            <span class="text-[11px] text-slate-300">${s3 >= 20 ? 'Passed' : 'Needs Review'}</span>
          </div>
        </div>

        <div class="pt-3 flex items-center justify-center gap-3">
          <button onclick="openReflectionModal()" class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-black font-extrabold text-sm shadow-xl shadow-amber-950/60 transition flex items-center gap-2 cursor-pointer">
            <i data-lucide="rotate-ccw" class="w-4 h-4"></i>
            <span>Retake Oral Defense</span>
          </button>
          <button onclick="jumpToVisualizerStep(0, true)" class="px-4 py-2.5 rounded-xl bg-[#20242c] hover:bg-[#282d37] text-slate-300 font-semibold text-sm border border-[#363a45] transition flex items-center gap-2 cursor-pointer">
            <i data-lucide="eye" class="w-4 h-4"></i>
            <span>Study Visualizer</span>
          </button>
        </div>
      </div>
    `;

    // Keep status at corrected
    advanceMastery('corrected');
  }

  if (window.lucide) lucide.createIcons();
}

function claimMasteryAndClose() {
  closeReflectionModal();
}

// --- DIRECT BRIDGE: SOCRATIC CHAT <-> MEMORY FRAME VISUALIZER ---
function jumpToVisualizerStep(stepIdx, isBuggy = true, scenarioIdx = 0) {
  // 1. Hide modal without losing Socratic dialogue state
  const modal = document.getElementById('reflectionModal');
  if (modal) modal.classList.add('hidden');

  // 2. Switch drawer tab to 'memory'
  switchDrawerTab('memory');

  // 3. Set visualizer state to the flaw step
  vizState.isBuggy = isBuggy;
  vizState.scenarioIdx = scenarioIdx;
  vizState.stepIdx = stepIdx;

  // 4. Update UI trace mode button
  toggleVizTraceMode(isBuggy);

  // 5. Ensure scenario select is synchronized
  const scenSelect = document.getElementById('vizScenarioSelect');
  if (scenSelect) scenSelect.value = scenarioIdx;

  // 6. Render the step
  renderVizStep();

  // 7. Scroll smoothly to the visualizer panel
  const vizPanel = document.getElementById('tabViewMemory');
  if (vizPanel) {
    vizPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  // 8. Highlight the active flaw cell with pulsing red animation
  highlightVisualizerFlaw(stepIdx);

  // 9. Show persistent floating return pill
  showReturnToSocraticPill();
}

function highlightVisualizerFlaw(stepIdx) {
  const challengeDef = VIZ_DATA[currentChallengeKey] || VIZ_DATA.find_max;
  const trace = challengeDef.generateTrace(vizState.scenarioIdx, vizState.isBuggy);
  const step = trace.steps[stepIdx] || trace.steps[0];
  const activeIdx = (step && step.activeIdx !== undefined && step.activeIdx >= 0) ? step.activeIdx : 0;

  const targetCell = document.getElementById('vizArrayCell_' + activeIdx);
  if (targetCell) {
    targetCell.classList.add('ring-4', 'ring-rose-500', 'shadow-2xl', 'shadow-rose-500/80', 'animate-pulse');
    setTimeout(() => {
      targetCell.classList.remove('ring-4', 'ring-rose-500', 'shadow-2xl', 'shadow-rose-500/80', 'animate-pulse');
    }, 3500);
  }

  const expBox = document.getElementById('vizExplanationBox');
  if (expBox) {
    const originalBorder = expBox.className;
    expBox.className = "p-3.5 rounded-xl bg-rose-950/40 border-2 border-rose-500/80 shadow-lg shadow-rose-950/60 space-y-1.5 transition-all";
    setTimeout(() => {
      expBox.className = originalBorder;
    }, 3500);
  }
}

function showReturnToSocraticPill() {
  let pill = document.getElementById('returnToSocraticPill');
  if (!pill) {
    pill = document.createElement('div');
    pill.id = 'returnToSocraticPill';
    document.body.appendChild(pill);
  }

  pill.className = "fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#14161a]/95 backdrop-blur-md border border-emerald-500/60 shadow-2xl shadow-black text-white text-xs sm:text-sm font-semibold animate-in slide-in-from-bottom-5";
  pill.innerHTML = `
    <div class="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/40 font-bold">
      <i data-lucide="graduation-cap" class="w-4 h-4"></i>
    </div>
    <div class="flex flex-col text-left">
      <span class="text-xs text-white font-bold leading-tight">Dr. Socrates: Flaw Inspected</span>
      <span class="text-[10px] text-slate-300 font-normal">Ready to resume your oral defense?</span>
    </div>
    <div class="flex items-center gap-1.5 pl-2">
      <button onclick="returnToSocraticDefense()" class="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-extrabold text-xs shadow-md transition flex items-center gap-1.5 cursor-pointer">
        <span>Resume Defense</span>
        <i data-lucide="arrow-up-right" class="w-3.5 h-3.5"></i>
      </button>
      <button onclick="dismissReturnToSocraticPill()" class="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-[#252830] transition cursor-pointer" title="Dismiss">
        <i data-lucide="x" class="w-3.5 h-3.5"></i>
      </button>
    </div>
  `;

  if (window.lucide) lucide.createIcons();
}

function dismissReturnToSocraticPill() {
  const pill = document.getElementById('returnToSocraticPill');
  if (pill) pill.remove();
}

function returnToSocraticDefense() {
  dismissReturnToSocraticPill();
  resumeSocraticDefense();
}


// --- SUBTLE 3D CARD TILT ON HOVER (MODERN SAAS AESTHETIC) ---
function init3DCardTilt() {
  if (typeof window === 'undefined') return;
  if (window.matchMedia('(hover: none)').matches) return;

  const cards = document.querySelectorAll('.tilt-card');
  cards.forEach((card) => {
    let bounds = null;

    card.addEventListener('mouseenter', () => {
      bounds = card.getBoundingClientRect();
      card.classList.remove('tilt-reset');
    });

    card.addEventListener('mousemove', (e) => {
      if (!bounds) bounds = card.getBoundingClientRect();
      const mouseX = e.clientX - bounds.left;
      const mouseY = e.clientY - bounds.top;
      const halfWidth = bounds.width / 2;
      const halfHeight = bounds.height / 2;

      // Subtle tilt: max +/- 3.5 degrees
      const rotateX = ((mouseY - halfHeight) / halfHeight) * -3.5;
      const rotateY = ((mouseX - halfWidth) / halfWidth) * 3.5;

      card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.01, 1.01, 1.01)`;
      card.style.boxShadow = `0 ${Math.abs(rotateX) * 2 + 12}px 32px rgba(0, 0, 0, 0.38), 0 0 20px rgba(101, 201, 148, 0.06)`;
    });

    card.addEventListener('mouseleave', () => {
      bounds = null;
      card.classList.add('tilt-reset');
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
      card.style.boxShadow = '';
    });
  });
}

// ===================================================================
// INTERACTIVE CONSECUTIVE ARRAY VISUALIZER (INDEPENDENT / ZERO-EXECUTION REQUIRED)
// Evaluates default incorrect (buggy) vs correct code instantly on load
// ===================================================================

const VIZ_DATA = {
  find_max: {
    fnName: "find_max(numbers, size)",
    scenarios: [
      { name: "Scenario 1: [-12, -45, -7, -23] (Negative Array — Flaw Exposed!)", data: [-12, -45, -7, -23] },
      { name: "Scenario 2: [-8, -3, -10] (Negative Array — Flaw Exposed!)", data: [-8, -3, -10] },
      { name: "Scenario 3: [-50, -5, -20] (Negative Array — Flaw Exposed!)", data: [-50, -5, -20] }
    ],
    generateTrace: function(scenarioIdx, isBuggy) {
      const arr = this.scenarios[scenarioIdx].data;
      const size = arr.length;
      const steps = [];

      if (isBuggy) {
        // --- BUGGY: max = 0 ---
        steps.push({
          codeLine: "int max = 0; // BUGGY STARTER CODE: Assumes inputs are positive",
          vars: [
            { label: "Maximum (max)", val: 0, role: "Unsafe assumption: 0", color: "rose", isBug: true },
            { label: "Loop Index (i)", val: 0, role: "Will start checking at 0", color: "cyan" },
            { label: "Array Size", val: size, role: "Total numbers: " + size, color: "blue" }
          ],
          activeIdx: 0,
          currentMaxIdx: -1,
          invariantBadge: "BUGGY INITIALIZATION",
          invariantType: "violated",
          explanation: "Initialization Bug: 'max' is initialized to 0. Since all numbers in this array are negative, 0 is greater than ALL of them!"
        });

        for (let i = 0; i < size; i++) {
          const val = arr[i];
          steps.push({
            codeLine: "if (numbers[" + i + "] > max) // (" + val + " > 0 -> FALSE)",
            vars: [
              { label: "Loop Index (i)", val: i, role: "Inspecting index " + i, color: "cyan" },
              { label: "Current Number", val: val, role: val + " is NOT > 0", color: "emerald" },
              { label: "Maximum (max)", val: 0, role: "Stuck at 0! Condition is FALSE", color: "rose", isBug: true },
              { label: "Array Size", val: size, role: "Total numbers: " + size, color: "blue" }
            ],
            activeIdx: i,
            currentMaxIdx: -1,
            invariantBadge: "FLAW: MAX NOT UPDATED",
            invariantType: "violated",
            explanation: "Checking index " + i + ": Is " + val + " > 0? No, condition is FALSE. Variable 'max' remains stuck at 0!"
          });
        }

        const expected = Math.max(...arr);
        steps.push({
          codeLine: "return max; // Returns 0 (Wrong! True maximum is " + expected + ")",
          vars: [
            { label: "Returned Value", val: 0, role: "Incorrect result! Expected " + expected, color: "rose", isBug: true },
            { label: "Array Size", val: size, role: "Finished traversal", color: "blue" }
          ],
          activeIdx: -1,
          currentMaxIdx: -1,
          invariantBadge: "TEST FAILED",
          invariantType: "violated",
          explanation: "CRITICAL FAILURE: The buggy starter code returned 0 because no negative number exceeded 0. The correct answer was " + expected + "!"
        });

      } else {
        // --- CORRECT: max = numbers[0] ---
        let currentMax = arr[0];
        let maxIdx = 0;

        steps.push({
          codeLine: "int max = numbers[0]; // CORRECT CODE: Anchored to first element (" + arr[0] + ")",
          vars: [
            { label: "Maximum (max)", val: arr[0], role: "Anchored to numbers[0]", color: "amber" },
            { label: "Loop Index (i)", val: 1, role: "Starts loop at index 1", color: "cyan" },
            { label: "Array Size", val: size, role: "Total numbers: " + size, color: "blue" }
          ],
          activeIdx: 0,
          currentMaxIdx: 0,
          invariantBadge: "SAFE INITIALIZATION",
          invariantType: "ok",
          explanation: "Safe Initialization: 'max' starts at numbers[0] (" + arr[0] + "). This guarantees max is an actual number from the array."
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
            codeLine: "if (numbers[" + i + "] > max) // (" + val + " > " + oldMax + " -> " + (isGreater ? "TRUE" : "FALSE") + ")",
            vars: [
              { label: "Loop Index (i)", val: i, role: "Inspecting index " + i, color: "cyan" },
              { label: "Current Number", val: val, role: "Element at index " + i, color: "emerald" },
              { label: "Maximum (max)", val: currentMax, role: isGreater ? ("Updated: " + oldMax + " -> " + currentMax) : ("Kept: " + currentMax), color: "amber" },
              { label: "Array Size", val: size, role: "Total numbers: " + size, color: "blue" }
            ],
            activeIdx: i,
            currentMaxIdx: maxIdx,
            invariantBadge: isGreater ? "NEW MAX FOUND" : "INVARIANT HELD",
            invariantType: isGreater ? "info" : "ok",
            explanation: "Checking index " + i + ": Comparing " + val + " against current max (" + oldMax + "). " +
              (isGreater ? "Since " + val + " > " + oldMax + ", 'max' is updated to " + val + "!" : val + " is not greater than " + oldMax + ", so max stays " + oldMax + ".")
          });
        }

        steps.push({
          codeLine: "return max; // Returns " + currentMax + " (Correct!)",
          vars: [
            { label: "Returned Value", val: currentMax, role: "Successfully found true maximum", color: "emerald" },
            { label: "Array Size", val: size, role: "Finished traversal", color: "blue" }
          ],
          activeIdx: -1,
          currentMaxIdx: maxIdx,
          invariantBadge: "PASSED (CORRECT)",
          invariantType: "ok",
          explanation: "SUCCESS: The loop examined all elements and successfully returned the true maximum: " + currentMax + "."
        });
      }

      return { arr, steps };
    }
  },

  count_vowels: {
    fnName: "count_vowels(text)",
    scenarios: [
      { name: "Scenario 1: 'Apple' (Uppercase 'A' skipped by bug)", data: "Apple" },
      { name: "Scenario 2: 'PROGRAMMING' (Uppercase 'O','A','I' skipped)", data: "PROGRAMMING" },
      { name: "Scenario 3: 'AI_LAB' (All uppercase vowels skipped)", data: "AI_LAB" }
    ],
    generateTrace: function(scenarioIdx, isBuggy) {
      const text = this.scenarios[scenarioIdx].data;
      const chars = text.split('');
      const steps = [];

      if (isBuggy) {
        let count = 0;
        steps.push({
          codeLine: "int count = 0; // BUGGY STARTER CODE: Only tests lowercase a,e,i,o,u",
          vars: [
            { label: "Vowel Count", val: 0, role: "Counter initialized", color: "rose", isBug: true },
            { label: "Letter Index (i)", val: 0, role: "Starting at letter 0", color: "cyan" }
          ],
          activeIdx: 0,
          invariantBadge: "CASE FLAW PRESENT",
          invariantType: "violated",
          explanation: "Starter Bug: The code checks 'ch == 'a' || ch == 'e'...'. Because ASCII 'A' (65) != 'a' (97), uppercase letters will be skipped!"
        });

        for (let i = 0; i < chars.length; i++) {
          const ch = chars[i];
          const isLowerVowel = ['a','e','i','o','u'].includes(ch);
          const isUpperVowel = ['A','E','I','O','U'].includes(ch);
          if (isLowerVowel) count++;

          steps.push({
            codeLine: "if (text[" + i + "] == 'a' || ... ) // Letter: '" + ch + "' (ASCII " + ch.charCodeAt(0) + ")",
            vars: [
              { label: "Letter Index (i)", val: i, role: "Testing letter index " + i, color: "cyan" },
              { label: "Letter", val: "'" + ch + "'", role: isUpperVowel ? "Uppercase vowel SKIPPED!" : (isLowerVowel ? "Lowercase vowel found" : "Consonant"), color: isUpperVowel ? "rose" : "emerald", isBug: isUpperVowel },
              { label: "Vowel Count", val: count, role: isUpperVowel ? "MISSED (Count not increased)" : ("Count is " + count), color: isUpperVowel ? "rose" : "amber", isBug: isUpperVowel }
            ],
            activeIdx: i,
            invariantBadge: isUpperVowel ? "UPPERCASE VOWEL MISSED" : (isLowerVowel ? "VOWEL FOUND" : "CONSONANT"),
            invariantType: isUpperVowel ? "violated" : (isLowerVowel ? "info" : "ok"),
            explanation: isUpperVowel
              ? "CASE BUG: '" + ch + "' is an uppercase vowel! The code only compared against lowercase 'a,e,i,o,u', so this vowel was ignored!"
              : (isLowerVowel ? "Detected lowercase vowel '" + ch + "'. Count increased to " + count + "." : "'" + ch + "' is not a vowel.")
          });
        }

        const trueVowels = chars.filter(c => ['a','e','i','o','u'].includes(c.toLowerCase())).length;
        steps.push({
          codeLine: "return count; // Returns " + count + " (Wrong! Expected: " + trueVowels + ")",
          vars: [
            { label: "Returned Count", val: count, role: "Wrong! Missed uppercase vowels", color: "rose", isBug: true }
          ],
          activeIdx: -1,
          invariantBadge: "TEST FAILED",
          invariantType: "violated",
          explanation: "FAILED: Returned " + count + " instead of " + trueVowels + ". Fix by calling tolower() from <ctype.h>."
        });

      } else {
        let count = 0;
        steps.push({
          codeLine: "int count = 0; // CORRECT CODE: Uses tolower() for case insensitivity",
          vars: [
            { label: "Vowel Count", val: 0, role: "Counter initialized", color: "amber" },
            { label: "Letter Index (i)", val: 0, role: "Starting at letter 0", color: "cyan" }
          ],
          activeIdx: 0,
          invariantBadge: "INVARIANT SAFE",
          invariantType: "ok",
          explanation: "Correct Code: Uses tolower() so uppercase and lowercase vowels are both recognized."
        });

        for (let i = 0; i < chars.length; i++) {
          const ch = chars[i];
          const isVowel = ['a','e','i','o','u'].includes(ch.toLowerCase());
          const oldCount = count;
          if (isVowel) count++;

          steps.push({
            codeLine: "if (is_vowel(tolower(text[" + i + "]))) // '" + ch + "' -> '" + ch.toLowerCase() + "'",
            vars: [
              { label: "Letter Index (i)", val: i, role: "Testing letter index " + i, color: "cyan" },
              { label: "Letter", val: "'" + ch + "'", role: isVowel ? "Vowel recognized!" : "Consonant", color: "emerald" },
              { label: "Vowel Count", val: count, role: isVowel ? ("Increased: " + oldCount + " -> " + count) : ("Count is " + count), color: "amber" }
            ],
            activeIdx: i,
            invariantBadge: isVowel ? "VOWEL RECOGNIZED" : "CONSONANT",
            invariantType: isVowel ? "info" : "ok",
            explanation: isVowel
              ? "Recognized vowel '" + ch + "'! Count increased to " + count + "."
              : "'" + ch + "' is not a vowel."
          });
        }

        steps.push({
          codeLine: "return count; // Returns " + count + " (Correct!)",
          vars: [
            { label: "Returned Count", val: count, role: "All vowels correctly counted", color: "emerald" }
          ],
          activeIdx: -1,
          invariantBadge: "PASSED (CORRECT)",
          invariantType: "ok",
          explanation: "SUCCESS: Accurately recognized and counted all " + count + " vowels."
        });
      }

      return { arr: chars.map(c => "'" + c + "'"), steps };
    }
  },

  even_sum: {
    fnName: "sum_even_numbers(arr, size)",
    scenarios: [
      { name: "Scenario 1: [2, 4, 6] (Bug skips arr[0]=2, returns 10 instead of 12)", data: [2, 4, 6] },
      { name: "Scenario 2: [10, 20, 30] (Bug skips arr[0]=10, returns 50 instead of 60)", data: [10, 20, 30] },
      { name: "Scenario 3: [8, 2, 4] (Bug skips arr[0]=8, returns 6 instead of 14)", data: [8, 2, 4] }
    ],
    generateTrace: function(scenarioIdx, isBuggy) {
      const arr = this.scenarios[scenarioIdx].data;
      const size = arr.length;
      const steps = [];

      if (isBuggy) {
        let sum = 0;
        steps.push({
          codeLine: "for (int i = 1; i <= size; i++) // BUGGY STARTER: Starts at i=1, skipping arr[0]!",
          vars: [
            { label: "Even Sum", val: 0, role: "Starting sum", color: "rose", isBug: true },
            { label: "Loop Index (i)", val: 1, role: "SKIPPED INDEX 0!", color: "rose", isBug: true },
            { label: "Skipped Element", val: arr[0], role: "arr[0] (" + arr[0] + ") was NEVER visited!", color: "rose", isBug: true }
          ],
          activeIdx: 1,
          invariantBadge: "arr[0] SKIPPED",
          invariantType: "violated",
          explanation: "1-Based Indexing Bug: C arrays start at index 0! Because the code wrote 'int i = 1', the first number arr[0] (" + arr[0] + ") is never visited!"
        });

        for (let i = 1; i < size; i++) {
          const val = arr[i];
          sum += val;
          steps.push({
            codeLine: "sum += arr[" + i + "]; // Adding arr[" + i + "] = " + val,
            vars: [
              { label: "Loop Index (i)", val: i, role: "Reading index " + i, color: "cyan" },
              { label: "Current Item", val: val, role: "Element " + val, color: "emerald" },
              { label: "Even Sum", val: sum, role: "Sum is " + sum + " (Missing arr[0] = " + arr[0] + ")", color: "rose", isBug: true }
            ],
            activeIdx: i,
            invariantBadge: "MISSING FIRST NUMBER",
            invariantType: "violated",
            explanation: "Added " + val + " to sum. Notice that arr[0] (" + arr[0] + ") was skipped and is missing from this sum!"
          });
        }

        const trueSum = arr.reduce((a, b) => a + b, 0);
        steps.push({
          codeLine: "return sum; // Returns " + sum + " (Wrong! Expected: " + trueSum + ")",
          vars: [
            { label: "Returned Sum", val: sum, role: "Wrong! Missed arr[0] = " + arr[0], color: "rose", isBug: true }
          ],
          activeIdx: -1,
          invariantBadge: "TEST FAILED",
          invariantType: "violated",
          explanation: "FAILED: Returned " + sum + " instead of " + trueSum + " because arr[0] (" + arr[0] + ") was omitted. Change loop to start at i = 0."
        });

      } else {
        let sum = 0;
        steps.push({
          codeLine: "for (int i = 0; i < size; i++) // CORRECT CODE: Traverses 0 to size - 1",
          vars: [
            { label: "Even Sum", val: 0, role: "Starting sum", color: "amber" },
            { label: "Loop Index (i)", val: 0, role: "Starts at index 0", color: "cyan" }
          ],
          activeIdx: 0,
          invariantBadge: "0-INDEXED TRAVERSAL",
          invariantType: "ok",
          explanation: "Correct Loop: Starts at index 0, visiting every element from beginning to end."
        });

        for (let i = 0; i < size; i++) {
          const val = arr[i];
          const oldSum = sum;
          sum += val;
          steps.push({
            codeLine: "sum += arr[" + i + "]; // Adding arr[" + i + "] = " + val,
            vars: [
              { label: "Loop Index (i)", val: i, role: "Index " + i, color: "cyan" },
              { label: "Current Item", val: val, role: "Element " + val, color: "emerald" },
              { label: "Even Sum", val: sum, role: oldSum + " + " + val + " = " + sum, color: "amber" }
            ],
            activeIdx: i,
            invariantBadge: "ELEMENT INCLUDED",
            invariantType: "info",
            explanation: "Added arr[" + i + "] (" + val + ") to sum. Sum is now " + sum + "."
          });
        }

        steps.push({
          codeLine: "return sum; // Returns " + sum + " (Correct!)",
          vars: [
            { label: "Returned Sum", val: sum, role: "Correct sum of all elements", color: "emerald" }
          ],
          activeIdx: -1,
          invariantBadge: "PASSED (CORRECT)",
          invariantType: "ok",
          explanation: "SUCCESS: All elements included. Returned correct total: " + sum + "."
        });
      }

      return { arr, steps };
    }
  },

  reverse_list: {
    fnName: "reverse_array(arr, size, result)",
    scenarios: [
      { name: "Scenario 1: [1, 2, 3, 4] (Bug duplicates forward instead of reversing)", data: [1, 2, 3, 4] },
      { name: "Scenario 2: [10, 20, 30] (Bug duplicates forward instead of reversing)", data: [10, 20, 30] }
    ],
    generateTrace: function(scenarioIdx, isBuggy) {
      const arr = this.scenarios[scenarioIdx].data;
      const size = arr.length;
      const steps = [];

      if (isBuggy) {
        let currentResult = [];
        steps.push({
          codeLine: "for (int i = 0; i < size; i++) result[i] = arr[i]; // BUGGY: Forward copy!",
          vars: [
            { label: "Operation", val: "Forward Copy", role: "Bug: Copies in same order", color: "rose", isBug: true },
            { label: "Index (i)", val: 0, role: "Starting at 0", color: "cyan" }
          ],
          activeIdx: 0,
          currentArr: [...arr],
          invariantBadge: "FORWARD COPY BUG",
          invariantType: "violated",
          explanation: "Starter Bug: The code does 'result[i] = arr[i]'. This copies the array in forward order, creating an unreversed duplicate!"
        });

        for (let i = 0; i < size; i++) {
          currentResult[i] = arr[i];
          steps.push({
            codeLine: "result[" + i + "] = arr[" + i + "]; // result[" + i + "] = " + arr[i],
            vars: [
              { label: "Index (i)", val: i, role: "Index " + i, color: "cyan" },
              { label: "Source Item", val: arr[i], role: "Element " + arr[i], color: "emerald" },
              { label: "Target Item", val: currentResult[i], role: "Copied forward (Unreversed!)", color: "rose", isBug: true }
            ],
            activeIdx: i,
            currentArr: [...arr],
            invariantBadge: "UNREVERSED COPY",
            invariantType: "violated",
            explanation: "Copied " + arr[i] + " into result[" + i + "]. It should have been placed at index " + (size - 1 - i) + "!"
          });
        }

        steps.push({
          codeLine: "// Result: [" + currentResult.join(', ') + "] (Unreversed! Expected: [" + [...arr].reverse().join(', ') + "])",
          vars: [
            { label: "Result Buffer", val: "[" + currentResult.join(', ') + "]", role: "Wrong! Unreversed copy", color: "rose", isBug: true }
          ],
          activeIdx: -1,
          currentArr: [...arr],
          invariantBadge: "TEST FAILED",
          invariantType: "violated",
          explanation: "FAILED: The array was duplicated rather than reversed. Fix by setting 'result[i] = arr[size - 1 - i];'."
        });

      } else {
        let currentResult = [];
        steps.push({
          codeLine: "for (int i = 0; i < size; i++) result[i] = arr[size - 1 - i]; // CORRECT",
          vars: [
            { label: "Operation", val: "Reverse Mapping", role: "size - 1 - i indexing", color: "amber" },
            { label: "Index (i)", val: 0, role: "Starting at 0", color: "cyan" }
          ],
          activeIdx: 0,
          currentArr: [...arr],
          invariantBadge: "REVERSE MAPPING",
          invariantType: "ok",
          explanation: "Correct Code: Maps elements from the tail of 'arr' into the front of 'result'."
        });

        for (let i = 0; i < size; i++) {
          const srcIdx = size - 1 - i;
          currentResult[i] = arr[srcIdx];
          steps.push({
            codeLine: "result[" + i + "] = arr[" + srcIdx + "]; // result[" + i + "] = " + arr[srcIdx],
            vars: [
              { label: "Target Index", val: i, role: "result[" + i + "]", color: "cyan" },
              { label: "Source Index", val: srcIdx, role: "arr[" + srcIdx + "]", color: "purple" },
              { label: "Copied Item", val: arr[srcIdx], role: "Placed into index " + i, color: "emerald" }
            ],
            activeIdx: srcIdx,
            currentArr: [...arr],
            invariantBadge: "TAIL-TO-HEAD MAPPING",
            invariantType: "info",
            explanation: "Copied tail element arr[" + srcIdx + "] (" + arr[srcIdx] + ") into result[" + i + "]."
          });
        }

        steps.push({
          codeLine: "// Result: [" + currentResult.join(', ') + "] (Successfully reversed!)",
          vars: [
            { label: "Result Buffer", val: "[" + currentResult.join(', ') + "]", role: "Properly reversed", color: "emerald" }
          ],
          activeIdx: -1,
          currentArr: [...arr],
          invariantBadge: "PASSED (CORRECT)",
          invariantType: "ok",
          explanation: "SUCCESS: The array was successfully reversed to [" + currentResult.join(', ') + "]."
        });
      }

      return { arr, steps };
    }
  },

  sum_digits: {
    fnName: "sum_digits(n)",
    scenarios: [
      { name: "Scenario 1: -456 (Negative number fails while (n > 0))", data: -456 },
      { name: "Scenario 2: -502 (Negative number fails while (n > 0))", data: -502 },
      { name: "Scenario 3: -9 (Negative number fails while (n > 0))", data: -9 }
    ],
    generateTrace: function(scenarioIdx, isBuggy) {
      const origN = this.scenarios[scenarioIdx].data;
      const steps = [];

      if (isBuggy) {
        steps.push({
          codeLine: "int total = 0; while (n > 0) // BUGGY: Skips on negative numbers!",
          vars: [
            { label: "Input (n)", val: origN, role: "Negative input", color: "rose", isBug: true },
            { label: "Digit Sum", val: 0, role: "Starting at 0", color: "rose", isBug: true }
          ],
          activeIdx: 0,
          invariantBadge: "LOOP GUARD FLAW",
          invariantType: "violated",
          explanation: "Starter Bug: The loop checks 'while (n > 0)' directly. For negative number " + origN + ", the loop condition is immediately FALSE and terminates!"
        });

        steps.push({
          codeLine: "while (" + origN + " > 0) -> FALSE! Loop terminates immediately.",
          vars: [
            { label: "while (n > 0)", val: "FALSE", role: origN + " is not > 0", color: "rose", isBug: true },
            { label: "Digit Sum", val: 0, role: "No digits extracted!", color: "rose", isBug: true }
          ],
          activeIdx: 0,
          invariantBadge: "PREMATURE LOOP EXIT",
          invariantType: "violated",
          explanation: "The loop condition failed on step 1. The loop never ran!"
        });

        const expected = String(Math.abs(origN)).split('').reduce((a, b) => a + Number(b), 0);
        steps.push({
          codeLine: "return total; // Returns 0 (Wrong! Expected: " + expected + ")",
          vars: [
            { label: "Returned Sum", val: 0, role: "Wrong! Expected " + expected, color: "rose", isBug: true }
          ],
          activeIdx: -1,
          invariantBadge: "TEST FAILED",
          invariantType: "violated",
          explanation: "FAILED: Returned 0 instead of " + expected + ". Fix by normalizing negative inputs: 'if (n < 0) n = -n;'."
        });

      } else {
        let n = Math.abs(origN);
        let sum = 0;

        steps.push({
          codeLine: "if (n < 0) n = -n; // CORRECT: Normalized " + origN + " -> " + n,
          vars: [
            { label: "Normalized (n)", val: n, role: "Positive magnitude: " + n, color: "cyan" },
            { label: "Digit Sum", val: 0, role: "Starting at 0", color: "amber" }
          ],
          activeIdx: 0,
          invariantBadge: "NEGATIVE GUARD OK",
          invariantType: "ok",
          explanation: "Correct Code: Normalizes negative input to positive " + n + " before entering the extraction loop."
        });

        let tempN = n;
        while (tempN > 0) {
          const digit = tempN % 10;
          const oldSum = sum;
          sum += digit;
          tempN = Math.floor(tempN / 10);

          steps.push({
            codeLine: "total += n % 10; n /= 10; // Extracted digit: " + digit,
            vars: [
              { label: "Extracted Digit", val: digit, role: "Last digit (% 10)", color: "emerald" },
              { label: "Digit Sum", val: sum, role: oldSum + " + " + digit + " = " + sum, color: "amber" },
              { label: "Remaining n", val: tempN, role: "Divided by 10", color: "blue" }
            ],
            activeIdx: 0,
            invariantBadge: "DIGIT EXTRACTED",
            invariantType: "info",
            explanation: "Extracted digit " + digit + ". Sum is now " + sum + ". Remaining number is " + tempN + "."
          });
        }

        steps.push({
          codeLine: "return total; // Returns " + sum + " (Correct!)",
          vars: [
            { label: "Returned Sum", val: sum, role: "Correct sum of digits", color: "emerald" }
          ],
          activeIdx: -1,
          invariantBadge: "PASSED (CORRECT)",
          invariantType: "ok",
          explanation: "SUCCESS: Accurately computed sum of digits for " + origN + " = " + sum + "."
        });
      }

      return { arr: [origN], steps };
    }
  },

  binary_search: {
    fnName: "binary_search(arr, size, target)",
    scenarios: [
      { name: "Scenario 1: [2, 4, 6, 8], target: 8 (Tail element missed when left==right)", data: { arr: [2, 4, 6, 8], target: 8 } },
      { name: "Scenario 2: [7], target: 7 (Single element missed when left==right)", data: { arr: [7], target: 7 } },
      { name: "Scenario 3: [1, 3, 5], target: 5 (Last element missed)", data: { arr: [1, 3, 5], target: 5 } }
    ],
    generateTrace: function(scenarioIdx, isBuggy) {
      const { arr, target } = this.scenarios[scenarioIdx].data;
      const size = arr.length;
      const steps = [];

      if (isBuggy) {
        let left = 0;
        let right = size - 1;

        steps.push({
          codeLine: "while (left < right) // BUGGY: Strict '<' exits early when left == right!",
          vars: [
            { label: "Left Pointer", val: 0, role: "Left bound", color: "cyan" },
            { label: "Right Pointer", val: right, role: "Right bound", color: "purple" },
            { label: "Target", val: target, role: "Searching for " + target, color: "amber" }
          ],
          activeLow: left,
          activeHigh: right,
          activeMid: -1,
          invariantBadge: "INTERVAL FLAW (left < right)",
          invariantType: "violated",
          explanation: "Starter Bug: The loop uses 'while (left < right)'. When only 1 element remains (left == right), the loop exits without checking it!"
        });

        while (left < right) {
          const mid = Math.floor((left + right) / 2);
          const midVal = arr[mid];

          steps.push({
            codeLine: "int mid = (left + right) / 2; // mid = " + mid + ", arr[" + mid + "] = " + midVal,
            vars: [
              { label: "Left", val: left, role: "Index " + left, color: "cyan" },
              { label: "Mid Index", val: mid, role: "arr[" + mid + "] = " + midVal, color: "emerald" },
              { label: "Right", val: right, role: "Index " + right, color: "purple" }
            ],
            activeLow: left,
            activeHigh: right,
            activeMid: mid,
            invariantBadge: "MIDPOINT CHECK",
            invariantType: "info",
            explanation: "Checking midpoint arr[" + mid + "] = " + midVal + ". Since " + midVal + " < " + target + ", left moves to " + (mid + 1) + "."
          });

          if (midVal < target) {
            left = mid + 1;
          } else {
            right = mid - 1;
          }
        }

        steps.push({
          codeLine: "while (left < right) // (" + left + " < " + right + " -> FALSE!) Exited without checking arr[" + left + "]!",
          vars: [
            { label: "Left", val: left, role: "left == right (" + left + ")", color: "rose", isBug: true },
            { label: "Right", val: right, role: "left == right (" + right + ")", color: "rose", isBug: true },
            { label: "Missed Target", val: arr[left], role: "arr[" + left + "] = " + arr[left] + " was NEVER checked!", color: "rose", isBug: true }
          ],
          activeLow: left,
          activeHigh: right,
          activeMid: left,
          invariantBadge: "EARLY EXIT: MISSED TARGET",
          invariantType: "violated",
          explanation: "Premature Exit: left == right (" + left + "). Because the condition is '<' instead of '<=', it exits without checking arr[" + left + "] = " + arr[left] + "!"
        });

        steps.push({
          codeLine: "return -1; // Returns -1 (Wrong! Target " + target + " was at index " + left + ")",
          vars: [
            { label: "Returned Index", val: -1, role: "False Negative! Target was at index " + left, color: "rose", isBug: true }
          ],
          activeLow: left,
          activeHigh: right,
          activeMid: -1,
          invariantBadge: "TEST FAILED",
          invariantType: "violated",
          explanation: "FAILED: Returned -1 even though target " + target + " was at index " + left + "! Change loop to 'while (left <= right)'."
        });

      } else {
        let left = 0;
        let right = size - 1;

        steps.push({
          codeLine: "while (left <= right) // CORRECT CODE: Tests single element when left == right",
          vars: [
            { label: "Left Pointer", val: 0, role: "Left bound", color: "cyan" },
            { label: "Right Pointer", val: right, role: "Right bound", color: "purple" },
            { label: "Target", val: target, role: "Searching for " + target, color: "amber" }
          ],
          activeLow: left,
          activeHigh: right,
          activeMid: -1,
          invariantBadge: "CLOSED INTERVAL",
          invariantType: "ok",
          explanation: "Correct Code: 'while (left <= right)' tests the final element even when left == right."
        });

        while (left <= right) {
          const mid = Math.floor((left + right) / 2);
          const midVal = arr[mid];

          steps.push({
            codeLine: "int mid = (left + right) / 2; // mid = " + mid + ", arr[" + mid + "] = " + midVal,
            vars: [
              { label: "Left", val: left, role: "Index " + left, color: "cyan" },
              { label: "Mid Index", val: mid, role: "arr[" + mid + "] = " + midVal, color: "emerald" },
              { label: "Right", val: right, role: "Index " + right, color: "purple" }
            ],
            activeLow: left,
            activeHigh: right,
            activeMid: mid,
            invariantBadge: "MIDPOINT CHECK",
            invariantType: "info",
            explanation: "Checking midpoint arr[" + mid + "] = " + midVal + "."
          });

          if (midVal === target) {
            steps.push({
              codeLine: "return mid; // Target " + target + " found at index " + mid + "!",
              vars: [
                { label: "Result Index", val: mid, role: "Target found at index " + mid, color: "emerald" }
              ],
              activeLow: left,
              activeHigh: right,
              activeMid: mid,
              invariantBadge: "TARGET FOUND",
              invariantType: "ok",
              explanation: "SUCCESS: Found target " + target + " at index " + mid + "!"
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
    }
  }
};

// Global Visualizer State (Independent of editor execution)
const vizState = {
  scenarioIdx: 0,
  isBuggy: true,
  stepIdx: 0
};

function getCleanVarBadge(color, isBug) {
  if (isBug) {
    return {
      card: "border-rose-500/80 bg-rose-950/40 text-rose-100 ring-1 ring-rose-500",
      label: "text-rose-300 font-bold",
      val: "bg-rose-500 text-white font-extrabold"
    };
  }
  switch (color) {
    case 'cyan':
      return {
        card: "border-cyan-500/50 bg-[#082f49]/80 text-cyan-100",
        label: "text-cyan-300 font-bold",
        val: "bg-cyan-400 text-black font-extrabold"
      };
    case 'amber':
      return {
        card: "border-amber-500/50 bg-[#451a03]/80 text-amber-100",
        label: "text-amber-300 font-bold",
        val: "bg-amber-400 text-black font-extrabold"
      };
    case 'emerald':
      return {
        card: "border-emerald-500/50 bg-[#064e3b]/80 text-emerald-100",
        label: "text-emerald-300 font-bold",
        val: "bg-emerald-400 text-black font-extrabold"
      };
    case 'purple':
      return {
        card: "border-purple-500/50 bg-[#3b0764]/80 text-purple-100",
        label: "text-purple-300 font-bold",
        val: "bg-purple-400 text-black font-extrabold"
      };
    default:
      return {
        card: "border-blue-500/50 bg-[#1e293b]/80 text-blue-100",
        label: "text-blue-300 font-bold",
        val: "bg-blue-400 text-black font-extrabold"
      };
  }
}

// Main Visualizer Initialization & Renderer (Works without compiling or running code!)
function initOrRenderVisualizer() {
  const challengeDef = VIZ_DATA[currentChallengeKey] || VIZ_DATA.find_max;
  const scenarioSelect = document.getElementById('vizScenarioSelect');
  
  if (scenarioSelect) {
    scenarioSelect.innerHTML = '';
    challengeDef.scenarios.forEach((sc, idx) => {
      const opt = document.createElement('option');
      opt.value = idx;
      opt.innerText = sc.name;
      if (idx === vizState.scenarioIdx) opt.selected = true;
      scenarioSelect.appendChild(opt);
    });
  }

  // Update mode buttons
  const btnBuggy = document.getElementById('vizBtnBuggyMode');
  const btnCorrect = document.getElementById('vizBtnCorrectMode');
  if (btnBuggy && btnCorrect) {
    if (vizState.isBuggy) {
      btnBuggy.className = "px-3 py-1 rounded-md text-xs font-bold transition bg-rose-500/30 text-rose-200 border border-rose-500/60 shadow-md";
      btnCorrect.className = "px-3 py-1 rounded-md text-xs font-bold transition text-slate-400 hover:text-white";
    } else {
      btnBuggy.className = "px-3 py-1 rounded-md text-xs font-bold transition text-slate-400 hover:text-white";
      btnCorrect.className = "px-3 py-1 rounded-md text-xs font-bold transition bg-emerald-500/30 text-emerald-200 border border-emerald-500/60 shadow-md";
    }
  }

  renderVizStep();
}

function onVizScenarioChanged() {
  const scenarioSelect = document.getElementById('vizScenarioSelect');
  if (scenarioSelect) {
    vizState.scenarioIdx = parseInt(scenarioSelect.value) || 0;
  }
  vizReset();
}

function toggleVizTraceMode(isBuggy) {
  vizState.isBuggy = isBuggy;
  initOrRenderVisualizer();
}

function vizReset() {
  vizState.stepIdx = 0;
  renderVizStep();
}

function vizStep(direction) {
  const challengeDef = VIZ_DATA[currentChallengeKey] || VIZ_DATA.find_max;
  const trace = challengeDef.generateTrace(vizState.scenarioIdx, vizState.isBuggy);
  const maxSteps = trace.steps.length;

  vizState.stepIdx += direction;
  if (vizState.stepIdx < 0) vizState.stepIdx = 0;
  if (vizState.stepIdx >= maxSteps) vizState.stepIdx = maxSteps - 1;

  renderVizStep();
}

function renderVizStep() {
  const challengeDef = VIZ_DATA[currentChallengeKey] || VIZ_DATA.find_max;
  const trace = challengeDef.generateTrace(vizState.scenarioIdx, vizState.isBuggy);
  const currentStep = trace.steps[vizState.stepIdx] || trace.steps[0];
  const totalSteps = trace.steps.length;

  // 1. Function Title & Step Counter
  const fnElem = document.getElementById('vizFunctionName');
  if (fnElem) fnElem.innerText = challengeDef.fnName;

  const stepNum = document.getElementById('vizStepNum');
  const stepTotal = document.getElementById('vizStepTotal');
  if (stepNum) stepNum.innerText = (vizState.stepIdx + 1);
  if (stepTotal) stepTotal.innerText = totalSteps;

  // 2. CONSECUTIVE ARRAY WITH OUTSIDE POINTERS & INDICES
  const wrapper = document.getElementById('vizArrayWrapper');
  if (wrapper) {
    const arrToRender = currentStep.currentArr || trace.arr;
    const len = arrToRender.length;

    // A. Row 1: Pointers Row (Outside, Above)
    let pointersHtml = '<div class="flex items-end justify-center">';
    for (let i = 0; i < len; i++) {
      let pointerBadges = [];

      if (currentStep.activeIdx === i) {
        pointerBadges.push('<span class="px-2 py-0.5 rounded text-[11px] font-black bg-cyan-400 text-black shadow-md flex items-center gap-0.5"><span>i</span></span><span class="text-cyan-400 font-extrabold text-sm leading-none">▼</span>');
      }
      if (currentStep.currentMaxIdx === i) {
        pointerBadges.push('<span class="px-2 py-0.5 rounded text-[11px] font-black bg-amber-400 text-black shadow-md">max</span><span class="text-amber-400 font-extrabold text-sm leading-none">▼</span>');
      }
      if (currentStep.activeMid === i) {
        pointerBadges.push('<span class="px-2 py-0.5 rounded text-[11px] font-black bg-purple-400 text-black shadow-md">mid</span><span class="text-purple-400 font-extrabold text-sm leading-none">▼</span>');
      }
      if (currentStep.activeRightIdx === i) {
        pointerBadges.push('<span class="px-2 py-0.5 rounded text-[11px] font-black bg-purple-400 text-black shadow-md">right</span><span class="text-purple-400 font-extrabold text-sm leading-none">▼</span>');
      }

      pointersHtml += '<div class="w-20 sm:w-24 flex flex-col items-center justify-end h-9 pb-0.5 text-center">';
      if (pointerBadges.length > 0) {
        pointersHtml += pointerBadges.join('');
      }
      pointersHtml += '</div>';
    }
    pointersHtml += '</div>';

    // B. Row 2: Consecutive Boxes (Touching contiguous boxes)
    let boxesHtml = '<div class="inline-flex rounded-xl overflow-hidden border-2 border-slate-600 bg-[#15171c] shadow-2xl">';
    for (let i = 0; i < len; i++) {
      const val = arrToRender[i];
      const isActive = currentStep.activeIdx === i;
      const isMax = currentStep.currentMaxIdx === i;
      const isMid = currentStep.activeMid === i;

      let cellBg = "bg-[#1c1f26] text-white hover:bg-[#232730]";
      if (isActive && isMax) {
        cellBg = "bg-gradient-to-br from-[#0c4a6e] to-[#78350f] text-white ring-2 ring-inset ring-cyan-300";
      } else if (isActive) {
        cellBg = "bg-[#0c4a6e] text-cyan-100 ring-2 ring-inset ring-cyan-400";
      } else if (isMax) {
        cellBg = "bg-[#78350f] text-amber-100 ring-2 ring-inset ring-amber-400";
      } else if (isMid) {
        cellBg = "bg-[#4c1d95] text-purple-100 ring-2 ring-inset ring-purple-400";
      }

      boxesHtml += `
        <div id="vizArrayCell_${i}" class="w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center border-r-2 last:border-r-0 border-slate-600 transition-all duration-200 ${cellBg}">
          <span class="text-2xl sm:text-3xl font-extrabold font-mono tracking-tight">${val}</span>
        </div>
      `;
    }
    boxesHtml += '</div>';

    // C. Row 3: Indices Row (Outside, Below)
    let indicesHtml = '<div class="flex items-center justify-center pt-1.5">';
    for (let i = 0; i < len; i++) {
      const isHighlighted = (currentStep.activeIdx === i || currentStep.currentMaxIdx === i);
      indicesHtml += `
        <div class="w-20 sm:w-24 text-center">
          <span class="text-xs sm:text-sm font-bold font-mono ${isHighlighted ? 'text-cyan-300 font-extrabold' : 'text-slate-400'}">
            [${i}]
          </span>
        </div>
      `;
    }
    indicesHtml += '</div>';

    wrapper.innerHTML = pointersHtml + boxesHtml + indicesHtml;
  }

  // 3. Explanation & Code line
  const codeLine = document.getElementById('vizCodeLine');
  const invBadge = document.getElementById('vizInvariantBadge');
  const explanation = document.getElementById('vizExplanation');

  if (codeLine) codeLine.innerText = currentStep.codeLine;
  if (explanation) explanation.innerText = currentStep.explanation;

  if (invBadge) {
    invBadge.innerText = currentStep.invariantBadge;
    if (currentStep.invariantType === 'violated') {
      invBadge.className = "px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/30 text-rose-200 border border-rose-500 animate-pulse";
    } else if (currentStep.invariantType === 'info') {
      invBadge.className = "px-2.5 py-0.5 rounded-full text-xs font-bold bg-cyan-500/30 text-cyan-200 border border-cyan-400";
    } else {
      invBadge.className = "px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/30 text-emerald-200 border border-emerald-400";
    }
  }

  // 4. CLEAN VARIABLES LIST
  const varsList = document.getElementById('vizVarsList');
  if (varsList) {
    varsList.innerHTML = '';
    currentStep.vars.forEach(v => {
      const badgeStyle = getCleanVarBadge(v.color, v.isBug);
      const card = document.createElement('div');
      card.className = "p-3 rounded-xl border text-xs sm:text-sm transition flex flex-col justify-between space-y-1.5 " + badgeStyle.card;
      card.innerHTML = `
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold ${badgeStyle.label}">${v.label}</span>
          <span class="px-2 py-0.5 rounded text-xs font-mono font-bold ${badgeStyle.val}">${v.val}</span>
        </div>
        <div class="text-[11px] text-slate-300 font-sans leading-tight">
          ${v.role}
        </div>
      `;
      varsList.appendChild(card);
    });
  }

  if (window.lucide) lucide.createIcons();
}

// Keyboard shortcuts (ArrowLeft / ArrowRight)
if (typeof window !== 'undefined') {
  window.addEventListener('keydown', (e) => {
    if (typeof currentDrawerTab !== 'undefined' && currentDrawerTab === 'memory') {
      if (e.key === 'ArrowRight') vizStep(1);
      else if (e.key === 'ArrowLeft') vizStep(-1);
    }
  });
}


// Start
if (typeof window !== 'undefined') {
  window.onload = init;
}
