export type UserRole = 'student' | 'admin';

export interface ClassGroup {
  id: string;
  name: string;
  grade: number;
  createdAt: string;
}

export interface SubjectItem {
  id: string;
  name: string;
  classId: string;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  classId: string | null;
  className?: string;
  rollNumber: string;
  phone: string;
  guardianName: string;
  guardianPhone: string;
  monthlyFee: number;
  feeOverride?: number | null;
  approved: boolean;
  createdAt: string;
  avatarPath?: string;
}

export interface Homework {
  feedback?: Record<string,{status:'Done'|'Not done';note:string;checkedAt:string}>;
  id: string;
  classId: string;
  title: string;
  instructions: string;
  materialId?: string;
  createdAt: string;
}

export interface MaterialItem {
  driveId?: string;
  chapter?: string;
  category?: 'notes'|'past'|'media';
  id: string;
  title: string;
  description: string;
  subjectId: string;
  subjectName?: string;
  classId: string;
  className?: string;
  studentId: string | null;
  studentName?: string | null;
  fileType: 'pdf' | 'video' | 'video_link' | 'audio';
  fileName?: string;
  filePath?: string;
  externalUrl?: string;
  downloadEnabled: boolean;
  uploadedVia: 'web' | 'telegram';
  createdAt: string;
  viewCount?: number;
  downloadCount?: number;
}

export interface DocumentViewLog {
  id: string;
  documentId: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  viewedAt: string;
  downloaded: boolean;
}

export interface AnnouncementItem {
  destination?: 'fees'|'homework'|'tests'|'announcements';
  itemId?: string;
  /** Students this notice was sent to when the teacher picked several. */
  studentIds?: string[];
  /** Human-readable audience, e.g. "All Classes" or "Arjun Mayank, Aryansh". */
  audienceLabel?: string;
  id: string;
  title: string;
  body: string;
  classId: string | null;
  className?: string | null;
  studentId: string | null;
  studentName?: string | null;
  priority: 'normal' | 'urgent';
  pinned: boolean;
  createdAt: string;
  read?: boolean;
}

export type InvoiceStatus = 'due' | 'pending_verification' | 'paid' | 'rejected';

export interface FeeInvoice {
  id: string;
  studentId: string;
  studentName?: string;
  studentEmail?: string;
  className?: string;
  invoiceCode: string;
  title: string;
  billingPeriod: string;
  amountInr: number;
  dueDate: string;
  upiId: string;
  upiPayeeName: string;
  upiUri: string;
  qrDataUrl?: string;
  status: InvoiceStatus;
  utrReference: string | null;
  paymentNote: string | null;
  submittedAt: string | null;
  verifiedAt: string | null;
  adminRemarks: string | null;
  createdAt: string;
}

export interface TestQuestionPublic {
  imageAsset?: string;
  imageTicket?: string;
  svg?: string;
  id: string;
  prompt: string;
  options: string[];
  marks: number;
  topic?: string;
}

export interface TestQuestionFull extends TestQuestionPublic {
  correctIndex: number;
}

export interface OnlineTestSummary {
  opensAt?: string;
  closesAt?: string;
  id: string;
  title: string;
  description: string;
  classId: string;
  className?: string;
  subjectId: string;
  subjectName?: string;
  durationMinutes: number;
  passingPercent: number;
  maxViolations: number;
  isPublished: boolean;
  questionCount: number;
  totalMarks: number;
  allowRetest?: boolean;
  createdAt: string;
  activeAttempt?:boolean;
  attempted?: boolean;
  latestAttempt?: TestAttemptSummary | null;
}

export type ExamSubmissionReason = 'manual' | 'time_expired' | 'violation_limit';

export interface QuestionAttemptResult {
  questionId: string;
  prompt: string;
  topic: string;
  marks: number;
  earnedMarks: number;
  correct: boolean;
  unanswered: boolean;
}

export interface TestAttemptSummary {
  sessionId?:string;
  offlineReview?:boolean;
  lateAnswers?:Record<string,number>;
  id: string;
  testId: string;
  testTitle: string;
  subjectName: string;
  studentId: string;
  studentName?: string;
  marksScored: number;
  marksTotal: number;
  percentage: number;
  passed: boolean;
  violationsCount: number;
  autoSubmitted: boolean;
  submissionReason?: ExamSubmissionReason;
  timeSpentSeconds?: number;
  questionResults?: QuestionAttemptResult[];
  submittedAt: string;
}

export interface AnalyticsHistoryPoint {
  id: string;
  testId: string | null;
  testName: string;
  subjectName: string;
  marksScored: number;
  marksTotal: number;
  percentage: number;
  batchAveragePercent: number;
  percentile: number;
  rank: number;
  cohortSize: number;
  gradedAt: string;
  remarks: string;
  submissionReason?: ExamSubmissionReason;
  timeSpentSeconds?: number;
  violationsCount?: number;
  questionResults?: QuestionAttemptResult[];
}

