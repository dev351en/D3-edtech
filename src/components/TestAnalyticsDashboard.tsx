import React, { useEffect, useMemo, useState } from 'react';
import {
  Button,
  Card,
  Col,
  Divider,
  Empty,
  Progress,
  Row,
  Segmented,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  AimOutlined,
  ArrowDownOutlined,
  ArrowUpOutlined,
  BookOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  FilePdfOutlined,
  FileTextOutlined,
  PlaySquareOutlined,
  TrophyOutlined,
} from '@ant-design/icons';
import { formatDurationLabel, formatShortDate } from '../lib/portalLogic';
import { formatOrdinal } from '../lib/testAnalytics';
import type {
  AnalyticsHistoryPoint,
  MaterialItem,
  StudentTestAnalytics,
} from '../types';

const { Text } = Typography;

interface TestAnalyticsDashboardProps {
  analytics: StudentTestAnalytics;
  materials: MaterialItem[];
  onOpenMaterial: (material: MaterialItem) => void;
  onGoToTests: () => void;
}

const CHART_WIDTH = 640;
const CHART_HEIGHT = 240;
const PAD_LEFT = 50;
const PAD_RIGHT = 48;
const PAD_TOP = 24;
const PAD_BOTTOM = 38;

function scoreTagColor(percent: number): string {
  if (percent >= 75) return 'success';
  if (percent >= 50) return 'warning';
  return 'error';
}

function progressStroke(percent: number): string {
  if (percent >= 75) return 'var(--success)';
  if (percent >= 50) return 'var(--warning)';
  return 'var(--destructive)';
}

