import { execFile } from 'node:child_process';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { AssessmentChallenge, ProgrammingLanguage, TestCaseExecutionResult } from './types';

const execFileAsync = promisify(execFile);

interface NativeTestSpec {
  id: string;
  name: string;
  input: string;
  expected: string;
}

const TEST_SPECS: Record<string, NativeTestSpec[]> = {
  find_max: [
    { id: 'tc-max-1', name: 'Standard Positive Array', input: '{3, 7, 2, 9}, size = 4', expected: '9' },
    { id: 'tc-max-2', name: 'All Negative Array', input: '{-8, -3, -10}, size = 3', expected: '-3' },
    { id: 'tc-max-3', name: 'Single Negative Element', input: '{-42}, size = 1', expected: '-42' },
    { id: 'tc-max-4', name: 'Mixed Zero & Negatives', input: '{-5, 0, 12, -2}, size = 4', expected: '12' },
  ],
  count_vowels: [
    { id: 'tc-vow-1', name: 'All Lowercase', input: '"hello"', expected: '2' },
    { id: 'tc-vow-2', name: 'Leading Uppercase', input: '"Apple"', expected: '2' },
    { id: 'tc-vow-3', name: 'All Uppercase', input: '"PROGRAMMING"', expected: '3' },
    { id: 'tc-vow-4', name: 'Zero Vowels', input: '"rhythm"', expected: '0' },
  ],
  even_sum: [
    { id: 'tc-sum-1', name: 'All Even Numbers', input: '{2, 4, 6}, size = 3', expected: '12' },
    { id: 'tc-sum-2', name: 'First Element Crucial', input: '{8, 10}, size = 2', expected: '18' },
    { id: 'tc-sum-3', name: 'Mixed Odd & Even', input: '{1, 2, 3, 4, 5}, size = 5', expected: '6' },
    { id: 'tc-sum-4', name: 'Negative & Positive Evens', input: '{-2, 4, -6, 8}, size = 4', expected: '12' },
  ],
  reverse_list: [
    { id: 'tc-rev-1', name: 'Standard Even Length', input: '{1, 2, 3, 4}, size = 4', expected: '{4, 3, 2, 1}' },
    { id: 'tc-rev-2', name: 'Odd Length Array', input: '{10, 20, 30}, size = 3', expected: '{30, 20, 10}' },
    { id: 'tc-rev-3', name: 'Single Element', input: '{100}, size = 1', expected: '{100}' },
    { id: 'tc-rev-4', name: 'Two Elements', input: '{5, 99}, size = 2', expected: '{99, 5}' },
  ],
  sum_digits: [
    { id: 'tc-dig-1', name: 'Positive integer 1234', input: 'n = 1234', expected: '10' },
    { id: 'tc-dig-2', name: 'Negative integer -456', input: 'n = -456', expected: '15' },
    { id: 'tc-dig-3', name: 'Zero input 0', input: 'n = 0', expected: '0' },
    { id: 'tc-dig-4', name: 'Single negative digit -9', input: 'n = -9', expected: '9' },
  ],
  binary_search: [
    { id: 'tc-bs-1', name: 'Middle target {1, 3, 5, 7, 9}, target = 5', input: '{1, 3, 5, 7, 9}, size = 5, target = 5', expected: '2' },
    { id: 'tc-bs-2', name: 'Last element {2, 4, 6, 8}, target = 8', input: '{2, 4, 6, 8}, size = 4, target = 8', expected: '3' },
    { id: 'tc-bs-3', name: 'Single element {7}, target = 7', input: '{7}, size = 1, target = 7', expected: '0' },
    { id: 'tc-bs-4', name: 'Missing target {10, 20, 30, 40}, target = 25', input: '{10, 20, 30, 40}, size = 4, target = 25', expected: '-1' },
  ],
  stack_ops: [
    { id: 'tc-stk-1', name: 'Push & Pop LIFO {10, 20, -1}', input: 'ops = {10, 20, -1}, size = 3', expected: '10' },
    { id: 'tc-stk-2', name: 'Multiple Pushes {5, 12, 8}', input: 'ops = {5, 12, 8}, size = 3', expected: '8' },
    { id: 'tc-stk-3', name: 'Pop Until Empty {7, -1}', input: 'ops = {7, -1}, size = 2', expected: '-1' },
    { id: 'tc-stk-4', name: 'Empty Underflow Guard {-1, -1, 42}', input: 'ops = {-1, -1, 42}, size = 3', expected: '42' },
  ],
  circular_queue: [
    { id: 'tc-que-1', name: 'Basic FIFO {10, 20, -1}', input: 'ops = {10, 20, -1}, size = 3', expected: '20' },
    { id: 'tc-que-2', name: 'Full Drain then Wrap {10, 20, 30, 40, -1, -1, -1, -1, 50}', input: 'ops = {10, 20, 30, 40, -1, -1, -1, -1, 50}, size = 9', expected: '50' },
    { id: 'tc-que-3', name: 'Interleaved Ring Wrap {1, 2, 3, 4, -1, -1, 5, 6, -1, -1}', input: 'ops = {1, 2, 3, 4, -1, -1, 5, 6, -1, -1}, size = 10', expected: '5' },
    { id: 'tc-que-4', name: 'Empty Dequeue Guard {-1, -1, 99}', input: 'ops = {-1, -1, 99}, size = 3', expected: '99' },
  ],
  linked_list_sum: [
    { id: 'tc-ll-1', name: '3-Node List [10 -> 20 -> 30]', input: 'head = [10 -> 20 -> 30 -> NULL]', expected: '60' },
    { id: 'tc-ll-2', name: '2-Node List [5 -> 15]', input: 'head = [5 -> 15 -> NULL]', expected: '20' },
    { id: 'tc-ll-3', name: 'Single Node [42]', input: 'head = [42 -> NULL]', expected: '42' },
    { id: 'tc-ll-4', name: 'Empty List (NULL)', input: 'head = NULL', expected: '0' },
  ],
  reverse_with_stack: [
    { id: 'tc-rstk-1', name: 'Standard Even Length {1, 2, 3, 4}', input: '{1, 2, 3, 4}, size = 4', expected: '{4, 3, 2, 1}' },
    { id: 'tc-rstk-2', name: 'Odd Length {10, 20, 30}', input: '{10, 20, 30}, size = 3', expected: '{30, 20, 10}' },
    { id: 'tc-rstk-3', name: 'Single Element {100}', input: '{100}, size = 1', expected: '{100}' },
    { id: 'tc-rstk-4', name: 'Two Elements {5, 99}', input: '{5, 99}, size = 2', expected: '{99, 5}' },
  ],
  hash_lookup: [
    { id: 'tc-hash-1', name: 'No Collision {5, 10, 12}, target = 10', input: '{5, 10, 12}, size = 3, target = 10', expected: '2' },
    { id: 'tc-hash-2', name: 'Collision Kept {3, 11, 5}, target = 3', input: '{3, 11, 5}, size = 3, target = 3', expected: '3' },
    { id: 'tc-hash-3', name: 'Wrapped Probe {7, 15, 23}, target = 15', input: '{7, 15, 23}, size = 3, target = 15', expected: '0' },
    { id: 'tc-hash-4', name: 'Missing Key {4, 12}, target = 20', input: '{4, 12}, size = 2, target = 20', expected: '-1' },
  ],
  matrix_sum: [
    { id: 'tc-mat-1', name: 'Square 2x2 {{1,2},{3,4}}', input: 'mat = [[1, 2], [3, 4]], rows = 2, cols = 2', expected: '10' },
    { id: 'tc-mat-2', name: 'Square 3x3 [[2,2,2],[1,1,1],[3,3,3]]', input: 'mat = [[2, 2, 2], [1, 1, 1], [3, 3, 3]], rows = 3, cols = 3', expected: '18' },
    { id: 'tc-mat-3', name: 'Rectangular 2x3 [[1,2,3],[4,5,6]]', input: 'mat = [[1, 2, 3], [4, 5, 6]], rows = 2, cols = 3', expected: '21' },
    { id: 'tc-mat-4', name: 'Rectangular 3x2 [[10,20],[30,40],[50,60]]', input: 'mat = [[10, 20], [30, 40], [50, 60]], rows = 3, cols = 2', expected: '210' },
  ],
  bst_search: [
    { id: 'tc-bst-1', name: 'Left Subtree Hit (target = 10)', input: 'bst = [15, 10, 25, 5, 12, 20, 30], target = 10', expected: '1' },
    { id: 'tc-bst-2', name: 'Right Leaf Hit (target = 25)', input: 'bst = [15, 10, 25, 5, 12, 20, 30], target = 25', expected: '1' },
    { id: 'tc-bst-3', name: 'Missing Key (target = 17)', input: 'bst = [15, 10, 25, 5, 12, 20, 30], target = 17', expected: '0' },
    { id: 'tc-bst-4', name: 'Empty Tree (root = NULL)', input: 'bst = [], target = 10', expected: '0' },
  ],
};