export interface SubjectPerformanceSummary {
  subjectName: string;
  assessmentsCount: number;
  averagePercent: number;
  bestPercent: number;
  latestPercent: number;
  batchAveragePercent: number;
  status: 'strong' | 'on_track' | 'needs_focus';
}

export interface ImprovementArea {
  id: string;
  topic: string;
  subjectName: string;
  accuracyPercent: number;
  missedCount: number;
  totalCount: number;
  priority: 'high' | 'medium' | 'low';
  recommendation: string;
  source: 'question_topic' | 'subject_average';
  relatedMaterialId?: string;
  relatedMaterialTitle?: string;
}

export interface StudentTestAnalytics {
  className: string;
  overview: {
    totalAssessments: number;
    averagePercent: number;
    bestPercent: number;
    bestAssessmentName: string | null;
    latestPercent: number | null;
    scoreTrendDelta: number | null;
    overallPercentile: number;
    batchRank: number;
    cohortSize: number;
    batchAveragePercent: number;
    topBatchPercent: number;
    passRatePercent: number;
  };
  history: AnalyticsHistoryPoint[];
  subjectPerformance: SubjectPerformanceSummary[];
  improvementAreas: ImprovementArea[];
  latestAttempt: TestAttemptSummary | null;
}

export interface ScoreRecord {
  id: string;
  studentId: string;
  studentName?: string;
  studentEmail?: string;
  className?: string;
  testId: string | null;
  subjectName: string;
  testName: string;
  marksScored: number;
  marksTotal: number;
  percentage: number;
  remarks: string;
  gradedAt: string;
}

/** Leaderboard manipulation data, stored per test. */
export interface LeaderboardTestCustom {
  /** Override the class average shown to students for this test. */
  customAverageScore?: number;
  /** Override the highest marks shown to students for this test. */
  customHighestMarks?: number;
  /** Per-student percentile override: studentId -> percentile (0-100). */
  customStudentPercentiles?: Record<string, number>;
  /** Per-student rank override: studentId -> rank (1-based). */
  customStudentRanks?: Record<string, number>;
}

/** A single student's leaderboard row, computed from scores + overrides. */
export interface LeaderboardRow {
  studentId: string;
  studentName: string;
  marksScored: number;
  marksTotal: number;
  percentage: number;
  rank: number;
  customPercentile?: number;
  customRank?: number;
}

/** What a student is allowed to see for their own leaderboard row. */
export interface StudentLeaderboardView {
  testId: string;
  testTitle: string;
  highestMarks: number;
  averageMarks: number;
  myMarks: number;
  myPercentage: number;
  myRank: number;
  myPercentile?: number;
  totalStudents: number;
}

export interface TelegramLogEntry {
  id: string;
  chatId: string;
  action: string;
  fileName: string;
  status: 'received' | 'published' | 'rejected' | 'sent' | 'failed';
  summary: string;
  createdAt: string;
}

/** Live Telegram bot/webhook state for the admin console. */
export interface TelegramStatus {
  configured: boolean;
  botConfigured: boolean;
  secretConfigured: boolean;
  adminChatId: string | null;
  botUsername: string | null;
  botName: string | null;
  webhook: {
    url: string;
    pendingUpdateCount: number;
    lastErrorAt: string | null;
    lastErrorMessage: string | null;
  } | null;
  suggestedUrl: string | null;
  suggestedUrlReason: string | null;
}

export interface EnquiryRecord {
  id: string;
  studentName: string;
  guardianName: string;
  contactNumber: string;
  studentClass: string;
  subject: string;
  tuitionType: string;
  academicGoal: string;
  message: string;
  status: 'new' | 'contacted' | 'closed';
  createdAt: string;
}

export interface PortalStatus {
  mode: 'supabase' | 'local';
  adminClaimed: boolean;
  adminConfiguredViaEnv: boolean;
  instituteUpiId: string;
  instituteUpiName: string;
  telegramConfigured: boolean;
  appUrl: string;
  /**
   * Public preview accounts. Only non-personal demo records may ever be
   * listed here — never a real student's name, class or fees.
   */
  previewStudents?: Array<{
    email: string;
    fullName: string;
    className: string;
  }>;
  defaultMonthlyFee?: number;
  /**
   * Durable-storage diagnostics. Safe to expose: booleans plus a short reason
   * code (e.g. `missing_service_key`, `table_missing`), never URLs or keys.
   */
  storage?: {
    driver: 'supabase' | 'file';
    configured: boolean;
    active: boolean;
    reason: string | null;
  };
}

export interface AdminOverviewStats {
  totalStudents: number;
  totalMaterials: number;
  pendingFeesCount: number;
  collectedFeesInr: number;
  activeTestsCount: number;
  announcementsCount: number;
  recentActivity: Array<{
    id: string;
    label: string;
    detail: string;
    timestamp: string;
  }>;
}
