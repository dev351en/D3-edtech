import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../lib/api';
import type { OnlineTestSummary } from '../types';

interface Props {
  token: string;
  tests: OnlineTestSummary[];
  refresh: () => Promise<void>;
}

export function StudentLeaderboardPanel({ token, tests, refresh }: Props) {
  const [selectedTestId, setSelectedTestId] = useState<string>('');
  const [data, setData] = useState<{
    testId: string;
    testTitle: string;
    highestMarks: number;
    averageMarks: number;
    myMarks: number;
    myPercentage: number;
    myRank: number;
    myPercentile?: number;
    totalStudents: number;
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    if (!selectedTestId) return;
    setBusy(true);
    try {
      const result = await apiRequest<{
        testId: string;
        testTitle: string;
        highestMarks: number;
        averageMarks: number;
        myMarks: number;
        myPercentage: number;
        myRank: number;
        myPercentile?: number;
        totalStudents: number;
      }>(`/api/student/leaderboard/${selectedTestId}`, { token });
      setData(result);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not load leaderboard.');
    } finally {
      setBusy(false);
    }
  }, [selectedTestId, token]);

  useEffect(() => {
    void load();
  }, [load]);

  if (!tests.length) {
    return (
      <div className="rounded-xl border border-border bg-card p-6">
        <h2 className="text-lg font-semibold mb-2">My Leaderboard</h2>
        <p className="text-sm text-muted-foreground">No tests published yet.</p>
      </div>
    );
  }

  return (
    <section className="rounded-xl border border-border bg-card p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <h2 className="text-lg font-semibold">My Leaderboard</h2>
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-foreground">Assessment</label>
          <select
            className="block w-full max-w-xs rounded-lg border border-border bg-background p-2 text-foreground"
            value={selectedTestId}
            onChange={(e) => {
              setSelectedTestId(e.target.value);
              setData(null);
            }}
          >
            <option value="">Select a test</option>
            {tests.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!selectedTestId ? (
        <p className="text-sm text-muted-foreground">
          Select an assessment to see your standing. Your name is never shown to others.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="rounded-xl border border-border p-4">
              <p className="text-xs text-muted-foreground">Highest Marks</p>
              <p className="text-2xl font-bold text-foreground">{data?.highestMarks}</p>
            </div>
            <div className="rounded-xl border border-border p-4">
              <p className="text-xs text-muted-foreground">Class Average</p>
              <p className="text-2xl font-bold text-foreground">{data?.averageMarks}%</p>
            </div>
            <div className="rounded-xl border border-border p-4">
              <p className="text-xs text-muted-foreground">Your Marks</p>
              <p className="text-2xl font-bold text-foreground">
                {data?.myMarks}
              </p>
            </div>
            <div className="rounded-xl border border-border p-4">
              <p className="text-xs text-muted-foreground">Your Rank</p>
              <p className="text-2xl font-bold text-foreground">#{data?.myRank}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="rounded-xl border border-border p-4">
              <p className="text-xs text-muted-foreground">Your Percentage</p>
              <p className="text-2xl font-bold text-foreground">{data?.myPercentage}%</p>
            </div>
            <div className="rounded-xl border border-border p-4">
              <p className="text-xs text-muted-foreground">Your Percentile</p>
              <p className="text-2xl font-bold text-foreground">
                {data?.myPercentile == null ? '—' : `${data.myPercentile}%`}
              </p>
            </div>
            <div className="rounded-xl border border-border p-4">
              <p className="text-xs text-muted-foreground">Total Students</p>
              <p className="text-2xl font-bold text-foreground">{data?.totalStudents}</p>
            </div>
            <div className="rounded-xl border border-border p-4">
              <p className="text-xs text-muted-foreground">Assessment</p>
              <p className="text-base font-semibold">{data?.testTitle}</p>
            </div>
          </div>

          {message && (
            <p className={`text-sm ${message.startsWith('Failed') ? 'text-destructive' : 'text-success'}`}>
              {message}
            </p>
          )}

          <p className="text-xs text-muted-foreground">
            Privacy note: Only your own marks, rank, percentile, and the class aggregates are shown.
            Other students' names and scores are never revealed.
          </p>

          {busy && <p className="text-xs text-muted-foreground">Loading…</p>}
        </>
      )}
    </section>
  );
}