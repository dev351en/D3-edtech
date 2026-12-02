import { MathText } from './MathText';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Maximize2,
  ShieldAlert,
  ShieldCheck,
  TimerOff,
} from 'lucide-react';
import { apiUrl, apiRequest } from '../lib/api';
import {
  calculateTimeSpentSeconds,
  computeRemainingSeconds,
  evaluateProctorViolation,
  formatCountdown,
  formatDurationLabel,
  getExamProgressPercent,
  getExamTimerPhase,
  type ExamTimerPhase,
} from '../lib/portalLogic';
import type {
  ExamSubmissionReason,
  TestAttemptSummary,
  TestQuestionPublic,
} from '../types';
import { Alert, AlertAction, AlertDescription, AlertTitle } from './ui/alert';
import { Button } from './ui/button';
import { Frame, FrameFooter, FrameHeader, FramePanel, FrameTitle } from './ui/frame';
import { Separator } from './ui/separator';

export interface ActiveExamPayload {
  id: string;
  answers?:Record<string,number>;
  revision?:number;
  sessionId?: string;
  startedAt?: string;
  expiresAt?: string;
  serverNow?: string;
  durationSeconds?: number;
  title: string;
  description: string;
  subjectName: string;
  durationMinutes: number;
  passingPercent: number;
  maxViolations: number;
  questions: TestQuestionPublic[];
}

interface AntiCopyTestRunnerProps {
  exam: ActiveExamPayload;
  studentEmail: string;
  studentName: string;
  token: string;
  onFinished: (attempt: TestAttemptSummary) => void;
  onViewAnalytics?: () => void;
  onExit: () => void;
}

function getDraftStorageKey(exam: ActiveExamPayload): string {
  return `d3v3ndra_exam_draft_${exam.sessionId || exam.id}`;
}

function loadDraftAnswers(exam: ActiveExamPayload): Record<string, number> {
  try {
    const key = getDraftStorageKey(exam);
    const raw = window.localStorage.getItem(key) ?? window.sessionStorage.getItem(key);
    if (!raw) return exam.answers || {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return parsed as Record<string, number>;
    }
  } catch {
    // ignore storage errors
  }
  return exam.answers || {};
}

