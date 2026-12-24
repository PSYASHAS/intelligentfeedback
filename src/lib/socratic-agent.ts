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
  ): Promise<{ verifiedMastery: boolean; confidenceScore: number; analysis: string }> {
    const trimmed = answer.trim();
    const langName = this.getLanguageName(context?.language);

    const aiEval = await generateStructuredJSON<LLMEvaluationResponse>({
      systemPrompt: `You are evaluating a student's oral/written defense of their code.
Judge conceptual accuracy, specificity to the question and code, and technical correctness.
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
      };
    }

    return this.evaluateAnswerDynamically(question, trimmed, context?.challenge);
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
