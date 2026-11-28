import type {
  AnalyticsHistoryPoint,
  ImprovementArea,
  MaterialItem,
  QuestionAttemptResult,
  ScoreRecord,
  StudentTestAnalytics,
  SubjectPerformanceSummary,
  TestAttemptSummary,
  TestQuestionFull,
} from '../types';

export interface CohortStanding {
  percentile: number;
  rank: number;
  cohortSize: number;
  batchAveragePercent: number;
  topBatchPercent: number;
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

/**
 * Formats an integer as an English ordinal (e.g., 1 -> "1st", 82 -> "82nd", 11 -> "11th").
 */
export function formatOrdinal(value: number): string {
  const n = Math.max(0, Math.round(value));
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

/**
 * Computes NTA-style inclusive percentile rank, rank position, and cohort stats
 * from a list of peer percentage scores (including the student's own score).
 */
export function computeCohortStanding(
  studentPercent: number,
  cohortPercents: number[]
): CohortStanding {
  const valid = cohortPercents.filter((v) => Number.isFinite(v));
  if (valid.length === 0) {
    return {
      percentile: 0,
      rank: 1,
      cohortSize: 0,
      batchAveragePercent: 0,
      topBatchPercent: 0,
    };
  }

  const cohortSize = valid.length;
  const sum = valid.reduce((acc, v) => acc + v, 0);
  const batchAveragePercent = round1(sum / cohortSize);
  const topBatchPercent = round1(Math.max(...valid));

  const strictlyHigher = valid.filter((v) => v > studentPercent).length;
  const rank = strictlyHigher + 1;
  const lessOrEqual = valid.filter((v) => v <= studentPercent).length;
  const percentile =
    cohortSize <= 1 ? 100 : Math.max(1, Math.min(100, Math.round((lessOrEqual / cohortSize) * 100)));

  return {
    percentile,
    rank,
    cohortSize,
    batchAveragePercent,
    topBatchPercent,
  };
}

/**
 * Infers a readable concept topic from an MCQ prompt if no explicit topic tag was set.
 */
export function inferQuestionTopic(prompt: string, fallbackSubject = 'General Concepts'): string {
  const text = prompt.toLowerCase();
  if (text.includes('discriminant') || text.includes('equal real roots') || text.includes('no real roots')) {
    return 'Discriminant & Nature of Roots';
  }
  if (text.includes('sum of roots') || text.includes('product of roots') || text.includes('α + β')) {
    return 'Roots & Coefficients Relations';
  }
  if (text.includes('sec') || text.includes('tan') || text.includes('identity') || text.includes('identities')) {
    return 'Trigonometric Identities';
  }
  if (text.includes('sin') || text.includes('cos') || text.includes('acute angle')) {
    return 'Trigonometric Ratios';
  }
  if (text.includes('gauss') || text.includes('conducting sphere') || text.includes('shell')) {
    return 'Gauss Law & Conductors';
  }
  if (text.includes('flux')) {
    return 'Electric Flux & SI Units';
  }
  if (text.includes('dipole')) {
    return 'Electric Dipole Fields';
  }
  if (text.includes('polynomial')) {
    return 'Polynomials & Factoring';
  }
  if (text.includes('mirror') || text.includes('lens') || text.includes('refraction') || text.includes('snell')) {
    return 'Optics: Reflection & Refraction';
  }
  return fallbackSubject;
}

/**
 * Builds question-level mastery breakdown when grading an exam submission.
 */
export function buildQuestionAttemptResults(
  questions: TestQuestionFull[],
  answers: Record<string, number>,
  subjectName: string
): QuestionAttemptResult[] {
  return questions.map((q) => {
    const qMarks = Number.isFinite(q.marks) && q.marks > 0 ? q.marks : 1;
    const selected = answers[q.id];
    const unanswered = typeof selected !== 'number';
    const correct = !unanswered && selected === q.correctIndex;
    return {
      questionId: q.id,
      prompt: q.prompt,
      topic: q.topic?.trim() || inferQuestionTopic(q.prompt, subjectName),
      marks: qMarks,
      earnedMarks: correct ? qMarks : 0,
      correct,
      unanswered,
    };
  });
}

function findMatchingMaterial(
  materials: MaterialItem[],
  subjectName: string,
  topic: string
): MaterialItem | undefined {
  const topicWords = topic
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 4);
  const subLower = subjectName.toLowerCase();

  // First try matching both topic keywords and subject
  const topicMatch = materials.find((m) => {
    const hay = `${m.title} ${m.description} ${m.subjectName || ''}`.toLowerCase();
    return topicWords.some((w) => hay.includes(w));
  });
  if (topicMatch) return topicMatch;

  // Fallback to same subject material
  return materials.find((m) => (m.subjectName || '').toLowerCase() === subLower);
}

/**
 * Computes per-subject mastery summaries comparing the student's average against batch peers.
 */
export function buildSubjectPerformance(
  studentScores: ScoreRecord[],
  cohortScores: ScoreRecord[]
): SubjectPerformanceSummary[] {
  const bySubject = new Map<string, ScoreRecord[]>();
  for (const sc of studentScores) {
    const key = sc.subjectName || 'General';
    const arr = bySubject.get(key) || [];
    arr.push(sc);
    bySubject.set(key, arr);
  }

  const summaries: SubjectPerformanceSummary[] = [];
  for (const [subjectName, list] of bySubject.entries()) {
    const sorted = list.slice().sort((a, b) => a.gradedAt.localeCompare(b.gradedAt));
    const avg = round1(sorted.reduce((acc, s) => acc + s.percentage, 0) / sorted.length);
    const best = round1(Math.max(...sorted.map((s) => s.percentage)));
    const latest = round1(sorted[sorted.length - 1].percentage);

    const peerSubScores = cohortScores.filter(
      (s) => (s.subjectName || 'General') === subjectName
    );
    const batchAvg =
      peerSubScores.length > 0
        ? round1(peerSubScores.reduce((acc, s) => acc + s.percentage, 0) / peerSubScores.length)
        : avg;

    const status: SubjectPerformanceSummary['status'] =
      avg >= 75 ? 'strong' : avg >= 55 ? 'on_track' : 'needs_focus';

    summaries.push({
      subjectName,
      assessmentsCount: sorted.length,
      averagePercent: avg,
      bestPercent: best,
      latestPercent: latest,
      batchAveragePercent: batchAvg,
      status,
    });
  }

  return summaries.sort((a, b) => a.averagePercent - b.averagePercent);
}

/**
 * Identifies prioritized areas of improvement from missed exam question topics
 * and lower-performing subjects, linked to matching study materials.
 */
export function identifyImprovementAreas(params: {
  studentAttempts: TestAttemptSummary[];
  subjectPerformance: SubjectPerformanceSummary[];
  materials: MaterialItem[];
}): ImprovementArea[] {
  const areas: ImprovementArea[] = [];

  // 1. Aggregate question-level topic performance across online exam attempts
  const topicMap = new Map<
    string,
    { topic: string; subjectName: string; correct: number; total: number; unanswered: number }
  >();

  for (const att of params.studentAttempts) {
    if (!att.questionResults || att.questionResults.length === 0) continue;
    for (const qr of att.questionResults) {
      const key = `${att.subjectName}::${qr.topic}`;
      const existing = topicMap.get(key) || {
        topic: qr.topic,
        subjectName: att.subjectName,
        correct: 0,
        total: 0,
        unanswered: 0,
      };
      existing.total += 1;
      if (qr.correct) existing.correct += 1;
      if (qr.unanswered) existing.unanswered += 1;
      topicMap.set(key, existing);
    }
  }

  for (const entry of topicMap.values()) {
    const missedCount = entry.total - entry.correct;
    const accuracyPercent = Math.round((entry.correct / entry.total) * 100);
    if (missedCount <= 0 || accuracyPercent >= 85) continue;

    const priority: ImprovementArea['priority'] =
      accuracyPercent < 40 ? 'high' : accuracyPercent < 70 ? 'medium' : 'low';
    const material = findMatchingMaterial(params.materials, entry.subjectName, entry.topic);
    const skipNote =
      entry.unanswered > 0 ? ` (${entry.unanswered} left unanswered before submit)` : '';

    areas.push({
      id: `topic-${entry.subjectName}-${entry.topic}`.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      topic: entry.topic,
      subjectName: entry.subjectName,
      accuracyPercent,
      missedCount,
      totalCount: entry.total,
      priority,
      source: 'question_topic',
      recommendation:
        entry.unanswered > 0
          ? `Missed ${missedCount} of ${entry.total} question(s) on ${entry.topic}${skipNote}. Practice timed drills to improve pacing and accuracy.`
          : `Missed ${missedCount} of ${entry.total} question(s) on ${entry.topic}. Revisit worked examples and formula derivations before your next test.`,
      relatedMaterialId: material?.id,
      relatedMaterialTitle: material?.title,
    });
  }

  // 2. Include subjects with average < 80% when not already covered by a specific topic
  for (const sub of params.subjectPerformance) {
    const alreadyHasTopic = areas.some(
      (a) => a.subjectName.toLowerCase() === sub.subjectName.toLowerCase()
    );
    if (sub.averagePercent >= 80 && alreadyHasTopic) continue;
    if (sub.averagePercent >= 85) continue;
    if (alreadyHasTopic && sub.averagePercent >= 65) continue;

    const priority: ImprovementArea['priority'] =
      sub.averagePercent < 55 ? 'high' : sub.averagePercent < 75 ? 'medium' : 'low';
    const material = findMatchingMaterial(params.materials, sub.subjectName, sub.subjectName);
    const gap = round1(sub.batchAveragePercent - sub.averagePercent);

    areas.push({
      id: `sub-${sub.subjectName}`.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      topic: `${sub.subjectName} — Overall Consistency`,
      subjectName: sub.subjectName,
      accuracyPercent: Math.round(sub.averagePercent),
      missedCount: Math.max(1, Math.round(((100 - sub.averagePercent) / 100) * 10)),
      totalCount: 10,
      priority,
      source: 'subject_average',
      recommendation:
        gap > 0
          ? `Averaging ${sub.averagePercent}% (${gap}% below batch average of ${sub.batchAveragePercent}%). Revise recent chapter notes and solve timed practice sets.`
          : `Averaging ${sub.averagePercent}% across ${sub.assessmentsCount} assessment(s). Push past 85% by reviewing missed board numericals.`,
      relatedMaterialId: material?.id,
      relatedMaterialTitle: material?.title,
    });
  }

  const priorityOrder: Record<ImprovementArea['priority'], number> = {
    high: 0,
    medium: 1,
    low: 2,
  };

  return areas
    .sort((a, b) => {
      if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      }
      return a.accuracyPercent - b.accuracyPercent;
    })
    .slice(0, 6);
}

