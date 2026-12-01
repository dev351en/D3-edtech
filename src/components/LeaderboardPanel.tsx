import { useCallback, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../lib/api';
import type { ClassGroup, LeaderboardRow, OnlineTestSummary, UserProfile } from '../types';

interface Props {
  token: string;
  classes: ClassGroup[];
  students: UserProfile[];
  tests: OnlineTestSummary[];
  refresh: () => Promise<void>;
}

function formatPct(v: number | undefined | null): string {
  if (v == null) return '—';
  return `${v}%`;
}

export function LeaderboardPanel({ token, classes, students, tests, refresh }: Props) {
  const [selectedTestId, setSelectedTestId] = useState<string>('');
  const [data, setData] = useState<{
    testId: string;
    testTitle: string;
    customAverageScore: number | null;
    customHighestMarks: number | null;
    realHighestMarks: number;
    rows: LeaderboardRow[];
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
        customAverageScore: number | null;
        customHighestMarks: number | null;
        realHighestMarks: number;
        rows: LeaderboardRow[];
      }>(`/api/admin/leaderboard/${selectedTestId}`, { token });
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

  const setAverage = async (value: string) => {
    if (!selectedTestId) return;
    setBusy(true);
    try {
      const parsed = value.trim() === '' ? null : Number(value);
      if (parsed != null && (Number.isNaN(parsed) || parsed < 0 || parsed > 100)) {
        setMessage('Average must be between 0 and 100.');
        return;
      }
      await apiRequest(`/api/admin/leaderboard/${selectedTestId}/average`, {
        method: 'PATCH',
        token,
        body: { customAverageScore: parsed },
      });
      setMessage('Custom average updated.');
      await load();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Failed to update average.');
    } finally {
      setBusy(false);
    }
  };

  const setHighest = async (value: string) => {
    if (!selectedTestId) return;
    setBusy(true);
    try {
      const parsed = value.trim() === '' ? null : Number(value);
      if (parsed != null && (Number.isNaN(parsed) || parsed < 0 || parsed > 100)) {
        setMessage('Highest marks must be between 0 and 100.');
        return;
      }
      await apiRequest(`/api/admin/leaderboard/${selectedTestId}/highest`, {
        method: 'PATCH',
        token,
        body: { customHighestMarks: parsed },
      });
      setMessage('Custom highest marks updated.');
      await load();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Failed to update highest marks.');
    } finally {
      setBusy(false);
    }
  };

  const setPercentile = async (studentId: string, value: string) => {
    if (!selectedTestId) return;
    setBusy(true);
    try {
      const parsed = value.trim() === '' ? null : Number(value);
      if (parsed != null && (Number.isNaN(parsed) || parsed < 0 || parsed > 100)) {
        setMessage('Percentile must be between 0 and 100.');
        return;
      }
      await apiRequest(`/api/admin/leaderboard/${selectedTestId}/student/${studentId}/percentile`, {
        method: 'PATCH',
        token,
        body: { percentile: parsed },
      });
      setMessage('Custom percentile updated.');
      await load();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Failed to update percentile.');
    } finally {
      setBusy(false);
    }
  };

  const setRank = async (studentId: string, value: string) => {
    if (!selectedTestId) return;
    setBusy(true);
    try {
      const parsed = value.trim() === '' ? null : Number(value);
      if (parsed != null && (Number.isNaN(parsed) || !Number.isInteger(parsed) || parsed < 1)) {
        setMessage('Rank must be a positive integer.');
        return;
      }
      await apiRequest(`/api/admin/leaderboard/${selectedTestId}/student/${studentId}/rank`, {
        method: 'PATCH',
        token,
        body: { rank: parsed },
      });
      setMessage('Custom rank updated.');
      await load();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Failed to update rank.');
    } finally {
      setBusy(false);
    }
  };

  const testOptions = tests.map((t) => ({ label: t.title, value: t.id }));

  if (!tests.length) {
    return (
      <div className="rounded-xl border border-border bg-card p-6">
        <h2 className="text-lg font-semibold mb-2">Leaderboard Manipulator</h2>
        <p className="text-sm text-muted-foreground">No tests published yet. Create a test first.</p>
      </div>
    );
  }

  return (
    <section className="rounded-xl border border-border bg-card p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <h2 className="text-lg font-semibold">Leaderboard Manipulator</h2>
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-foreground">Test</label>
          <select
            className="block w-full max-w-xs rounded-lg border border-border bg-background p-2 text-foreground"
            value={selectedTestId}
            onChange={(e) => {
              setSelectedTestId(e.target.value);
              setData(null);
            }}
          >
            <option value="">Select a test</option>
            {testOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!selectedTestId ? (
        <p className="text-sm text-muted-foreground">Select a published test to view and adjust its leaderboard.</p>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
            <div className="rounded-lg border border-border p-3">
              <p className="text-xs text-muted-foreground">Test</p>
              <p className="text-base font-semibold">{data?.testTitle}</p>
            </div>
            <div className="rounded-lg border border-border p-3">
              <p className="text-xs text-muted-foreground">Students</p>
              <p className="text-base font-semibold">{data?.rows.length ?? 0}</p>
            </div>
            <div className="rounded-lg border border-border p-3">
              <p className="text-xs text-muted-foreground">Class Average</p>
              <p className="text-base font-semibold">
                {data?.customAverageScore == null ? '—' : `${data.customAverageScore}%`}
              </p>
            </div>
            <div className="rounded-lg border border-border p-3">
              <label className="text-xs text-muted-foreground block mb-1">Custom Average (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.1"
                className="w-full rounded-lg border border-border bg-background p-2 text-foreground"
                value={data?.customAverageScore == null ? '' : String(data.customAverageScore)}
                onChange={(e) => void setAverage(e.target.value)}
                placeholder="e.g. 75"
              />
            </div>
            <div className="rounded-lg border border-border p-3">
              <label className="text-xs text-muted-foreground block mb-1">Custom Highest Marks</label>
              <input
                type="number"
                min="0"
                max="100"
                step="1"
                className="w-full rounded-lg border border-border bg-background p-2 text-foreground"
                value={data?.customHighestMarks == null ? '' : String(data.customHighestMarks)}
                onChange={(e) => void setHighest(e.target.value)}
                placeholder={data?.realHighestMarks != null ? `real: ${data.realHighestMarks}` : '—'}
              />
            </div>
          </div>

          {message && (
            <p className={`text-sm ${message.startsWith('Failed') ? 'text-destructive' : 'text-success'}`}>
              {message}
            </p>
          )}

          <div className="rounded-lg border border-border overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-muted/40 border-b">
                  <th className="px-4 py-2 font-medium">Rank</th>
                  <th className="px-4 py-2 font-medium">Student</th>
                  <th className="px-4 py-2 font-medium">Marks</th>
                  <th className="px-4 py-2 font-medium">%</th>
                  <th className="px-4 py-2 font-medium">Custom Percentile</th>
                  <th className="px-4 py-2 font-medium">Custom Rank</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {(data?.rows ?? []).map((row) => (
                  <tr key={row.studentId} className="hover:bg-muted/30">
                    <td className="px-4 py-2 font-mono font-semibold">{row.customRank ?? row.rank}</td>
                    <td className="px-4 py-2">{row.studentName}</td>
                    <td className="px-4 py-2">{row.marksScored} / {row.marksTotal}</td>
                    <td className="px-4 py-2">{row.percentage}%</td>
                    <td className="px-4 py-2">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="0.1"
                        className="w-full rounded border border-border bg-background p-1 text-foreground text-xs"
                        value={row.customPercentile == null ? '' : String(row.customPercentile)}
                        onChange={(e) => void setPercentile(row.studentId, e.target.value)}
                        placeholder="—"
                      />
                    </td>
                    <td className="px-4 py-2">
                      <input
                        type="number"
                        min="1"
                        step="1"
                        className="w-full rounded border border-border bg-background p-1 text-foreground text-xs"
                        value={row.customRank == null ? '' : String(row.customRank)}
                        onChange={(e) => void setRank(row.studentId, e.target.value)}
                        placeholder="—"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {busy && <p className="text-xs text-muted-foreground">Saving…</p>}
        </>
      )}
    </section>
  );
}