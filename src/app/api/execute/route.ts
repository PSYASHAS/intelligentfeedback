import { NextRequest, NextResponse } from 'next/server';
import { ASSESSMENT_CHALLENGES } from '@/lib/assessment-bank';
import { compileAndRunSolution } from '@/lib/code-runner';
import { tryRunNativeTests } from '@/lib/native-runner';
import { CWasmEngine } from '@/lib/wasm-compiler';
import { ProgrammingLanguage } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const { code, challengeId, language } = await req.json();

    const challenge = ASSESSMENT_CHALLENGES.find((c) => c.id === challengeId);
    if (!challenge) {
      return NextResponse.json({ error: 'Challenge not found' }, { status: 404 });
    }

    const activeLang: ProgrammingLanguage = language || 'c';

    // 1. In-Browser / Node WebAssembly C Compiler Engine (Instant, sandboxed, 0 server deps)
    if (activeLang === 'c') {
      try {
        const wasmEngine = new CWasmEngine();
        const wasmReport = await wasmEngine.compileAndRunTests(code || '', challenge.id, challenge.testCases);
        const passedCount = wasmReport.results.filter((r) => r.pass).length;
        return NextResponse.json({
          results: wasmReport.results.map((r) => ({
            id: r.id,
            name: r.name,
            passed: r.pass,
            input: r.input,
            expected: r.expected,
            actual: r.actual,
            error: r.error,
          })),
          summary: {
            passed: passedCount,
            failed: wasmReport.results.length - passedCount,
            total: wasmReport.results.length,
          },
          executionEngine: 'wasm',
          wasmReport: {
            compileTimeMs: wasmReport.compileTimeMs,
            binarySize: wasmReport.binarySize,
            watText: wasmReport.watText,
            memoryHex: wasmReport.memoryHex,
            terminalOutput: wasmReport.terminalOutput,
            warnings: wasmReport.warnings,
          },
        });
      } catch (wasmErr: any) {
        return NextResponse.json({
          results: challenge.testCases.map((tc) => ({
            id: tc.id,
            name: tc.name,
            passed: false,
            input: tc.inputDescription,
            expected: tc.expectedOutput,
            actual: 'Compilation Error',
            error: wasmErr.message || 'C Syntax Error',
          })),
          summary: { passed: 0, failed: challenge.testCases.length, total: challenge.testCases.length },
          executionEngine: 'wasm',
          compilationError: wasmErr,
        });
      }
    }

    // Try genuine native compiler/runtime (gcc, g++, python, javac/java) first
    const nativeResults = await tryRunNativeTests(code || '', activeLang, challenge);
    if (nativeResults) {
      const passedCount = nativeResults.filter((r) => r.passed).length;
      return NextResponse.json({
        results: nativeResults,
        summary: {
          passed: passedCount,
          failed: nativeResults.length - passedCount,
          total: nativeResults.length,
        },
        executionEngine: 'native',
      });
    }

    let studentFn: any;
    try {
      studentFn = compileAndRunSolution(code, activeLang, challenge.id);
    } catch (compileErr: any) {
      return NextResponse.json({
        results: challenge.testCases.map((tc) => ({
          id: tc.id,
          name: tc.name,
          passed: false,
          input: tc.inputDescription,
          expected: tc.expectedOutput,
          actual: 'Compilation Error',
          error: compileErr.message,
        })),
        summary: { passed: 0, failed: challenge.testCases.length, total: challenge.testCases.length },
        executionEngine: 'vm',
      });
    }

    const testResults: Array<{
      id: string;
      name: string;
      passed: boolean;
      input: string;
      expected: string;
      actual: string;
      error?: string;
    }> = [];

    let passedCount = 0;

    for (const tc of challenge.testCases) {
      let passed = false;
      let actual: any = '';

      try {
        if (challenge.id === 'find_max') {
          if (tc.id === 'tc-max-1') {
            actual = studentFn([3, 7, 2, 9], 4);
            passed = actual === 9;
          } else if (tc.id === 'tc-max-2') {
            actual = studentFn([-8, -3, -10], 3);
            passed = actual === -3;
          } else if (tc.id === 'tc-max-3') {
            actual = studentFn([-42], 1);
            passed = actual === -42;
          } else if (tc.id === 'tc-max-4') {
            actual = studentFn([-5, 0, 12, -2], 4);
            passed = actual === 12;
          }
        } else if (challenge.id === 'count_vowels') {
          if (tc.id === 'tc-vow-1') {
            actual = studentFn('hello');
            passed = actual === 2;
          } else if (tc.id === 'tc-vow-2') {
            actual = studentFn('Apple');
            passed = actual === 2;
          } else if (tc.id === 'tc-vow-3') {
            actual = studentFn('PROGRAMMING');
            passed = actual === 3;
          } else if (tc.id === 'tc-vow-4') {
            actual = studentFn('rhythm');
            passed = actual === 0;
          }
        } else if (challenge.id === 'even_sum') {
          if (tc.id === 'tc-sum-1') {
            actual = studentFn([2, 4, 6], 3);
            passed = actual === 12;
          } else if (tc.id === 'tc-sum-2') {
            actual = studentFn([8, 10], 2);
            passed = actual === 18;
          } else if (tc.id === 'tc-sum-3') {
            actual = studentFn([1, 2, 3, 4, 5], 5);
            passed = actual === 6;
          } else if (tc.id === 'tc-sum-4') {
            actual = studentFn([-2, 4, -6, 8], 4);
            passed = actual === 12;
          }
        } else if (challenge.id === 'reverse_list') {
          const resArr: number[] = [];
          if (tc.id === 'tc-rev-1') {
            studentFn([1, 2, 3, 4], 4, resArr);
            passed = JSON.stringify(resArr) === JSON.stringify([4, 3, 2, 1]);
            actual = `{${resArr.join(', ')}}`;
          } else if (tc.id === 'tc-rev-2') {
            studentFn([10, 20, 30], 3, resArr);
            passed = JSON.stringify(resArr) === JSON.stringify([30, 20, 10]);
            actual = `{${resArr.join(', ')}}`;
          } else if (tc.id === 'tc-rev-3') {
            studentFn([100], 1, resArr);
            passed = JSON.stringify(resArr) === JSON.stringify([100]);
            actual = `{${resArr.join(', ')}}`;
          } else if (tc.id === 'tc-rev-4') {
            studentFn([5, 99], 2, resArr);
            passed = JSON.stringify(resArr) === JSON.stringify([99, 5]);
            actual = `{${resArr.join(', ')}}`;
          }
        } else if (challenge.id === 'sum_digits') {
          if (tc.id === 'tc-dig-1') {
            actual = studentFn(1234);
            passed = actual === 10;
          } else if (tc.id === 'tc-dig-2') {
            actual = studentFn(-456);
            passed = actual === 15;
          } else if (tc.id === 'tc-dig-3') {
            actual = studentFn(0);
            passed = actual === 0;
          } else if (tc.id === 'tc-dig-4') {
            actual = studentFn(-9);
            passed = actual === 9;
          }
        } else if (challenge.id === 'binary_search') {
          if (tc.id === 'tc-bs-1') {
            actual = studentFn([1, 3, 5, 7, 9], 5, 5);
            passed = actual === 2;
          } else if (tc.id === 'tc-bs-2') {
            actual = studentFn([2, 4, 6, 8], 4, 8);
            passed = actual === 3;
          } else if (tc.id === 'tc-bs-3') {
            actual = studentFn([7], 1, 7);
            passed = actual === 0;
          } else if (tc.id === 'tc-bs-4') {
            actual = studentFn([10, 20, 30, 40], 4, 25);
            passed = actual === -1;
          }
        } else if (challenge.id === 'stack_ops') {
          const stk = new Array(8).fill(0);
          if (tc.id === 'tc-stk-1') {
            actual = studentFn([10, 20, -1], 3, stk);
            passed = actual === 10;
          } else if (tc.id === 'tc-stk-2') {
            actual = studentFn([5, 12, 8], 3, stk);
            passed = actual === 8;
          } else if (tc.id === 'tc-stk-3') {
            actual = studentFn([7, -1], 2, stk);
            passed = actual === -1;
          } else if (tc.id === 'tc-stk-4') {
            actual = studentFn([-1, -1, 42], 3, stk);
            passed = actual === 42;
          }
        } else if (challenge.id === 'circular_queue') {
          const q = new Array(4).fill(0);
          if (tc.id === 'tc-que-1') {
            actual = studentFn([10, 20, -1], 3, q);
            passed = actual === 20;
          } else if (tc.id === 'tc-que-2') {
            actual = studentFn([10, 20, 30, 40, -1, -1, -1, -1, 50], 9, q);
            passed = actual === 50;
          } else if (tc.id === 'tc-que-3') {
            actual = studentFn([1, 2, 3, 4, -1, -1, 5, 6, -1, -1], 10, q);
            passed = actual === 5;
          } else if (tc.id === 'tc-que-4') {
            actual = studentFn([-1, -1, 99], 3, q);
            passed = actual === 99;
          }
        } else if (challenge.id === 'linked_list_sum') {
          const buildList = (vals: number[]) => {
            let head: { val: number; next: any } | null = null;
            for (let i = vals.length - 1; i >= 0; i--) {
              head = { val: vals[i], next: head };
            }
            return head;
          };
          if (tc.id === 'tc-ll-1') {
            actual = studentFn(buildList([10, 20, 30]));
            passed = actual === 60;
          } else if (tc.id === 'tc-ll-2') {
            actual = studentFn(buildList([5, 15]));
            passed = actual === 20;
          } else if (tc.id === 'tc-ll-3') {
            actual = studentFn(buildList([42]));
            passed = actual === 42;
          } else if (tc.id === 'tc-ll-4') {
            actual = studentFn(null);
            passed = actual === 0;
          }
        } else if (challenge.id === 'reverse_with_stack') {
          const resArr: number[] = [];
          const stkArr: number[] = new Array(8).fill(0);
          if (tc.id === 'tc-rstk-1') {
            studentFn([1, 2, 3, 4], 4, stkArr, resArr);
            passed = JSON.stringify(resArr) === JSON.stringify([4, 3, 2, 1]);
            actual = `{${resArr.join(', ')}}`;
          } else if (tc.id === 'tc-rstk-2') {
            studentFn([10, 20, 30], 3, stkArr, resArr);
            passed = JSON.stringify(resArr) === JSON.stringify([30, 20, 10]);
            actual = `{${resArr.join(', ')}}`;
          } else if (tc.id === 'tc-rstk-3') {
            studentFn([100], 1, stkArr, resArr);
            passed = JSON.stringify(resArr) === JSON.stringify([100]);
            actual = `{${resArr.join(', ')}}`;
          } else if (tc.id === 'tc-rstk-4') {
            studentFn([5, 99], 2, stkArr, resArr);
            passed = JSON.stringify(resArr) === JSON.stringify([99, 5]);
            actual = `{${resArr.join(', ')}}`;
          }
        } else if (challenge.id === 'hash_lookup') {
          const tbl = new Array(8).fill(-1);
          if (tc.id === 'tc-hash-1') {
            actual = studentFn([5, 10, 12], 3, tbl, 10);
            passed = actual === 2;
          } else if (tc.id === 'tc-hash-2') {
            actual = studentFn([3, 11, 5], 3, tbl, 3);
            passed = actual === 3;
          } else if (tc.id === 'tc-hash-3') {
            actual = studentFn([7, 15, 23], 3, tbl, 15);
            passed = actual === 0;
          } else if (tc.id === 'tc-hash-4') {
            actual = studentFn([4, 12], 2, tbl, 20);
            passed = actual === -1;
          }
        } else if (challenge.id === 'matrix_sum') {
          if (tc.id === 'tc-mat-1') {
            actual = studentFn([[1, 2], [3, 4]], 2, 2);
            passed = actual === 10;
          } else if (tc.id === 'tc-mat-2') {
            actual = studentFn([[2, 2, 2], [1, 1, 1], [3, 3, 3]], 3, 3);
            passed = actual === 18;
          } else if (tc.id === 'tc-mat-3') {
            actual = studentFn([[1, 2, 3], [4, 5, 6]], 2, 3);
            passed = actual === 21;
          } else if (tc.id === 'tc-mat-4') {
            actual = studentFn([[10, 20], [30, 40], [50, 60]], 3, 2);
            passed = actual === 210;
          }
        } else if (challenge.id === 'bst_search') {
          const bstRoot = {
            val: 15,
            left: { val: 10, left: { val: 5, left: null, right: null }, right: { val: 12, left: null, right: null } },
            right: { val: 25, left: { val: 20, left: null, right: null }, right: { val: 30, left: null, right: null } },
          };
          if (tc.id === 'tc-bst-1') {
            actual = studentFn(bstRoot, 10);
            passed = actual === 1;
          } else if (tc.id === 'tc-bst-2') {
            actual = studentFn(bstRoot, 25);
            passed = actual === 1;
          } else if (tc.id === 'tc-bst-3') {
            actual = studentFn(bstRoot, 17);
            passed = actual === 0;
          } else if (tc.id === 'tc-bst-4') {
            actual = studentFn(null, 10);
            passed = actual === 0;
          }
        }

        if (passed) passedCount++;

        testResults.push({
          id: tc.id,
          name: tc.name,
          passed,
          input: tc.inputDescription,
          expected: tc.expectedOutput,
          actual: typeof actual === 'object' ? JSON.stringify(actual) : String(actual),
        });
      } catch (err: any) {
        testResults.push({
          id: tc.id,
          name: tc.name,
          passed: false,
          input: tc.inputDescription,
          expected: tc.expectedOutput,
          actual: 'Runtime Error',
          error: err.message,
        });
      }
    }

    return NextResponse.json({
      results: testResults,
      summary: {
        passed: passedCount,
        failed: challenge.testCases.length - passedCount,
        total: challenge.testCases.length,
      },
      executionEngine: 'vm',
    });
  } catch (error: any) {
    console.error('Execution handler error:', error);
    return NextResponse.json(
      { error: 'Failed to execute test cases', details: error?.message },
      { status: 500 }
    );
  }
}