function cleanCompilerOutput(raw: string, tempDir: string): string {
  return raw
    .replaceAll(tempDir + path.sep, '')
    .replaceAll(tempDir + '/', '')
    .replaceAll(tempDir, '')
    .trim();
}

function makeAllFailed(
  challenge: AssessmentChallenge,
  actual: string,
  error: string
): TestCaseExecutionResult[] {
  return challenge.testCases.map((tc) => ({
    id: tc.id,
    name: tc.name,
    passed: false,
    input: tc.inputDescription,
    expected: tc.expectedOutput,
    actual,
    error,
  }));
}

function buildCRunner(code: string, challengeId: string): string {
  const needsStdio = !/#include\s*<stdio\.h>/.test(code);
  const header = needsStdio ? '#include <stdio.h>\n' : '';
  const bodyPrefix = `${code}\n`;

  let mainBody = '';
  if (challengeId === 'find_max') {
    mainBody = `
  int a1[] = {3, 7, 2, 9};
  int a2[] = {-8, -3, -10};
  int a3[] = {-42};
  int a4[] = {-5, 0, 12, -2};
  printf("%d\\n", findMax(a1, 4));
  printf("%d\\n", findMax(a2, 3));
  printf("%d\\n", findMax(a3, 1));
  printf("%d\\n", findMax(a4, 4));`;
  } else if (challengeId === 'count_vowels') {
    mainBody = `
  char s1[] = "hello";
  char s2[] = "Apple";
  char s3[] = "PROGRAMMING";
  char s4[] = "rhythm";
  printf("%d\\n", countVowels(s1));
  printf("%d\\n", countVowels(s2));
  printf("%d\\n", countVowels(s3));
  printf("%d\\n", countVowels(s4));`;
  } else if (challengeId === 'even_sum') {
    mainBody = `
  int a1[] = {2, 4, 6};
  int a2[] = {8, 10};
  int a3[] = {1, 2, 3, 4, 5};
  int a4[] = {-2, 4, -6, 8};
  printf("%d\\n", sumEvenNumbers(a1, 3));
  printf("%d\\n", sumEvenNumbers(a2, 2));
  printf("%d\\n", sumEvenNumbers(a3, 5));
  printf("%d\\n", sumEvenNumbers(a4, 4));`;
  } else if (challengeId === 'reverse_list') {
    mainBody = `
  int a1[] = {1, 2, 3, 4}, r1[4] = {0};
  int a2[] = {10, 20, 30}, r2[3] = {0};
  int a3[] = {100}, r3[1] = {0};
  int a4[] = {5, 99}, r4[2] = {0};
  reverseArray(a1, 4, r1);
  printf("{%d, %d, %d, %d}\\n", r1[0], r1[1], r1[2], r1[3]);
  reverseArray(a2, 3, r2);
  printf("{%d, %d, %d}\\n", r2[0], r2[1], r2[2]);
  reverseArray(a3, 1, r3);
  printf("{%d}\\n", r3[0]);
  reverseArray(a4, 2, r4);
  printf("{%d, %d}\\n", r4[0], r4[1]);`;
  } else if (challengeId === 'sum_digits') {
    mainBody = `
  printf("%d\\n", sumDigits(1234));
  printf("%d\\n", sumDigits(-456));
  printf("%d\\n", sumDigits(0));
  printf("%d\\n", sumDigits(-9));`;
  } else if (challengeId === 'binary_search') {
    mainBody = `
  int a1[] = {1, 3, 5, 7, 9};
  int a2[] = {2, 4, 6, 8};
  int a3[] = {7};
  int a4[] = {10, 20, 30, 40};
  printf("%d\\n", binarySearch(a1, 5, 5));
  printf("%d\\n", binarySearch(a2, 4, 8));
  printf("%d\\n", binarySearch(a3, 1, 7));
  printf("%d\\n", binarySearch(a4, 4, 25));`;
  } else if (challengeId === 'stack_ops') {
    mainBody = `
  int o1[] = {10, 20, -1}, s1[8] = {0};
  int o2[] = {5, 12, 8}, s2[8] = {0};
  int o3[] = {7, -1}, s3[8] = {0};
  int o4[] = {-1, -1, 42}, s4[8] = {0};
  printf("%d\\n", stackFinalTop(o1, 3, s1));
  printf("%d\\n", stackFinalTop(o2, 3, s2));
  printf("%d\\n", stackFinalTop(o3, 2, s3));
  printf("%d\\n", stackFinalTop(o4, 3, s4));`;
  } else if (challengeId === 'circular_queue') {
    mainBody = `
  int o1[] = {10, 20, -1}, q1[4] = {0};
  int o2[] = {10, 20, 30, 40, -1, -1, -1, -1, 50}, q2[4] = {0};
  int o3[] = {1, 2, 3, 4, -1, -1, 5, 6, -1, -1}, q3[4] = {0};
  int o4[] = {-1, -1, 99}, q4[4] = {0};
  printf("%d\\n", circularQueueFront(o1, 3, q1));
  printf("%d\\n", circularQueueFront(o2, 9, q2));
  printf("%d\\n", circularQueueFront(o3, 10, q3));
  printf("%d\\n", circularQueueFront(o4, 3, q4));`;
  } else if (challengeId === 'linked_list_sum') {
    mainBody = `
  struct Node n3 = {30, NULL}, n2 = {20, &n3}, n1 = {10, &n2};
  struct Node m2 = {15, NULL}, m1 = {5, &m2};
  struct Node p1 = {42, NULL};
  printf("%d\\n", sumLinkedList(&n1));
  printf("%d\\n", sumLinkedList(&m1));
  printf("%d\\n", sumLinkedList(&p1));
  printf("%d\\n", sumLinkedList(NULL));`;
  } else if (challengeId === 'reverse_with_stack') {
    mainBody = `
  int a1[] = {1, 2, 3, 4}, s1[8] = {0}, r1[4] = {0};
  int a2[] = {10, 20, 30}, s2[8] = {0}, r2[3] = {0};
  int a3[] = {100}, s3[8] = {0}, r3[1] = {0};
  int a4[] = {5, 99}, s4[8] = {0}, r4[2] = {0};
  reverseWithStack(a1, 4, s1, r1);
  printf("{%d, %d, %d, %d}\\n", r1[0], r1[1], r1[2], r1[3]);
  reverseWithStack(a2, 3, s2, r2);
  printf("{%d, %d, %d}\\n", r2[0], r2[1], r2[2]);
  reverseWithStack(a3, 1, s3, r3);
  printf("{%d}\\n", r3[0]);
  reverseWithStack(a4, 2, s4, r4);
  printf("{%d, %d}\\n", r4[0], r4[1]);`;
  } else if (challengeId === 'hash_lookup') {
    mainBody = `
  int a1[] = {5, 10, 12}, t1[8] = {0};
  int a2[] = {3, 11, 5}, t2[8] = {0};
  int a3[] = {7, 15, 23}, t3[8] = {0};
  int a4[] = {4, 12}, t4[8] = {0};
  printf("%d\\n", hashLookup(a1, 3, t1, 10));
  printf("%d\\n", hashLookup(a2, 3, t2, 3));
  printf("%d\\n", hashLookup(a3, 3, t3, 15));
  printf("%d\\n", hashLookup(a4, 2, t4, 20));`;
  } else if (challengeId === 'matrix_sum') {
    mainBody = `
  int m1[2][4] = {{1, 2}, {3, 4}};
  int m2[3][4] = {{2, 2, 2}, {1, 1, 1}, {3, 3, 3}};
  int m3[2][4] = {{1, 2, 3}, {4, 5, 6}};
  int m4[3][4] = {{10, 20}, {30, 40}, {50, 60}};
  printf("%d\\n", sumMatrix(m1, 2, 2));
  printf("%d\\n", sumMatrix(m2, 3, 3));
  printf("%d\\n", sumMatrix(m3, 2, 3));
  printf("%d\\n", sumMatrix(m4, 3, 2));`;
  } else if (challengeId === 'bst_search') {
    mainBody = `
  struct TreeNode n5 = {5, NULL, NULL}, n12 = {12, NULL, NULL}, n20 = {20, NULL, NULL}, n30 = {30, NULL, NULL};
  struct TreeNode n10 = {10, &n5, &n12}, n25 = {25, &n20, &n30};
  struct TreeNode root = {15, &n10, &n25};
  printf("%d\\n", bstSearch(&root, 10));
  printf("%d\\n", bstSearch(&root, 25));
  printf("%d\\n", bstSearch(&root, 17));
  printf("%d\\n", bstSearch(NULL, 10));`;
  }

  // Put user code first so compiler line numbers match editor line numbers
  return `${bodyPrefix}\n${header}int main(void) {\n${mainBody}\n  return 0;\n}\n`;
}