/**
 * Builds the complete student Test Analytics dashboard payload from real scores,
 * cohort peers, online test attempts, and assigned study materials.
 */
export function buildStudentAnalytics(params: {
  studentId: string;
  className: string;
  cohortStudentIds: string[];
  allClassScores: ScoreRecord[];
  studentAttempts: TestAttemptSummary[];
  materials: MaterialItem[];
}): StudentTestAnalytics {
  const studentScores = params.allClassScores
    .filter((s) => s.studentId === params.studentId)
    .sort((a, b) => a.gradedAt.localeCompare(b.gradedAt));

  const sortedAttempts = params.studentAttempts
    .slice()
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));

  // Overall cohort standing based on each student's overall average percentage in the same class
  const studentAverages: Array<{ studentId: string; avg: number }> = [];
  const uniqueCohortIds = Array.from(
    new Set([...params.cohortStudentIds, ...params.allClassScores.map((s) => s.studentId)])
  );

  for (const sid of uniqueCohortIds) {
    const sScores = params.allClassScores.filter((s) => s.studentId === sid);
    if (sScores.length === 0) continue;
    const avg = round1(sScores.reduce((acc, item) => acc + item.percentage, 0) / sScores.length);
    studentAverages.push({ studentId: sid, avg });
  }

  const totalAssessments = studentScores.length;
  const averagePercent =
    totalAssessments > 0
      ? round1(studentScores.reduce((acc, s) => acc + s.percentage, 0) / totalAssessments)
      : 0;

  let bestScore: ScoreRecord | null = null;
  for (const sc of studentScores) {
    if (!bestScore || sc.percentage > bestScore.percentage) {
      bestScore = sc;
    }
  }

  const latestScore = totalAssessments > 0 ? studentScores[totalAssessments - 1] : null;
  const previousScore = totalAssessments > 1 ? studentScores[totalAssessments - 2] : null;
  const scoreTrendDelta =
    latestScore && previousScore
      ? round1(latestScore.percentage - previousScore.percentage)
      : null;

  const overallStanding =
    totalAssessments > 0
      ? computeCohortStanding(
          averagePercent,
          studentAverages.map((x) => x.avg)
        )
      : {
          percentile: 0,
          rank: 0,
          cohortSize: studentAverages.length,
          batchAveragePercent:
            studentAverages.length > 0
              ? round1(
                  studentAverages.reduce((acc, x) => acc + x.avg, 0) / studentAverages.length
                )
              : 0,
          topBatchPercent:
            studentAverages.length > 0
              ? round1(Math.max(...studentAverages.map((x) => x.avg)))
              : 0,
        };

  const passCount = studentScores.filter((s) => s.percentage >= 50).length;
  const passRatePercent =
    totalAssessments > 0 ? Math.round((passCount / totalAssessments) * 100) : 0;

  // Build chronological history points with per-exam cohort standing
  const history: AnalyticsHistoryPoint[] = studentScores.map((sc) => {
    // Match peers on the same testId or testName; fallback to same subject peers in class
    const matchingPeerScores = params.allClassScores.filter((peer) => {
      if (sc.testId && peer.testId) return peer.testId === sc.testId;
      return peer.testName.toLowerCase() === sc.testName.toLowerCase();
    });

    // Deduplicate to latest score per student for that exam, preserving this score for current student
    const peerByStudent = new Map<string, number>();
    for (const ps of matchingPeerScores) {
      if (ps.studentId === params.studentId) continue;
      peerByStudent.set(ps.studentId, ps.percentage);
    }
    peerByStudent.set(params.studentId, sc.percentage);

    let cohortValues = Array.from(peerByStudent.values());
    if (cohortValues.length <= 1) {
      // Fallback to same-subject peer averages in the batch
      const subPeerMap = new Map<string, number[]>();
      for (const ps of params.allClassScores) {
        if (ps.subjectName !== sc.subjectName || ps.studentId === params.studentId) continue;
        const arr = subPeerMap.get(ps.studentId) || [];
        arr.push(ps.percentage);
        subPeerMap.set(ps.studentId, arr);
      }
      cohortValues = [
        sc.percentage,
        ...Array.from(subPeerMap.values()).map(
          (vals) => round1(vals.reduce((a, b) => a + b, 0) / vals.length)
        ),
      ];
    }

    const standing = computeCohortStanding(sc.percentage, cohortValues);

    // Match corresponding attempt for timeSpentSeconds / submissionReason / questionResults
    const matchedAttempt = sortedAttempts.find(
      (att) =>
        att.testId === sc.testId &&
        Math.abs(Date.parse(att.submittedAt) - Date.parse(sc.gradedAt)) < 5000
    );

    return {
      id: sc.id,
      testId: sc.testId,
      testName: sc.testName,
      subjectName: sc.subjectName,
      marksScored: sc.marksScored,
      marksTotal: sc.marksTotal,
      percentage: sc.percentage,
      batchAveragePercent: standing.batchAveragePercent,
      percentile: standing.percentile,
      rank: standing.rank,
      cohortSize: standing.cohortSize,
      gradedAt: sc.gradedAt,
      remarks: sc.remarks,
      submissionReason: matchedAttempt?.submissionReason,
      timeSpentSeconds: matchedAttempt?.timeSpentSeconds,
      violationsCount: matchedAttempt?.violationsCount,
      questionResults: matchedAttempt?.questionResults,
    };
  });

  const subjectPerformance = buildSubjectPerformance(studentScores, params.allClassScores);
  const improvementAreas = identifyImprovementAreas({
    studentAttempts: sortedAttempts,
    subjectPerformance,
    materials: params.materials,
  });

  return {
    className: params.className,
    overview: {
      totalAssessments,
      averagePercent,
      bestPercent: bestScore ? bestScore.percentage : 0,
      bestAssessmentName: bestScore ? bestScore.testName : null,
      latestPercent: latestScore ? latestScore.percentage : null,
      scoreTrendDelta,
      overallPercentile: overallStanding.percentile,
      batchRank: overallStanding.rank,
      cohortSize: overallStanding.cohortSize,
      batchAveragePercent: overallStanding.batchAveragePercent,
      topBatchPercent: overallStanding.topBatchPercent,
      passRatePercent,
    },
    history,
    subjectPerformance,
    improvementAreas,
    latestAttempt: sortedAttempts[0] || null,
  };
}