export const TestAnalyticsDashboard: React.FC<TestAnalyticsDashboardProps> = ({
  analytics,
  materials,
  onOpenMaterial,
  onGoToTests,
}) => {
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const subjects = useMemo(() => {
    const names = Array.from(new Set(analytics.history.map((h) => h.subjectName)));
    return names.sort();
  }, [analytics.history]);

  const filteredHistory = useMemo(() => {
    if (subjectFilter === 'all') return analytics.history;
    return analytics.history.filter((h) => h.subjectName === subjectFilter);
  }, [analytics.history, subjectFilter]);

  useEffect(() => {
    if (filteredHistory.length === 0) {
      setSelectedId(null);
      return;
    }
    if (!selectedId || !filteredHistory.some((h) => h.id === selectedId)) {
      setSelectedId(filteredHistory[filteredHistory.length - 1].id);
    }
  }, [filteredHistory, selectedId]);

  const selectedPoint: AnalyticsHistoryPoint | null = useMemo(() => {
    if (filteredHistory.length === 0) return null;
    return (
      filteredHistory.find((h) => h.id === selectedId) ||
      filteredHistory[filteredHistory.length - 1]
    );
  }, [filteredHistory, selectedId]);

  const chartGeometry = useMemo(() => {
    const innerW = CHART_WIDTH - PAD_LEFT - PAD_RIGHT;
    const innerH = CHART_HEIGHT - PAD_TOP - PAD_BOTTOM;

    const toY = (pct: number) => {
      const clamped = Math.max(0, Math.min(100, pct));
      return PAD_TOP + innerH - (clamped / 100) * innerH;
    };

    const points = filteredHistory.map((item, idx) => {
      const x =
        filteredHistory.length === 1
          ? PAD_LEFT + innerW / 2
          : PAD_LEFT + (idx / (filteredHistory.length - 1)) * innerW;
      return {
        item,
        x,
        y: toY(item.percentage),
        batchY: toY(item.batchAveragePercent),
      };
    });

    const studentLine = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const batchLine = points.map((p) => `${p.x.toFixed(1)},${p.batchY.toFixed(1)}`).join(' ');
    const areaPath =
      points.length > 1
        ? `M ${points[0].x.toFixed(1)},${(PAD_TOP + innerH).toFixed(1)} ` +
          points.map((p) => `L ${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ') +
          ` L ${points[points.length - 1].x.toFixed(1)},${(PAD_TOP + innerH).toFixed(1)} Z`
        : '';

    return { innerW, innerH, toY, points, studentLine, batchLine, areaPath };
  }, [filteredHistory]);

  const { overview } = analytics;
  const vsBatchDelta = Math.round((overview.averagePercent - overview.batchAveragePercent) * 10) / 10;
  const hasLatestBreakdown = Boolean(
    analytics.latestAttempt?.questionResults && analytics.latestAttempt.questionResults.length > 0
  );

  const historyColumns: ColumnsType<AnalyticsHistoryPoint> = [
    {
      title: 'Assessment',
      dataIndex: 'testName',
      key: 'testName',
      render: (name: string) => <Text strong>{name}</Text>,
    },
    {
      title: 'Subject',
      dataIndex: 'subjectName',
      key: 'subjectName',
      render: (sub: string) => <Tag>{sub}</Tag>,
    },
    {
      title: 'Marks',
      key: 'marks',
      align: 'right',
      render: (_, row) => (
        <span className="font-mono font-semibold tabular-nums">
          {row.marksScored} / {row.marksTotal}
        </span>
      ),
    },
    {
      title: 'Score',
      dataIndex: 'percentage',
      key: 'percentage',
      align: 'right',
      render: (pct: number) => (
        <Tag color={scoreTagColor(pct)} className="m-0 font-mono font-semibold tabular-nums">
          {pct}%
        </Tag>
      ),
    },
    {
      title: 'Percentile',
      key: 'percentile',
      align: 'right',
      render: (_, row) => (
        <span className="font-mono text-xs tabular-nums">
          <Text strong className="text-[var(--primary)]">
            {formatOrdinal(row.percentile)}
          </Text>{' '}
          <Text type="secondary">
            (#{row.rank}/{row.cohortSize})
          </Text>
        </span>
      ),
    },
    {
      title: 'Remarks',
      dataIndex: 'remarks',
      key: 'remarks',
      ellipsis: true,
      render: (val: string) => <Text type="secondary" className="text-xs">{val}</Text>,
    },
    {
      title: 'Date',
      dataIndex: 'gradedAt',
      key: 'gradedAt',
      align: 'right',
      render: (d: string) => (
        <Text type="secondary" className="text-xs">
          {formatShortDate(d)}
        </Text>
      ),
    },
  ];

  if (overview.totalAssessments === 0) {
    return (
      <Card className="border-border">
        <Empty
          description={
            <div className="flex flex-col gap-1">
              <Text strong>No test analytics available yet</Text>
              <Text type="secondary" className="text-xs">
                Complete an assigned online assessment to unlock score history, cohort percentile
                rank, and personalized focus areas.
              </Text>
            </div>
          }
        >
          <Button type="primary" icon={<FileTextOutlined />} onClick={onGoToTests}>
            Browse Active Assessments
          </Button>
        </Empty>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-5" data-testid="test-analytics-dashboard">
      {/* 4-Column Enterprise Statistic KPI Row */}
      <Row gutter={[16, 16]}>
        <Col xs={12} lg={6}>
          <Card className="h-full border-border" styles={{ body: { padding: 18 } }}>
            <Statistic
              title="Average Score"
              value={overview.averagePercent}
              suffix="%"
              styles={{ content: { fontFamily: 'var(--font-mono)', fontWeight: 700 } }}
            />
            <div className="mt-2 flex items-center gap-1.5 text-xs">
              <Tag color={vsBatchDelta >= 0 ? 'success' : 'warning'} className="m-0 font-mono">
                {vsBatchDelta >= 0 ? `+${vsBatchDelta}%` : `${vsBatchDelta}%`}
              </Tag>
              <Text type="secondary" className="text-xs">
                vs batch avg ({overview.batchAveragePercent}%)
              </Text>
            </div>
          </Card>
        </Col>

        <Col xs={12} lg={6}>
          <Card className="h-full border-border" styles={{ body: { padding: 18 } }}>
            <Statistic
              title="Batch Percentile"
              value={formatOrdinal(overview.overallPercentile)}
              styles={{
                content: {
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 700,
                  color: 'var(--primary)',
                },
              }}
            />
            <Text
              type="secondary"
              className="mt-2 block text-xs"
              data-testid="analytics-percentile-value"
            >
              Rank #{overview.batchRank} of {overview.cohortSize} · {analytics.className}
            </Text>
          </Card>
        </Col>

        <Col xs={12} lg={6}>
          <Card className="h-full border-border" styles={{ body: { padding: 18 } }}>
            <Statistic
              title="Best Score"
              value={overview.bestPercent}
              suffix="%"
              prefix={<TrophyOutlined className="text-[#15803d]" />}
              styles={{
                content: {
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 700,
                  color: 'var(--success)',
                },
              }}
            />
            <Text type="secondary" className="mt-2 block truncate text-xs">
              {overview.bestAssessmentName || 'Highest graded assessment'}
            </Text>
          </Card>
        </Col>

        <Col xs={12} lg={6}>
          <Card className="h-full border-border" styles={{ body: { padding: 18 } }}>
            <Statistic
              title="Graded Assessments"
              value={overview.totalAssessments}
              suffix={
                overview.scoreTrendDelta !== null ? (
                  <Tag
                    color={overview.scoreTrendDelta >= 0 ? 'success' : 'error'}
                    icon={
                      overview.scoreTrendDelta >= 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />
                    }
                    className="ms-1 font-mono text-xs"
                  >
                    {overview.scoreTrendDelta >= 0
                      ? `+${overview.scoreTrendDelta}%`
                      : `${overview.scoreTrendDelta}%`}
                  </Tag>
                ) : undefined
              }
              styles={{ content: { fontFamily: 'var(--font-mono)', fontWeight: 700 } }}
            />
            <Text type="secondary" className="mt-2 block text-xs">
              {overview.passRatePercent}% pass rate across history
            </Text>
          </Card>
        </Col>
      </Row>

      {/* Primary Split: Historical Trend Chart + Percentile & Subject Mastery */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card
            className="h-full border-border"
            title="Historical Score Progression"
            extra={
              subjects.length > 1 ? (
                <Segmented
                  size="small"
                  value={subjectFilter}
                  onChange={(val) => setSubjectFilter(String(val))}
                  options={[
                    { label: 'All', value: 'all' },
                    ...subjects.map((sub) => ({ label: sub, value: sub })),
                  ]}
                />
              ) : null
            }
          >
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                <Space size="middle">
                  <span className="inline-flex items-center gap-2 font-medium text-foreground">
                    <span className="h-0.5 w-4 rounded bg-[var(--primary)]" />
                    Your Score (%)
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="h-0.5 w-4 border-t-2 border-dashed border-[#9aa3c0]" />
                    Batch Average (%)
                  </span>
                </Space>
                <span className="font-mono tabular-nums">
                  {filteredHistory.length} graded record(s)
                </span>
              </div>

              <div className="w-full overflow-x-auto">
                <svg
                  viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
                  className="h-auto w-full min-w-[460px]"
                  role="img"
                  aria-label="Historical assessment scores compared with batch average"
                  data-testid="score-trend-chart"
                >
                  <defs>
                    <linearGradient id="d3vAntScoreGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.16" />
                      <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>

                  {[0, 25, 50, 75, 100].map((tick) => {
                    const y = chartGeometry.toY(tick);
                    return (
                      <g key={tick}>
                        <line
                          x1={PAD_LEFT}
                          y1={y}
                          x2={CHART_WIDTH - PAD_RIGHT}
                          y2={y}
                          stroke="#c9cde0"
                          strokeOpacity={tick === 0 ? 0.7 : 0.4}
                          strokeWidth={1}
                        />
                        <text
                          x={PAD_LEFT - 10}
                          y={y + 4}
                          textAnchor="end"
                          className="fill-[#6b7494] font-mono text-[10px]"
                        >
                          {tick}%
                        </text>
                      </g>
                    );
                  })}

                  {chartGeometry.points.length === 1 && (
                    <line
                      x1={PAD_LEFT}
                      y1={chartGeometry.points[0].batchY}
                      x2={CHART_WIDTH - PAD_RIGHT}
                      y2={chartGeometry.points[0].batchY}
                      stroke="#9aa3c0"
                      strokeDasharray="4 4"
                      strokeWidth={1.5}
                    />
                  )}

                  {chartGeometry.areaPath && (
                    <path d={chartGeometry.areaPath} fill="url(#d3vAntScoreGrad)" />
                  )}

                  {chartGeometry.points.length > 1 && (
                    <polyline
                      fill="none"
                      stroke="#9aa3c0"
                      strokeWidth={1.75}
                      strokeDasharray="5 4"
                      strokeLinejoin="round"
                      strokeLinecap="round"
                      points={chartGeometry.batchLine}
                    />
                  )}

                  {chartGeometry.points.length > 1 && (
                    <polyline
                      fill="none"
                      stroke="#4f46e5"
                      strokeWidth={2.5}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                      points={chartGeometry.studentLine}
                    />
                  )}

                  {chartGeometry.points.map(({ item, x, y, batchY }, idx) => {
                    const isSelected = selectedPoint?.id === item.id;
                    const shortLabel =
                      item.testName.length > 14
                        ? `${item.testName.slice(0, 12)}…`
                        : item.testName;
                    const batchCrowdsAbove = batchY < y && y - batchY < 24;
                    const labelY = batchCrowdsAbove
                      ? Math.min(CHART_HEIGHT - PAD_BOTTOM - 6, y + 18)
                      : Math.max(PAD_TOP + 10, y - 12);
                    return (
                      <g
                        key={item.id}
                        role="button"
                        tabIndex={0}
                        aria-label={`Inspect ${item.testName}: ${item.percentage}%, ${formatOrdinal(item.percentile)} percentile`}
                        onClick={() => setSelectedId(item.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedId(item.id);
                          }
                        }}
                        className="cursor-pointer focus:outline-none"
                      >
                        {isSelected && (
                          <line
                            x1={x}
                            y1={PAD_TOP}
                            x2={x}
                            y2={CHART_HEIGHT - PAD_BOTTOM}
                            stroke="#4f46e5"
                            strokeOpacity={0.3}
                            strokeDasharray="3 3"
                            strokeWidth={1}
                          />
                        )}
                        <circle cx={x} cy={batchY} r={3} fill="#9aa3c0" />
                        <circle
                          cx={x}
                          cy={y}
                          r={isSelected ? 7 : 5}
                          fill={isSelected ? 'var(--primary)' : '#14112e'}
                          stroke="#ffffff"
                          strokeWidth={2}
                        />
                        <text
                          x={x}
                          y={labelY}
                          textAnchor="middle"
                          className={`font-mono text-[10px] font-semibold ${
                            isSelected ? 'fill-[var(--primary)]' : 'fill-[#4a5170]'
                          }`}
                        >
                          {item.percentage}%
                        </text>
                        <text
                          x={x}
                          y={CHART_HEIGHT - 12}
                          textAnchor="middle"
                          className="fill-[#6b7494] text-[10px]"
                        >
                          {filteredHistory.length <= 4 ? shortLabel : `T${idx + 1}`}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {selectedPoint && (
                <>
                  <Divider className="!my-1" />
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="min-w-0">
                      <Text type="secondary" className="block text-xs">
                        {selectedPoint.subjectName} · {formatShortDate(selectedPoint.gradedAt)}
                        {selectedPoint.timeSpentSeconds !== undefined
                          ? ` · ${formatDurationLabel(selectedPoint.timeSpentSeconds)} spent`
                          : ''}
                      </Text>
                      <Text strong className="block truncate text-sm text-foreground">
                        {selectedPoint.testName}
                      </Text>
                    </div>
                    <Space size="large" wrap className="font-mono text-xs tabular-nums">
                      <div>
                        <Text type="secondary" className="block font-sans text-[11px]">
                          Score
                        </Text>
                        <Text strong>
                          {selectedPoint.marksScored}/{selectedPoint.marksTotal} (
                          {selectedPoint.percentage}%)
                        </Text>
                      </div>
                      <div>
                        <Text type="secondary" className="block font-sans text-[11px]">
                          Percentile
                        </Text>
                        <Text strong className="text-[var(--primary)]">
                          {formatOrdinal(selectedPoint.percentile)} · #{selectedPoint.rank}/
                          {selectedPoint.cohortSize}
                        </Text>
                      </div>
                      <div>
                        <Text type="secondary" className="block font-sans text-[11px]">
                          Batch Avg
                        </Text>
                        <Text strong>{selectedPoint.batchAveragePercent}%</Text>
                      </div>
                    </Space>
                  </div>
                </>
              )}
            </div>
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <div className="flex h-full flex-col gap-4">
            <Card
              className="border-border"
              title="Percentile Standing"
              extra={<Tag color="blue">{analytics.className}</Tag>}
            >
              <div className="flex items-baseline justify-between">
                <div>
                  <div className="font-mono text-3xl font-bold text-foreground tabular-nums">
                    {formatOrdinal(overview.overallPercentile)}
                  </div>
                  <Text type="secondary" className="text-xs">
                    Ahead of or equal to {overview.overallPercentile}% of cohort peers
                  </Text>
                </div>
                <Tag color="processing" className="m-0 font-mono">
                  #{overview.batchRank} / {overview.cohortSize}
                </Tag>
              </div>
              <Progress
                percent={Math.max(4, Math.min(100, overview.overallPercentile))}
                showInfo={false}
                strokeColor="#4f46e5"
                className="mt-4"
              />
              <div className="mt-1 flex justify-between font-mono text-[11px] text-muted-foreground tabular-nums">
                <span>0th</span>
                <span>Batch Avg {overview.batchAveragePercent}%</span>
                <span>Top {overview.topBatchPercent}%</span>
              </div>
            </Card>

            <Card className="flex-1 border-border" title="Subject Mastery">
              <div className="flex flex-col gap-4">
                {analytics.subjectPerformance.map((sub) => {
                  const tagMeta =
                    sub.status === 'strong'
                      ? { label: 'Strong', color: 'success' }
                      : sub.status === 'on_track'
                        ? { label: 'On Track', color: 'warning' }
                        : { label: 'Needs Focus', color: 'error' };
                  return (
                    <div key={sub.subjectName} className="flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-2">
                        <Text strong className="text-sm">
                          {sub.subjectName}
                        </Text>
                        <Tag color={tagMeta.color} className="m-0 text-xs">
                          {tagMeta.label}
                        </Tag>
                      </div>
                      <Progress
                        percent={Math.max(4, Math.min(100, sub.averagePercent))}
                        size="small"
                        strokeColor={progressStroke(sub.averagePercent)}
                      />
                      <div className="flex justify-between font-mono text-xs text-muted-foreground tabular-nums">
                        <span>{sub.averagePercent}% avg</span>
                        <span>
                          Batch {sub.batchAveragePercent}% · Best {sub.bestPercent}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        </Col>
      </Row>

      {/* Areas of Improvement & Latest Topic Breakdown */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={hasLatestBreakdown ? 14 : 24}>
          <Card
            className="border-border"
            title={
              <Space size={8}>
                <AimOutlined className="text-[var(--primary)]" />
                <span>Areas of Improvement</span>
              </Space>
            }
          >
            <div className="flex flex-col divide-y divide-border" data-testid="improvement-areas-list">
              {analytics.improvementAreas.length === 0 ? (
                <div className="flex items-start gap-3 py-2">
                  <CheckCircleOutlined className="mt-1 text-base text-[#15803d]" />
                  <div>
                    <Text strong className="block text-sm">
                      Strong performance across all evaluated topics
                    </Text>
                    <Text type="secondary" className="text-xs">
                      You are scoring above 85% across recorded subjects and exam topics. Keep
                      completing scheduled drills to maintain your standing.
                    </Text>
                  </div>
                </div>
              ) : (
                analytics.improvementAreas.map((area) => {
                  const linkedMaterial = area.relatedMaterialId
                    ? materials.find((m) => m.id === area.relatedMaterialId)
                    : undefined;
                  const priorityColor =
                    area.priority === 'high'
                      ? 'error'
                      : area.priority === 'medium'
                        ? 'warning'
                        : 'processing';
                  const priorityLabel =
                    area.priority === 'high'
                      ? 'High Priority'
                      : area.priority === 'medium'
                        ? 'Focus Next'
                        : 'Refine';

                  return (
                    <div
                      key={area.id}
                      className="flex flex-col justify-between gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-start"
                    >
                      <div className="min-w-0 flex-1">
                        <Space size={6} wrap>
                          <Tag color={priorityColor} className="m-0">
                            {priorityLabel}
                          </Tag>
                          <Tag className="m-0">{area.subjectName}</Tag>
                          <Text code className="text-xs tabular-nums">
                            {area.accuracyPercent}% accuracy
                          </Text>
                        </Space>
                        <Text strong className="mt-1.5 block text-sm">
                          {area.topic}
                        </Text>
                        <Text type="secondary" className="mt-0.5 block text-xs leading-relaxed">
                          {area.recommendation}
                        </Text>
                      </div>

                      {linkedMaterial && (
                        <Button
                          size="small"
                          icon={
                            linkedMaterial.fileType === 'pdf' ? (
                              <FilePdfOutlined />
                            ) : (
                              <PlaySquareOutlined />
                            )
                          }
                          onClick={() => onOpenMaterial(linkedMaterial)}
                        >
                          {linkedMaterial.fileType === 'pdf' ? 'Review Note' : 'Watch Lesson'}
                        </Button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </Card>
        </Col>

        {hasLatestBreakdown && analytics.latestAttempt && (
          <Col xs={24} lg={10}>
            <Card
              className="border-border"
              title="Latest Exam Topic Review"
              extra={
                <Tag color="blue" className="m-0 font-mono">
                  {analytics.latestAttempt.marksScored}/{analytics.latestAttempt.marksTotal} (
                  {analytics.latestAttempt.percentage}%)
                </Tag>
              }
            >
              <div className="flex flex-col divide-y divide-border" data-testid="latest-exam-breakdown">
                {analytics.latestAttempt.questionResults!.map((qr, idx) => (
                  <div
                    key={`${qr.questionId}-${idx}`}
                    className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="flex min-w-0 items-start gap-2.5">
                      {qr.correct ? (
                        <CheckCircleOutlined className="mt-0.5 text-[#15803d]" />
                      ) : (
                        <CloseCircleOutlined className="mt-0.5 text-[#e11d48]" />
                      )}
                      <div className="min-w-0">
                        <Text strong className="block text-xs">
                          Q{idx + 1} · {qr.topic}
                        </Text>
                        <Text type="secondary" className="line-clamp-2 text-xs">
                          {qr.prompt}
                        </Text>
                      </div>
                    </div>
                    <div className="shrink-0 text-right font-mono text-xs tabular-nums">
                      <Text strong className="block">
                        {qr.earnedMarks}/{qr.marks}
                      </Text>
                      <Tag
                        color={qr.correct ? 'success' : qr.unanswered ? 'warning' : 'error'}
                        className="m-0 mt-0.5 text-[11px]"
                      >
                        {qr.correct ? 'Correct' : qr.unanswered ? 'Skipped' : 'Missed'}
                      </Tag>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </Col>
        )}
      </Row>

      {/* Historical Assessment & Percentile Table */}
      <Card
        className="border-border"
        title="Assessment Score History"
        extra={
          <Button size="small" icon={<BookOutlined />} onClick={onGoToTests}>
            Take Next Test
          </Button>
        }
        styles={{ body: { padding: 0 } }}
      >
        <Table<AnalyticsHistoryPoint>
          rowKey="id"
          columns={historyColumns}
          dataSource={filteredHistory.slice().reverse()}
          pagination={false}
          scroll={{ x: 'max-content' }}
          onRow={(record) => ({
            onClick: () => setSelectedId(record.id),
            className: `cursor-pointer ${selectedPoint?.id === record.id ? 'bg-[#eef0fe]' : ''}`,
          })}
        />
      </Card>
    </div>
  );
};