function buildCppRunner(code: string, challengeId: string): string {
  const needsIostream = !/#include\s*<iostream>/.test(code);
  const needsVector = !/#include\s*<vector>/.test(code);
  const needsString = !/#include\s*<string>/.test(code);
  const extraIncludes = [
    needsIostream ? '#include <iostream>' : '',
    needsVector ? '#include <vector>' : '',
    needsString ? '#include <string>' : '',
  ]
    .filter(Boolean)
    .join('\n');

  let mainBody = '';
  if (challengeId === 'find_max') {
    mainBody = `
  std::cout << findMax({3, 7, 2, 9}, 4) << "\\n";
  std::cout << findMax({-8, -3, -10}, 3) << "\\n";
  std::cout << findMax({-42}, 1) << "\\n";
  std::cout << findMax({-5, 0, 12, -2}, 4) << "\\n";`;
  } else if (challengeId === 'count_vowels') {
    mainBody = `
  std::cout << countVowels("hello") << "\\n";
  std::cout << countVowels("Apple") << "\\n";
  std::cout << countVowels("PROGRAMMING") << "\\n";
  std::cout << countVowels("rhythm") << "\\n";`;
  } else if (challengeId === 'even_sum') {
    mainBody = `
  std::cout << sumEvenNumbers({2, 4, 6}, 3) << "\\n";
  std::cout << sumEvenNumbers({8, 10}, 2) << "\\n";
  std::cout << sumEvenNumbers({1, 2, 3, 4, 5}, 5) << "\\n";
  std::cout << sumEvenNumbers({-2, 4, -6, 8}, 4) << "\\n";`;
  } else if (challengeId === 'reverse_list') {
    mainBody = `
  std::vector<int> r1(4, 0), r2(3, 0), r3(1, 0), r4(2, 0);
  reverseArray({1, 2, 3, 4}, 4, r1);
  std::cout << "{" << r1[0] << ", " << r1[1] << ", " << r1[2] << ", " << r1[3] << "}\\n";
  reverseArray({10, 20, 30}, 3, r2);
  std::cout << "{" << r2[0] << ", " << r2[1] << ", " << r2[2] << "}\\n";
  reverseArray({100}, 1, r3);
  std::cout << "{" << r3[0] << "}\\n";
  reverseArray({5, 99}, 2, r4);
  std::cout << "{" << r4[0] << ", " << r4[1] << "}\\n";`;
  } else if (challengeId === 'hash_lookup') {
    mainBody = `
  std::vector<int> t1(8, -1), t2(8, -1), t3(8, -1), t4(8, -1);
  std::cout << hashLookup({5, 10, 12}, 3, t1, 10) << "\\n";
  std::cout << hashLookup({3, 11, 5}, 3, t2, 3) << "\\n";
  std::cout << hashLookup({7, 15, 23}, 3, t3, 15) << "\\n";
  std::cout << hashLookup({4, 12}, 2, t4, 20) << "\\n";`;
  } else if (challengeId === 'matrix_sum') {
    mainBody = `
  std::cout << sumMatrix({{1, 2}, {3, 4}}, 2, 2) << "\\n";
  std::cout << sumMatrix({{2, 2, 2}, {1, 1, 1}, {3, 3, 3}}, 3, 3) << "\\n";
  std::cout << sumMatrix({{1, 2, 3}, {4, 5, 6}}, 2, 3) << "\\n";
  std::cout << sumMatrix({{10, 20}, {30, 40}, {50, 60}}, 3, 2) << "\\n";`;
  } else if (challengeId === 'bst_search') {
    mainBody = `
  TreeNode n5{5, nullptr, nullptr}, n12{12, nullptr, nullptr}, n20{20, nullptr, nullptr}, n30{30, nullptr, nullptr};
  TreeNode n10{10, &n5, &n12}, n25{25, &n20, &n30};
  TreeNode root{15, &n10, &n25};
  std::cout << bstSearch(&root, 10) << "\\n";
  std::cout << bstSearch(&root, 25) << "\\n";
  std::cout << bstSearch(&root, 17) << "\\n";
  std::cout << bstSearch(nullptr, 10) << "\\n";`;
  } else if (challengeId === 'sum_digits') {
    mainBody = `
  std::cout << sumDigits(1234) << "\\n";
  std::cout << sumDigits(-456) << "\\n";
  std::cout << sumDigits(0) << "\\n";
  std::cout << sumDigits(-9) << "\\n";`;
  } else if (challengeId === 'binary_search') {
    mainBody = `
  std::cout << binarySearch({1, 3, 5, 7, 9}, 5, 5) << "\\n";
  std::cout << binarySearch({2, 4, 6, 8}, 4, 8) << "\\n";
  std::cout << binarySearch({7}, 1, 7) << "\\n";
  std::cout << binarySearch({10, 20, 30, 40}, 4, 25) << "\\n";`;
  } else if (challengeId === 'stack_ops') {
    mainBody = `
  std::vector<int> s1(8, 0), s2(8, 0), s3(8, 0), s4(8, 0);
  std::cout << stackFinalTop({10, 20, -1}, 3, s1) << "\\n";
  std::cout << stackFinalTop({5, 12, 8}, 3, s2) << "\\n";
  std::cout << stackFinalTop({7, -1}, 2, s3) << "\\n";
  std::cout << stackFinalTop({-1, -1, 42}, 3, s4) << "\\n";`;
  } else if (challengeId === 'circular_queue') {
    mainBody = `
  std::vector<int> q1(4, 0), q2(4, 0), q3(4, 0), q4(4, 0);
  std::cout << circularQueueFront({10, 20, -1}, 3, q1) << "\\n";
  std::cout << circularQueueFront({10, 20, 30, 40, -1, -1, -1, -1, 50}, 9, q2) << "\\n";
  std::cout << circularQueueFront({1, 2, 3, 4, -1, -1, 5, 6, -1, -1}, 10, q3) << "\\n";
  std::cout << circularQueueFront({-1, -1, 99}, 3, q4) << "\\n";`;
  } else if (challengeId === 'linked_list_sum') {
    mainBody = `
  Node n3{30, nullptr}, n2{20, &n3}, n1{10, &n2};
  Node m2{15, nullptr}, m1{5, &m2};
  Node p1{42, nullptr};
  std::cout << sumLinkedList(&n1) << "\\n";
  std::cout << sumLinkedList(&m1) << "\\n";
  std::cout << sumLinkedList(&p1) << "\\n";
  std::cout << sumLinkedList(nullptr) << "\\n";`;
  } else if (challengeId === 'reverse_with_stack') {
    mainBody = `
  std::vector<int> s1(8, 0), r1(4, 0), s2(8, 0), r2(3, 0), s3(8, 0), r3(1, 0), s4(8, 0), r4(2, 0);
  reverseWithStack({1, 2, 3, 4}, 4, s1, r1);
  std::cout << "{" << r1[0] << ", " << r1[1] << ", " << r1[2] << ", " << r1[3] << "}\\n";
  reverseWithStack({10, 20, 30}, 3, s2, r2);
  std::cout << "{" << r2[0] << ", " << r2[1] << ", " << r2[2] << "}\\n";
  reverseWithStack({100}, 1, s3, r3);
  std::cout << "{" << r3[0] << "}\\n";
  reverseWithStack({5, 99}, 2, s4, r4);
  std::cout << "{" << r4[0] << ", " << r4[1] << "}\\n";`;
  } else if (challengeId === 'hash_lookup') {
    mainBody = `
  std::vector<int> t1(8, -1), t2(8, -1), t3(8, -1), t4(8, -1);
  std::cout << hashLookup({5, 10, 12}, 3, t1, 10) << "\\n";
  std::cout << hashLookup({3, 11, 5}, 3, t2, 3) << "\\n";
  std::cout << hashLookup({7, 15, 23}, 3, t3, 15) << "\\n";
  std::cout << hashLookup({4, 12}, 2, t4, 20) << "\\n";`;
  } else if (challengeId === 'matrix_sum') {
    mainBody = `
  std::cout << sumMatrix({{1, 2}, {3, 4}}, 2, 2) << "\\n";
  std::cout << sumMatrix({{2, 2, 2}, {1, 1, 1}, {3, 3, 3}}, 3, 3) << "\\n";
  std::cout << sumMatrix({{1, 2, 3}, {4, 5, 6}}, 2, 3) << "\\n";
  std::cout << sumMatrix({{10, 20}, {30, 40}, {50, 60}}, 3, 2) << "\\n";`;
  } else if (challengeId === 'bst_search') {
    mainBody = `
  TreeNode n5{5, nullptr, nullptr}, n12{12, nullptr, nullptr}, n20{20, nullptr, nullptr}, n30{30, nullptr, nullptr};
  TreeNode n10{10, &n5, &n12}, n25{25, &n20, &n30};
  TreeNode root{15, &n10, &n25};
  std::cout << bstSearch(&root, 10) << "\\n";
  std::cout << bstSearch(&root, 25) << "\\n";
  std::cout << bstSearch(&root, 17) << "\\n";
  std::cout << bstSearch(nullptr, 10) << "\\n";`;
  }

  return `${code}\n${extraIncludes}\nint main() {\n${mainBody}\n  return 0;\n}\n`;
}

