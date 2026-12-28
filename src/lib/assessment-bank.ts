import { AssessmentChallenge } from './types';

export const ASSESSMENT_CHALLENGES: AssessmentChallenge[] = [
  {
    id: 'find_max',
    title: 'Lab 1: Find Maximum Number in an Array (C Language)',
    targetTopic: 'Arrays, Loop Traversal, and Integer Limits in C',
    dataStructure: 'array',
    bloomLevel: 'analyse',
    difficulty: 'Semester 1 — Basic C',
    aiSolvability: {
      score: 52,
      category: 'Medium (50–64%)',
      taskStrength: 'Tests array indexing numbers[i], loop condition i < size, and conditional updates in C.',
      limitation: 'Standard max code without context is easily memorized by AI (85% solvability).',
      suggestedImprovement: 'Providing the negative-number bug and requiring students to analyze and explain why max = numbers[0] is safer reduces AI-solvability to 52%.'
    },
    description: `A 1st-semester student wrote a C function \`int findMax(int numbers[], int size)\` to find the largest integer in an array.

However, their C code contains a **classic beginner mistake**: it works for positive numbers like \`{3, 7, 2, 9}\`, but fails completely when all numbers in the array are negative (e.g., \`{-8, -3, -10}\`).

**Your Tasks:**
1. **Identify the mistake**: Why does initializing \`int max = 0;\` fail when all integers are negative?
2. **Correct the code**: Update the initialization so that \`max\` starts at the first array element (\`numbers[0]\`).
3. **Test edge cases**: Verify your fix handles all-negative arrays and single-element arrays in C.`,
    starterCode: {
      c: `#include <stdio.h>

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
}`,
      javascript: `function findMax(numbers, size) {
    if (!numbers || size <= 0) return 0;
    // MISTAKE: Initializing to 0 fails for negative numbers
    let max = 0;
    for (let i = 0; i < size; i++) {
        if (numbers[i] > max) max = numbers[i];
    }
    return max;
}`,
      python: `def find_max(numbers: list, size: int) -> int:
    if not numbers or size <= 0:
        return 0
    # MISTAKE: Initializing to 0 fails for negative numbers
    max_val = 0
    for i in range(size):
        if numbers[i] > max_val:
            max_val = numbers[i]
    return max_val`,
      cpp: `#include <vector>
using namespace std;

int findMax(const vector<int>& numbers, int size) {
    if (size <= 0) return 0;

    // MISTAKE HERE: Initializing to 0 fails when all numbers are negative!
    int max = 0;

    for (int i = 0; i < size; i++) {
        if (numbers[i] > max) {
            max = numbers[i];
        }
    }

    return max;
}`,
      java: `public class Solution {
    public static int findMax(int[] numbers, int size) {
        if (numbers == null || size <= 0) {
            return 0;
        }

        // MISTAKE HERE: Initializing to 0 fails when all numbers are negative!
        int max = 0;

        for (int i = 0; i < size; i++) {
            if (numbers[i] > max) {
                max = numbers[i];
            }
        }

        return max;
    }
}`,
    },
    correctCode: {
      c: `#include <stdio.h>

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
      javascript: `function findMax(numbers, size) {
    if (!numbers || size <= 0) return 0;
    // CORRECT: Initializing to numbers[0] handles negative numbers properly
    let max = numbers[0];
    for (let i = 1; i < size; i++) {
        if (numbers[i] > max) max = numbers[i];
    }
    return max;
}`,
      python: `def find_max(numbers: list, size: int) -> int:
    if not numbers or size <= 0:
        return 0
    max_val = numbers[0]
    for i in range(1, size):
        if numbers[i] > max_val:
            max_val = numbers[i]
    return max_val`,
      cpp: `#include <vector>
using namespace std;

int findMax(const vector<int>& numbers, int size) {
    if (size <= 0) return 0;

    // CORRECT: Initializing to numbers[0] handles negative numbers properly
    int max = numbers[0];

    for (int i = 1; i < size; i++) {
        if (numbers[i] > max) {
            max = numbers[i];
        }
    }

    return max;
}`,
      java: `public class Solution {
    public static int findMax(int[] numbers, int size) {
        if (numbers == null || size <= 0) {
            return 0;
        }

        // CORRECT: Initializing to numbers[0] handles negative numbers properly
        int max = numbers[0];

        for (int i = 1; i < size; i++) {
            if (numbers[i] > max) {
                max = numbers[i];
            }
        }

        return max;
    }
}`,
    },
    predefinedFeedback: {
      wellDone: "Outstanding work! You initialized `max = numbers[0];`, guaranteeing that `max` always starts as a valid member of the array.",
      problem: "Zero remaining flaws. All positive, all-negative, and single-element arrays passed flawlessly (4/4 test cases).",
      why: "In contrast to the buggy starter code which used `int max = 0;` (failing when all values are negative), setting `max = numbers[0]` preserves the comparison invariant across the full integer range.",
      improvement: "Flawless solution! Notice that starting the loop from `i = 1` avoids comparing `numbers[0] > numbers[0]` on the first iteration, saving an unnecessary cycle.",
      nextStep: "Click 'Submit & Socratic Defend' to record your reasoning and claim Mastered status!"
    },
    flawExplanation: {
      identifiedMistake: "Initializing int max = 0;. If all numbers in the array are negative (e.g. {-8, -3, -10}), max remains 0, which is incorrect because 0 was never in the array!",
      rootCause: "Mental model assumption that numbers are always positive, failing to consider negative integers.",
      remediationSuggestion: "Initialize int max = numbers[0]; (the first element of the array) instead of 0."
    },
    testCases: [
      {
        id: 'tc-max-1',
        name: 'Positive numbers {3, 7, 2, 9}',
        inputDescription: '{3, 7, 2, 9}, size = 4',
        expectedOutput: '9'
      },
      {
        id: 'tc-max-2',
        name: 'All negative numbers {-8, -3, -10}',
        inputDescription: '{-8, -3, -10}, size = 3',
        expectedOutput: '-3'
      },
      {
        id: 'tc-max-3',
        name: 'Single negative number {-42}',
        inputDescription: '{-42}, size = 1',
        expectedOutput: '-42'
      },
      {
        id: 'tc-max-4',
        name: 'Mixed numbers {-5, 0, 12, -2}',
        inputDescription: '{-5, 0, 12, -2}, size = 4',
        expectedOutput: '12'
      }
    ],
    reflectionPrompt: 'In C, why is initializing int max = numbers[0]; safer than writing int max = -999999;?',
    rubricCriteria: [
      { name: 'Boundary Invariants', weight: 40, description: 'Correctly handles all-negative and single-element arrays.' },
      { name: 'C Memory Safety', weight: 30, description: 'Ensures safe traversal within 0 to size-1 bounds.' },
      { name: 'Conceptual Reasoning', weight: 30, description: 'Understands why arbitrary constants fail as boundary sentinels.' }
    ]
  },

  {
    id: 'count_vowels',
    title: 'Lab 2: Count Vowels in a String (C Character Handling)',
    targetTopic: 'C Strings (char arrays), <ctype.h>, and ASCII Encoding',
    dataStructure: 'string',
    bloomLevel: 'apply',
    difficulty: 'Semester 1 — Basic C',
    aiSolvability: {
      score: 68,
      category: 'Medium-High (65–74%)',
      taskStrength: 'Reinforces null-terminator loop traversal text[i] != \'\\0\' and character handling in C.',
      limitation: 'AI handles basic string operations with high accuracy.',
      suggestedImprovement: 'Testing uppercase and mixed-case inputs tests student understanding of character representation in C (ASCII byte values).'
    },
    description: `Write a C function \`int countVowels(char text[])\` that counts vowels (a, e, i, o, u) in a null-terminated C string.

**The Beginner Mistake in Starter Code:**
The starter C code only checks lowercase characters: \`ch == 'a' || ch == 'e' ...\`. In C, character comparisons compare ASCII integer values (\`'A'\` is 65, while \`'a'\` is 97). Because \`'A' == 'a'\` is false, the function completely misses uppercase vowels in words like \`"Apple"\` and \`"PROGRAMMING"\`.

**Your Tasks:**
1. Ensure case insensitivity using the \`tolower()\` function from \`<ctype.h>\` (or by checking uppercase characters).
2. Verify that both uppercase and lowercase vowels are counted correctly.`,
    starterCode: {
      c: `#include <stdio.h>
#include <ctype.h>

/**
 * Lab 2: Count vowels (a, e, i, o, u) in a C string.
 * Bug: The code fails on uppercase letters like "Apple" and "PROGRAMMING".
 */
int countVowels(char text[]) {
    int count = 0;

    // Traverses until the null-terminator '\\0'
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
      javascript: `function countVowels(text) {
    let count = 0;
    for (let i = 0; i < text.length; i++) {
        let ch = text[i];
        if (ch === 'a' || ch === 'e' || ch === 'i' || ch === 'o' || ch === 'u') count++;
    }
    return count;
}`,
      python: `def count_vowels(text: str) -> int:
    count = 0
    for ch in text:
        if ch in ('a', 'e', 'i', 'o', 'u'):
            count += 1
    return count`,
      cpp: `#include <string>
#include <cctype>
using namespace std;

int countVowels(const string& text) {
    int count = 0;

    for (size_t i = 0; i < text.length(); i++) {
        char ch = text[i];

        // MISTAKE: Only checks lowercase vowels
        if (ch == 'a' || ch == 'e' || ch == 'i' || ch == 'o' || ch == 'u') {
            count++;
        }
    }

    return count;
}`,
      java: `public class Solution {
    public static int countVowels(String text) {
        int count = 0;

        for (int i = 0; i < text.length(); i++) {
            char ch = text.charAt(i);

            // MISTAKE: Only checks lowercase vowels
            if (ch == 'a' || ch == 'e' || ch == 'i' || ch == 'o' || ch == 'u') {
                count++;
            }
        }

        return count;
    }
}`,
    },
    correctCode: {
      c: `#include <stdio.h>
#include <ctype.h>

/**
 * Lab 2: Correct Solution - Count Vowels in a String
 * Handles case-insensitivity using tolower() from <ctype.h>.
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
      javascript: `function countVowels(text) {
    let count = 0;
    for (let i = 0; i < text.length; i++) {
        let ch = text[i].toLowerCase();
        // CORRECT: Checks both lowercase and uppercase vowels
        if (ch === 'a' || ch === 'e' || ch === 'i' || ch === 'o' || ch === 'u') {
            count++;
        }
    }
    return count;
}`,
      python: `def count_vowels(text: str) -> int:
    count = 0
    for ch in text.lower():
        if ch in ('a', 'e', 'i', 'o', 'u'):
            count += 1
    return count`,
      cpp: `#include <string>
#include <cctype>
using namespace std;

int countVowels(const string& text) {
    int count = 0;

    for (size_t i = 0; i < text.length(); i++) {
        char ch = std::tolower(text[i]);

        // CORRECT: Checks lowercase and uppercase vowels uniformly
        if (ch == 'a' || ch == 'e' || ch == 'i' || ch == 'o' || ch == 'u') {
            count++;
        }
    }

    return count;
}`,
      java: `public class Solution {
    public static int countVowels(String text) {
        int count = 0;

        for (int i = 0; i < text.length(); i++) {
            char ch = Character.toLowerCase(text.charAt(i));

            // CORRECT: Checks lowercase and uppercase vowels uniformly
            if (ch == 'a' || ch == 'e' || ch == 'i' || ch == 'o' || ch == 'u') {
                count++;
            }
        }

        return count;
    }
}`,
    },
    predefinedFeedback: {
      wellDone: "Outstanding! You converted each character using `tolower()` from `<ctype.h>`, ensuring both uppercase ('A', 'E') and lowercase vowels are counted uniformly.",
      problem: "None detected. Mixed-case words like 'Apple' and uppercase words like 'PROGRAMMING' now pass completely (4/4 test cases).",
      why: "In C, character literals are ASCII byte values ('A' is 65, 'a' is 97). Normalizing characters before checking eliminates case-mismatch bugs.",
      improvement: "Great code structure! Normalizing characters with `tolower()` simplifies conditions and eliminates duplicate checks.",
      nextStep: "Click 'Submit & Socratic Defend' to demonstrate your mastery of C character handling and ASCII encoding."
    },
    flawExplanation: {
      identifiedMistake: "The condition only checks lowercase characters ('a', 'e', 'i', 'o', 'u'). It misses uppercase vowels, returning 1 instead of 2 for 'Apple', and 0 instead of 3 for 'PROGRAMMING'.",
      rootCause: "In C, characters are numeric ASCII values ('A' is 65, 'a' is 97). Because 'A' == 'a' evaluates to false, uppercase letters are skipped.",
      remediationSuggestion: "Use tolower() from <ctype.h> on character reading: char ch = tolower(text[i]);."
    },
    testCases: [
      {
        id: 'tc-vow-1',
        name: 'Simple lowercase: "hello"',
        inputDescription: '"hello"',
        expectedOutput: '2'
      },
      {
        id: 'tc-vow-2',
        name: 'Mixed case: "Apple"',
        inputDescription: '"Apple"',
        expectedOutput: '2'
      },
      {
        id: 'tc-vow-3',
        name: 'All uppercase: "PROGRAMMING"',
        inputDescription: '"PROGRAMMING"',
        expectedOutput: '3'
      },
      {
        id: 'tc-vow-4',
        name: 'No vowels: "rhythm"',
        inputDescription: '"rhythm"',
        expectedOutput: '0'
      }
    ],
    reflectionPrompt: "In C, what is the ASCII value difference between uppercase 'A' and lowercase 'a', and what does tolower('A') return?",
    rubricCriteria: [
      { name: 'ASCII Invariant & Case Insensitivity', weight: 40, description: 'Accurately maps uppercase ASCII to lowercase.' },
      { name: 'Null-Terminator Traversal', weight: 30, description: 'Safely stops loop when reaching \\0.' },
      { name: 'Header & Function Usage', weight: 30, description: 'Properly leverages <ctype.h> functions.' }
    ]
  },

  {
    id: 'even_sum',
    title: 'Lab 3: Sum of Even Numbers (1-Based Indexing in C)',
    targetTopic: '0-Based Array Bounds and Modulo Operator in C',
    dataStructure: 'array',
    bloomLevel: 'analyse',
    difficulty: 'Semester 1 — Basic C',
    aiSolvability: {
      score: 58,
      category: 'Medium (50–64%)',
      taskStrength: 'Reinforces 0-based memory indexing and buffer boundaries in C.',
      limitation: 'Generating sum loops is trivial for standard LLMs.',
      suggestedImprovement: 'Requiring students to detect off-by-one errors and explain undefined memory access drops solvability to 58%.'
    },
    description: `Implement \`int sumEvenNumbers(int arr[], int size)\` to calculate the sum of all positive even integers in an array.

**The Beginner Mistake in Starter Code:**
A student wrote \`for (int i = 1; i <= size; i++)\`. Because C arrays are 0-indexed, starting at \`i = 1\` **skips the very first element \`arr[0]\`**, and accessing \`arr[size]\` accesses unallocated memory out of bounds! For \`{2, 4, 6}\`, the code skips 2 and returns 10 instead of 12.

**Your Tasks:**
1. Correct the loop starting index to 0: \`int i = 0\`.
2. Fix the termination condition to \`i < size\` so all elements from index 0 to size-1 are traversed.`,
    starterCode: {
      c: `#include <stdio.h>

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
      javascript: `function sumEvenNumbers(arr, size) {
    let total = 0;
    for (let i = 1; i <= size; i++) {
        let num = arr[i];
        if (num > 0 && num % 2 === 0) total += num;
    }
    return total;
}`,
      python: `def sum_even_numbers(arr: list, size: int) -> int:
    total = 0
    for i in range(1, size + 1):
        if i < len(arr) and arr[i] > 0 and arr[i] % 2 == 0:
            total += arr[i]
    return total`,
      cpp: `#include <vector>
using namespace std;

int sumEvenNumbers(const vector<int>& arr, int size) {
    int total = 0;

    // MISTAKE HERE: Starting at i = 1 skips arr[0] and i <= size reads out of bounds!
    for (int i = 1; i <= size; i++) {
        int num = arr[i];
        if (num > 0 && num % 2 == 0) {
            total += num;
        }
    }

    return total;
}`,
      java: `public class Solution {
    public static int sumEvenNumbers(int[] arr, int size) {
        int total = 0;

        // MISTAKE HERE: Starting at i = 1 skips arr[0] and i <= size goes out of bounds!
        for (int i = 1; i <= size; i++) {
            int num = arr[i];
            if (num > 0 && num % 2 == 0) {
                total += num;
            }
        }

        return total;
    }
}`,
    },
    correctCode: {
      c: `#include <stdio.h>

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
      javascript: `function sumEvenNumbers(arr, size) {
    let total = 0;
    // CORRECT: 0-based indexing from 0 to size - 1
    for (let i = 0; i < size; i++) {
        let num = arr[i];
        if (num > 0 && num % 2 === 0) total += num;
    }
    return total;
}`,
      python: `def sum_even_numbers(arr: list, size: int) -> int:
    total = 0
    for i in range(size):
        if i < len(arr) and arr[i] > 0 and arr[i] % 2 == 0:
            total += arr[i]
    return total`,
      cpp: `#include <vector>
using namespace std;

int sumEvenNumbers(const vector<int>& arr, int size) {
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
      java: `public class Solution {
    public static int sumEvenNumbers(int[] arr, int size) {
        int total = 0;

        // CORRECT: 0-based indexing from 0 to size - 1
        for (int i = 0; i < size; i++) {
            int num = arr[i];
            if (num > 0 && num % 2 == 0) {
                total += num;
            }
        }

        return total;
    }
}`,
    },
    predefinedFeedback: {
      wellDone: "Flawless! You corrected the loop header to `for (int i = 0; i < size; i++)`, adhering strictly to C's 0-based indexing convention.",
      problem: "No errors found. Array boundary invariants preserved and first elements like `arr[0]` are never missed (4/4 test cases passed).",
      why: "C arrays occupy contiguous memory starting at index 0 up to `size - 1`. Starting at `i = 0` guarantees `arr[0]` is included and avoids accessing `arr[size]` out-of-bounds.",
      improvement: "Clean and robust logic. Notice the filter condition `num > 0 && num % 2 == 0` correctly excludes negative even numbers and zeroes.",
      nextStep: "Click 'Submit & Socratic Defend' to verify your understanding of array bounds and memory safety."
    },
    flawExplanation: {
      identifiedMistake: "The loop starts at i = 1 and ends at i <= size. This skips the first element arr[0] and accesses arr[size] out-of-bounds!",
      rootCause: "Misunderstanding that C arrays are 0-indexed (indices range from 0 to size-1).",
      remediationSuggestion: "Change loop header to for (int i = 0; i < size; i++)."
    },
    testCases: [
      {
        id: 'tc-sum-1',
        name: 'Even numbers {2, 4, 6}',
        inputDescription: '{2, 4, 6}, size = 3',
        expectedOutput: '12'
      },
      {
        id: 'tc-sum-2',
        name: 'First item is even {8, 10}',
        inputDescription: '{8, 10}, size = 2',
        expectedOutput: '18'
      },
      {
        id: 'tc-sum-3',
        name: 'Mixed with odd {1, 2, 3, 4, 5}',
        inputDescription: '{1, 2, 3, 4, 5}, size = 5',
        expectedOutput: '6'
      },
      {
        id: 'tc-sum-4',
        name: 'Includes negative evens {-2, 4, -6, 8}',
        inputDescription: '{-2, 4, -6, 8}, size = 4',
        expectedOutput: '12'
      }
    ],
    reflectionPrompt: "In C, what occurs when a program accesses arr[size] in an array declared with size elements?",
    rubricCriteria: [
      { name: '0-Based Indexing Invariant', weight: 40, description: 'Starts at 0 and ends strictly before size.' },
      { name: 'Memory Boundary Protection', weight: 30, description: 'Zero out-of-bounds memory accesses.' },
      { name: 'Even Number & Positive Filter', weight: 30, description: 'Correctly checks num > 0 && num % 2 == 0.' }
    ]
  },

  {
    id: 'reverse_list',
    title: 'Lab 4: Reverse an Array (C Memory & Buffer Invariant)',
    targetTopic: 'Array Index Mapping and In-Place Memory in C',
    dataStructure: 'array',
    bloomLevel: 'evaluate',
    difficulty: 'Semester 1 — Basic C',
    aiSolvability: {
      score: 45,
      category: 'Low (<50%)',
      taskStrength: 'Requires understanding index symmetry arr[size - 1 - i] without high-level library functions.',
      limitation: 'Can be solved using helper buffer or two-pointer in-place swap.',
      suggestedImprovement: 'Asking students to compare memory footprints between buffer copying and in-place swapping achieves Low AI-solvability (<50%).'
    },
    description: `In C, there is no built-in \`array.reverse()\` method. Write a C function \`void reverseArray(int arr[], int size, int result[])\` that populates \`result[]\` with elements of \`arr[]\` in reverse order.

**The Beginner Mistake in Starter Code:**
The student attempted to copy elements, but wrote \`result[i] = arr[i];\`, creating a normal forward copy instead of reversing the elements!

**Your Tasks:**
1. Update the index assignment so \`result[i]\` receives \`arr[size - 1 - i]\`.
2. Ensure odd-length, single-element, and multi-element arrays are correctly reversed.`,
    starterCode: {
      c: `#include <stdio.h>

/**
 * Lab 4: Reverse an array into a destination buffer.
 * Bug: Currently copies elements forward instead of in reverse!
 */
void reverseArray(int arr[], int size, int result[]) {
    for (int i = 0; i < size; i++) {
        // MISTAKE HERE: Copies forward arr[i] instead of arr[size - 1 - i]
        result[i] = arr[i];
    }
}`,
      javascript: `function reverseArray(arr, size, result) {
    for (let i = 0; i < size; i++) {
        result[i] = arr[i];
    }
}`,
      python: `def reverse_array(arr: list, size: int, result: list) -> None:
    for i in range(size):
        result[i] = arr[i]`,
      cpp: `#include <vector>
using namespace std;

void reverseArray(const vector<int>& arr, int size, vector<int>& result) {
    for (int i = 0; i < size; i++) {
        // MISTAKE HERE: Copies forward arr[i] instead of arr[size - 1 - i]
        result[i] = arr[i];
    }
}`,
      java: `public class Solution {
    public static void reverseArray(int[] arr, int size, int[] result) {
        for (int i = 0; i < size; i++) {
            // MISTAKE HERE: Copies forward arr[i] instead of arr[size - 1 - i]
            result[i] = arr[i];
        }
    }
}`,
    },
    correctCode: {
      c: `#include <stdio.h>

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
      javascript: `function reverseArray(arr, size, result) {
    // CORRECT: Reverse mapping with size - 1 - i
    for (let i = 0; i < size; i++) {
        result[i] = arr[size - 1 - i];
    }
}`,
      python: `def reverse_array(arr: list, size: int, result: list) -> None:
    for i in range(size):
        result[i] = arr[size - 1 - i]`,
      cpp: `#include <vector>
using namespace std;

void reverseArray(const vector<int>& arr, int size, vector<int>& result) {
    // CORRECT: Backward indexing correctly reverses elements into result
    for (int i = 0; i < size; i++) {
        result[i] = arr[size - 1 - i];
    }
}`,
      java: `public class Solution {
    public static void reverseArray(int[] arr, int size, int[] result) {
        // CORRECT: Backward indexing correctly reverses elements into result
        for (int i = 0; i < size; i++) {
            result[i] = arr[size - 1 - i];
        }
    }
}`,
    },
    predefinedFeedback: {
      wellDone: "Outstanding! You correctly utilized the mirror index formula `result[i] = arr[size - 1 - i];` to reverse the array into the destination buffer.",
      problem: "Zero flaws. Odd-length, single-element, and multi-element arrays reverse with 100% accuracy (4/4 test cases).",
      why: "When `i = 0`, `size - 1 - 0` points to the final element. As `i` increments, the source pointer moves backward while the destination pointer moves forward.",
      improvement: "Superb! You could also compare this with in-place two-pointer reversal (`int temp = arr[left]; arr[left] = arr[right]; ...`) which avoids needing an extra `result` buffer.",
      nextStep: "Click 'Submit & Socratic Defend' to discuss the memory complexity tradeoffs between buffer copying and in-place reversal."
    },
    flawExplanation: {
      identifiedMistake: "The assignment on line 10 assigns result[i] = arr[i];. This copies items in their original order instead of reverse.",
      rootCause: "Failure to calculate the symmetric mirror index (size - 1 - i).",
      remediationSuggestion: "Assign from the rear: result[i] = arr[size - 1 - i];."
    },
    testCases: [
      {
        id: 'tc-rev-1',
        name: 'Reversing {1, 2, 3, 4}',
        inputDescription: '{1, 2, 3, 4}, size = 4',
        expectedOutput: '{4, 3, 2, 1}'
      },
      {
        id: 'tc-rev-2',
        name: 'Odd-length array {10, 20, 30}',
        inputDescription: '{10, 20, 30}, size = 3',
        expectedOutput: '{30, 20, 10}'
      },
      {
        id: 'tc-rev-3',
        name: 'Single item {100}',
        inputDescription: '{100}, size = 1',
        expectedOutput: '{100}'
      },
      {
        id: 'tc-rev-4',
        name: 'Two elements {5, 99}',
        inputDescription: '{5, 99}, size = 2',
        expectedOutput: '{99, 5}'
      }
    ],
    reflectionPrompt: "In C, what is the memory advantage of reversing an array in-place using two pointers compared to allocating a separate result buffer?",
    rubricCriteria: [
      { name: 'Symmetric Index Mapping', weight: 40, description: 'Correctly maps index i to size - 1 - i.' },
      { name: 'Odd & Even Symmetry', weight: 30, description: 'Reverses both odd and even length arrays.' },
      { name: 'Memory Tradeoff Evaluation', weight: 30, description: 'Understands O(1) in-place vs O(N) buffer tradeoff.' }
    ]
  },

  {
    id: 'sum_digits',
    title: 'Lab 5: Sum of Digits (Modulo & Negative Guard in C)',
    targetTopic: 'While Loops, Modulo (% 10), and Negative Input Handling',
    dataStructure: 'math',
    bloomLevel: 'apply',
    difficulty: 'Semester 1 — Basic C',
    aiSolvability: {
      score: 54,
      category: 'Medium (50–64%)',
      taskStrength: 'Tests digit extraction via % 10 and / 10 alongside negative-number boundary normalization.',
      limitation: 'Basic digit-sum loops for positive integers are common in LLM training data.',
      suggestedImprovement: 'Testing negative integers (-456, -9) and zero (0) reveals whether the student understands loop entry invariants and sign handling.'
    },
    description: `Write a function \`int sumDigits(int n)\` that returns the sum of all decimal digits of an integer \`n\` (treating the magnitude of negative integers as positive, so \`-456\` returns \`4 + 5 + 6 = 15\`).

**The Beginner Mistake in Starter Code:**
The starter code runs \`while (n > 0)\` directly on \`n\`. For positive integers like \`1234\`, it returns \`10\`. However, for negative integers like \`-456\`, the condition \`n > 0\` is immediately false, so the loop never executes and returns \`0\`!

**Your Tasks:**
1. **Normalize negative inputs**: Before the loop, add \`if (n < 0) { n = -n; }\` so negative numbers become positive.
2. **Verify edge cases**: Ensure \`1234\` returns \`10\`, \`-456\` returns \`15\`, \`0\` returns \`0\`, and \`-9\` returns \`9\`.`,
    starterCode: {
      c: `#include <stdio.h>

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
      cpp: `int sumDigits(int n) {
    int total = 0;

    // MISTAKE HERE: Negative inputs skip this loop completely!
    while (n > 0) {
        total += n % 10;
        n = n / 10;
    }

    return total;
}`,
      java: `public class Solution {
    public static int sumDigits(int n) {
        int total = 0;

        // MISTAKE HERE: Negative inputs skip this loop completely!
        while (n > 0) {
            total += n % 10;
            n = n / 10;
        }

        return total;
    }
}`,
      python: `def sum_digits(n: int) -> int:
    total = 0
    # MISTAKE: Negative inputs skip while n > 0!
    while n > 0:
        total += n % 10
        n = n // 10
    return total`,
      javascript: `function sumDigits(n) {
    let total = 0;
    // MISTAKE: Negative inputs skip while (n > 0)!
    while (n > 0) {
        total += n % 10;
        n = Math.trunc(n / 10);
    }
    return total;
}`,
    },
    correctCode: {
      c: `#include <stdio.h>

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
      cpp: `int sumDigits(int n) {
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
      java: `public class Solution {
    public static int sumDigits(int n) {
        if (n < 0) {
            n = -n;
        }

        int total = 0;

        while (n > 0) {
            total += n % 10;
            n = n / 10;
        }

        return total;
    }
}`,
      python: `def sum_digits(n: int) -> int:
    if n < 0:
        n = -n
    total = 0
    while n > 0:
        total += n % 10
        n = n // 10
    return total`,
      javascript: `function sumDigits(n) {
    if (n < 0) {
        n = -n;
    }
    let total = 0;
    while (n > 0) {
        total += n % 10;
        n = Math.trunc(n / 10);
    }
    return total;
}`,
    },
    predefinedFeedback: {
      wellDone: "Great job! You normalized negative inputs (`if (n < 0) n = -n;`) and extracted each base-10 digit cleanly with `% 10` and integer division.",
      problem: "Zero flaws. Positive, negative, single-digit, and zero inputs all passed (4/4 test cases).",
      why: "Normalizing the sign before entering `while (n > 0)` ensures both positive and negative numbers enter the digit-extraction loop with consistent modulo behavior.",
      improvement: "Nice! Keep in mind one edge case in 32-bit signed C: `INT_MIN` (-2147483648) cannot be negated cleanly in `int` without overflow.",
      nextStep: "Click 'Submit & Socratic Defend' to explain modulo arithmetic and edge cases."
    },
    flawExplanation: {
      identifiedMistake: "The loop condition `while (n > 0)` is skipped whenever `n` is negative, returning 0 for `-456` instead of 15.",
      rootCause: "Assuming inputs are non-negative without normalizing the sign prior to entering the loop.",
      remediationSuggestion: "Add `if (n < 0) { n = -n; }` before the `while (n > 0)` loop."
    },
    testCases: [
      {
        id: 'tc-dig-1',
        name: 'Positive integer 1234',
        inputDescription: 'n = 1234',
        expectedOutput: '10'
      },
      {
        id: 'tc-dig-2',
        name: 'Negative integer -456',
        inputDescription: 'n = -456',
        expectedOutput: '15'
      },
      {
        id: 'tc-dig-3',
        name: 'Zero input 0',
        inputDescription: 'n = 0',
        expectedOutput: '0'
      },
      {
        id: 'tc-dig-4',
        name: 'Single negative digit -9',
        inputDescription: 'n = -9',
        expectedOutput: '9'
      }
    ],
    reflectionPrompt: "Why does `while (n > 0)` fail on negative integers like -456, and why is `if (n < 0) n = -n;` safer than `while (n != 0)` across languages?",
    rubricCriteria: [
      { name: 'Sign Normalization Guard', weight: 40, description: 'Handles negative integers consistently before digit extraction.' },
      { name: 'Base-10 Digit Extraction', weight: 30, description: 'Accurately extracts and removes digits using % 10 and integer / 10.' },
      { name: 'Boundary Cases (0 & Single Digit)', weight: 30, description: 'Returns 0 for input 0 and handles single-digit negatives.' }
    ]
  },

  {
    id: 'binary_search',
    title: 'Lab 6: Binary Search (Loop Boundary & Midpoint Invariant in C)',
    targetTopic: 'Divide-and-Conquer Search, Closed Intervals, and Midpoint Calculation',
    dataStructure: 'array',
    bloomLevel: 'analyse',
    difficulty: 'Semester 1 — Intermediate C',
    aiSolvability: {
      score: 48,
      category: 'Low (<50%)',
      taskStrength: 'Tests off-by-one loop invariants (left <= right vs left < right) on shrinking search intervals.',
      limitation: 'Standard binary search templates are widely memorized.',
      suggestedImprovement: 'Diagnosing why a strict `<` bound fails only on single-element intervals and tail elements pushes cognitive load to Analyse/Evaluate.'
    },
    description: `Implement \`int binarySearch(int arr[], int size, int target)\` to return the 0-based index of \`target\` in a sorted ascending array \`arr\`, or \`-1\` if not found.

**The Beginner Mistake in Starter Code:**
The starter code uses \`while (left < right)\` instead of \`while (left <= right)\`. It passes when the target happens to sit near the middle (e.g. \`{1, 3, 5, 7, 9}\`, target \`5\`), but exits early whenever the search window shrinks to a single element (\`left == right\`)—causing single-element arrays like \`{7}\` and tail elements like \`{2, 4, 6, 8}\` (target \`8\`) to return \`-1\`!

**Your Tasks:**
1. **Fix the interval condition**: Change \`while (left < right)\` to \`while (left <= right)\` so the 1-element closed interval \`[left, right]\` is checked.
2. **Verify edge cases**: Confirm middle hits, last-element hits, single-element arrays, and missing targets all return exact indices.`,
    starterCode: {
      c: `#include <stdio.h>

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
      cpp: `#include <vector>
using namespace std;

int binarySearch(const vector<int>& arr, int size, int target) {
    int left = 0;
    int right = size - 1;

    // MISTAKE HERE: Strict '<' skips checking when left == right!
    while (left < right) {
        int mid = left + (right - left) / 2;
        if (arr[mid] == target) return mid;
        if (arr[mid] < target) left = mid + 1;
        else right = mid - 1;
    }

    return -1;
}`,
      java: `public class Solution {
    public static int binarySearch(int[] arr, int size, int target) {
        int left = 0;
        int right = size - 1;

        // MISTAKE HERE: Strict '<' skips checking when left == right!
        while (left < right) {
            int mid = left + (right - left) / 2;
            if (arr[mid] == target) return mid;
            if (arr[mid] < target) left = mid + 1;
            else right = mid - 1;
        }

        return -1;
    }
}`,
      python: `def binary_search(arr: list, size: int, target: int) -> int:
    left = 0
    right = size - 1
    # MISTAKE: Strict '<' skips checking when left == right!
    while left < right:
        mid = left + (right - left) // 2
        if arr[mid] == target:
            return mid
        if arr[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1`,
      javascript: `function binarySearch(arr, size, target) {
    let left = 0;
    let right = size - 1;
    // MISTAKE: Strict '<' skips checking when left == right!
    while (left < right) {
        let mid = left + Math.floor((right - left) / 2);
        if (arr[mid] === target) return mid;
        if (arr[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    return -1;
}`,
    },
    correctCode: {
      c: `#include <stdio.h>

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
      cpp: `#include <vector>
using namespace std;

int binarySearch(const vector<int>& arr, int size, int target) {
    int left = 0;
    int right = size - 1;

    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (arr[mid] == target) return mid;
        if (arr[mid] < target) left = mid + 1;
        else right = mid - 1;
    }

    return -1;
}`,
      java: `public class Solution {
    public static int binarySearch(int[] arr, int size, int target) {
        int left = 0;
        int right = size - 1;

        while (left <= right) {
            int mid = left + (right - left) / 2;
            if (arr[mid] == target) return mid;
            if (arr[mid] < target) left = mid + 1;
            else right = mid - 1;
        }

        return -1;
    }
}`,
      python: `def binary_search(arr: list, size: int, target: int) -> int:
    left = 0
    right = size - 1
    while left <= right:
        mid = left + (right - left) // 2
        if arr[mid] == target:
            return mid
        if arr[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1`,
      javascript: `function binarySearch(arr, size, target) {
    let left = 0;
    let right = size - 1;
    while (left <= right) {
        let mid = left + Math.floor((right - left) / 2);
        if (arr[mid] === target) return mid;
        if (arr[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    return -1;
}`,
    },
    predefinedFeedback: {
      wellDone: "Excellent work! Using `while (left <= right)` preserves the closed-interval invariant `[left, right]` and finds targets even when narrowed to 1 element.",
      problem: "Zero flaws. Middle targets, tail elements, single-element arrays, and missing targets all passed (4/4 test cases).",
      why: "Because `right` is initialized to `size - 1` (inclusive), the interval `[left, right]` is non-empty whenever `left <= right`. Strict `<` skips the final element when `left == right`.",
      improvement: "Great use of `left + (right - left) / 2`, which avoids signed 32-bit integer overflow when `left + right` exceeds `INT_MAX`.",
      nextStep: "Click 'Submit & Socratic Defend' to justify closed vs half-open binary search intervals."
    },
    flawExplanation: {
      identifiedMistake: "The loop condition `while (left < right)` stops before checking the single remaining element when `left == right`, returning `-1` for `{7}` (target `7`) and `{2, 4, 6, 8}` (target `8`).",
      rootCause: "Mixing a closed-interval initialization (`right = size - 1`) with an open-interval loop guard (`left < right`).",
      remediationSuggestion: "Change the loop guard to `while (left <= right)`."
    },
    testCases: [
      {
        id: 'tc-bs-1',
        name: 'Middle target {1, 3, 5, 7, 9}, target = 5',
        inputDescription: '{1, 3, 5, 7, 9}, size = 5, target = 5',
        expectedOutput: '2'
      },
      {
        id: 'tc-bs-2',
        name: 'Last element {2, 4, 6, 8}, target = 8',
        inputDescription: '{2, 4, 6, 8}, size = 4, target = 8',
        expectedOutput: '3'
      },
      {
        id: 'tc-bs-3',
        name: 'Single element {7}, target = 7',
        inputDescription: '{7}, size = 1, target = 7',
        expectedOutput: '0'
      },
      {
        id: 'tc-bs-4',
        name: 'Missing target {10, 20, 30, 40}, target = 25',
        inputDescription: '{10, 20, 30, 40}, size = 4, target = 25',
        expectedOutput: '-1'
      }
    ],
    reflectionPrompt: "Why does `while (left < right)` fail when `right = size - 1` and the search narrows to a single element, and why is `left + (right - left) / 2` safer than `(left + right) / 2`?",
    rubricCriteria: [
      { name: 'Closed-Interval Loop Invariant', weight: 40, description: 'Correctly uses left <= right when right = size - 1.' },
      { name: 'Safe Midpoint & Bounds Update', weight: 30, description: 'Updates left = mid + 1 and right = mid - 1 without infinite loops.' },
      { name: 'Edge Cases (1-Element & Missing)', weight: 30, description: 'Handles single-element hits and returns -1 for missing targets.' }
    ]
  },
  {
    id: 'stack_ops',
    title: 'Lab 7: Stack Push & Pop Evaluation (Top-Pointer Invariant)',
    targetTopic: 'LIFO Stack, Top Index Sentinel (-1), and Underflow Guard',
    dataStructure: 'stack',
    bloomLevel: 'analyse',
    difficulty: 'Data Structures — Stack',
    aiSolvability: {
      score: 48,
      category: 'Low (<50%)',
      taskStrength: 'Tests LIFO stack pointer conventions (top = -1 vs top = 0), empty-stack return guards, and pop underflow safety.',
      limitation: 'Standalone push/pop snippets without underflow testing hide off-by-one top errors.',
      suggestedImprovement: 'Including underflow pop sequences {-1, -1, 42} and empty final states forces students to verify the top sentinel invariant.'
    },
    description: `An array-backed **Stack** processes a sequence of integer operations \`ops[]\` of length \`size\`:
- When \`ops[i] >= 0\`, **push** \`ops[i]\` onto \`stack[]\`.
- When \`ops[i] == -1\`, **pop** the top element from \`stack[]\` (ignoring the pop if the stack is already empty).

Return the **top element** remaining on the stack after all operations, or \`-1\` if the stack ends up empty.

However, the starter code contains **classic stack pointer mistakes**:
1. It initializes \`top = 0\` and increments *after* writing (\`stack[top] = ops[i]; top++;\`), causing \`return stack[top];\` to read the empty slot above the real top!
2. It pops with \`top--\` without checking whether the stack is empty (underflow), corrupting negative indices.

**Your Tasks:**
1. **Fix the top sentinel**: Initialize \`int top = -1;\` and increment *before* storing (\`top++; stack[top] = ops[i];\`).
2. **Guard against underflow**: Only decrement \`top\` when \`top >= 0\`.
3. **Guard the final peek**: Return \`-1\` when \`top < 0\`, otherwise return \`stack[top]\`.`,
    starterCode: {
      c: `#include <stdio.h>

/**
 * Lab 7: Array-Backed Stack Push/Pop (ops[i] >= 0 pushes, -1 pops).
 * Notice the beginner top-pointer and underflow mistakes below:
 */
int stackFinalTop(int ops[], int size, int stack[]) {
    // MISTAKE: top = 0 points to the NEXT free slot, not the top element!
    int top = 0;

    for (int i = 0; i < size; i++) {
        if (ops[i] >= 0) {
            stack[top] = ops[i];
            top++;
        } else {
            // MISTAKE: No underflow guard! top can become negative
            top--;
        }
    }

    // MISTAKE: Off-by-one read (reads uninitialized slot above top, or crashes if empty)
    return stack[top];
}`,
      javascript: `function stackFinalTop(ops, size, stack) {
    // MISTAKE: top = 0 points to next free slot & lacks underflow guard
    let top = 0;
    for (let i = 0; i < size; i++) {
        if (ops[i] >= 0) {
            stack[top] = ops[i];
            top++;
        } else {
            top--;
        }
    }
    return stack[top];
}`,
      python: `def stack_final_top(ops: list, size: int, stack: list) -> int:
    # MISTAKE: top = 0 points to next free slot & lacks underflow guard
    top = 0
    for i in range(size):
        if ops[i] >= 0:
            stack[top] = ops[i]
            top += 1
        else:
            top -= 1
    return stack[top]`,
      cpp: `#include <vector>
using namespace std;

int stackFinalTop(const vector<int>& ops, int size, vector<int>& stack) {
    // MISTAKE: top = 0 points to next free slot & lacks underflow guard
    int top = 0;
    for (int i = 0; i < size; i++) {
        if (ops[i] >= 0) {
            stack[top] = ops[i];
            top++;
        } else {
            top--;
        }
    }
    return stack[top];
}`,
      java: `public class Solution {
    public static int stackFinalTop(int[] ops, int size, int[] stack) {
        // MISTAKE: top = 0 points to next free slot & lacks underflow guard
        int top = 0;
        for (int i = 0; i < size; i++) {
            if (ops[i] >= 0) {
                stack[top] = ops[i];
                top++;
            } else {
                top--;
            }
        }
        return stack[top];
    }
}`
    },
    correctCode: {
      c: `#include <stdio.h>

/**
 * Lab 7: Correct Solution - Array-Backed Stack with top = -1 sentinel
 */
int stackFinalTop(int ops[], int size, int stack[]) {
    int top = -1;

    for (int i = 0; i < size; i++) {
        if (ops[i] >= 0) {
            top++;
            stack[top] = ops[i];
        } else {
            if (top >= 0) {
                top--;
            }
        }
    }

    if (top < 0) {
        return -1;
    }
    return stack[top];
}`,
      javascript: `function stackFinalTop(ops, size, stack) {
    let top = -1;
    for (let i = 0; i < size; i++) {
        if (ops[i] >= 0) {
            top++;
            stack[top] = ops[i];
        } else if (top >= 0) {
            top--;
        }
    }
    if (top < 0) return -1;
    return stack[top];
}`,
      python: `def stack_final_top(ops: list, size: int, stack: list) -> int:
    top = -1
    for i in range(size):
        if ops[i] >= 0:
            top += 1
            stack[top] = ops[i]
        elif top >= 0:
            top -= 1
    if top < 0:
        return -1
    return stack[top]`,
      cpp: `#include <vector>
using namespace std;

int stackFinalTop(const vector<int>& ops, int size, vector<int>& stack) {
    int top = -1;
    for (int i = 0; i < size; i++) {
        if (ops[i] >= 0) {
            top++;
            stack[top] = ops[i];
        } else if (top >= 0) {
            top--;
        }
    }
    if (top < 0) return -1;
    return stack[top];
}`,
      java: `public class Solution {
    public static int stackFinalTop(int[] ops, int size, int[] stack) {
        int top = -1;
        for (int i = 0; i < size; i++) {
            if (ops[i] >= 0) {
                top++;
                stack[top] = ops[i];
            } else if (top >= 0) {
                top--;
            }
        }
        if (top < 0) return -1;
        return stack[top];
    }
}`
    },
    predefinedFeedback: {
      wellDone: "Excellent stack engineering! Using `top = -1` as the empty sentinel ensures `stack[top]` always points directly to the current LIFO top element.",
      problem: "Zero remaining flaws. Push sequences, pop-to-empty, and underflow-guarded sequences all passed (4/4 test cases).",
      why: "With `top = -1` and pre-increment push (`top++; stack[top] = val;`), the invariant `top == count - 1` holds at every step, while `if (top >= 0)` prevents out-of-bounds underflow.",
      improvement: "In production stack ADTs, also add an overflow check (`top < capacity - 1`) before pushing onto fixed-size buffers.",
      nextStep: "Click 'Submit & Socratic Defend' to justify LIFO sentinel conventions and stack bounds."
    },
    flawExplanation: {
      identifiedMistake: "Initializing `top = 0` with post-increment stores elements at `0 .. count - 1` while leaving `top` equal to `count`, so `stack[top]` reads garbage/0 beyond the top item, and unguarded `top--` causes negative index underflow.",
      rootCause: "Confusing 'next free slot' (`size` pointer) with 'current top element index' (`top = -1` sentinel), and omitting empty-stack guards on pop.",
      remediationSuggestion: "Initialize `int top = -1;`, guard pop with `if (top >= 0) top--;`, and return `-1` when `top < 0`."
    },
    testCases: [
      {
        id: 'tc-stk-1',
        name: 'Push & Pop LIFO {10, 20, -1}',
        inputDescription: 'ops = {10, 20, -1}, size = 3',
        expectedOutput: '10'
      },
      {
        id: 'tc-stk-2',
        name: 'Multiple Pushes {5, 12, 8}',
        inputDescription: 'ops = {5, 12, 8}, size = 3',
        expectedOutput: '8'
      },
      {
        id: 'tc-stk-3',
        name: 'Pop Until Empty {7, -1}',
        inputDescription: 'ops = {7, -1}, size = 2',
        expectedOutput: '-1'
      },
      {
        id: 'tc-stk-4',
        name: 'Empty Underflow Guard {-1, -1, 42}',
        inputDescription: 'ops = {-1, -1, 42}, size = 3',
        expectedOutput: '42'
      }
    ],
    reflectionPrompt: "Why does initializing `top = -1` simplify checking whether a stack is empty compared to `top = 0`, and what memory hazard occurs if `pop` runs without `if (top >= 0)`?",
    rubricCriteria: [
      { name: 'Top Sentinel Invariant', weight: 40, description: 'Maintains exact correspondence between top index and latest pushed element.' },
      { name: 'Underflow & Empty Guard', weight: 35, description: 'Guards pop against empty stack and returns -1 when empty.' },
      { name: 'LIFO Semantics', weight: 25, description: 'Pushes and pops follow Last-In, First-Out ordering across all test cases.' }
    ]
  },
  {
    id: 'circular_queue',
    title: 'Lab 8: Circular Queue Wrap-Around (Modulo Indexing Invariant)',
    targetTopic: 'FIFO Queue, Circular Modulo ((idx + 1) % 4), and False-Full Bug',
    dataStructure: 'queue',
    bloomLevel: 'analyse',
    difficulty: 'Data Structures — Queue',
    aiSolvability: {
      score: 46,
      category: 'Low (<50%)',
      taskStrength: 'Exposes the classic linear-queue false-full failure when dequeued front slots are not reclaimed via modulo arithmetic.',
      limitation: 'Simple single-pass queue tests never reach capacity wrap-around.',
      suggestedImprovement: 'Multi-cycle enqueue/dequeue sequences on capacity = 4 force modulo index wrapping and explicit count tracking.'
    },
    description: `A fixed-capacity **Circular Queue** has **\`capacity = 4\`** slots (\`queue[0..3]\`) and processes \`ops[]\` of length \`size\`:
- When \`ops[i] >= 0\`, **enqueue** \`ops[i]\` at the rear (if the queue has fewer than 4 active elements).
- When \`ops[i] == -1\`, **dequeue** the front element (if the queue is non-empty).

Return the **front element** remaining in the queue after all operations, or \`-1\` if empty.

The starter code implements a **naive linear queue** (\`rear++\` without \`% 4\` wrap-around). Once 4 items are enqueued and dequeued, \`rear == 4\` permanently blocks new insertions even though the buffer is completely empty (**false-full bug**)!

**Your Tasks:**
1. **Track active items**: Use \`int count = 0;\` alongside \`front = 0\` and \`rear = 0\`.
2. **Wrap indices with modulo**: Update \`rear = (rear + 1) % 4;\` on enqueue (\`count < 4\`) and \`front = (front + 1) % 4;\` on dequeue (\`count > 0\`).
3. **Return front safely**: Return \`-1\` if \`count == 0\`, else \`queue[front]\`.`,
    starterCode: {
      c: `#include <stdio.h>

/**
 * Lab 8: Circular Queue of capacity = 4 (ops[i] >= 0 enqueues, -1 dequeues).
 * Notice the linear-queue "false-full" mistake below:
 */
int circularQueueFront(int ops[], int size, int queue[]) {
    int front = 0;
    int rear = 0;

    for (int i = 0; i < size; i++) {
        if (ops[i] >= 0) {
            // MISTAKE: Linear check never wraps rear back to index 0!
            if (rear < 4) {
                queue[rear] = ops[i];
                rear++;
            }
        } else {
            if (front < rear) {
                front++;
            }
        }
    }

    if (front >= rear) {
        return -1;
    }
    return queue[front];
}`,
      javascript: `function circularQueueFront(ops, size, queue) {
    // MISTAKE: Linear front/rear never wrap modulo 4 -> false-full bug!
    let front = 0;
    let rear = 0;
    for (let i = 0; i < size; i++) {
        if (ops[i] >= 0) {
            if (rear < 4) {
                queue[rear] = ops[i];
                rear++;
            }
        } else if (front < rear) {
            front++;
        }
    }
    if (front >= rear) return -1;
    return queue[front];
}`,
      python: `def circular_queue_front(ops: list, size: int, queue: list) -> int:
    # MISTAKE: Linear front/rear never wrap modulo 4 -> false-full bug!
    front = 0
    rear = 0
    for i in range(size):
        if ops[i] >= 0:
            if rear < 4:
                queue[rear] = ops[i]
                rear += 1
        elif front < rear:
            front += 1
    if front >= rear:
        return -1
    return queue[front]`,
      cpp: `#include <vector>
using namespace std;

int circularQueueFront(const vector<int>& ops, int size, vector<int>& queue) {
    // MISTAKE: Linear front/rear never wrap modulo 4 -> false-full bug!
    int front = 0;
    int rear = 0;
    for (int i = 0; i < size; i++) {
        if (ops[i] >= 0) {
            if (rear < 4) {
                queue[rear] = ops[i];
                rear++;
            }
        } else if (front < rear) {
            front++;
        }
    }
    if (front >= rear) return -1;
    return queue[front];
}`,
      java: `public class Solution {
    public static int circularQueueFront(int[] ops, int size, int[] queue) {
        // MISTAKE: Linear front/rear never wrap modulo 4 -> false-full bug!
        int front = 0;
        int rear = 0;
        for (int i = 0; i < size; i++) {
            if (ops[i] >= 0) {
                if (rear < 4) {
                    queue[rear] = ops[i];
                    rear++;
                }
            } else if (front < rear) {
                front++;
            }
        }
        if (front >= rear) return -1;
        return queue[front];
    }
}`
    },
    correctCode: {
      c: `#include <stdio.h>

/**
 * Lab 8: Correct Solution - Circular Queue with modulo wrap-around (cap = 4)
 */
int circularQueueFront(int ops[], int size, int queue[]) {
    int front = 0;
    int rear = 0;
    int count = 0;

    for (int i = 0; i < size; i++) {
        if (ops[i] >= 0) {
            if (count < 4) {
                queue[rear] = ops[i];
                rear = (rear + 1) % 4;
                count++;
            }
        } else {
            if (count > 0) {
                front = (front + 1) % 4;
                count--;
            }
        }
    }

    if (count == 0) {
        return -1;
    }
    return queue[front];
}`,
      javascript: `function circularQueueFront(ops, size, queue) {
    let front = 0;
    let rear = 0;
    let count = 0;
    for (let i = 0; i < size; i++) {
        if (ops[i] >= 0) {
            if (count < 4) {
                queue[rear] = ops[i];
                rear = (rear + 1) % 4;
                count++;
            }
        } else if (count > 0) {
            front = (front + 1) % 4;
            count--;
        }
    }
    if (count === 0) return -1;
    return queue[front];
}`,
      python: `def circular_queue_front(ops: list, size: int, queue: list) -> int:
    front = 0
    rear = 0
    count = 0
    for i in range(size):
        if ops[i] >= 0:
            if count < 4:
                queue[rear] = ops[i]
                rear = (rear + 1) % 4
                count += 1
        elif count > 0:
            front = (front + 1) % 4
            count -= 1
    if count == 0:
        return -1
    return queue[front]`,
      cpp: `#include <vector>
using namespace std;

int circularQueueFront(const vector<int>& ops, int size, vector<int>& queue) {
    int front = 0;
    int rear = 0;
    int count = 0;
    for (int i = 0; i < size; i++) {
        if (ops[i] >= 0) {
            if (count < 4) {
                queue[rear] = ops[i];
                rear = (rear + 1) % 4;
                count++;
            }
        } else if (count > 0) {
            front = (front + 1) % 4;
            count--;
        }
    }
    if (count == 0) return -1;
    return queue[front];
}`,
      java: `public class Solution {
    public static int circularQueueFront(int[] ops, int size, int[] queue) {
        int front = 0;
        int rear = 0;
        int count = 0;
        for (int i = 0; i < size; i++) {
            if (ops[i] >= 0) {
                if (count < 4) {
                    queue[rear] = ops[i];
                    rear = (rear + 1) % 4;
                    count++;
                }
            } else if (count > 0) {
                front = (front + 1) % 4;
                count--;
            }
        }
        if (count == 0) return -1;
        return queue[front];
    }
}`
    },
    predefinedFeedback: {
      wellDone: "Strong circular buffer implementation! Tracking `count` alongside `% 4` wrap-around eliminates the false-full failure while achieving O(1) enqueue and dequeue.",
      problem: "Zero remaining flaws. FIFO ordering, wrap-around reuse after draining, and interleaved wrap-around all passed (4/4 test cases).",
      why: "Without modulo arithmetic, dequeued front slots stay permanently unusable once `rear` hits capacity 4. Wrapping `(rear + 1) % 4` and `(front + 1) % 4` reuses the ring buffer cleanly.",
      improvement: "Great use of `count` to distinguish empty (`count == 0`) from full (`count == 4`), avoiding the `front == rear` ambiguity.",
      nextStep: "Click 'Submit & Socratic Defend' to explain ring-buffer modulo invariants and O(1) vs shifting array queues."
    },
    flawExplanation: {
      identifiedMistake: "The linear queue checks `if (rear < 4)` without wrapping modulo 4, so after 4 pushes and 4 pops (`front = 4, rear = 4`), subsequent enqueues are silently dropped!",
      rootCause: "Treating a fixed ring buffer as a one-way linear array and failing to reclaim dequeued front slots with `% capacity`.",
      remediationSuggestion: "Track `count`, wrap `rear = (rear + 1) % 4` when `count < 4`, and wrap `front = (front + 1) % 4` when `count > 0`."
    },
    testCases: [
      {
        id: 'tc-que-1',
        name: 'Basic FIFO {10, 20, -1}',
        inputDescription: 'ops = {10, 20, -1}, size = 3',
        expectedOutput: '20'
      },
      {
        id: 'tc-que-2',
        name: 'Full Drain then Wrap {10, 20, 30, 40, -1, -1, -1, -1, 50}',
        inputDescription: 'ops = {10, 20, 30, 40, -1, -1, -1, -1, 50}, size = 9',
        expectedOutput: '50'
      },
      {
        id: 'tc-que-3',
        name: 'Interleaved Ring Wrap {1, 2, 3, 4, -1, -1, 5, 6, -1, -1}',
        inputDescription: 'ops = {1, 2, 3, 4, -1, -1, 5, 6, -1, -1}, size = 10',
        expectedOutput: '5'
      },
      {
        id: 'tc-que-4',
        name: 'Empty Dequeue Guard {-1, -1, 99}',
        inputDescription: 'ops = {-1, -1, 99}, size = 3',
        expectedOutput: '99'
      }
    ],
    reflectionPrompt: "Why does `front == rear` become ambiguous in a circular queue without a `count` variable (or empty sentinel slot), and how does `(rear + 1) % capacity` keep dequeue at O(1) instead of O(N)?",
    rubricCriteria: [
      { name: 'Circular Modulo Wrap-Around', weight: 40, description: 'Uses (rear + 1) % 4 and (front + 1) % 4 to reuse freed front slots.' },
      { name: 'Full / Empty Disambiguation', weight: 35, description: 'Correctly guards capacity 4 and empty dequeues via count.' },
      { name: 'FIFO Ordering Invariant', weight: 25, description: 'Preserves strict First-In, First-Out front values across wraps.' }
    ]
  },
  {
    id: 'linked_list_sum',
    title: 'Lab 9: Singly Linked List Sum (Null-Pointer & Tail Node Invariant)',
    targetTopic: 'Singly Linked List Pointer Traversal (curr != NULL) and NULL Guard',
    dataStructure: 'linked_list',
    bloomLevel: 'analyse',
    difficulty: 'Data Structures — Linked List',
    aiSolvability: {
      score: 45,
      category: 'Low (<50%)',
      taskStrength: 'Exposes the classic curr->next != NULL bug that skips the tail node and segfaults on an empty (NULL) list.',
      limitation: 'Linked list traversal is often memorized syntactically unless empty and single-node pointers are tested.',
      suggestedImprovement: 'Testing single-node [42] and NULL head lists proves whether students understand pointer dereferencing safety.'
    },
    description: `A student wrote \`sumLinkedList(struct Node* head)\` to sum all \`val\` fields in a **Singly Linked List**.

However, their loop uses **\`while (curr->next != NULL)\`** instead of \`while (curr != NULL)\`, causing **two critical bugs**:
1. **Skipped Tail Node**: Traversal stops at the second-to-last node, completely missing the last node's value (returning \`30\` instead of \`60\` on \`10 -> 20 -> 30 -> NULL\`)!
2. **NULL Pointer Crash (Segfault)**: If \`head\` is \`NULL\` (an empty list) or a 1-node list reaches the end, \`curr->next\` dereferences \`NULL\` or skips the sole node!

**Your Tasks:**
1. **Guard empty lists**: Return \`0\` immediately if \`head == NULL\`.
2. **Fix the traversal loop condition**: Loop \`while (curr != NULL)\` so every node—including the tail node—is visited before advancing \`curr = curr->next\`.`,
    starterCode: {
      c: `#include <stdio.h>

struct Node {
    int val;
    struct Node* next;
};

/**
 * Lab 9: Sum all values in a singly linked list.
 * Notice the beginner pointer traversal bug below:
 */
int sumLinkedList(struct Node* head) {
    int sum = 0;
    struct Node* curr = head;

    // MISTAKE: Checking curr->next != NULL skips the tail node AND crashes if head == NULL!
    while (curr->next != NULL) {
        sum += curr->val;
        curr = curr->next;
    }

    return sum;
}`,
      javascript: `function sumLinkedList(head) {
    let sum = 0;
    let curr = head;
    // MISTAKE: curr.next !== null skips the tail node AND throws TypeError if head === null!
    while (curr.next !== null) {
        sum += curr.val;
        curr = curr.next;
    }
    return sum;
}`,
      python: `def sum_linked_list(head) -> int:
    total = 0
    curr = head
    # MISTAKE: curr.next is not None skips the tail node AND crashes if head is None!
    while curr.next is not None:
        total += curr.val
        curr = curr.next
    return total`,
      cpp: `struct Node {
    int val;
    Node* next;
};

int sumLinkedList(Node* head) {
    int sum = 0;
    Node* curr = head;
    // MISTAKE: curr->next != nullptr skips the tail node AND crashes if head == nullptr!
    while (curr->next != nullptr) {
        sum += curr->val;
        curr = curr->next;
    }
    return sum;
}`,
      java: `public class Solution {
    public static class Node {
        public int val;
        public Node next;
        public Node(int v, Node n) { val = v; next = n; }
    }

    public static int sumLinkedList(Node head) {
        int sum = 0;
        Node curr = head;
        // MISTAKE: curr.next != null skips the tail node AND throws NullPointerException if head == null!
        while (curr.next != null) {
            sum += curr.val;
            curr = curr.next;
        }
        return sum;
    }
}`
    },
    correctCode: {
      c: `#include <stdio.h>

struct Node {
    int val;
    struct Node* next;
};

int sumLinkedList(struct Node* head) {
    if (head == NULL) {
        return 0;
    }

    int sum = 0;
    struct Node* curr = head;

    while (curr != NULL) {
        sum += curr->val;
        curr = curr->next;
    }

    return sum;
}`,
      javascript: `function sumLinkedList(head) {
    if (head === null) return 0;
    let sum = 0;
    let curr = head;
    while (curr !== null) {
        sum += curr.val;
        curr = curr.next;
    }
    return sum;
}`,
      python: `def sum_linked_list(head) -> int:
    if head is None:
        return 0
    total = 0
    curr = head
    while curr is not None:
        total += curr.val
        curr = curr.next
    return total`,
      cpp: `struct Node {
    int val;
    Node* next;
};

int sumLinkedList(Node* head) {
    if (head == nullptr) return 0;
    int sum = 0;
    Node* curr = head;
    while (curr != nullptr) {
        sum += curr->val;
        curr = curr->next;
    }
    return sum;
}`,
      java: `public class Solution {
    public static class Node {
        public int val;
        public Node next;
        public Node(int v, Node n) { val = v; next = n; }
    }

    public static int sumLinkedList(Node head) {
        if (head == null) return 0;
        int sum = 0;
        Node curr = head;
        while (curr != null) {
            sum += curr.val;
            curr = curr.next;
        }
        return sum;
    }
}`
    },
    predefinedFeedback: {
      wellDone: "Clean pointer traversal! Looping `while (curr != NULL)` visits every node including the tail and safely handles empty `NULL` lists without dereferencing invalid memory.",
      problem: "Zero remaining flaws. Multi-node, 2-node, single-node, and empty `NULL` lists all passed (4/4 test cases).",
      why: "Checking `curr != NULL` ensures `curr` is a valid non-null node address *before* reading `curr->val` or `curr->next`, terminating cleanly only after the tail node advances `curr` to `NULL`.",
      improvement: "Great memory safety. Note that unlike contiguous arrays (`O(1)` random access), linked lists traverse sequentially in `O(N)` via non-contiguous heap pointers.",
      nextStep: "Click 'Submit & Socratic Defend' to contrast `curr != NULL` vs `curr->next != NULL` and array vs linked list memory layouts."
    },
    flawExplanation: {
      identifiedMistake: "The condition `while (curr->next != NULL)` terminates when `curr` reaches the tail node (never adding its `val`), returns `0` on a 1-node list, and crashes with a NULL-pointer dereference when `head == NULL`.",
      rootCause: "Using the tail-insertion stopping condition (`curr->next != NULL`, used when appending a node) instead of the full-visit condition (`curr != NULL`).",
      remediationSuggestion: "Guard `if (head == NULL) return 0;` and loop `while (curr != NULL)`."
    },
    testCases: [
      {
        id: 'tc-ll-1',
        name: '3-Node List [10 -> 20 -> 30]',
        inputDescription: 'head = [10 -> 20 -> 30 -> NULL]',
        expectedOutput: '60'
      },
      {
        id: 'tc-ll-2',
        name: '2-Node List [5 -> 15]',
        inputDescription: 'head = [5 -> 15 -> NULL]',
        expectedOutput: '20'
      },
      {
        id: 'tc-ll-3',
        name: 'Single Node [42]',
        inputDescription: 'head = [42 -> NULL]',
        expectedOutput: '42'
      },
      {
        id: 'tc-ll-4',
        name: 'Empty List (NULL)',
        inputDescription: 'head = NULL',
        expectedOutput: '0'
      }
    ],
    reflectionPrompt: "When is `while (curr->next != NULL)` actually the right condition (e.g., finding the last node to append), and why is it wrong for visiting/summing all nodes? Also compare cache locality between arrays and linked lists.",
    rubricCriteria: [
      { name: 'NULL Dereference Guard', weight: 35, description: 'Prevents dereferencing NULL when head is empty.' },
      { name: 'Tail Node Visit Invariant', weight: 40, description: 'Uses while (curr != NULL) so the final node is included in the sum.' },
      { name: 'Pointer Advancement', weight: 25, description: 'Advances curr = curr->next without mutating head or looping infinitely.' }
    ]
  },
  {
    id: 'reverse_with_stack',
    title: 'Lab 10: Reverse Sequence Using a Stack (Same Problem as Lab 4, Different DS)',
    targetTopic: 'Data Structure Trade-off: LIFO Stack vs. Mirror Indexing & Two Pointers',
    dataStructure: 'stack',
    bloomLevel: 'evaluate',
    difficulty: 'Data Structures — Trade-off Lab',
    aiSolvability: {
      score: 42,
      category: 'Low (<50%)',
      taskStrength: 'Connects Lab 4 (Array Mirror Index) with a LIFO Stack implementation of the exact same reversal problem, forcing architectural space-time evaluation.',
      limitation: 'AI tools often write stack code without reflecting on why auxiliary Stack space O(N) loses to O(1) two-pointer swaps.',
      suggestedImprovement: 'Requires fixing the stack pop alignment bug AND justifying Stack O(N) vs Two-Pointer O(1) memory overhead in Socratic Defense.'
    },
    description: `**Same Problem as Lab 4 — Implemented with a Different Data Structure (Stack):**

In Lab 4, you reversed \`arr[]\` into \`result[]\` using array mirror indexing (\`arr[size - 1 - i]\`). Here, solve the **exact same reversal task** using a **LIFO Stack** (\`stack[]\`):
1. Push all \`size\` elements from \`arr[]\` onto \`stack[]\`.
2. Pop them one by one into \`result[]\` so LIFO ordering reverses the sequence.

The starter code has a **push/pop alignment bug**: \`top\` starts at \`0\` and increments after every push, ending at \`top == size\`. When popping starts with \`result[i] = stack[top]; top--;\`, \`result[0]\` reads uninitialized \`stack[size]\` (\`0\`) and misses \`arr[0]\`!

**Your Tasks:**
1. **Fix the Stack push/pop pointer**: Start \`top = -1;\`, push with \`top++; stack[top] = arr[i];\`, then pop with \`result[i] = stack[top]; top--;\`.
2. **Compare Data Structures**: Prepare to explain why both Lab 4 and Lab 10 use \`O(N)\` extra space, while an in-place two-pointer swap achieves \`O(1)\` auxiliary space.`,
    starterCode: {
      c: `#include <stdio.h>

/**
 * Lab 10: Reverse arr[] into result[] using a Stack buffer (same problem as Lab 4).
 * Notice the beginner Stack push/pop alignment bug below:
 */
void reverseWithStack(int arr[], int size, int stack[], int result[]) {
    int top = 0;

    // Push all elements onto stack
    for (int i = 0; i < size; i++) {
        stack[top] = arr[i];
        top++;
    }

    // MISTAKE: top points past the last pushed element (stack[size] is uninitialized)!
    for (int i = 0; i < size; i++) {
        result[i] = stack[top];
        top--;
    }
}`,
      javascript: `function reverseWithStack(arr, size, stack, result) {
    let top = 0;
    for (let i = 0; i < size; i++) {
        stack[top] = arr[i];
        top++;
    }
    // MISTAKE: top == size, so result[0] reads stack[size] (undefined/0)!
    for (let i = 0; i < size; i++) {
        result[i] = stack[top];
        top--;
    }
}`,
      python: `def reverse_with_stack(arr: list, size: int, stack: list, result: list) -> None:
    top = 0
    for i in range(size):
        stack[top] = arr[i]
        top += 1
    # MISTAKE: top == size, so reading stack[top] before decrementing accesses out of range!
    for i in range(size):
        result[i] = stack[top]
        top -= 1`,
      cpp: `#include <vector>
using namespace std;

void reverseWithStack(const vector<int>& arr, int size, vector<int>& stack, vector<int>& result) {
    int top = 0;
    for (int i = 0; i < size; i++) {
        stack[top] = arr[i];
        top++;
    }
    // MISTAKE: top == size reads stack[size] before decrementing!
    for (int i = 0; i < size; i++) {
        result[i] = stack[top];
        top--;
    }
}`,
      java: `public class Solution {
    public static void reverseWithStack(int[] arr, int size, int[] stack, int[] result) {
        int top = 0;
        for (int i = 0; i < size; i++) {
            stack[top] = arr[i];
            top++;
        }
        // MISTAKE: top == size reads stack[size] (ArrayIndexOutOfBoundsException)!
        for (int i = 0; i < size; i++) {
            result[i] = stack[top];
            top--;
        }
    }
}`
    },
    correctCode: {
      c: `#include <stdio.h>

/**
 * Lab 10: Correct Solution - Reverse sequence using LIFO Stack (top = -1 sentinel)
 */
void reverseWithStack(int arr[], int size, int stack[], int result[]) {
    int top = -1;

    for (int i = 0; i < size; i++) {
        top++;
        stack[top] = arr[i];
    }

    for (int i = 0; i < size; i++) {
        result[i] = stack[top];
        top--;
    }
}`,
      javascript: `function reverseWithStack(arr, size, stack, result) {
    let top = -1;
    for (let i = 0; i < size; i++) {
        top++;
        stack[top] = arr[i];
    }
    for (let i = 0; i < size; i++) {
        result[i] = stack[top];
        top--;
    }
}`,
      python: `def reverse_with_stack(arr: list, size: int, stack: list, result: list) -> None:
    top = -1
    for i in range(size):
        top += 1
        stack[top] = arr[i]
    for i in range(size):
        result[i] = stack[top]
        top -= 1`,
      cpp: `#include <vector>
using namespace std;

void reverseWithStack(const vector<int>& arr, int size, vector<int>& stack, vector<int>& result) {
    int top = -1;
    for (int i = 0; i < size; i++) {
        top++;
        stack[top] = arr[i];
    }
    for (int i = 0; i < size; i++) {
        result[i] = stack[top];
        top--;
    }
}`,
      java: `public class Solution {
    public static void reverseWithStack(int[] arr, int size, int[] stack, int[] result) {
        int top = -1;
        for (int i = 0; i < size; i++) {
            top++;
            stack[top] = arr[i];
        }
        for (int i = 0; i < size; i++) {
            result[i] = stack[top];
            top--;
        }
    }
}`
    },
    predefinedFeedback: {
      wellDone: "Nice work aligning push (`top++` before store) and pop (`stack[top]` before `top--`)! LIFO ordering naturally inverts the sequence.",
      problem: "Zero remaining flaws. All 4 sequence reversal test cases matched Lab 4 outputs using a Stack (4/4 test cases).",
      why: "Starting `top = -1` ensures `top == size - 1` after pushing all elements, so the first pop reads `stack[size - 1]` (the last element) rather than out-of-bounds `stack[size]`.",
      improvement: "Now evaluate the architecture: Lab 4 uses O(N) space for `result[]`, Lab 10 allocates both `stack[]` and `result[]` (still O(N)), whereas an in-place two-pointer swap achieves O(1) space!",
      nextStep: "Click 'Submit & Socratic Defend' to compare Array Mirror Indexing (Lab 4) vs Stack LIFO (Lab 10) vs Two-Pointer In-Place."
    },
    flawExplanation: {
      identifiedMistake: "Post-incrementing `top` during pushes leaves `top == size`. Reading `stack[top]` before decrementing reads past the end of `stack[]` (`stack[size]`), shifting the entire output by one slot.",
      rootCause: "Asymmetric push/pop convention: push incremented *after* writing, while pop also decremented *after* reading.",
      remediationSuggestion: "Initialize `int top = -1;`, increment *before* writing (`top++; stack[top] = arr[i];`), and decrement *after* reading (`result[i] = stack[top]; top--;`)."
    },
    testCases: [
      {
        id: 'tc-rstk-1',
        name: 'Standard Even Length {1, 2, 3, 4}',
        inputDescription: '{1, 2, 3, 4}, size = 4',
        expectedOutput: '{4, 3, 2, 1}'
      },
      {
        id: 'tc-rstk-2',
        name: 'Odd Length {10, 20, 30}',
        inputDescription: '{10, 20, 30}, size = 3',
        expectedOutput: '{30, 20, 10}'
      },
      {
        id: 'tc-rstk-3',
        name: 'Single Element {100}',
        inputDescription: '{100}, size = 1',
        expectedOutput: '{100}'
      },
      {
        id: 'tc-rstk-4',
        name: 'Two Elements {5, 99}',
        inputDescription: '{5, 99}, size = 2',
        expectedOutput: '{99, 5}'
      }
    ],
    reflectionPrompt: "Compare solving array reversal via Lab 4 (`arr[size - 1 - i]`), Lab 10 (LIFO Stack), and an in-place two-pointer swap in terms of auxiliary memory, passes over data, and when a Stack is genuinely better.",
    rubricCriteria: [
      { name: 'Push/Pop Symmetry', weight: 40, description: 'Ensures stack[top] points to the valid last-pushed element before popping.' },
      { name: 'LIFO Sequence Inversion', weight: 30, description: 'Pushes N items then pops N items in reverse order into result[].' },
      { name: 'DS Space-Time Trade-off Awareness', weight: 30, description: 'Can evaluate Stack O(N) auxiliary overhead against Lab 4 and O(1) in-place swaps.' }
    ]
  },
  {
    id: 'hash_lookup',
    title: 'Lab 11: Hash Table Collision Resolution (Linear Probing Invariant)',
    targetTopic: 'Hash Map (key % 8), Collision Overwrite Bug, and Linear Probing',
    dataStructure: 'hash_table',
    bloomLevel: 'analyse',
    difficulty: 'Data Structures — Hash Table',
    aiSolvability: {
      score: 44,
      category: 'Low (<50%)',
      taskStrength: 'Exposes silent data loss from direct hash-bucket overwrites and requires bounded linear probing on both insert and lookup.',
      limitation: 'Non-colliding inputs hide missing collision resolution completely.',
      suggestedImprovement: 'Testing colliding keys {3, 11, 5} (both hash to bucket 3) and wrapped probe chains forces full open-addressing correctness.'
    },
    description: `An **8-bucket Open-Addressing Hash Table** (\`table[0..7]\`, initialized to \`-1\` for empty) inserts all non-negative keys from \`arr[]\` using \`hash = key % 8\`, then searches for \`target\`.

Return the **bucket index** \`0..7\` where \`target\` resides, or \`-1\` if not found.

However, the starter code has a **collision overwrite bug**:
- When \`3\` and \`11\` both hash to \`3 % 8 == 3\` and \`11 % 8 == 3\`, \`table[idx] = arr[i];\` blindly overwrites \`3\` with \`11\`, erasing \`3\` permanently!

**Your Tasks:**
1. **Resolve collisions on insert**: Probe forward (\`idx = (idx + 1) % 8;\`) while \`table[idx] != -1 && table[idx] != arr[i]\`.
2. **Probe cleanly on lookup**: Start at \`h = target % 8\` and probe up to 8 steps until finding \`target\` or hitting an empty \`-1\` slot.`,
    starterCode: {
      c: `#include <stdio.h>

/**
 * Lab 11: 8-bucket Hash Table insert + lookup.
 * Notice the beginner collision-overwrite mistake below:
 */
int hashLookup(int arr[], int size, int table[], int target) {
    for (int k = 0; k < 8; k++) {
        table[k] = -1;
    }

    for (int i = 0; i < size; i++) {
        int idx = arr[i] % 8;
        // MISTAKE: Blindly overwrites colliding keys at the same bucket!
        table[idx] = arr[i];
    }

    int h = target % 8;
    if (table[h] == target) {
        return h;
    }
    return -1;
}`,
      javascript: `function hashLookup(arr, size, table, target) {
    for (let k = 0; k < 8; k++) table[k] = -1;
    for (let i = 0; i < size; i++) {
        let idx = arr[i] % 8;
        // MISTAKE: Direct overwrite wipes out colliding keys!
        table[idx] = arr[i];
    }
    let h = target % 8;
    if (table[h] === target) return h;
    return -1;
}`,
      python: `def hash_lookup(arr: list, size: int, table: list, target: int) -> int:
    for k in range(8):
        table[k] = -1
    for i in range(size):
        idx = arr[i] % 8
        # MISTAKE: Direct overwrite wipes out colliding keys!
        table[idx] = arr[i]
    h = target % 8
    if table[h] == target:
        return h
    return -1`,
      cpp: `#include <vector>
using namespace std;

int hashLookup(const vector<int>& arr, int size, vector<int>& table, int target) {
    for (int k = 0; k < 8; k++) table[k] = -1;
    for (int i = 0; i < size; i++) {
        int idx = arr[i] % 8;
        // MISTAKE: Blindly overwrites colliding keys!
        table[idx] = arr[i];
    }
    int h = target % 8;
    if (table[h] == target) return h;
    return -1;
}`,
      java: `public class Solution {
    public static int hashLookup(int[] arr, int size, int[] table, int target) {
        for (int k = 0; k < 8; k++) table[k] = -1;
        for (int i = 0; i < size; i++) {
            int idx = arr[i] % 8;
            // MISTAKE: Blindly overwrites colliding keys!
            table[idx] = arr[i];
        }
        int h = target % 8;
        if (table[h] == target) return h;
        return -1;
    }
}`
    },
    correctCode: {
      c: `#include <stdio.h>

/**
 * Lab 11: Correct Solution - Open Addressing with Linear Probing
 */
int hashLookup(int arr[], int size, int table[], int target) {
    for (int k = 0; k < 8; k++) {
        table[k] = -1;
    }

    for (int i = 0; i < size; i++) {
        int idx = arr[i] % 8;
        int steps = 0;
        while (steps < 8 && table[idx] != -1 && table[idx] != arr[i]) {
            idx = (idx + 1) % 8;
            steps++;
        }
        if (steps < 8) {
            table[idx] = arr[i];
        }
    }

    int h = target % 8;
    int probe = 0;
    while (probe < 8 && table[h] != -1) {
        if (table[h] == target) {
            return h;
        }
        h = (h + 1) % 8;
        probe++;
    }
    return -1;
}`,
      javascript: `function hashLookup(arr, size, table, target) {
    for (let k = 0; k < 8; k++) table[k] = -1;
    for (let i = 0; i < size; i++) {
        let idx = arr[i] % 8;
        let steps = 0;
        while (steps < 8 && table[idx] !== -1 && table[idx] !== arr[i]) {
            idx = (idx + 1) % 8;
            steps++;
        }
        if (steps < 8) table[idx] = arr[i];
    }
    let h = target % 8;
    let probe = 0;
    while (probe < 8 && table[h] !== -1) {
        if (table[h] === target) return h;
        h = (h + 1) % 8;
        probe++;
    }
    return -1;
}`,
      python: `def hash_lookup(arr: list, size: int, table: list, target: int) -> int:
    for k in range(8):
        table[k] = -1
    for i in range(size):
        idx = arr[i] % 8
        steps = 0
        while steps < 8 and table[idx] != -1 and table[idx] != arr[i]:
            idx = (idx + 1) % 8
            steps += 1
        if steps < 8:
            table[idx] = arr[i]
    h = target % 8
    probe = 0
    while probe < 8 and table[h] != -1:
        if table[h] == target:
            return h
        h = (h + 1) % 8
        probe += 1
    return -1`,
      cpp: `#include <vector>
using namespace std;

int hashLookup(const vector<int>& arr, int size, vector<int>& table, int target) {
    for (int k = 0; k < 8; k++) table[k] = -1;
    for (int i = 0; i < size; i++) {
        int idx = arr[i] % 8;
        int steps = 0;
        while (steps < 8 && table[idx] != -1 && table[idx] != arr[i]) {
            idx = (idx + 1) % 8;
            steps++;
        }
        if (steps < 8) table[idx] = arr[i];
    }
    int h = target % 8;
    int probe = 0;
    while (probe < 8 && table[h] != -1) {
        if (table[h] == target) return h;
        h = (h + 1) % 8;
        probe++;
    }
    return -1;
}`,
      java: `public class Solution {
    public static int hashLookup(int[] arr, int size, int[] table, int target) {
        for (int k = 0; k < 8; k++) table[k] = -1;
        for (int i = 0; i < size; i++) {
            int idx = arr[i] % 8;
            int steps = 0;
            while (steps < 8 && table[idx] != -1 && table[idx] != arr[i]) {
                idx = (idx + 1) % 8;
                steps++;
            }
            if (steps < 8) table[idx] = arr[i];
        }
        int h = target % 8;
        int probe = 0;
        while (probe < 8 && table[h] != -1) {
            if (table[h] == target) return h;
            h = (h + 1) % 8;
            probe++;
        }
        return -1;
    }
}`
    },
    predefinedFeedback: {
      wellDone: "Clean linear probing! Both insertion and lookup step modulo 8 around occupied buckets, preserving colliding keys while bounding probes to table capacity.",
      problem: "Zero remaining flaws. Direct hits, colliding keys, wrapped probe chains, and missing targets all passed (4/4 test cases).",
      why: "Multiple keys can map to the same home bucket via `key % 8`. Linear probing moves colliding keys to the next free bucket `(idx + 1) % 8` so neither key is lost.",
      improvement: "Great bounded loop (`probe < 8`) to prevent infinite cycling if all 8 buckets become occupied.",
      nextStep: "Click 'Submit & Socratic Defend' to compare O(1) expected Hash lookup vs O(log N) Binary Search (Lab 6) and linear clustering tradeoffs."
    },
    flawExplanation: {
      identifiedMistake: "Direct assignment `table[idx] = arr[i]` overwrites any prior key in bucket `idx`, causing colliding keys like `3` (`3 % 8 = 3`) to vanish when `11` (`11 % 8 = 3`) arrives.",
      rootCause: "Assuming a hash function `key % 8` is collision-free (bijective) and omitting open-addressing probing during both insertion and search.",
      remediationSuggestion: "Probe `(idx + 1) % 8` during insert until an empty `-1` bucket (or duplicate) is found, and follow the same probe chain during lookup."
    },
    testCases: [
      {
        id: 'tc-hash-1',
        name: 'No Collision {5, 10, 12}, target = 10',
        inputDescription: '{5, 10, 12}, size = 3, target = 10',
        expectedOutput: '2'
      },
      {
        id: 'tc-hash-2',
        name: 'Collision Kept {3, 11, 5}, target = 3',
        inputDescription: '{3, 11, 5}, size = 3, target = 3',
        expectedOutput: '3'
      },
      {
        id: 'tc-hash-3',
        name: 'Wrapped Probe {7, 15, 23}, target = 15',
        inputDescription: '{7, 15, 23}, size = 3, target = 15',
        expectedOutput: '0'
      },
      {
        id: 'tc-hash-4',
        name: 'Missing Key {4, 12}, target = 20',
        inputDescription: '{4, 12}, size = 2, target = 20',
        expectedOutput: '-1'
      }
    ],
    reflectionPrompt: "Why must lookup stop when hitting `-1` (empty) instead of stopping on any key != target, and how does Hash Table O(1) lookup trade space/clustering against Binary Search (Lab 6) O(log N)?",
    rubricCriteria: [
      { name: 'Collision Resolution on Insert', weight: 40, description: 'Probes modulo 8 until finding an empty slot rather than overwriting.' },
      { name: 'Matching Lookup Probe Chain', weight: 35, description: 'Walks the probe sequence until matching target or empty -1 slot.' },
      { name: 'Cycle Safety & Trade-offs', weight: 25, description: 'Bounds probing at capacity 8 to avoid infinite loops when full.' }
    ]
  },
  {
    id: 'matrix_sum',
    title: 'Lab 12: 2D Matrix Sum (Rectangular Row/Column Bounds Invariant)',
    targetTopic: '2D Arrays, Row-Major Indexing (mat[r][c]), and Non-Square Bounds',
    dataStructure: 'matrix',
    bloomLevel: 'analyse',
    difficulty: 'Data Structures — 2D Matrix',
    aiSolvability: {
      score: 49,
      category: 'Low (<50%)',
      taskStrength: 'Exposes the swapped rows/cols bound bug that passes every square matrix (2x2, 3x3) but fails rectangular matrices (2x3, 3x2).',
      limitation: 'Courses that only test 3x3 square matrices never uncover row/column loop bound swaps.',
      suggestedImprovement: 'Pairing square (passing) and rectangular (failing) matrices forces learners to trace row-major dimensions accurately.'
    },
    description: `A student wrote \`sumMatrix(int mat[][4], int rows, int cols)\` to sum every element in a 2D integer matrix of dimensions \`rows × cols\`.

Their code **passes 2×2 and 3×3 square matrices**, but fails or crashes on **rectangular matrices** like \`2×3\` and \`3×2\` because the outer and inner loop bounds swapped \`cols\` and \`rows\`:
\`for (int i = 0; i < cols; i++) for (int j = 0; j < rows; j++) sum += mat[i][j];\`

**Your Tasks:**
1. **Align outer loop with rows**: Loop \`i\` from \`0\` to \`rows - 1\`.
2. **Align inner loop with columns**: Loop \`j\` from \`0\` to \`cols - 1\` so \`mat[i][j]\` stays strictly inside valid \`rows × cols\` bounds.`,
    starterCode: {
      c: `#include <stdio.h>

/**
 * Lab 12: Sum all elements in a rows x cols 2D matrix.
 * Notice the swapped row/column bounds mistake below:
 */
int sumMatrix(int mat[][4], int rows, int cols) {
    int sum = 0;

    // MISTAKE: Outer loop uses cols and inner uses rows -> breaks on non-square matrices!
    for (int i = 0; i < cols; i++) {
        for (int j = 0; j < rows; j++) {
            sum += mat[i][j];
        }
    }

    return sum;
}`,
      javascript: `function sumMatrix(mat, rows, cols) {
    let sum = 0;
    // MISTAKE: Swapped rows and cols -> reads undefined row or skips columns on rectangular matrices!
    for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
            sum += mat[i][j];
        }
    }
    return sum;
}`,
      python: `def sum_matrix(mat: list, rows: int, cols: int) -> int:
    total = 0
    # MISTAKE: Swapped rows and cols -> raises IndexError on rectangular matrices!
    for i in range(cols):
        for j in range(rows):
            total += mat[i][j]
    return total`,
      cpp: `#include <vector>
using namespace std;

int sumMatrix(const vector<vector<int>>& mat, int rows, int cols) {
    int sum = 0;
    // MISTAKE: Swapped rows and cols -> out-of-bounds / missed elements on non-square matrices!
    for (int i = 0; i < cols; i++) {
        for (int j = 0; j < rows; j++) {
            sum += mat[i][j];
        }
    }
    return sum;
}`,
      java: `public class Solution {
    public static int sumMatrix(int[][] mat, int rows, int cols) {
        int sum = 0;
        // MISTAKE: Swapped rows and cols -> throws ArrayIndexOutOfBoundsException on 2x3!
        for (int i = 0; i < cols; i++) {
            for (int j = 0; j < rows; j++) {
                sum += mat[i][j];
            }
        }
        return sum;
    }
}`
    },
    correctCode: {
      c: `#include <stdio.h>

/**
 * Lab 12: Correct Solution - Row-major 2D matrix traversal (rows x cols)
 */
int sumMatrix(int mat[][4], int rows, int cols) {
    int sum = 0;

    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            sum += mat[i][j];
        }
    }

    return sum;
}`,
      javascript: `function sumMatrix(mat, rows, cols) {
    let sum = 0;
    for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
            sum += mat[i][j];
        }
    }
    return sum;
}`,
      python: `def sum_matrix(mat: list, rows: int, cols: int) -> int:
    total = 0
    for i in range(rows):
        for j in range(cols):
            total += mat[i][j]
    return total`,
      cpp: `#include <vector>
using namespace std;

int sumMatrix(const vector<vector<int>>& mat, int rows, int cols) {
    int sum = 0;
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            sum += mat[i][j];
        }
    }
    return sum;
}`,
      java: `public class Solution {
    public static int sumMatrix(int[][] mat, int rows, int cols) {
        int sum = 0;
        for (int i = 0; i < rows; i++) {
            for (int j = 0; j < cols; j++) {
                sum += mat[i][j];
            }
        }
        return sum;
    }
}`
    },
    predefinedFeedback: {
      wellDone: "Spot-on 2D bounds! Outer loop `i < rows` and inner loop `j < cols` match row-major memory order (`mat[row][col]`) for both square and rectangular matrices.",
      problem: "Zero remaining flaws. Square (2x2, 3x3) and rectangular (2x3, 3x2) matrices all summed accurately (4/4 test cases).",
      why: "In C/Java/Python, the first index selects the row (`0 .. rows - 1`) and the second index selects the column (`0 .. cols - 1`). Swapping them only hides when `rows == cols`.",
      improvement: "Row-major traversal (`i` outer, `j` inner) also maximizes CPU cache hits since `mat[i][0], mat[i][1], ...` sit contiguously in memory.",
      nextStep: "Click 'Submit & Socratic Defend' to explain row-major cache locality vs column-major indexing."
    },
    flawExplanation: {
      identifiedMistake: "The outer loop checks `i < cols` and the inner checks `j < rows` while indexing `mat[i][j]`. When `rows = 2, cols = 3`, `i` reaches out-of-bounds row `2` and skips column `2`.",
      rootCause: "Swapping row and column dimension guards on a `mat[row][col]` grid — a bug masked on square matrices where `rows == cols`.",
      remediationSuggestion: "Match the outer loop bound to `rows` (`i < rows`) and the inner loop bound to `cols` (`j < cols`)."
    },
    testCases: [
      {
        id: 'tc-mat-1',
        name: 'Square 2x2 {{1,2},{3,4}}',
        inputDescription: 'mat = [[1, 2], [3, 4]], rows = 2, cols = 2',
        expectedOutput: '10'
      },
      {
        id: 'tc-mat-2',
        name: 'Square 3x3 [[2,2,2],[1,1,1],[3,3,3]]',
        inputDescription: 'mat = [[2, 2, 2], [1, 1, 1], [3, 3, 3]], rows = 3, cols = 3',
        expectedOutput: '18'
      },
      {
        id: 'tc-mat-3',
        name: 'Rectangular 2x3 [[1,2,3],[4,5,6]]',
        inputDescription: 'mat = [[1, 2, 3], [4, 5, 6]], rows = 2, cols = 3',
        expectedOutput: '21'
      },
      {
        id: 'tc-mat-4',
        name: 'Rectangular 3x2 [[10,20],[30,40],[50,60]]',
        inputDescription: 'mat = [[10, 20], [30, 40], [50, 60]], rows = 3, cols = 2',
        expectedOutput: '210'
      }
    ],
    reflectionPrompt: "Why did the buggy code pass every square matrix (`rows == cols`) yet fail `2×3`? Also explain why `mat[i][j]` (row-major) is faster in C than `mat[j][i]` (column-major) due to CPU cache lines.",
    rubricCriteria: [
      { name: 'Row/Column Dimension Alignment', weight: 45, description: 'Outer loop iterates rows (0..rows-1) and inner loop iterates cols (0..cols-1).' },
      { name: 'Non-Square Memory Safety', weight: 30, description: 'Prevents out-of-bounds row/column reads on rectangular 2x3 and 3x2 grids.' },
      { name: 'Row-Major Cache Awareness', weight: 25, description: 'Understands contiguous row layout in memory.' }
    ]
  },
  {
    id: 'bst_search',
    title: 'Lab 13: Binary Search Tree Lookup (Null Base-Case & Branch Guard)',
    targetTopic: 'Binary Search Tree Invariant (left < node < right) and NULL Guard',
    dataStructure: 'bst',
    bloomLevel: 'analyse',
    difficulty: 'Data Structures — Binary Search Tree',
    aiSolvability: {
      score: 43,
      category: 'Low (<50%)',
      taskStrength: 'Exposes both missing NULL-pointer termination on absent targets and un-chained if/if double-branch stepping in a BST.',
      limitation: 'Tests with only present keys never trigger the missing NULL termination crash.',
      suggestedImprovement: 'Testing absent leaf targets (17) and empty root (NULL) verifies strict NULL safety and mutually exclusive branching.'
    },
    description: `Write \`bstSearch(struct TreeNode* root, int target)\` to return \`1\` if \`target\` exists in a **Binary Search Tree**, or \`0\` if not found.

The starter code fails with **two classic BST mistakes**:
1. **No NULL Check**: \`while (curr->val != target)\` crashes with a **NULL pointer dereference** whenever \`target\` is absent or \`root == NULL\`!
2. **Un-chained \`if\` Statements**: Using two consecutive \`if\` statements (\`if (target < curr->val)\` followed by \`if (target > curr->val)\` instead of \`else if\`) causes \`curr\` to advance *twice* in one loop step!

**Your Tasks:**
1. **Loop safely on non-NULL**: Use \`while (curr != NULL)\` and return \`0\` after the loop finishes.
2. **Use mutually exclusive branching**: \`if (curr->val == target) return 1; else if (target < curr->val) curr = curr->left; else curr = curr->right;\`.`,
    starterCode: {
      c: `#include <stdio.h>

struct TreeNode {
    int val;
    struct TreeNode* left;
    struct TreeNode* right;
};

/**
 * Lab 13: Iterative BST search (return 1 if target found, 0 otherwise).
 * Notice the missing NULL guard and un-chained if/if mistakes below:
 */
int bstSearch(struct TreeNode* root, int target) {
    struct TreeNode* curr = root;

    // MISTAKE: Crashes when curr becomes NULL (missing target or empty tree)!
    while (curr->val != target) {
        if (target < curr->val) {
            curr = curr->left;
        }
        // MISTAKE: Not an 'else if'! Inspects the NEW curr in the same iteration!
        if (target > curr->val) {
            curr = curr->right;
        }
    }

    return 1;
}`,
      javascript: `function bstSearch(root, target) {
    let curr = root;
    // MISTAKE: Throws TypeError when curr is null, and double-steps via un-chained ifs!
    while (curr.val !== target) {
        if (target < curr.val) curr = curr.left;
        if (target > curr.val) curr = curr.right;
    }
    return 1;
}`,
      python: `def bst_search(root, target: int) -> int:
    curr = root
    # MISTAKE: Crashes with AttributeError on None, and double-steps via un-chained ifs!
    while curr.val != target:
        if target < curr.val:
            curr = curr.left
        if target > curr.val:
            curr = curr.right
    return 1`,
      cpp: `struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
};

int bstSearch(TreeNode* root, int target) {
    TreeNode* curr = root;
    // MISTAKE: Dereferences nullptr on missing target + un-chained if/if!
    while (curr->val != target) {
        if (target < curr->val) {
            curr = curr->left;
        }
        if (target > curr->val) {
            curr = curr->right;
        }
    }
    return 1;
}`,
      java: `public class Solution {
    public static class TreeNode {
        public int val;
        public TreeNode left;
        public TreeNode right;
        public TreeNode(int v, TreeNode l, TreeNode r) { val = v; left = l; right = r; }
    }

    public static int bstSearch(TreeNode root, int target) {
        TreeNode curr = root;
        // MISTAKE: NullPointerException on missing target + un-chained if/if!
        while (curr.val != target) {
            if (target < curr.val) curr = curr.left;
            if (target > curr.val) curr = curr.right;
        }
        return 1;
    }
}`
    },
    correctCode: {
      c: `#include <stdio.h>

struct TreeNode {
    int val;
    struct TreeNode* left;
    struct TreeNode* right;
};

/**
 * Lab 13: Correct Solution - Iterative BST search with NULL guard & else-if branch
 */
int bstSearch(struct TreeNode* root, int target) {
    struct TreeNode* curr = root;

    while (curr != NULL) {
        if (curr->val == target) {
            return 1;
        } else if (target < curr->val) {
            curr = curr->left;
        } else {
            curr = curr->right;
        }
    }

    return 0;
}`,
      javascript: `function bstSearch(root, target) {
    let curr = root;
    while (curr !== null) {
        if (curr.val === target) return 1;
        else if (target < curr.val) curr = curr.left;
        else curr = curr.right;
    }
    return 0;
}`,
      python: `def bst_search(root, target: int) -> int:
    curr = root
    while curr is not None:
        if curr.val == target:
            return 1
        elif target < curr.val:
            curr = curr.left
        else:
            curr = curr.right
    return 0`,
      cpp: `struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
};

int bstSearch(TreeNode* root, int target) {
    TreeNode* curr = root;
    while (curr != nullptr) {
        if (curr->val == target) {
            return 1;
        } else if (target < curr->val) {
            curr = curr->left;
        } else {
            curr = curr->right;
        }
    }
    return 0;
}`,
      java: `public class Solution {
    public static class TreeNode {
        public int val;
        public TreeNode left;
        public TreeNode right;
        public TreeNode(int v, TreeNode l, TreeNode r) { val = v; left = l; right = r; }
    }

    public static int bstSearch(TreeNode root, int target) {
        TreeNode curr = root;
        while (curr != null) {
            if (curr.val == target) return 1;
            else if (target < curr.val) curr = curr.left;
            else curr = curr.right;
        }
        return 0;
    }
}`
    },
    predefinedFeedback: {
      wellDone: "Clean BST traversal! Checking `curr != NULL` before reading `curr->val` prevents null crashes, and `else if` guarantees exactly one child descent per step.",
      problem: "Zero remaining flaws. Present keys, missing leaves, and empty NULL roots all evaluated safely (4/4 test cases).",
      why: "A BST's ordering invariant (`left < node < right`) lets each step eliminate an entire subtree in O(H) time, provided `NULL` is checked first and branches are mutually exclusive.",
      improvement: "Great O(1) space iterative implementation. Consider what happens to time complexity if keys are inserted in sorted order (skewed tree -> O(N) vs balanced O(log N)).",
      nextStep: "Click 'Submit & Socratic Defend' to explain balanced O(log N) vs skewed O(N) BST search complexity."
    },
    flawExplanation: {
      identifiedMistake: "Looping `while (curr->val != target)` crashes when `curr` reaches `NULL`, and consecutive `if`s without `else if` read the *newly updated* child's `val` on the same iteration.",
      rootCause: "Omitting the `curr != NULL` termination guard and using independent `if` statements instead of mutually exclusive `if / else if / else` branching.",
      remediationSuggestion: "Loop `while (curr != NULL)`, check `curr->val == target`, use `else if (target < curr->val)` / `else`, and return `0` after the loop."
    },
    testCases: [
      {
        id: 'tc-bst-1',
        name: 'Left Subtree Hit (target = 10)',
        inputDescription: 'bst = [15, 10, 25, 5, 12, 20, 30], target = 10',
        expectedOutput: '1'
      },
      {
        id: 'tc-bst-2',
        name: 'Right Leaf Hit (target = 25)',
        inputDescription: 'bst = [15, 10, 25, 5, 12, 20, 30], target = 25',
        expectedOutput: '1'
      },
      {
        id: 'tc-bst-3',
        name: 'Missing Key (target = 17)',
        inputDescription: 'bst = [15, 10, 25, 5, 12, 20, 30], target = 17',
        expectedOutput: '0'
      },
      {
        id: 'tc-bst-4',
        name: 'Empty Tree (root = NULL)',
        inputDescription: 'bst = [], target = 10',
        expectedOutput: '0'
      }
    ],
    reflectionPrompt: "Why is BST search O(log N) on a balanced tree (like Binary Search on arrays in Lab 6), yet degrades to O(N) (like a Linked List in Lab 9) if elements are inserted in ascending sorted order?",
    rubricCriteria: [
      { name: 'NULL Base-Case Safety', weight: 40, description: 'Checks curr != NULL before reading curr->val and returns 0 when absent.' },
      { name: 'Mutually Exclusive BST Branching', weight: 35, description: 'Uses if / else if / else so curr descends at most one level per step.' },
      { name: 'Tree Height & Balance Analysis', weight: 25, description: 'Distinguishes balanced O(log N) vs skewed O(N) BST search complexity.' }
    ]
  }
];
