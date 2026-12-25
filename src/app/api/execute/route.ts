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