function buildPythonRunner(code: string, challengeId: string): string {
  const fnCandidates: Record<string, string[]> = {
    find_max: ['find_max', 'findMax'],
    count_vowels: ['count_vowels', 'countVowels'],
    even_sum: ['sum_even_numbers', 'sumEvenNumbers'],
    reverse_list: ['reverse_array', 'reverseArray'],
    sum_digits: ['sum_digits', 'sumDigits'],
    binary_search: ['binary_search', 'binarySearch'],
    stack_ops: ['stack_final_top', 'stackFinalTop'],
    circular_queue: ['circular_queue_front', 'circularQueueFront'],
    linked_list_sum: ['sum_linked_list', 'sumLinkedList'],
    reverse_with_stack: ['reverse_with_stack', 'reverseWithStack'],
    hash_lookup: ['hash_lookup', 'hashLookup'],
    matrix_sum: ['sum_matrix', 'sumMatrix'],
    bst_search: ['bst_search', 'bstSearch'],
  };
  const candidates = fnCandidates[challengeId] || ['solution'];

  let testBlock = '';
  if (challengeId === 'find_max') {
    testBlock = `
print(__fn([3, 7, 2, 9], 4))
print(__fn([-8, -3, -10], 3))
print(__fn([-42], 1))
print(__fn([-5, 0, 12, -2], 4))`;
  } else if (challengeId === 'count_vowels') {
    testBlock = `
print(__fn("hello"))
print(__fn("Apple"))
print(__fn("PROGRAMMING"))
print(__fn("rhythm"))`;
  } else if (challengeId === 'even_sum') {
    testBlock = `
print(__fn([2, 4, 6], 3))
print(__fn([8, 10], 2))
print(__fn([1, 2, 3, 4, 5], 5))
print(__fn([-2, 4, -6, 8], 4))`;
  } else if (challengeId === 'reverse_list') {
    testBlock = `
for __arr in ([1, 2, 3, 4], [10, 20, 30], [100], [5, 99]):
    __res = [0] * len(__arr)
    __fn(__arr, len(__arr), __res)
    print("{" + ", ".join(str(x) for x in __res) + "}")`;
  } else if (challengeId === 'hash_lookup') {
    testBlock = `
print(__fn([5, 10, 12], 3, [-1] * 8, 10))
print(__fn([3, 11, 5], 3, [-1] * 8, 3))
print(__fn([7, 15, 23], 3, [-1] * 8, 15))
print(__fn([4, 12], 2, [-1] * 8, 20))`;
  } else if (challengeId === 'matrix_sum') {
    testBlock = `
print(__fn([[1, 2], [3, 4]], 2, 2))
print(__fn([[2, 2, 2], [1, 1, 1], [3, 3, 3]], 3, 3))
print(__fn([[1, 2, 3], [4, 5, 6]], 2, 3))
print(__fn([[10, 20], [30, 40], [50, 60]], 3, 2))`;
  } else if (challengeId === 'bst_search') {
    testBlock = `
class __TestTreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

__root = __TestTreeNode(15, __TestTreeNode(10, __TestTreeNode(5), __TestTreeNode(12)), __TestTreeNode(25, __TestTreeNode(20), __TestTreeNode(30)))
print(__fn(__root, 10))
print(__fn(__root, 25))
print(__fn(__root, 17))
print(__fn(None, 10))`;
  } else if (challengeId === 'sum_digits') {
    testBlock = `
print(__fn(1234))
print(__fn(-456))
print(__fn(0))
print(__fn(-9))`;
  } else if (challengeId === 'binary_search') {
    testBlock = `
print(__fn([1, 3, 5, 7, 9], 5, 5))
print(__fn([2, 4, 6, 8], 4, 8))
print(__fn([7], 1, 7))
print(__fn([10, 20, 30, 40], 4, 25))`;
  } else if (challengeId === 'stack_ops') {
    testBlock = `
print(__fn([10, 20, -1], 3, [0] * 8))
print(__fn([5, 12, 8], 3, [0] * 8))
print(__fn([7, -1], 2, [0] * 8))
print(__fn([-1, -1, 42], 3, [0] * 8))`;
  } else if (challengeId === 'circular_queue') {
    testBlock = `
print(__fn([10, 20, -1], 3, [0] * 4))
print(__fn([10, 20, 30, 40, -1, -1, -1, -1, 50], 9, [0] * 4))
print(__fn([1, 2, 3, 4, -1, -1, 5, 6, -1, -1], 10, [0] * 4))
print(__fn([-1, -1, 99], 3, [0] * 4))`;
  } else if (challengeId === 'linked_list_sum') {
    testBlock = `
class __TestNode:
    def __init__(self, val, nxt=None):
        self.val = val
        self.next = nxt

def __build_list(vals):
    head = None
    for v in reversed(vals):
        head = __TestNode(v, head)
    return head

print(__fn(__build_list([10, 20, 30])))
print(__fn(__build_list([5, 15])))
print(__fn(__build_list([42])))
print(__fn(None))`;
  } else if (challengeId === 'reverse_with_stack') {
    testBlock = `
for __arr in ([1, 2, 3, 4], [10, 20, 30], [100], [5, 99]):
    __stk = [0] * (len(__arr) + 2)
    __res = [0] * len(__arr)
    __fn(__arr, len(__arr), __stk, __res)
    print("{" + ", ".join(str(x) for x in __res) + "}")`;
  } else if (challengeId === 'hash_lookup') {
    testBlock = `
print(__fn([5, 10, 12], 3, [-1] * 8, 10))
print(__fn([3, 11, 5], 3, [-1] * 8, 3))
print(__fn([7, 15, 23], 3, [-1] * 8, 15))
print(__fn([4, 12], 2, [-1] * 8, 20))`;
  } else if (challengeId === 'matrix_sum') {
    testBlock = `
print(__fn([[1, 2], [3, 4]], 2, 2))
print(__fn([[2, 2, 2], [1, 1, 1], [3, 3, 3]], 3, 3))
print(__fn([[1, 2, 3], [4, 5, 6]], 2, 3))
print(__fn([[10, 20], [30, 40], [50, 60]], 3, 2))`;
  } else if (challengeId === 'bst_search') {
    testBlock = `
class __TestTreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

__root = __TestTreeNode(15, __TestTreeNode(10, __TestTreeNode(5), __TestTreeNode(12)), __TestTreeNode(25, __TestTreeNode(20), __TestTreeNode(30)))
print(__fn(__root, 10))
print(__fn(__root, 25))
print(__fn(__root, 17))
print(__fn(None, 10))`;
  }

  return `${code}

__fn = None
for __name in ${JSON.stringify(candidates)}:
    if __name in globals() and callable(globals()[__name]):
        __fn = globals()[__name]
        break
if __fn is None:
    raise NameError("Expected function (${candidates.join(' or ')}) is not defined")
${testBlock}
`;
}

