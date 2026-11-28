import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildQuestionAttemptResults,
  buildStudentAnalytics,
  buildSubjectPerformance,
  computeCohortStanding,
  formatOrdinal,
  identifyImprovementAreas,
  inferQuestionTopic,
} from './testAnalytics';
import type { MaterialItem, ScoreRecord, TestAttemptSummary, TestQuestionFull } from '../types';

test('formatOrdinal handles standard numbers and teen exceptions cleanly', () => {
  assert.equal(formatOrdinal(1), '1st');
  assert.equal(formatOrdinal(2), '2nd');
  assert.equal(formatOrdinal(3), '3rd');
  assert.equal(formatOrdinal(4), '4th');
  assert.equal(formatOrdinal(11), '11th');
  assert.equal(formatOrdinal(12), '12th');
  assert.equal(formatOrdinal(13), '13th');
  assert.equal(formatOrdinal(21), '21st');
  assert.equal(formatOrdinal(82), '82nd');
  assert.equal(formatOrdinal(100), '100th');
});

test('computeCohortStanding calculates accurate percentile, rank, and batch average', () => {
  const standing = computeCohortStanding(82, [60, 74, 82, 92]);
  assert.equal(standing.cohortSize, 4);
  assert.equal(standing.rank, 2);
  assert.equal(standing.percentile, 75);
  assert.equal(standing.batchAveragePercent, 77);
  assert.equal(standing.topBatchPercent, 92);

  // Top scorer gets Rank #1 and 100th percentile
  const top = computeCohortStanding(92, [60, 74, 82, 92]);
  assert.equal(top.rank, 1);
  assert.equal(top.percentile, 100);

  // Single student cohort
  const solo = computeCohortStanding(70, [70]);
  assert.equal(solo.rank, 1);
  assert.equal(solo.percentile, 100);
  assert.equal(solo.cohortSize, 1);
});

test('inferQuestionTopic maps math and physics prompts to readable study topics', () => {
  assert.equal(
    inferQuestionTopic('When the discriminant D = b² - 4ac is negative, the equation has:'),
    'Discriminant & Nature of Roots'
  );
  assert.equal(
    inferQuestionTopic('What is the value of 9 sec²A - 9 tan²A for any acute angle A?'),
    'Trigonometric Identities'
  );
  assert.equal(
    inferQuestionTopic('The SI unit of electric flux Φ = E · A is:'),
    'Electric Flux & SI Units'
  );
});

test('buildQuestionAttemptResults marks correct, missed, and unanswered questions with topics', () => {
  const questions: TestQuestionFull[] = [
    {
      id: 'q1',
      prompt: 'If 2x² + kx + 3 = 0 has two equal real roots...',
      options: ['12', '24'],
      correctIndex: 1,
      marks: 2,
      topic: 'Discriminant & Nature of Roots',
    },
    {
      id: 'q2',
      prompt: 'If sin θ = 3/5, cos θ equals:',
      options: ['4/5', '3/4'],
      correctIndex: 0,
      marks: 2,
    },
    {
      id: 'q3',
      prompt: 'Value of 9 sec²A - 9 tan²A:',
      options: ['1', '9'],
      correctIndex: 1,
      marks: 2,
    },
  ];

  const results = buildQuestionAttemptResults(questions, { q1: 1, q2: 1 }, 'Mathematics');
  assert.equal(results.length, 3);
  assert.equal(results[0].correct, true);
  assert.equal(results[0].earnedMarks, 2);
  assert.equal(results[1].correct, false);
  assert.equal(results[1].unanswered, false);
  assert.equal(results[1].topic, 'Trigonometric Ratios');
  assert.equal(results[2].correct, false);
  assert.equal(results[2].unanswered, true);
  assert.equal(results[2].topic, 'Trigonometric Identities');
});