export const AntiCopyTestRunner: React.FC<AntiCopyTestRunnerProps> = ({
  exam,
  studentEmail,
  studentName,
  token,
  onFinished,
  onViewAnalytics,
  onExit,
}) => {
  const timingRef = useRef<{
    sessionKey: string;
    totalDurationSeconds: number;
    startedAtMs: number;
    expiresAtMs: number;
    clockOffsetMs: number;
  } | null>(null);

  const sessionKey = exam.sessionId || `${exam.id}-${exam.startedAt || 'local'}`;
  if (!timingRef.current || timingRef.current.sessionKey !== sessionKey) {
    const mountNowMs = Date.now();
    const totalDurationSeconds = Math.max(
      60,
      Math.round(exam.durationSeconds || exam.durationMinutes * 60)
    );
    const parsedServerNow = exam.serverNow ? Date.parse(exam.serverNow) : Number.NaN;
    const clockOffsetMs = Number.isFinite(parsedServerNow) ? parsedServerNow - mountNowMs : 0;
    const parsedStartedAt = exam.startedAt ? Date.parse(exam.startedAt) : Number.NaN;
    const startedAtMs = Number.isFinite(parsedStartedAt)
      ? parsedStartedAt
      : mountNowMs + clockOffsetMs;
    const parsedExpiresAt = exam.expiresAt ? Date.parse(exam.expiresAt) : Number.NaN;
    const expiresAtMs = Number.isFinite(parsedExpiresAt)
      ? parsedExpiresAt
      : startedAtMs + totalDurationSeconds * 1000;

    timingRef.current = {
      sessionKey,
      totalDurationSeconds,
      startedAtMs,
      expiresAtMs,
      clockOffsetMs,
    };
  }

  const timing = timingRef.current;

  const [zoom,setZoom]=useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>(() => loadDraftAnswers(exam));
  const [secondsLeft, setSecondsLeft] = useState<number>(() =>
    computeRemainingSeconds(timing.expiresAtMs, Date.now(), timing.clockOffsetMs)
  );
  const [violations, setViolations] = useState(0);
  const [warningMessage, setWarningMessage] = useState<string | null>(null);
  const [timerNotice, setTimerNotice] = useState<string | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<TestAttemptSummary | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const submittedRef = useRef(false);
  const answersRef = useRef(answers);
  const violationsRef = useRef(violations);
  const announcedPhasesRef = useRef<Set<ExamTimerPhase>>(new Set());
  answersRef.current = answers;
  violationsRef.current = violations;

  // Auto-enter fullscreen on exam start; enable pinch-zoom for diagrams/images; restore on exit.
  useEffect(() => {
    const el = document.documentElement;
    const viewportMeta = document.querySelector('meta[name="viewport"]');
    const originalViewport = viewportMeta?.getAttribute('content') || '';

    // Enable pinch-zoom for exam (diagrams, images, PDFs)
    if (viewportMeta) {
      viewportMeta.setAttribute('content', originalViewport.replace('user-scalable=no', 'user-scalable=yes'));
    }

    el.requestFullscreen?.().catch(() => {
      // Fullscreen may be blocked by browser policy; continue anyway.
    });

    const handleFullscreenChange = () => {
      if (!document.fullscreenElement && !result && !submittedRef.current) {
        // User exited fullscreen — re-enter immediately and register a strike
        el.requestFullscreen?.().catch(() => {});
        registerViolation('Fullscreen exited during proctored exam');
      }
    };

    const handleKeydown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        registerViolation('Escape key pressed during proctored exam');
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    window.addEventListener('keydown', handleKeydown);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      window.removeEventListener('keydown', handleKeydown);
      // Restore no-zoom viewport when exam ends
      if (viewportMeta) {
        viewportMeta.setAttribute('content', originalViewport.replace('user-scalable=yes', 'user-scalable=no'));
      }
      if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
    };
  }, []);

  const [syncLabel,setSyncLabel]=useState('Saved on this device');
  const revision=useRef(exam.revision || 0);
  useEffect(()=>{
    if(result || submittedRef.current)return;
    let alive=true;
    let localStatus='Saved on this device';
    try {
      window.localStorage.setItem(getDraftStorageKey(exam),JSON.stringify(answers));
    } catch {
      localStatus='Device storage unavailable';
    }
    const sync=async()=>{
      if(Date.now()+timing.clockOffsetMs>=timing.expiresAtMs)return;
      try {await apiRequest(`/api/student/tests/${exam.id}/draft`,{token,method:'PUT',body:{sessionId:exam.sessionId,answers,revision:++revision.current}});if(alive)setSyncLabel('Saved to portal');}
      catch {if(alive)setSyncLabel(`${localStatus} - waiting for connection`);}
    };
    setSyncLabel(localStatus);void sync();window.addEventListener('online',sync);
    return ()=>{alive=false;window.removeEventListener('online',sync);};
  },[answers,exam.id,exam.sessionId,token,result,timing]);

  const submitExam = useCallback(
    async (submissionReason: ExamSubmissionReason, finalViolationCount?: number) => {
      if (submittedRef.current) return;
      submittedRef.current = true;
      setSubmitting(true);
      setSubmitError(null);

      const clientElapsed = calculateTimeSpentSeconds(
        timing.startedAtMs,
        Date.now() + timing.clockOffsetMs,
        timing.totalDurationSeconds
      );

      try {
        const res = await apiRequest<{ attempt: TestAttemptSummary }>(
          `/api/student/tests/${exam.id}/submit`,
          {
            method: 'POST',
            token,
            body: {
              sessionId: exam.sessionId,
              answers: answersRef.current,
              violationsCount: finalViolationCount ?? violationsRef.current,
              autoSubmitted: submissionReason !== 'manual',
              submissionReason,
              clientTimeSpentSeconds:
                submissionReason === 'time_expired'
                  ? timing.totalDurationSeconds
                  : clientElapsed,
            },
          }
        );
        try {
          window.localStorage.removeItem(getDraftStorageKey(exam));
        } catch {
          // ignore
        }
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
        setResult(res.attempt);
        onFinished(res.attempt);
      } catch (err) {
        submittedRef.current = false;
        setSubmitError(err instanceof Error ? err.message : 'Failed to submit test.');
      } finally {
        setSubmitting(false);
      }
    },
    [exam, token, onFinished, timing]
  );

  const registerViolation = useCallback(
    (reason: string) => {
      if (submittedRef.current || result || secondsLeft <= 0) return;
      const outcome = evaluateProctorViolation(violationsRef.current, exam.maxViolations);
      violationsRef.current = outcome.violationsCount;
      setViolations(outcome.violationsCount);

      if (outcome.shouldAutoSubmit) {
        setWarningMessage(
          `Maximum security violations reached (${outcome.violationsCount}/${exam.maxViolations}). Submitting exam automatically.`
        );
        submitExam('violation_limit', outcome.violationsCount);
      } else {
        setWarningMessage(
          `${reason}: Strike ${outcome.violationsCount} of ${exam.maxViolations}. ${outcome.remainingChances} remaining before auto-submit.`
        );
      }
    },
    [exam.maxViolations, result, secondsLeft, submitExam]
  );

  // Deadline-driven countdown tick (immune to background tab interval drift)
  useEffect(() => {
    if (result) return;

    const syncCountdown = () => {
      const next = computeRemainingSeconds(
        timing.expiresAtMs,
        Date.now(),
        timing.clockOffsetMs
      );
      setSecondsLeft((prev) => (prev === next ? prev : next));
    };

    syncCountdown();
    const timerId = window.setInterval(syncCountdown, 250);
    window.addEventListener('focus', syncCountdown);
    document.addEventListener('visibilitychange', syncCountdown);

    return () => {
      window.clearInterval(timerId);
      window.removeEventListener('focus', syncCountdown);
      document.removeEventListener('visibilitychange', syncCountdown);
    };
  }, [result, timing]);

  const timerPhase = useMemo(
    () => getExamTimerPhase(secondsLeft, timing.totalDurationSeconds),
    [secondsLeft, timing.totalDurationSeconds]
  );
  const progressPercent = useMemo(
    () => getExamProgressPercent(secondsLeft, timing.totalDurationSeconds),
    [secondsLeft, timing.totalDurationSeconds]
  );

  // Milestone warnings & automatic submission when countdown reaches 00:00
  useEffect(() => {
    if (result) return;

    if (timerPhase === 'warning' && !announcedPhasesRef.current.has('warning')) {
      announcedPhasesRef.current.add('warning');
      const minsText = formatCountdown(secondsLeft);
      const msg = `Low time warning: ${minsText} remaining. Your paper will be submitted automatically when the timer reaches 00:00.`;
      setTimerNotice(msg);
      setLiveAnnouncement(msg);
    } else if (timerPhase === 'critical' && !announcedPhasesRef.current.has('critical')) {
      announcedPhasesRef.current.add('critical');
      const msg =
        'Final minute remaining. Your paper will be submitted automatically when the timer reaches 00:00.';
      setTimerNotice(msg);
      setLiveAnnouncement(msg);
    } else if (timerPhase === 'expired') {
      if (!announcedPhasesRef.current.has('expired')) {
        announcedPhasesRef.current.add('expired');
        const msg = 'Time expired. Locking answers and automatically submitting your exam paper.';
        setTimerNotice(msg);
        setLiveAnnouncement(msg);
      }
      if (!submittedRef.current) {
        submitExam('time_expired');
      }
    }
  }, [result, secondsLeft, submitExam, timerPhase]);

  // Automatic retry if time expired while a transient network failure occurred
  useEffect(() => {
    if (result || timerPhase !== 'expired' || !submitError || submitting) return;
    const retryId = window.setTimeout(() => {
      if (!submittedRef.current && navigator.onLine !== false) {
        submitExam('time_expired');
      }
    }, 3000);
    return () => window.clearTimeout(retryId);
  }, [result, submitError, submitExam, submitting, timerPhase]);

  useEffect(() => {
    if (result) return;

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      setWarningMessage('Right-click is disabled during this proctored assessment.');
    };

    const handleCopyOrCut = (e: ClipboardEvent) => {
      e.preventDefault();
      registerViolation('Clipboard copy/paste attempt blocked');
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const hasMod = e.ctrlKey || e.metaKey;
      const blockedModKeys = ['c', 'v', 'x', 'a', 'p', 's', 'u'];
      if (
        (hasMod && blockedModKeys.includes(key)) ||
        (hasMod && e.shiftKey && ['i', 'j', 'c'].includes(key)) ||
        e.key === 'F12' ||
        e.key === 'PrintScreen'
      ) {
        e.preventDefault();
        e.stopPropagation();
        registerViolation(`Restricted shortcut (${e.key}) blocked`);
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        registerViolation('Tab switch or backgrounding detected');
      }
    };

    const handleWindowBlur = () => {
      registerViolation('Focus left the exam window');
    };

    const handleSelectStart = (e: Event) => {
      e.preventDefault();
    };

    const handleDragStart = (e: DragEvent) => {
      e.preventDefault();
    };

    const handleImageContextMenu = (e: MouseEvent) => {
      if ((e.target as HTMLElement).tagName === 'IMG' || (e.target as HTMLElement).closest('img, svg')) {
        e.preventDefault();
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('selectstart', handleSelectStart);
    document.addEventListener('dragstart', handleDragStart);
    document.addEventListener('contextmenu', handleImageContextMenu, true);
    document.addEventListener('copy', handleCopyOrCut);
    document.addEventListener('cut', handleCopyOrCut);
    document.addEventListener('paste', handleCopyOrCut);
    window.addEventListener('keydown', handleKeyDown, true);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('selectstart', handleSelectStart);
      document.removeEventListener('dragstart', handleDragStart);
      document.removeEventListener('contextmenu', handleImageContextMenu, true);
      document.removeEventListener('copy', handleCopyOrCut);
      document.removeEventListener('cut', handleCopyOrCut);
      document.removeEventListener('paste', handleCopyOrCut);
      window.removeEventListener('keydown', handleKeyDown, true);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, [result, registerViolation]);

  const enterFullscreen = () => {
    document.documentElement.requestFullscreen?.().catch(() => {});
  };

  if (result) {
    const resolvedReason: ExamSubmissionReason =
      result.submissionReason ||
      (result.autoSubmitted
        ? result.violationsCount >= exam.maxViolations
          ? 'violation_limit'
          : 'time_expired'
        : 'manual');

    const reasonBanner =
      resolvedReason === 'time_expired'
        ? {
            variant: 'warning' as const,
            title: 'Time Expired: Auto-Submitted',
            text: 'Your allotted exam countdown reached 00:00, so your paper was locked and submitted automatically for grading.',
          }
        : resolvedReason === 'violation_limit'
          ? {
              variant: 'error' as const,
              title: 'Proctor Policy Auto-Submission',
              text: 'This assessment was submitted automatically after reaching the maximum allowed security strikes.',
            }
          : null;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-background/95 p-5 backdrop-blur-xs">
        <Frame className="w-full max-w-lg">
          <FramePanel className="flex flex-col gap-6 p-6 sm:p-8">
            <div className="flex items-center gap-3.5">
              <div
                className={`flex size-11 shrink-0 items-center justify-center rounded-xl border ${
                  result.passed
                    ? 'border-success/24 bg-success/8 text-success'
                    : 'border-warning/24 bg-warning/8 text-warning'
                }`}
              >
                {resolvedReason === 'time_expired' ? (
                  <TimerOff aria-hidden="true" className="size-5" />
                ) : (
                  <CheckCircle2 aria-hidden="true" className="size-5" />
                )}
              </div>
              <div className="min-w-0">
                <h2 className="text-xl font-bold text-foreground">Assessment Submitted</h2>
                <p className="text-xs text-muted-foreground">
                  {result.testTitle} · {result.subjectName}
                </p>
              </div>
            </div>

            {reasonBanner && (
              <Alert variant={reasonBanner.variant}>
                <AlertTriangle aria-hidden="true" />
                <AlertTitle>{reasonBanner.title}</AlertTitle>
                <AlertDescription>{reasonBanner.text}</AlertDescription>
              </Alert>
            )}

            <Separator />

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div>
                <p className="text-xs text-muted-foreground">Score</p>
                <p className="mt-1 font-mono text-xl font-bold text-foreground tabular-nums">
                  {result.marksScored}/{result.marksTotal}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Percentage</p>
                <p className="mt-1 font-mono text-xl font-bold text-info-foreground tabular-nums">
                  {result.percentage}%
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Time Used</p>
                <p className="mt-1 whitespace-nowrap font-mono text-xl font-bold text-foreground tabular-nums">
                  {formatDurationLabel(
                    result.timeSpentSeconds ?? timing.totalDurationSeconds
                  )}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Proctor Strikes</p>
                <p className="mt-1 font-mono text-xl font-bold text-foreground tabular-nums">
                  {result.violationsCount}
                </p>
              </div>
            </div>

            <Separator />

            <p className="text-sm leading-relaxed text-muted-foreground">
              {resolvedReason === 'time_expired'
                ? result.passed
                  ? 'All answers saved before time expired were graded. You passed this assessment and your score is synced to My Scores.'
                  : 'All answers saved before time expired were graded and synced to My Scores.'
                : resolvedReason === 'violation_limit'
                  ? 'Your responses up to the violation limit were graded and synced to My Scores.'
                  : result.passed
                    ? 'You passed this assessment. Your score has been synced to My Scores.'
                    : 'Your response is recorded in My Scores. Review the chapter notes and retry when assigned.'}
            </p>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              {onViewAnalytics && (
                <Button type="button" size="lg" onClick={onViewAnalytics} className="w-full flex-1">
                  View Test Analytics
                </Button>
              )}
              <Button
                type="button"
                variant={onViewAnalytics ? 'outline' : 'default'}
                size="lg"
                onClick={onExit}
                className="w-full flex-1"
              >
                Return to Tests &amp; Scores
              </Button>
            </div>
          </FramePanel>
        </Frame>
      </div>
    );
  }

  const question = exam.questions[currentIdx];
  const answeredCount = Object.keys(answers).length;
  const isTimeExpired = timerPhase === 'expired';
  const inputsLocked = isTimeExpired || submitting;

  const timerBadgeClasses =
    timerPhase === 'expired' || timerPhase === 'critical'
      ? 'border-destructive/40 bg-destructive/10 text-destructive'
      : timerPhase === 'warning'
        ? 'border-warning/40 bg-warning/12 text-warning'
        : 'bg-muted/60 text-foreground';

  const progressBarColor =
    timerPhase === 'expired' || timerPhase === 'critical'
      ? 'bg-destructive'
      : timerPhase === 'warning'
        ? 'bg-warning'
        : 'bg-info';

  // Exam-specific background: lighter in dark mode for SVG/diagram visibility
  const examBgClass = 'bg-exam-background';

  return (
    <div
      className={`exam-protected fixed inset-0 z-50 flex flex-col overflow-hidden ${examBgClass}`}
      onDragStart={(e) => e.preventDefault()}
      style={{ userSelect: 'none', WebkitUserSelect: 'none' }}
    >
      {/* Screen-reader milestone announcer */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      {/* Proctored Top Bar */}
      <header className="relative flex flex-wrap items-center justify-between gap-4 border-b bg-background px-4 py-3 sm:px-8">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck aria-hidden="true" className="size-3.5 text-info" />
            <span className="truncate">
              Anti-Copy Proctored Mode · {studentName} ({studentEmail})
            </span>
          </div>
          <h1 className="truncate text-sm font-bold text-foreground sm:text-base">{exam.title}</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <ThemeToggle lightDarkOnly />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={enterFullscreen}
            aria-label="Enter fullscreen"
            className="min-h-11 min-w-11"
          >
            <Maximize2 aria-hidden="true" />
            <span className="hidden sm:inline">Fullscreen</span>
          </Button>

          <div
            role="timer"
            aria-label="Exam time remaining"
            data-testid="exam-countdown-timer"
            data-timer-phase={timerPhase}
            className={`inline-flex h-8 items-center gap-2 rounded-lg border px-3 font-mono text-sm font-semibold tabular-nums transition-colors ${timerBadgeClasses}`}
          >
            {timerPhase === 'critical' ? (
              <AlertTriangle aria-hidden="true" className="size-3.5 text-destructive" />
            ) : timerPhase === 'expired' ? (
              <TimerOff aria-hidden="true" className="size-3.5" />
            ) : (
              <Clock aria-hidden="true" className="size-3.5" />
            )}
            <span>{formatCountdown(secondsLeft)}</span>
            {timerPhase === 'critical' && (
              <span className="font-sans text-xs font-semibold">Final min</span>
            )}
            {isTimeExpired && <span className="font-sans text-xs font-semibold">Time Up</span>}
          </div>

          <div
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 font-mono text-xs font-semibold tabular-nums ${
              violations > 0
                ? 'border-warning/32 bg-warning/10 text-warning'
                : 'bg-muted/60 text-muted-foreground'
            }`}
          >
            <ShieldAlert aria-hidden="true" className="size-3.5" />
            <span>
              Strikes {violations}/{exam.maxViolations}
            </span>
          </div>
        </div>

        {/* Continuous Remaining Time Progress Bar */}
        <div
          role="progressbar"
          aria-label="Exam time remaining percentage"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progressPercent)}
          className="absolute inset-x-0 bottom-0 h-[3px] w-full bg-muted"
        >
          <div
            className={`h-full transition-[width,background-color] duration-300 ease-linear ${progressBarColor}`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      {/* Fullscreen Lock Warning */}
      {!document.fullscreenElement && !result && !submittedRef.current && (
        <div className="border-b px-4 py-3 sm:px-8">
          <Alert variant="error" className="mx-auto max-w-[1160px]">
            <AlertTriangle aria-hidden="true" />
            <AlertDescription>
              <strong>Fullscreen is required.</strong> Tap the fullscreen button above to enter or return to fullscreen. Leaving fullscreen can count toward automatic submission.
            </AlertDescription>
          </Alert>
        </div>
      )}

      {/* Time Expiration / Low-Time Warning Strip */}
      {timerNotice && (
        <div className="border-b px-4 py-2.5 sm:px-8">
          <Alert
            variant={timerPhase === 'critical' || isTimeExpired ? 'error' : 'warning'}
            className="mx-auto max-w-[1160px]"
          >
            {isTimeExpired ? (
              <TimerOff aria-hidden="true" />
            ) : (
              <Clock aria-hidden="true" />
            )}
            <AlertDescription>{timerNotice}</AlertDescription>
            {!isTimeExpired && (
              <AlertAction>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => setTimerNotice(null)}
                >
                  Dismiss
                </Button>
              </AlertAction>
            )}
          </Alert>
        </div>
      )}

      {/* Active Proctor Warning Strip */}
      {warningMessage && (
        <div className="border-b px-4 py-2.5 sm:px-8">
          <Alert variant="warning" className="mx-auto max-w-[1160px]">
            <AlertTriangle aria-hidden="true" />
            <AlertDescription>{warningMessage}</AlertDescription>
            <AlertAction>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => setWarningMessage(null)}
              >
                Dismiss
              </Button>
            </AlertAction>
          </Alert>
        </div>
      )}

      {/* Main Split Exam Workspace */}
      <div className="mx-auto grid w-full max-w-[1160px] flex-1 grid-cols-1 gap-6 overflow-y-auto px-4 py-6 sm:px-8 lg:grid-cols-12">
        {/* Question Card */}
        <div className="lg:col-span-8">
          <Frame className="h-full">
            <FramePanel className="flex h-full flex-col justify-between gap-8 p-6 sm:p-8">
              <div className="flex flex-col gap-5">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="font-semibold text-foreground">
                    Question {currentIdx + 1} of {exam.questions.length}
                  </span>
                  <span className="font-mono tabular-nums">{question.marks} Marks</span>
                </div>

                <h2 className="text-lg leading-relaxed font-semibold text-foreground sm:text-xl">
                  <MathText text={question.prompt} /><small className="block text-xs" role="status">{syncLabel}</small>{question.imageTicket && <><button type="button" className="text-sm text-primary" onClick={()=>setZoom(!zoom)}>{zoom?'Fit question':'Enlarge question'}</button><span className="block overflow-auto bg-white/10 dark:bg-white/20 rounded-lg p-3"><img className="exam-image" style={{width:zoom?'180%':'100%',maxWidth:'none'}} alt={question.prompt} src={apiUrl(`/api/drive/media/${question.imageTicket}`)} /></span></>}{question.svg && <div className="mt-4 block overflow-auto bg-white/10 dark:bg-white/20 rounded-lg p-3"><button type="button" className="text-sm text-primary mb-2" onClick={()=>setZoom(!zoom)}>{zoom?'Fit diagram':'Enlarge diagram'}</button><span className="block overflow-auto svg-content" dangerouslySetInnerHTML={{ __html: question.svg }} /></div>}
                </h2>

                <div
                  className="flex flex-col gap-2.5"
                  role="radiogroup"
                  aria-label={`Question ${currentIdx + 1} options`}
                >
                  {question.options.map((opt, optIdx) => {
                    const selected = answers[question.id] === optIdx;
                    const letter = String.fromCharCode(65 + optIdx);
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        disabled={inputsLocked}
                        onClick={() =>
                          setAnswers((prev) => ({
                            ...prev,
                            [question.id]: optIdx,
                          }))
                        }
                        className={`flex w-full cursor-pointer items-center gap-3.5 rounded-xl border bg-clip-padding px-4 py-3.5 text-left text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                          selected
                            ? 'border-info bg-info/6 font-semibold text-foreground'
                            : 'bg-background text-foreground hover:bg-accent/50'
                        }`}
                      >
                        <span
                          className={`flex size-7 shrink-0 items-center justify-center rounded-md font-mono text-xs font-semibold ${
                            selected
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          {letter}
                        </span>
                        {!question.imageTicket && <span className="leading-snug"><MathText text={opt} /></span>}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between border-t pt-5">
                <Button
                  type="button"
                  variant="outline"
                  disabled={currentIdx === 0 || inputsLocked}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                >
                  Previous
                </Button>

                {currentIdx < exam.questions.length - 1 ? (
                  <Button
                    type="button"
                    disabled={inputsLocked}
                    onClick={() =>
                      setCurrentIdx((i) => Math.min(exam.questions.length - 1, i + 1))
                    }
                  >
                    Next Question
                  </Button>
                ) : (
                  <Button
                    type="button"
                    loading={submitting}
                    disabled={inputsLocked && !submitError}
                    onClick={() => submitExam(isTimeExpired ? 'time_expired' : 'manual')}
                  >
                    {isTimeExpired ? 'Submitting Paper...' : 'Submit Assessment'}
                  </Button>
                )}
              </div>
            </FramePanel>
          </Frame>
        </div>

        {/* Right Question Palette & Proctor Rules */}
        <aside className="flex flex-col gap-5 lg:col-span-4">
          <Frame>
            <FrameHeader className="flex-row items-center justify-between py-3.5">
              <FrameTitle>Question Palette</FrameTitle>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {answeredCount}/{exam.questions.length} Answered
              </span>
            </FrameHeader>
            <FramePanel className="flex flex-col gap-4 p-4">
              <div className="flex items-center justify-between rounded-lg border bg-muted/40 px-3 py-2 text-xs">
                <span className="text-muted-foreground">Auto-submit timer</span>
                <span
                  className={`font-mono font-semibold tabular-nums ${
                    timerPhase === 'critical' || isTimeExpired
                      ? 'text-destructive-foreground'
                      : timerPhase === 'warning'
                        ? 'text-warning-foreground'
                        : 'text-foreground'
                  }`}
                >
                  {formatCountdown(secondsLeft)} left
                </span>
              </div>

              <div className="grid grid-cols-5 gap-2">
                {exam.questions.map((q, idx) => {
                  const isAnswered = answers[q.id] !== undefined;
                  const isCurrent = idx === currentIdx;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      disabled={inputsLocked}
                      onClick={() => setCurrentIdx(idx)}
                      className={`flex h-9 cursor-pointer items-center justify-center rounded-lg border font-mono text-xs font-semibold tabular-nums transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                        isCurrent
                          ? 'border-primary bg-primary text-primary-foreground'
                          : isAnswered
                            ? 'border-info/36 bg-info/8 text-info'
                            : 'bg-muted/50 text-muted-foreground hover:bg-accent'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              {submitError && (
                <Alert variant="error">
                  <AlertDescription>{submitError}</AlertDescription>
                </Alert>
              )}

              <Button
                type="button"
                loading={submitting}
                disabled={isTimeExpired && !submitError}
                onClick={() => submitExam(isTimeExpired ? 'time_expired' : 'manual')}
                className="w-full"
              >
                {isTimeExpired
                  ? submitError
                    ? 'Retry Auto-Submit'
                    : 'Auto-Submitting Paper...'
                  : 'Finish & Submit Now'}
              </Button>
            </FramePanel>
            <FrameFooter className="flex flex-col gap-1.5 text-xs text-muted-foreground">
              <p className="font-semibold text-foreground">Active Exam &amp; Timer Rules</p>
              <p>• Paper submits automatically when the countdown reaches 00:00.</p>
              <p>• Right-click, text selection, and clipboard copy/paste are disabled.</p>
              <p>• Leaving this tab or window logs a strike automatically.</p>
              <p>• Answers are graded strictly on the server after submission.</p>
            </FrameFooter>
          </Frame>
        </aside>
      </div>
    </div>
  );
};
import { ThemeToggle } from './ui/theme-toggle';