function buildJavaMain(challengeId: string): string {
  let body = '';
  if (challengeId === 'find_max') {
    body = `
    System.out.println(Solution.findMax(new int[]{3, 7, 2, 9}, 4));
    System.out.println(Solution.findMax(new int[]{-8, -3, -10}, 3));
    System.out.println(Solution.findMax(new int[]{-42}, 1));
    System.out.println(Solution.findMax(new int[]{-5, 0, 12, -2}, 4));`;
  } else if (challengeId === 'count_vowels') {
    body = `
    System.out.println(Solution.countVowels("hello"));
    System.out.println(Solution.countVowels("Apple"));
    System.out.println(Solution.countVowels("PROGRAMMING"));
    System.out.println(Solution.countVowels("rhythm"));`;
  } else if (challengeId === 'even_sum') {
    body = `
    System.out.println(Solution.sumEvenNumbers(new int[]{2, 4, 6}, 3));
    System.out.println(Solution.sumEvenNumbers(new int[]{8, 10}, 2));
    System.out.println(Solution.sumEvenNumbers(new int[]{1, 2, 3, 4, 5}, 5));
    System.out.println(Solution.sumEvenNumbers(new int[]{-2, 4, -6, 8}, 4));`;
  } else if (challengeId === 'reverse_list') {
    body = `
    int[][] inputs = { {1, 2, 3, 4}, {10, 20, 30}, {100}, {5, 99} };
    for (int[] arr : inputs) {
      int[] res = new int[arr.length];
      Solution.reverseArray(arr, arr.length, res);
      StringBuilder sb = new StringBuilder("{");
      for (int i = 0; i < res.length; i++) {
        if (i > 0) sb.append(", ");
        sb.append(res[i]);
      }
      sb.append("}");
      System.out.println(sb.toString());
    }`;
  } else if (challengeId === 'hash_lookup') {
    body = `
    System.out.println(Solution.hashLookup(new int[]{5, 10, 12}, 3, new int[8], 10));
    System.out.println(Solution.hashLookup(new int[]{3, 11, 5}, 3, new int[8], 3));
    System.out.println(Solution.hashLookup(new int[]{7, 15, 23}, 3, new int[8], 15));
    System.out.println(Solution.hashLookup(new int[]{4, 12}, 2, new int[8], 20));`;
  } else if (challengeId === 'matrix_sum') {
    body = `
    System.out.println(Solution.sumMatrix(new int[][]{{1, 2}, {3, 4}}, 2, 2));
    System.out.println(Solution.sumMatrix(new int[][]{{2, 2, 2}, {1, 1, 1}, {3, 3, 3}}, 3, 3));
    System.out.println(Solution.sumMatrix(new int[][]{{1, 2, 3}, {4, 5, 6}}, 2, 3));
    System.out.println(Solution.sumMatrix(new int[][]{{10, 20}, {30, 40}, {50, 60}}, 3, 2));`;
  } else if (challengeId === 'bst_search') {
    body = `
    Solution.TreeNode root = new Solution.TreeNode(
      15,
      new Solution.TreeNode(10, new Solution.TreeNode(5, null, null), new Solution.TreeNode(12, null, null)),
      new Solution.TreeNode(25, new Solution.TreeNode(20, null, null), new Solution.TreeNode(30, null, null))
    );
    System.out.println(Solution.bstSearch(root, 10));
    System.out.println(Solution.bstSearch(root, 25));
    System.out.println(Solution.bstSearch(root, 17));
    System.out.println(Solution.bstSearch(null, 10));`;
  } else if (challengeId === 'sum_digits') {
    body = `
    System.out.println(Solution.sumDigits(1234));
    System.out.println(Solution.sumDigits(-456));
    System.out.println(Solution.sumDigits(0));
    System.out.println(Solution.sumDigits(-9));`;
  } else if (challengeId === 'binary_search') {
    body = `
    System.out.println(Solution.binarySearch(new int[]{1, 3, 5, 7, 9}, 5, 5));
    System.out.println(Solution.binarySearch(new int[]{2, 4, 6, 8}, 4, 8));
    System.out.println(Solution.binarySearch(new int[]{7}, 1, 7));
    System.out.println(Solution.binarySearch(new int[]{10, 20, 30, 40}, 4, 25));`;
  } else if (challengeId === 'stack_ops') {
    body = `
    System.out.println(Solution.stackFinalTop(new int[]{10, 20, -1}, 3, new int[8]));
    System.out.println(Solution.stackFinalTop(new int[]{5, 12, 8}, 3, new int[8]));
    System.out.println(Solution.stackFinalTop(new int[]{7, -1}, 2, new int[8]));
    System.out.println(Solution.stackFinalTop(new int[]{-1, -1, 42}, 3, new int[8]));`;
  } else if (challengeId === 'circular_queue') {
    body = `
    System.out.println(Solution.circularQueueFront(new int[]{10, 20, -1}, 3, new int[4]));
    System.out.println(Solution.circularQueueFront(new int[]{10, 20, 30, 40, -1, -1, -1, -1, 50}, 9, new int[4]));
    System.out.println(Solution.circularQueueFront(new int[]{1, 2, 3, 4, -1, -1, 5, 6, -1, -1}, 10, new int[4]));
    System.out.println(Solution.circularQueueFront(new int[]{-1, -1, 99}, 3, new int[4]));`;
  } else if (challengeId === 'linked_list_sum') {
    body = `
    Solution.Node l1 = new Solution.Node(10, new Solution.Node(20, new Solution.Node(30, null)));
    Solution.Node l2 = new Solution.Node(5, new Solution.Node(15, null));
    Solution.Node l3 = new Solution.Node(42, null);
    System.out.println(Solution.sumLinkedList(l1));
    System.out.println(Solution.sumLinkedList(l2));
    System.out.println(Solution.sumLinkedList(l3));
    System.out.println(Solution.sumLinkedList(null));`;
  } else if (challengeId === 'reverse_with_stack') {
    body = `
    int[][] inputs = { {1, 2, 3, 4}, {10, 20, 30}, {100}, {5, 99} };
    for (int[] arr : inputs) {
      int[] stk = new int[arr.length + 2];
      int[] res = new int[arr.length];
      Solution.reverseWithStack(arr, arr.length, stk, res);
      StringBuilder sb = new StringBuilder("{");
      for (int i = 0; i < res.length; i++) {
        if (i > 0) sb.append(", ");
        sb.append(res[i]);
      }
      sb.append("}");
      System.out.println(sb.toString());
    }`;
  } else if (challengeId === 'hash_lookup') {
    body = `
    System.out.println(Solution.hashLookup(new int[]{5, 10, 12}, 3, new int[8], 10));
    System.out.println(Solution.hashLookup(new int[]{3, 11, 5}, 3, new int[8], 3));
    System.out.println(Solution.hashLookup(new int[]{7, 15, 23}, 3, new int[8], 15));
    System.out.println(Solution.hashLookup(new int[]{4, 12}, 2, new int[8], 20));`;
  } else if (challengeId === 'matrix_sum') {
    body = `
    System.out.println(Solution.sumMatrix(new int[][]{{1, 2}, {3, 4}}, 2, 2));
    System.out.println(Solution.sumMatrix(new int[][]{{2, 2, 2}, {1, 1, 1}, {3, 3, 3}}, 3, 3));
    System.out.println(Solution.sumMatrix(new int[][]{{1, 2, 3}, {4, 5, 6}}, 2, 3));
    System.out.println(Solution.sumMatrix(new int[][]{{10, 20}, {30, 40}, {50, 60}}, 3, 2));`;
  } else if (challengeId === 'bst_search') {
    body = `
    Solution.TreeNode root = new Solution.TreeNode(
      15,
      new Solution.TreeNode(10, new Solution.TreeNode(5, null, null), new Solution.TreeNode(12, null, null)),
      new Solution.TreeNode(25, new Solution.TreeNode(20, null, null), new Solution.TreeNode(30, null, null))
    );
    System.out.println(Solution.bstSearch(root, 10));
    System.out.println(Solution.bstSearch(root, 25));
    System.out.println(Solution.bstSearch(root, 17));
    System.out.println(Solution.bstSearch(null, 10));`;
  }
  return `public class Main {\n  public static void main(String[] args) {\n${body}\n  }\n}\n`;
}

