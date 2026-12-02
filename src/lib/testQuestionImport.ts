/**
 * Parses a bulk question JSON file for the admin test builder.
 *
 * Accepted shapes:
 *   [ { "prompt": "...", "options": ["A", "B", "C", "D"], "correctIndex": 2, "marks": 2 } ]
 *   { "questions": [ ...same... ] }
 *
 * For the correct answer we accept any of these per question:
 *   correctIndex: 2            (0-based)
 *   correctAnswer: 2           (0-based, or 1-based if out of range)
 *   answer: "C"                (letter A–D, case-insensitive)
 *   answer: "New Delhi"        (must match one of the options exactly)
 *   correct: "B"
 *
 * Unknown/blank answer fields fall back to the first non-empty option, so a
 * file never imports a question whose key is empty.
 */

export interface ImportedTestQuestion {
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  marks: number;
  svg?: string;
}

function objectOptionsToArray(raw: unknown): string[] | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const record = raw as Record<string, string>;
  const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  const values = letters
    .map((letter) => record[letter])
    .filter((value) => value != null && String(value).trim().length > 0);
  return values.length >= 2 ? values : null;
}

const LETTER_A = 65;

function toOptionTuple(raw: unknown): [string, string, string, string] | null {
  if (Array.isArray(raw)) {
    const values = raw.map((value) => String(value ?? '').trim());
    if (values.filter(Boolean).length < 2) return null;

    const four: [string, string, string, string] = ['', '', '', ''];
    for (let i = 0; i < Math.min(4, values.length); i += 1) {
      four[i] = values[i];
    }
    return four;
  }

  const objectValues = objectOptionsToArray(raw);
  if (objectValues) {
    const four: [string, string, string, string] = ['', '', '', ''];
    for (let i = 0; i < Math.min(4, objectValues.length); i += 1) {
      four[i] = objectValues[i];
    }
    return four;
  }

  return null;
}

function interpretAnswer(raw: unknown, options: string[]): number | null {
  if (raw == null) return null;

  if (typeof raw === 'number' && Number.isFinite(raw)) {
    const index = Math.trunc(raw);
    if (index >= 0 && index < options.length) return index;
    if (index >= 1 && index <= options.length) return index - 1;
    return null;
  }

  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return null;

    const letter = trimmed.match(/^(?:option\s*)?([A-Za-z])$/i);
    if (letter) {
      const index = letter[1].toUpperCase().charCodeAt(0) - LETTER_A;
      if (index >= 0 && index < options.length) return index;
    }

    if (/^\d+$/.test(trimmed)) {
      const value = Number(trimmed);
      if (value >= 0 && value < options.length) return value;
      if (value >= 1 && value <= options.length) return value - 1;
    }

    const textMatch = options.findIndex(
      (option) => option.toLowerCase() === trimmed.toLowerCase()
    );
    if (textMatch >= 0) return textMatch;
  }

  return null;
}

function resolveCorrectIndex(
  question: Record<string, unknown>,
  options: string[]
): number {
  const filledIndexes = options
    .map((option, index) => ({ option, index }))
    .filter((entry) => entry.option.length > 0)
    .map((entry) => entry.index);

  const candidates = [
    question.correctIndex,
    question.correctAnswer,
    question.answer,
    question.correct,
    question.correctOption,
  ];

  for (const candidate of candidates) {
    const index = interpretAnswer(candidate, options);
    if (index !== null && filledIndexes.includes(index)) return index;
  }

  return filledIndexes[0] ?? 0;
}

export function parseQuestionsJson(raw: string): ImportedTestQuestion[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('That file is not valid JSON. Check for missing commas or quotes.');
  }

  const list = Array.isArray(parsed)
    ? parsed
    : parsed &&
        typeof parsed === 'object' &&
        Array.isArray((parsed as { questions?: unknown }).questions)
      ? (parsed as { questions: unknown[] }).questions
      : null;

  if (!list) {
    throw new Error('Expected an array of questions, or an object with a "questions" array.');
  }
  if (list.length === 0) {
    throw new Error('The JSON file contains no questions.');
  }

  const questions: ImportedTestQuestion[] = [];
  const problems: string[] = [];

  list.forEach((entry, i) => {
    const label = `Question ${i + 1}`;
    if (!entry || typeof entry !== 'object') {
      problems.push(`${label} is not an object.`);
      return;
    }

    const question = entry as Record<string, unknown>;
    const rawPrompt =
      question.question_latex ??
      question.prompt ??
      question.question ??
      question.text ??
      question.title ??
      '';
    let prompt = String(rawPrompt).trim();
    // If an inline SVG diagram is present, embed a note so the admin can see it needs review.
    if (question.svg) {
      prompt += '\n[Diagram: an SVG figure is embedded in the source file. Recreate it in the question text if needed.]';
    }
    if (!prompt.replace(/\[Diagram[^\]]*\]/, '').trim()) {
      problems.push(`${label} is missing "prompt" (or "question_latex").`);
      return;
    }

    const options = toOptionTuple(
      question.options ?? question.choices ?? question.answers
    );
    if (!options) {
      problems.push(`${label} needs an "options" array with at least 2 answers.`);
      return;
    }

    const rawMarks = Number(question.marks ?? question.points ?? 2);
    const marks =
      Number.isFinite(rawMarks) && rawMarks > 0 ? Math.round(rawMarks) : 2;

    questions.push({
      prompt,
      options,
      svg: typeof question.svg === 'string' ? question.svg : undefined,
      correctIndex: resolveCorrectIndex(question, options),
      marks,
    });
  });

  if (problems.length > 0) {
    const shown = problems.slice(0, 4).join(' ');
    const more = problems.length > 4 ? ` (+${problems.length - 4} more)` : '';
    throw new Error(`${problems.length} issue(s): ${shown}${more}`);
  }

  return questions;
}