test('buildSubjectPerformance and identifyImprovementAreas prioritize weak topics and attach study materials', () => {
  const studentScores: ScoreRecord[] = [
    {
      id: 's1',
      studentId: 'stu-1',
      testId: 't1',
      subjectName: 'Mathematics',
      testName: 'Unit Test 1',
      marksScored: 6,
      marksTotal: 10,
      percentage: 60,
      remarks: 'OK',
      gradedAt: '2026-11-20T10:00:00Z',
    },
    {
      id: 's2',
      studentId: 'stu-1',
      testId: null,
      subjectName: 'Science',
      testName: 'Optics Quiz',
      marksScored: 11,
      marksTotal: 25,
      percentage: 44,
      remarks: 'Needs work',
      gradedAt: '2026-11-22T10:00:00Z',
    },
  ];

  const cohortScores: ScoreRecord[] = [
    ...studentScores,
    {
      id: 's3',
      studentId: 'stu-2',
      testId: 't1',
      subjectName: 'Mathematics',
      testName: 'Unit Test 1',
      marksScored: 8,
      marksTotal: 10,
      percentage: 80,
      remarks: 'Good',
      gradedAt: '2026-11-20T10:00:00Z',
    },
    {
      id: 's4',
      studentId: 'stu-2',
      testId: null,
      subjectName: 'Science',
      testName: 'Optics Quiz',
      marksScored: 20,
      marksTotal: 25,
      percentage: 80,
      remarks: 'Strong',
      gradedAt: '2026-11-22T10:00:00Z',
    },
  ];

  const attempts: TestAttemptSummary[] = [
    {
      id: 'att-1',
      testId: 't1',
      testTitle: 'Unit Test 1',
      subjectName: 'Mathematics',
      studentId: 'stu-1',
      marksScored: 6,
      marksTotal: 10,
      percentage: 60,
      passed: true,
      violationsCount: 0,
      autoSubmitted: false,
      submittedAt: '2026-11-20T10:00:00Z',
      questionResults: [
        {
          questionId: 'q1',
          prompt: 'Q1',
          topic: 'Trigonometric Ratios',
          marks: 2,
          earnedMarks: 0,
          correct: false,
          unanswered: false,
        },
        {
          questionId: 'q2',
          prompt: 'Q2',
          topic: 'Discriminant & Nature of Roots',
          marks: 2,
          earnedMarks: 2,
          correct: true,
          unanswered: false,
        },
      ],
    },
  ];

  const materials: MaterialItem[] = [
    {
      id: 'mat-trig',
      title: 'Trigonometry Visual Derivation',
      description: 'Ratios and identities walkthrough',
      subjectId: 'sub-math',
      subjectName: 'Mathematics',
      classId: 'cls-10',
      studentId: null,
      fileType: 'video_link',
      downloadEnabled: false,
      uploadedVia: 'web',
      createdAt: '2026-11-10T10:00:00Z',
    },
  ];

  const subPerf = buildSubjectPerformance(studentScores, cohortScores);
  assert.equal(subPerf[0].subjectName, 'Science');
  assert.equal(subPerf[0].status, 'needs_focus');
  assert.equal(subPerf[1].subjectName, 'Mathematics');
  assert.equal(subPerf[1].status, 'on_track');

  const areas = identifyImprovementAreas({
    studentAttempts: attempts,
    subjectPerformance: subPerf,
    materials,
  });

  assert.ok(areas.length >= 2);
  assert.equal(areas[0].topic, 'Trigonometric Ratios');
  assert.equal(areas[0].priority, 'high');
  assert.equal(areas[0].relatedMaterialId, 'mat-trig');
});

test('buildStudentAnalytics aggregates historical progression, trend delta, and cohort rank', () => {
  const scores: ScoreRecord[] = [
    {
      id: 's1',
      studentId: 'stu-a',
      testId: 't1',
      subjectName: 'Mathematics',
      testName: 'Test 1',
      marksScored: 15,
      marksTotal: 25,
      percentage: 60,
      remarks: 'OK',
      gradedAt: '2026-11-10T10:00:00Z',
    },
    {
      id: 's2',
      studentId: 'stu-a',
      testId: 't2',
      subjectName: 'Mathematics',
      testName: 'Test 2',
      marksScored: 21,
      marksTotal: 25,
      percentage: 84,
      remarks: 'Great',
      gradedAt: '2026-11-20T10:00:00Z',
    },
    {
      id: 's3',
      studentId: 'stu-b',
      testId: 't1',
      subjectName: 'Mathematics',
      testName: 'Test 1',
      marksScored: 12,
      marksTotal: 25,
      percentage: 48,
      remarks: 'Needs revision',
      gradedAt: '2026-11-10T10:00:00Z',
    },
    {
      id: 's4',
      studentId: 'stu-b',
      testId: 't2',
      subjectName: 'Mathematics',
      testName: 'Test 2',
      marksScored: 16,
      marksTotal: 25,
      percentage: 64,
      remarks: 'Improving',
      gradedAt: '2026-11-20T10:00:00Z',
    },
  ];

  const analytics = buildStudentAnalytics({
    studentId: 'stu-a',
    className: 'Class 10 Board Foundation',
    cohortStudentIds: ['stu-a', 'stu-b'],
    allClassScores: scores,
    studentAttempts: [],
    materials: [],
  });

  assert.equal(analytics.overview.totalAssessments, 2);
  assert.equal(analytics.overview.averagePercent, 72);
  assert.equal(analytics.overview.bestPercent, 84);
  assert.equal(analytics.overview.scoreTrendDelta, 24);
  assert.equal(analytics.overview.batchRank, 1);
  assert.equal(analytics.overview.overallPercentile, 100);
  assert.equal(analytics.overview.cohortSize, 2);
  assert.equal(analytics.history.length, 2);
  assert.equal(analytics.history[1].percentile, 100);
  assert.equal(analytics.history[1].batchAveragePercent, 74);
});