function mapStdoutToResults(
  challengeId: string,
  stdout: string
): TestCaseExecutionResult[] | null {
  const specs = TEST_SPECS[challengeId];
  if (!specs) return null;

  const lines = stdout
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length < specs.length) return null;

  const actualLines = lines.slice(lines.length - specs.length);
  return specs.map((spec, idx) => {
    const actual = actualLines[idx];
    return {
      id: spec.id,
      name: spec.name,
      passed: actual === spec.expected,
      input: spec.input,
      expected: spec.expected,
      actual,
    };
  });
}

async function execSafe(
  command: string,
  args: string[],
  cwd: string,
  timeoutMs: number
): Promise<{ stdout: string; stderr: string; exitCode: number | string; notFound?: boolean }> {
  try {
    const { stdout, stderr } = await execFileAsync(command, args, {
      cwd,
      timeout: timeoutMs,
      maxBuffer: 1024 * 1024,
    });
    return { stdout: stdout || '', stderr: stderr || '', exitCode: 0 };
  } catch (err: any) {
    if (err?.code === 'ENOENT') {
      return { stdout: '', stderr: '', exitCode: 'ENOENT', notFound: true };
    }
    if (err?.killed || err?.signal === 'SIGTERM') {
      return {
        stdout: err?.stdout || '',
        stderr: `Execution timed out after ${timeoutMs}ms (possible infinite loop).`,
        exitCode: 'TIMEOUT',
      };
    }
    return {
      stdout: err?.stdout || '',
      stderr: err?.stderr || err?.message || 'Execution failed',
      exitCode: err?.code ?? 1,
    };
  }
}

/**
 * Runs student code using a genuine local compiler/runtime (gcc, g++, python, javac/java)
 * when available. Returns null if the language isn't natively configured or the compiler binary
 * is missing (allowing the caller to fall back to the JS/TS runner).
 */
export async function tryRunNativeTests(
  code: string,
  language: ProgrammingLanguage,
  challenge: AssessmentChallenge
): Promise<TestCaseExecutionResult[] | null> {
  if (!['c', 'cpp', 'python', 'java'].includes(language)) {
    return null;
  }

  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'ifb-run-'));
  const exeName = process.platform === 'win32' ? 'runner.exe' : 'runner';

  try {
    if (language === 'c' || language === 'cpp') {
      const compiler = language === 'c' ? 'gcc' : 'g++';
      const srcName = language === 'c' ? 'solution.c' : 'solution.cpp';
      const stdFlag = language === 'c' ? '-std=c11' : '-std=c++17';
      const srcPath = path.join(tempDir, srcName);
      const exePath = path.join(tempDir, exeName);
      const source =
        language === 'c'
          ? buildCRunner(code, challenge.id)
          : buildCppRunner(code, challenge.id);

      await fs.writeFile(srcPath, source, 'utf8');
      const compile = await execSafe(compiler, [stdFlag, srcPath, '-o', exePath], tempDir, 8000);
      if (compile.notFound) return null;

      if (compile.exitCode !== 0) {
        const msg = cleanCompilerOutput(compile.stderr || compile.stdout, tempDir) || 'Compilation failed';
        return makeAllFailed(challenge, 'Compilation Error', msg);
      }

      const run = await execSafe(exePath, [], tempDir, 1500);
      if (run.exitCode !== 0) {
        const msg = cleanCompilerOutput(run.stderr || run.stdout, tempDir) || 'Runtime Error';
        return makeAllFailed(challenge, 'Runtime Error', msg);
      }

      return mapStdoutToResults(challenge.id, run.stdout) ||
        makeAllFailed(challenge, 'Runtime Error', 'Unexpected output format from executable.');
    }

    if (language === 'python') {
      const scriptPath = path.join(tempDir, 'solution.py');
      await fs.writeFile(scriptPath, buildPythonRunner(code, challenge.id), 'utf8');

      let run = await execSafe('python', [scriptPath], tempDir, 2000);
      if (run.notFound) {
        run = await execSafe('python3', [scriptPath], tempDir, 2000);
      }
      if (run.notFound) return null;

      if (run.exitCode !== 0) {
        const errOut = cleanCompilerOutput(run.stderr || run.stdout, tempDir) || 'Python Error';
        const isSyntax = /SyntaxError|IndentationError|TabError/.test(errOut);
        return makeAllFailed(challenge, isSyntax ? 'Compilation Error' : 'Runtime Error', errOut);
      }

      return mapStdoutToResults(challenge.id, run.stdout) ||
        makeAllFailed(challenge, 'Runtime Error', 'Unexpected output from Python runner.');
    }

    if (language === 'java') {
      const solPath = path.join(tempDir, 'Solution.java');
      const mainPath = path.join(tempDir, 'Main.java');
      await fs.writeFile(solPath, code, 'utf8');
      await fs.writeFile(mainPath, buildJavaMain(challenge.id), 'utf8');

      const compile = await execSafe('javac', [solPath, mainPath], tempDir, 10000);
      if (compile.notFound) return null;

      if (compile.exitCode !== 0) {
        const msg = cleanCompilerOutput(compile.stderr || compile.stdout, tempDir) || 'Java compilation failed';
        return makeAllFailed(challenge, 'Compilation Error', msg);
      }

      const run = await execSafe('java', ['-cp', tempDir, 'Main'], tempDir, 2500);
      if (run.exitCode !== 0) {
        const msg = cleanCompilerOutput(run.stderr || run.stdout, tempDir) || 'Java runtime error';
        return makeAllFailed(challenge, 'Runtime Error', msg);
      }

      return mapStdoutToResults(challenge.id, run.stdout) ||
        makeAllFailed(challenge, 'Runtime Error', 'Unexpected output from Java runner.');
    }

    return null;
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true }).catch(() => {});
  }
}
