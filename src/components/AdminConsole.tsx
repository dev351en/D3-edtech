import {DrivePublisher} from './DrivePublisher';
import { HomeworkPanel } from './HomeworkPanel';
import { LeaderboardPanel } from './LeaderboardPanel';
import type { Homework } from '../types';
import React, { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  Badge as AntBadge,
  Breadcrumb as AntBreadcrumb,
  Button as AntButton,
  Card as AntCard,
  Col as AntCol,
  Drawer as AntDrawer,
  Menu as AntMenu,
  Row as AntRow,
  Statistic as AntStatistic,
  Tag as AntTag,
  Typography as AntTypography,
} from 'antd';
import {
  BellOutlined,
  BookOutlined,
  CreditCardOutlined,
  DashboardOutlined,
  InboxOutlined,
  LogoutOutlined,
  MenuOutlined,
  MobileOutlined,
  SafetyCertificateOutlined,
  StarOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { motion } from 'motion/react';
import {
  BarChart3,
  Bell,
  BookOpen,
  Check,
  ClipboardCheck,
  CreditCard,
  Edit,
  Eye,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Pin,
  Plus,
  QrCode,
  Search,
  Send,
  Smartphone,
  Trophy,
  Trash2,
  Upload,
  Users,
  Video,
} from 'lucide-react';
import { apiRequest, subscribePortalEvents } from '../lib/api';
import { formatInr, formatShortDate } from '../lib/portalLogic';
import { parseQuestionsJson } from '../lib/testQuestionImport';
import type {
  AdminOverviewStats,
  AnnouncementItem,
  ClassGroup,
  DocumentViewLog,
  EnquiryRecord,
  FeeInvoice,
  InvoiceStatus,
  MaterialItem,
  OnlineTestSummary,
  ScoreRecord,
  SubjectItem,
  TelegramLogEntry,
  TelegramStatus,
  TestAttemptSummary,
  UserProfile,
} from '../types';
import { DocumentViewerModal } from './DocumentViewerModal';
import { PWAInstallButton } from './PWAInstallButton';
import { Button } from './ui/button';
import { ThemeToggle } from './ui/theme-toggle';
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogTitle,
} from './ui/dialog';
import {
  Drawer,
  DrawerClose,
  DrawerFooter,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
} from './ui/drawer';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from './ui/empty';
import { Field, FieldLabel } from './ui/field';
import { Label } from './ui/label';
import {
  Frame,
  FrameDescription,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from './ui/frame';
import { Input } from './ui/input';
import { InputGroup, InputGroupAddon, InputGroupInput } from './ui/input-group';
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { Separator } from './ui/separator';
import { Skeleton } from './ui/skeleton';
import { Switch } from './ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import { Tabs, TabsList, TabsTab } from './ui/tabs';
import { Textarea } from './ui/textarea';
import { toastManager } from './ui/toast';

const TUITION_TYPE_LABELS: Record<string, string> = {
  home: 'Home Tuition',
  individual: 'Individual Tuition',
  group: 'Group Tuition',
};

interface AdminBootstrapData {
  stats: AdminOverviewStats;
  classes: ClassGroup[];
  subjects: SubjectItem[];
  students: UserProfile[];
  materials: MaterialItem[];
  homework?: Homework[];
  announcements: AnnouncementItem[];
  invoices: FeeInvoice[];
  tests: OnlineTestSummary[];
  attempts: TestAttemptSummary[];
  scores: ScoreRecord[];
  telegramLogs: TelegramLogEntry[];
  enquiries: EnquiryRecord[];
  settings: {
    instituteUpiId: string;
    instituteUpiName: string;
    mode: 'supabase' | 'local';
    telegramConfigured: boolean;
    defaultMonthlyFee: number;
  };
}

type AdminSection =
  | 'homework'
  | 'overview'
  | 'students'
  | 'enquiries'
  | 'materials'
  | 'tests'
  | 'leaderboard'
  | 'fees'
  | 'notifications'
  | 'telegram';

interface AdminConsoleProps {
  token: string;
  adminUser: UserProfile;
  onLogout: () => void;
}

interface SelectOption {
  label: string;
  value: string;
}

function CossSelect({
  id,
  value,
  onValueChange,
  items,
  placeholder = 'Select an option',
  className,
}: {
  id?: string;
  value: string;
  onValueChange: (next: string) => void;
  items: SelectOption[];
  placeholder?: string;
  className?: string;
}) {
  return (
    <Select
      items={items}
      value={value}
      onValueChange={(next) => onValueChange(next == null ? '' : String(next))}
    >
      <SelectTrigger id={id} className={className}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectPopup>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectPopup>
    </Select>
  );
}

export const AdminConsole: React.FC<AdminConsoleProps> = ({
  token,
  adminUser,
  onLogout,
}) => {
  const [section, setSection] = useState<AdminSection>(() =>
    new URLSearchParams(location.search).get('drive') === 'connected' ? 'materials' : 'overview'
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [data, setData] = useState<AdminBootstrapData | null>(null);
  const [loading, setLoading] = useState(true);

  // Student Creation Form
  const [studentSearch, setStudentSearch] = useState('');
  const [stuName, setStuName] = useState('');
  const [stuEmail, setStuEmail] = useState('');
  const [stuPass, setStuPass] = useState('');
  const [stuClass, setStuClass] = useState('');
  const [stuRoll, setStuRoll] = useState('');
  const [stuPhone, setStuPhone] = useState('');
  const [stuGuardian, setStuGuardian] = useState('');
  const [stuFee, setStuFee] = useState('4000');
  const [stuSaving, setStuSaving] = useState(false);

  const [previewMaterial, setPreviewMaterial] = useState<MaterialItem | null>(null);
  const [analyticsModal, setAnalyticsModal] = useState<{
    material: MaterialItem;
    views: DocumentViewLog[];
  } | null>(null);

  // Notification Broadcast Form
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [annTargetType, setAnnTargetType] = useState<'all' | 'class' | 'student' | 'students'>('all');
  const [annClass, setAnnClass] = useState('');
  const [annStudents, setAnnStudents] = useState<string[]>([]);
  const [annStudent, setAnnStudent] = useState('');
  const [annPriority, setAnnPriority] = useState<'normal' | 'urgent'>('normal');
  const [annPinned, setAnnPinned] = useState(false);
  const [annSaving, setAnnSaving] = useState(false);

  // Fee Invoice & UPI Settings
  const [invStudent, setInvStudent] = useState('');
  const [invTitle, setInvTitle] = useState('December Monthly Tuition Fee');
  const [invPeriod] = useState('Dec 2026');
  const [invAmount, setInvAmount] = useState('4500');
  const [invDueDate, setInvDueDate] = useState('2026-12-15');
  const [upiIdInput, setUpiIdInput] = useState('');
  const [upiNameInput, setUpiNameInput] = useState('');
  const [qrPreviewInvoice, setQrPreviewInvoice] = useState<FeeInvoice | null>(null);
  const [invoiceFilterStudent, setInvoiceFilterStudent] = useState('');
  const [invoiceEditor, setInvoiceEditor] = useState<FeeInvoice | null>(null);
  const [invEditTitle, setInvEditTitle] = useState('');
  const [invEditAmount, setInvEditAmount] = useState('');
  const [invEditDue, setInvEditDue] = useState('');
  const [invEditStatus, setInvEditStatus] = useState<InvoiceStatus>('due');
  const [invEditSaving, setInvEditSaving] = useState(false);

  // Student Editor
  const [studentEditor, setStudentEditor] = useState<{
    student: UserProfile | null;
    mode: 'edit' | 'avatar' | 'password';
  } | null>(null);
  const [studentEditorSaving, setStudentEditorSaving] = useState(false);
  const [studentEditorFeedback, setStudentEditorFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);
  const [studentAvatarUploading, setStudentAvatarUploading] = useState(false);

  // Default Monthly Fee (simple, no per-class/subject complexity)
  const [defaultMonthlyFee, setDefaultMonthlyFee] = useState(4000);
  const [defaultFeeSaving, setDefaultFeeSaving] = useState(false);

  // Online Test Builder
  const [testTitle, setTestTitle] = useState('');
  const [testDesc, setTestDesc] = useState('');
  const [testClass, setTestClass] = useState('');
  const [testSubject, setTestSubject] = useState('');
  const [testDuration, setTestDuration] = useState('15');
  const [testPassPercent, setTestPassPercent] = useState('50');
  const [testMaxViolations, setTestMaxViolations] = useState('3');
  const [testTotalMarks, setTestTotalMarks] = useState('');
  const [testAllowRetest, setTestAllowRetest] = useState(false);
  const [testQuestions, setTestQuestions] = useState<
    Array<{
      prompt: string;
      options: [string, string, string, string];
      correctIndex: number;
      marks: number;
    }>
  >([
    {
      prompt: '',
      options: ['', '', '', ''],
      correctIndex: 0,
      marks: 2,
    },
  ]);
  const [testSaving, setTestSaving] = useState(false);
  const testImportInputRef = useRef<HTMLInputElement>(null);
  const [testStartNow, setTestStartNow] = useState(true);
  const [testOpensAt, setTestOpensAt] = useState('');
  const [testClosesAt, setTestClosesAt] = useState('');

  // Test Monitoring
  const [testMonitoringEnabled, setTestMonitoringEnabled] = useState(false);
  const [testMonitoringSaving, setTestMonitoringSaving] = useState(false);

  // Telegram bot / webhook control
  const [tgStatus, setTgStatus] = useState<TelegramStatus | null>(null);
  const [tgStatusLoading, setTgStatusLoading] = useState(false);
  const [tgBusy, setTgBusy] = useState<'register' | 'remove' | 'test' | null>(null);

  const notify = useCallback((type: 'ok' | 'err', text: string) => {
    toastManager.add({
      title: type === 'ok' ? 'Updated' : 'Action Failed',
      description: text,
      type: type === 'ok' ? 'success' : 'error',
    });
  }, []);

  const handleTestMonitoringToggle = useCallback(async (enabled: boolean) => {
    setTestMonitoringSaving(true);
    try {
      await apiRequest('/api/admin/test-monitoring', {
        method: 'PATCH',
        token,
        body: { enabled },
      });
      setTestMonitoringEnabled(enabled);
      notify('ok', enabled ? 'Live test monitoring enabled' : 'Live test monitoring disabled');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to update test monitoring');
    } finally {
      setTestMonitoringSaving(false);
    }
  }, [token, notify]);

  const fetchBootstrap = useCallback(async () => {
    try {
      const res = await apiRequest<AdminBootstrapData>('/api/admin/bootstrap', { token });
      setData(res);
      const firstClass = res.classes[0]?.id || '';
      setStuClass((prev) => prev || firstClass);
      setTestClass((prev) => prev || firstClass);
      setAnnClass((prev) => prev || firstClass);
      setInvStudent((prev) => prev || res.students[0]?.id || '');
      setAnnStudent((prev) => prev || res.students[0]?.id || '');
      setUpiIdInput(res.settings.instituteUpiId);
      setUpiNameInput(res.settings.instituteUpiName);
      const dmf = res.settings.defaultMonthlyFee ?? 4000;
      setDefaultMonthlyFee(dmf);
      setStuFee(String(dmf));
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Unable to load admin console.');
    } finally {
      setLoading(false);
    }
  }, [token, notify]);

  useEffect(() => {
    fetchBootstrap();
  }, [fetchBootstrap]);

  useEffect(() => {
    const unsubscribe = subscribePortalEvents(token, (eventType) => {
      if (['invoice', 'score', 'material', 'announcement'].includes(eventType)) {
        fetchBootstrap();
      }
    });
    return unsubscribe;
  }, [token, fetchBootstrap]);

  const fetchTelegramStatus = useCallback(async () => {
    setTgStatusLoading(true);
    try {
      const res = await apiRequest<{ status: TelegramStatus }>('/api/admin/telegram', { token });
      setTgStatus(res.status);
    } catch {
      // The panel falls back to "not configured" rather than blocking the page.
      setTgStatus(null);
    } finally {
      setTgStatusLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (section === 'telegram') void fetchTelegramStatus();
  }, [section, fetchTelegramStatus]);

  const runTelegramAction = useCallback(
    async (kind: 'register' | 'remove' | 'test') => {
      setTgBusy(kind);
      try {
        if (kind === 'register') {
          const res = await apiRequest<{ url: string }>('/api/admin/telegram/webhook', {
            method: 'POST',
            token,
            body: {},
          });
          notify('ok', `Telegram will now deliver messages to ${res.url}`);
        } else if (kind === 'remove') {
          await apiRequest('/api/admin/telegram/webhook/remove', {
            method: 'POST',
            token,
            body: {},
          });
          notify('ok', 'Webhook removed. Register it again before sending files.');
        } else {
          await apiRequest('/api/admin/telegram/test', { method: 'POST', token, body: {} });
          notify('ok', 'Test message sent to the admin Telegram chat.');
        }
        await Promise.all([fetchTelegramStatus(), fetchBootstrap()]);
      } catch (err) {
        notify('err', err instanceof Error ? err.message : 'Telegram request failed.');
      } finally {
        setTgBusy(null);
      }
    },
    [fetchBootstrap, fetchTelegramStatus, notify, token]
  );

  const deferredStudentSearch = useDeferredValue(studentSearch);

  const filteredStudents = useMemo(() => {
    const q = deferredStudentSearch.trim().toLowerCase();
    return (data?.students || []).filter(
      (s) =>
        !q ||
        `${s.fullName} ${s.email} ${s.rollNumber} ${s.className || ''}`.toLowerCase().includes(q)
    );
  }, [data, deferredStudentSearch]);

  const filteredInvoices = useMemo(() => {
    const list = data?.invoices || [];
    return invoiceFilterStudent
      ? list.filter((inv) => inv.studentId === invoiceFilterStudent)
      : list;
  }, [data, invoiceFilterStudent]);

  const testClassSubjects = useMemo(
    () => (data?.subjects || []).filter((s) => s.classId === testClass),
    [data, testClass]
  );

  const classOptions = useMemo<SelectOption[]>(
    () => (data?.classes || []).map((c) => ({ label: c.name, value: c.id })),
    [data]
  );

  const studentOptions = useMemo<SelectOption[]>(
    () =>
      (data?.students || []).map((s) => ({
        label: `${s.fullName} (${s.rollNumber})`,
        value: s.id,
      })),
    [data]
  );

  const materialScopeOptions = useMemo<SelectOption[]>(
    () => [
      { label: 'All Students in Selected Class', value: '__all__' },
      ...(data?.students || []).map((s) => ({
        label: `Only ${s.fullName} (${s.rollNumber})`,
        value: s.id,
      })),
    ],
    [data]
  );

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setStuSaving(true);
    try {
      const res = await apiRequest<{ student: UserProfile }>('/api/admin/students', {
        method: 'POST',
        token,
        body: {
          fullName: stuName,
          email: stuEmail,
          password: stuPass,
          classId: stuClass,
          rollNumber: stuRoll,
          phone: stuPhone,
          guardianName: stuGuardian,
          monthlyFee: Number(stuFee),
        },
      });
      setStuName('');
      setStuEmail('');
      setStuPass('');
      setStuRoll('');
      setStuPhone('');
      setStuGuardian('');
      notify(
        'ok',
        `Created account for ${res.student.fullName} (${res.student.email}) with personalized UPI fee invoice.`
      );
      await fetchBootstrap();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to add student.');
    } finally {
      setStuSaving(false);
    }
  };

  const handleToggleStudentApproval = async (student: UserProfile) => {
    try {
      await apiRequest(`/api/admin/students/${student.id}`, {
        method: 'PATCH',
        token,
        body: { approved: !student.approved },
      });
      notify('ok', `${student.fullName} access ${student.approved ? 'paused' : 'enabled'}.`);
      fetchBootstrap();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Could not update student.');
    }
  };

  const handleUpdateStudentFee = async (studentId: string, feeOverride: number) => {
    try {
      await apiRequest(`/api/admin/students/${studentId}`, {
        method: 'PATCH',
        token,
        body: { feeOverride: feeOverride === 0 ? null : feeOverride },
      });
      notify('ok', 'Student fee override updated.');
      fetchBootstrap();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Could not update student fee.');
    }
  };

  const handleToggleDownload = async (mat: MaterialItem) => {
    try {
      await apiRequest(`/api/admin/materials/${mat.id}`, {
        method: 'PATCH',
        token,
        body: { downloadEnabled: !mat.downloadEnabled },
      });
      notify(
        'ok',
        `${mat.title} set to ${!mat.downloadEnabled ? 'downloads allowed' : 'view-only mode'}.`
      );
      fetchBootstrap();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Could not update download permission.');
    }
  };

  const openMaterialAnalytics = async (mat: MaterialItem) => {
    try {
      const res = await apiRequest<{ views: DocumentViewLog[] }>(
        `/api/admin/materials/${mat.id}/analytics`,
        { token }
      );
      setAnalyticsModal({ material: mat, views: res.views });
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Could not load view analytics.');
    }
  };

  const handleBroadcastNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    setAnnSaving(true);
    try {
      await apiRequest('/api/admin/announcements', {
        method: 'POST',
        token,
        body: {
          title: annTitle,
          body: annBody,
          classId: annTargetType === 'class' ? annClass : null,
          studentId: annTargetType === 'student' ? annStudent : null,
          studentIds: annTargetType === 'students' ? annStudents : [],
          priority: annPriority,
          pinned: annPinned,
        },
      });
      setAnnTitle('');
      setAnnBody('');
      setAnnPinned(false);
      notify('ok', 'Live notification sent to target student portals.');
      await fetchBootstrap();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to publish notification.');
    } finally {
      setAnnSaving(false);
    }
  };

  const handleVerifyInvoice = async (inv: FeeInvoice, decision: 'approve' | 'reject') => {
    try {
      await apiRequest(`/api/admin/invoices/${inv.id}/verify`, {
        method: 'PATCH',
        token,
        body: {
          decision,
          adminRemarks:
            decision === 'reject'
              ? 'UTR not matched in bank statement. Please verify and resubmit.'
              : 'Verified by teacher.',
        },
      });
      notify(
        'ok',
        decision === 'approve'
          ? `Verified payment ${inv.invoiceCode} for ${inv.studentName}.`
          : `Requested UTR resubmission for ${inv.invoiceCode}.`
      );
      await fetchBootstrap();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Could not update invoice.');
    }
  };

  const handleUpdateInvoiceStatus = async (inv: FeeInvoice, status: InvoiceStatus) => {
    try {
      await apiRequest(`/api/admin/invoices/${inv.id}`, {
        method: 'PATCH',
        token,
        body: { status },
      });
      notify('ok', `${inv.invoiceCode} marked ${status.replace('_', ' ')}.`);
      await fetchBootstrap();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Could not update invoice status.');
    }
  };

  const openInvoiceEditor = (inv: FeeInvoice) => {
    setInvoiceEditor(inv);
    setInvEditTitle(inv.title);
    setInvEditAmount(String(inv.amountInr));
    setInvEditDue(inv.dueDate);
    setInvEditStatus(inv.status);
  };

  const handleSaveInvoiceEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoiceEditor) return;
    setInvEditSaving(true);
    try {
      await apiRequest(`/api/admin/invoices/${invoiceEditor.id}`, {
        method: 'PATCH',
        token,
        body: {
          title: invEditTitle,
          amountInr: Number(invEditAmount),
          dueDate: invEditDue,
          status: invEditStatus,
        },
      });
      notify('ok', `Updated ${invoiceEditor.invoiceCode}.`);
      setInvoiceEditor(null);
      await fetchBootstrap();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Could not update invoice.');
    } finally {
      setInvEditSaving(false);
    }
  };

  const handleDeleteInvoice = async (inv: FeeInvoice) => {
    const label = `${inv.invoiceCode} (${formatInr(inv.amountInr)})`;
    if (!window.confirm(`Delete fee notice ${label}? This cannot be undone.`)) {
      return;
    }
    try {
      await apiRequest(`/api/admin/invoices/${inv.id}`, { method: 'DELETE', token });
      notify('ok', `Deleted ${inv.invoiceCode}.`);
      if (invoiceEditor?.id === inv.id) setInvoiceEditor(null);
      await fetchBootstrap();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Could not delete invoice.');
    }
  };

  const handleImportQuestionsFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const imported = parseQuestionsJson(await file.text());
      setTestQuestions((prev) => {
        const isBlank = (q: { prompt: string; options: string[] }) =>
          !q.prompt.trim() && q.options.every((opt) => !opt.trim());
        return [...prev.filter((q) => !isBlank(q)), ...imported];
      });
      notify(
        'ok',
        `Imported ${imported.length} question${imported.length === 1 ? '' : 's'} from ${file.name}.`
      );
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Could not read that JSON file.');
    }
  };

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/invoices', {
        method: 'POST',
        token,
        body: {
          studentId: invStudent,
          title: invTitle,
          billingPeriod: invPeriod,
          amountInr: Number(invAmount),
          dueDate: invDueDate,
        },
      });
      notify('ok', 'Personalized UPI fee invoice generated for student.');
      await fetchBootstrap();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to create invoice.');
    }
  };

  const handleSaveUpiSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/settings/upi', {
        method: 'PATCH',
        token,
        body: { instituteUpiId: upiIdInput, instituteUpiName: upiNameInput },
      });
      notify('ok', 'Institute UPI ID updated across unpaid student QR codes.');
      await fetchBootstrap();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Could not update UPI details.');
    }
  };

  const handleFetchDefaultFee = async () => {
    try {
      const res = await apiRequest<{ defaultMonthlyFee: number }>('/api/admin/settings/default-monthly-fee', { token });
      setDefaultMonthlyFee(res.defaultMonthlyFee ?? 4000);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Could not load default monthly fee.');
    }
  };

  const handleSaveDefaultFee = async (e: React.FormEvent) => {
    e.preventDefault();
    setDefaultFeeSaving(true);
    try {
      await apiRequest('/api/admin/settings/default-monthly-fee', {
        method: 'PATCH',
        token,
        body: { defaultMonthlyFee },
      });
      notify('ok', 'Default monthly fee updated successfully.');
      await fetchBootstrap();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Could not update default monthly fee.');
    } finally {
      setDefaultFeeSaving(false);
    }
  };

  const handleCreateTest = async (e: React.FormEvent) => {
    e.preventDefault();
    setTestSaving(true);
    try {
      const nowIST = new Date().toISOString().slice(0, 16);
      const body: Record<string, unknown> = {
        title: testTitle,
        description: testDesc,
        classId: testClass,
        subjectId: testSubject || testClassSubjects[0]?.id || '',
        durationMinutes: Number(testDuration),
        passingPercent: Number(testPassPercent),
        maxViolations: Number(testMaxViolations),
        totalMarks: testTotalMarks ? Number(testTotalMarks) : undefined,
        allowRetest: testAllowRetest,
        questions: testQuestions,
      };
      if (!testStartNow) {
        if (!testOpensAt || !testClosesAt) {
          throw new Error('Choose both opening and closing times when not publishing immediately.');
        }
        body.opensAt = `${testOpensAt}:00+05:30`;
        body.closesAt = `${testClosesAt}:00+05:30`;
      }
      await apiRequest('/api/admin/tests', {
        method: 'POST',
        token,
        body,
      });
      setTestTitle('');
      setTestDesc('');
      setTestQuestions([{ prompt: '', options: ['', '', '', ''], correctIndex: 0, marks: 2 }]);
      notify('ok', 'Anti-copy online assessment published to student portals.');
      await fetchBootstrap();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to publish test.');
    } finally {
      setTestSaving(false);
    }
  };

  const handleDeleteTest = async (testId: string, testTitle: string) => {
    if (!window.confirm(`Delete test "${testTitle}"? This will permanently remove the test and all its scores.`)) return;
    try {
      await apiRequest(`/api/admin/tests/${testId}`, { method: 'DELETE', token });
      notify('ok', 'Test deleted.');
      await fetchBootstrap();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to delete test.');
    }
  };

  const handleToggleTest = async (testId: string, testTitle: string, currentlyPublished: boolean) => {
    const newStatus = !currentlyPublished;
    try {
      await apiRequest('/api/admin/tests-update', {
        method: 'POST',
        token,
        body: { id: testId, isPublished: newStatus },
      });
      notify('ok', `Test ${newStatus ? 'published' : 'unpublished'}.`);
      await fetchBootstrap();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to update test status.');
    }
  };

  // Student Editor Handlers
  const handleOpenStudentEditor = useCallback((student: UserProfile, mode: 'edit' | 'avatar' | 'password' = 'edit') => {
    setStudentEditor({ student, mode });
  }, []);

  const handleCloseStudentEditor = useCallback(() => {
    setStudentEditor(null);
    setStudentEditorFeedback(null);
  }, []);

  const handleStudentAvatarUpload = useCallback(async (info: any) => {
    if (info.file.status !== 'done') return;
    const { student } = studentEditor || {};
    if (!student) return;
    setStudentAvatarUploading(true);
    try {
      const formData = new FormData();
      formData.append('avatar', info.file.originFileObj);
      const res = await apiRequest('/api/admin/students', {
        method: 'PATCH',
        token,
        body: { id: student.id, avatar: info.file.originFileObj },
      });
      setStudentEditorFeedback({ type: 'ok', text: 'Avatar updated.' });
      await fetchBootstrap();
      setStudentEditor((prev) => prev ? { ...prev, mode: 'edit' } : null);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to upload avatar.');
    } finally {
      setStudentAvatarUploading(false);
    }
  }, [studentEditor, token, notify, fetchBootstrap]);

  const handleStudentAvatarRemove = useCallback(async () => {
    const { student } = studentEditor || {};
    if (!student) return;
    setStudentEditorSaving(true);
    try {
      await apiRequest('/api/admin/students', {
        method: 'PATCH',
        token,
        body: { id: student.id, removeAvatar: true },
      });
      setStudentEditorFeedback({ type: 'ok', text: 'Avatar removed.' });
      await fetchBootstrap();
      setStudentEditor((prev) => prev ? { ...prev, mode: 'edit' } : null);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to remove avatar.');
    } finally {
      setStudentEditorSaving(false);
    }
  }, [studentEditor, token, notify, fetchBootstrap]);

  const handleStudentPasswordChange = useCallback(async (currentPassword: string, newPassword: string) => {
    const { student } = studentEditor || {};
    if (!student) return;
    setStudentEditorSaving(true);
    try {
      await apiRequest('/api/admin/students', {
        method: 'PATCH',
        token,
        body: { id: student.id, newPassword, currentPassword },
      });
      setStudentEditorFeedback({ type: 'ok', text: 'Password updated.' });
      await fetchBootstrap();
      setStudentEditor((prev) => prev ? { ...prev, mode: 'edit' } : null);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to change password.');
    } finally {
      setStudentEditorSaving(false);
    }
  }, [studentEditor, token, notify, fetchBootstrap]);

  const handleStudentProfileUpdate = useCallback(async (updates: Partial<UserProfile>) => {
    const { student } = studentEditor || {};
    if (!student) return;
    setStudentEditorSaving(true);
    try {
      await apiRequest('/api/admin/students', {
        method: 'PATCH',
        token,
        body: { id: student.id, ...updates },
      });
      setStudentEditorFeedback({ type: 'ok', text: 'Profile updated.' });
      await fetchBootstrap();
      setStudentEditor((prev) => prev ? { ...prev, mode: 'edit' } : null);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to update profile.');
    } finally {
      setStudentEditorSaving(false);
    }
  }, [studentEditor, token, notify, fetchBootstrap]);

  const sidebarItems: Array<{
    id: AdminSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
  }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'students', label: 'Students & Logins', icon: Users, count: data?.students.length },
    {
      id: 'enquiries',
      label: 'Admission Enquiries',
      icon: Inbox,
      count: data?.enquiries.filter((e) => e.status === 'new').length || undefined,
    },
    { id: 'materials', label: 'Materials · Google Drive', icon: BookOpen, count: data?.materials.length },
    { id: 'tests', label: 'Online Tests', icon: ClipboardCheck, count: data?.tests.length },
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
    {
      id: 'fees',
      label: 'Fees & UPI QR',
      icon: CreditCard,
      count: data?.invoices.filter((i) => i.status === 'pending_verification').length || undefined,
    },
    { id: 'homework', label: 'Homework', icon: BookOpen },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'telegram', label: 'Telegram & App', icon: Smartphone },
  ];

  const antdSidebarItems = [
    { key: 'homework', icon: <BookOutlined />, label: 'Homework' },
    { key: 'overview', icon: <DashboardOutlined />, label: 'Overview' },
    {
      key: 'students',
      icon: <TeamOutlined />,
      label: (
        <span className="flex items-center justify-between gap-2">
          <span>Students &amp; Logins</span>
          {data?.students.length ? (
            <AntTag color="blue" className="m-0 font-mono text-[11px]">
              {data.students.length}
            </AntTag>
          ) : null}
        </span>
      ),
    },
    {
      key: 'enquiries',
      icon: <InboxOutlined />,
      label: (
        <span className="flex items-center justify-between gap-2">
          <span>Admission Enquiries</span>
          {data?.enquiries.filter((e) => e.status === 'new').length ? (
            <AntBadge
              count={data.enquiries.filter((e) => e.status === 'new').length}
              size="small"
            />
          ) : null}
        </span>
      ),
    },
    {
      key: 'materials',
      icon: <BookOutlined />,
      label: (
        <span className="flex items-center justify-between gap-2">
          <span>Materials · Google Drive</span>
          {data?.materials.length ? (
            <span className="font-mono text-xs opacity-70">{data.materials.length}</span>
          ) : null}
        </span>
      ),
    },
    {
      key: 'tests',
      icon: <SafetyCertificateOutlined />,
      label: (
        <span className="flex items-center justify-between gap-2">
          <span>Online Tests</span>
          {data?.tests.length ? (
            <span className="font-mono text-xs opacity-70">{data.tests.length}</span>
          ) : null}
        </span>
      ),
    },
    {
      key: 'leaderboard',
      icon: <StarOutlined />,
      label: 'Leaderboard',
    },
    {
      key: 'fees',
      icon: <CreditCardOutlined />,
      label: (
        <span className="flex items-center justify-between gap-2">
          <span>Fees &amp; UPI QR</span>
          {data?.invoices.filter((i) => i.status === 'pending_verification').length ? (
            <AntBadge
              count={data.invoices.filter((i) => i.status === 'pending_verification').length}
              size="small"
            />
          ) : null}
        </span>
      ),
    },
    { key: 'notifications', icon: <BellOutlined />, label: 'Notifications' },
    { key: 'telegram', icon: <MobileOutlined />, label: 'Telegram & App' },
  ];

  const renderAntdSidebarNav = (onNavigate?: () => void) => (
    <AntMenu
      theme="dark"
      mode="inline"
      selectedKeys={[section]}
      items={antdSidebarItems}
      onClick={({ key }) => {
        setSection(key as AdminSection);
        onNavigate?.();
      }}
      className="!border-inline-end-0 !bg-transparent"
    />
  );

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Classic Ant Design Pro Dark Navy Sidebar (#14112e) */}
      <aside className="hidden w-[248px] shrink-0 flex-col justify-between bg-[#14112e] text-white lg:flex">
        <div className="flex flex-col">
          <div className="flex h-16 items-center gap-3 border-b border-white/10 px-5">
            <img
              src="/assets/aistudio/image_b4e16012.png"
              alt="D3V3NDRA Classes"
              referrerPolicy="no-referrer"
              className="size-8 rounded-md bg-card object-contain p-0.5"
            />
            <div className="min-w-0">
              <p className="m-0 truncate text-sm font-bold text-white">D3V3NDRA Admin</p>
              <p className="m-0 truncate text-[11px] text-white/60">Enterprise LMS Console</p>
            </div>
          </div>

          <div className="py-3">{renderAntdSidebarNav()}</div>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/10 p-4">
          <div className="px-1">
            <p className="m-0 truncate text-xs font-semibold text-white">{adminUser.fullName}</p>
            <p className="m-0 truncate text-xs text-white/60">{adminUser.email}</p>
          </div>
          <AntButton
            block
            ghost
            icon={<LogoutOutlined />}
            onClick={onLogout}
            className="!border-white/25 !text-white hover:!border-white/50"
          >
            Sign Out
          </AntButton>
        </div>
      </aside>

      {/* Mobile Ant Design Dark Navigation Drawer */}
      <AntDrawer
        placement="left"
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        width={260}
        title={<span className="text-white">D3V3NDRA Admin</span>}
        styles={{
          header: { background: '#14112e', borderBottom: '1px solid rgba(255,255,255,0.1)' },
          body: { background: '#14112e', padding: '12px 0' },
          footer: { background: '#14112e', borderTop: '1px solid rgba(255,255,255,0.1)' },
        }}
        footer={
          <AntButton
            block
            ghost
            icon={<LogoutOutlined />}
            onClick={onLogout}
            className="!border-white/25 !text-white"
          >
            Sign Out
          </AntButton>
        }
      >
        {renderAntdSidebarNav(() => setMobileMenuOpen(false))}
      </AntDrawer>

      {/* Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Ant Design Top Bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-2 border-b border-border bg-card px-3 sm:gap-4 sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <AntButton
              type="text"
              icon={<MenuOutlined />}
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open admin menu"
              className="shrink-0 lg:!hidden"
            />
            <span className="truncate text-sm font-medium sm:hidden">
              {sidebarItems.find((i) => i.id === section)?.label}
            </span>
            <div className="hidden sm:block">
              <AntBreadcrumb
                items={[
                  { title: 'Admin Console' },
                  { title: sidebarItems.find((i) => i.id === section)?.label },
                ]}
              />
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <div className="hidden sm:block">
              <PWAInstallButton variant="light" />
            </div>
            <ThemeToggle />
            <AntButton
              type="primary"
              icon={<BellOutlined />}
              onClick={() => setSection('notifications')}
              aria-label="Open push notices"
            >
              <span className="hidden sm:inline">Push Notice</span>
            </AntButton>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-7">
          {loading || !data ? (
            <div className="mx-auto grid max-w-[1180px] grid-cols-1 gap-4 md:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <Skeleton key={n} className="h-28 rounded-xl" />
              ))}
            </div>
          ) : (
            <motion.div
              key={section}
              initial={{ opacity: 0.92, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto flex max-w-[1180px] flex-col gap-6"
            >
              {/* ─── OVERVIEW ─────────────────────────────────────────────── */}
              {section === 'overview' && (
                <>
                  <AntRow gutter={[16, 16]}>
                    <AntCol xs={24} sm={12} lg={6}>
                      <AntCard className="h-full border-border" styles={{ body: { padding: 20 } }}>
                        <AntStatistic
                          title="Enrolled Learners"
                          value={data.stats.totalStudents}
                          styles={{ content: { fontFamily: 'var(--font-mono)', fontWeight: 700 } }}
                        />
                        <AntTypography.Text type="secondary" className="mt-1 block text-xs">
                          Across {data.classes.length} active batches
                        </AntTypography.Text>
                      </AntCard>
                    </AntCol>
                    <AntCol xs={24} sm={12} lg={6}>
                      <AntCard className="h-full border-border" styles={{ body: { padding: 20 } }}>
                        <AntStatistic
                          title="Collected Tuition"
                          value={formatInr(data.stats.collectedFeesInr)}
                          styles={{
                            content: {
                              fontFamily: 'var(--font-mono)',
                              fontWeight: 700,
                              color: 'var(--success)',
                            },
                          }}
                        />
                        <AntTypography.Text type="secondary" className="mt-1 block text-xs">
                          {data.stats.pendingFeesCount} invoice(s) pending or due
                        </AntTypography.Text>
                      </AntCard>
                    </AntCol>
                    <AntCol xs={24} sm={12} lg={6}>
                      <AntCard className="h-full border-border" styles={{ body: { padding: 20 } }}>
                        <AntStatistic
                          title="Study Materials"
                          value={data.stats.totalMaterials}
                          styles={{ content: { fontFamily: 'var(--font-mono)', fontWeight: 700 } }}
                        />
                        <AntTypography.Text type="secondary" className="mt-1 block text-xs">
                          PDF notes &amp; video lectures
                        </AntTypography.Text>
                      </AntCard>
                    </AntCol>
                    <AntCol xs={24} sm={12} lg={6}>
                      <AntCard className="h-full border-border" styles={{ body: { padding: 20 } }}>
                        <AntStatistic
                          title="Proctored Tests"
                          value={data.stats.activeTestsCount}
                          styles={{
                            content: {
                              fontFamily: 'var(--font-mono)',
                              fontWeight: 700,
                              color: 'var(--primary)',
                            },
                          }}
                        />
                        <AntTypography.Text type="secondary" className="mt-1 block text-xs">
                          {data.scores.length} graded learner records
                        </AntTypography.Text>
                      </AntCard>
                    </AntCol>
                  </AntRow>

                  <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="lg:col-span-7">
                      <Frame>
                        <FrameHeader className="py-3.5">
                          <FrameTitle>Recent Student Activity</FrameTitle>
                        </FrameHeader>
                        <FramePanel className="divide-y p-0">
                          {data.stats.recentActivity.length === 0 ? (
                            <p className="p-5 text-sm text-muted-foreground">
                              No activity recorded yet.
                            </p>
                          ) : (
                            data.stats.recentActivity.map((act) => (
                              <div
                                key={act.id}
                                className="flex items-start justify-between gap-4 px-5 py-3.5"
                              >
                                <div>
                                  <p className="text-xs font-semibold text-info-foreground">
                                    {act.label}
                                  </p>
                                  <p className="mt-0.5 text-sm text-foreground">{act.detail}</p>
                                </div>
                                <span className="shrink-0 text-xs text-muted-foreground">
                                  {formatShortDate(act.timestamp)}
                                </span>
                              </div>
                            ))
                          )}
                        </FramePanel>
                      </Frame>
                    </div>

                    <div className="lg:col-span-5">
                      <Frame>
                        <FrameHeader className="py-3.5">
                          <FrameTitle>Quick Actions</FrameTitle>
                        </FrameHeader>
                        <FramePanel className="flex flex-col gap-2 p-4">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setSection('students')}
                            className="w-full justify-between"
                          >
                            <span>Provision New Student Login</span>
                            <Plus aria-hidden="true" className="text-info" />
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setSection('materials')}
                            className="w-full justify-between"
                          >
                            <span>Upload Study PDF or Video</span>
                            <Upload aria-hidden="true" className="text-info" />
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setSection('fees')}
                            className="w-full justify-between"
                          >
                            <span>Review Pending UPI UTR Payments</span>
                            <CreditCard aria-hidden="true" className="text-info" />
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setSection('tests')}
                            className="w-full justify-between"
                          >
                            <span>Create Anti-Copy Online Test</span>
                            <ClipboardCheck aria-hidden="true" className="text-info" />
                          </Button>
                        </FramePanel>
                      </Frame>
                    </div>
                  </section>
                </>
              )}

              {/* ─── STUDENTS & LOGIN PROVISIONING ────────────────────────── */}
              {section === 'homework' && <HomeworkPanel homework={data.homework ?? []} materials={data.materials} admin={{ classes: data.classes, students:data.students, subjects:data.subjects, token, refresh: fetchBootstrap }} />}
              {section === 'students' && (
                <>
                  <Frame>
                    <FrameHeader className="py-3.5">
                      <FrameTitle>Create Student Account &amp; Fee Plan</FrameTitle>
                      <FrameDescription>
                        Assign a unique email ID, password, batch, and monthly fee. Each student
                        automatically receives their personalized UPI QR invoice on login.
                      </FrameDescription>
                    </FrameHeader>
                    <FramePanel className="p-6">
                      <form
                        onSubmit={handleCreateStudent}
                        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
                      >
                        <Field>
                          <FieldLabel htmlFor="stu-name">Full Name</FieldLabel>
                          <Input
                            id="stu-name"
                            type="text"
                            required
                            value={stuName}
                            onChange={(e) => setStuName(e.target.value)}
                            placeholder="Diya Patel"
                          />
                        </Field>
                        <Field>
                          <FieldLabel htmlFor="stu-email">Login Email ID</FieldLabel>
                          <Input
                            id="stu-email"
                            type="email"
                            required
                            value={stuEmail}
                            onChange={(e) => setStuEmail(e.target.value)}
                            placeholder="diya@d3v3ndra.edu"
                          />
                        </Field>
                        <Field>
                          <FieldLabel htmlFor="stu-pass">Login Password</FieldLabel>
                          <Input
                            id="stu-pass"
                            type="text"
                            required
                            value={stuPass}
                            onChange={(e) => setStuPass(e.target.value)}
                            placeholder="Min 6 chars"
                          />
                        </Field>
                        <Field>
                          <FieldLabel htmlFor="stu-class">Assigned Class</FieldLabel>
                          <CossSelect
                            id="stu-class"
                            value={stuClass}
                            onValueChange={setStuClass}
                            items={classOptions}
                          />
                        </Field>

                        <Field>
                          <FieldLabel htmlFor="stu-roll">Roll Number</FieldLabel>
                          <Input
                            id="stu-roll"
                            type="text"
                            value={stuRoll}
                            onChange={(e) => setStuRoll(e.target.value)}
                            placeholder="D3V-10-031"
                          />
                        </Field>
                        <Field>
                          <FieldLabel htmlFor="stu-fee">Monthly Fee (INR)</FieldLabel>
                          <Input
                            id="stu-fee"
                            type="number"
                            min={100}
                            required
                            value={stuFee}
                            onChange={(e) => setStuFee(e.target.value)}
                            className="font-mono"
                          />
                        </Field>
                        <Field>
                          <FieldLabel htmlFor="stu-phone">Student Phone</FieldLabel>
                          <Input
                            id="stu-phone"
                            type="tel"
                            value={stuPhone}
                            onChange={(e) => setStuPhone(e.target.value)}
                            placeholder="+91 98..."
                          />
                        </Field>
                        <Field>
                          <FieldLabel htmlFor="stu-guardian">Guardian Name</FieldLabel>
                          <Input
                            id="stu-guardian"
                            type="text"
                            value={stuGuardian}
                            onChange={(e) => setStuGuardian(e.target.value)}
                            placeholder="Parent name"
                          />
                        </Field>

                        <div className="flex justify-end sm:col-span-2 lg:col-span-4">
                          <Button type="submit" loading={stuSaving}>
                            <Plus aria-hidden="true" />
                            <span>Add Student Account</span>
                          </Button>
                        </div>
                      </form>
                    </FramePanel>
                  </Frame>

                  <Frame>
                    <FrameHeader className="flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center">
                      <FrameTitle>Enrolled Students ({filteredStudents.length})</FrameTitle>
                      <div className="w-full sm:w-64">
                        <InputGroup>
                          <InputGroupInput
                            type="search"
                            aria-label="Filter students"
                            value={studentSearch}
                            onChange={(e) => setStudentSearch(e.target.value)}
                            placeholder="Filter by name, email, or roll..."
                          />
                          <InputGroupAddon align="inline-start">
                            <Search aria-hidden="true" />
                          </InputGroupAddon>
                        </InputGroup>
                      </div>
                    </FrameHeader>
                    <FramePanel className="overflow-hidden p-0">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-muted/40 hover:bg-muted/40">
                            <TableHead className="px-5">Student</TableHead>
                            <TableHead className="px-5">Batch</TableHead>
                            <TableHead className="px-5">Roll No</TableHead>
                            <TableHead className="px-5 text-right">Monthly Fee (Default)</TableHead>
                            <TableHead className="px-5 text-right">Fee Override</TableHead>
                            <TableHead className="px-5">Access</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredStudents.map((stu) => {
                            const defaultFee = defaultMonthlyFee;
                            const hasOverride = stu.feeOverride && stu.feeOverride > 0;
                            const isOverridden = hasOverride && stu.feeOverride !== defaultFee;
                            return (
                              <TableRow key={stu.id}>
                                <TableCell className="px-5">
                                  <p className="font-semibold text-foreground">{stu.fullName}</p>
                                  <p className="text-xs text-muted-foreground">{stu.email}</p>
                                </TableCell>
                                <TableCell className="px-5 text-xs text-foreground">
                                  {stu.className || '-'}
                                </TableCell>
                                <TableCell className="px-5 font-mono text-xs text-muted-foreground">
                                  {stu.rollNumber}
                                </TableCell>
                                <TableCell className="px-5 text-right font-mono font-semibold text-foreground tabular-nums">
                                  {formatInr(defaultFee)}
                                </TableCell>
                                <TableCell className="px-5 text-right">
                                  <input
                                    type="number"
                                    min="0"
                                    step="100"
                                    value={stu.feeOverride && stu.feeOverride > 0 ? stu.feeOverride : ''}
                                    placeholder={formatInr(defaultFee)}
                                    onChange={(e) => {
                                      const val = Number(e.target.value);
                                      handleUpdateStudentFee(stu.id, val || 0);
                                    }}
                                    className={`w-[120px] text-right font-mono text-sm px-2 py-1 rounded border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary ${
                                      stu.feeOverride && stu.feeOverride > 0 && stu.feeOverride !== defaultFee ? 'text-primary bg-primary/5' : ''
                                    }`}
                                    title={stu.feeOverride && stu.feeOverride > 0 && stu.feeOverride !== defaultFee
                                      ? `Override active (default: ${formatInr(defaultFee)})`
                                      : `Default: ${formatInr(defaultFee)}`
                                    }
                                  />
                                </TableCell>
                                <TableCell className="px-5 text-xs font-semibold">
                                  <span
                                    className={
                                      stu.approved
                                        ? 'text-success'
                                        : 'text-warning'
                                    }
                                  >
                                    {stu.approved ? 'Active' : 'Paused'}
                                  </span>
                                </TableCell>
                                <TableCell className="px-5 text-right">
                                  <div className="flex items-center justify-end gap-1">
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="xs"
                                      onClick={() => handleOpenStudentEditor(stu, 'edit')}
                                    >
                                      <Edit aria-hidden="true" className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="xs"
                                      onClick={() => {
                                        setInvoiceFilterStudent(stu.id);
                                        setInvStudent(stu.id);
                                        setSection('fees');
                                      }}
                                    >
                                      Fees
                                    </Button>
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="xs"
                                      onClick={() => handleToggleStudentApproval(stu)}
                                    >
                                      {stu.approved ? 'Pause' : 'Activate'}
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </FramePanel>
                  </Frame>
                </>
              )}

              {/* ─── NOTES & VIDEOS MANAGEMENT ────────────────────────────── */}
              {section === 'materials' && (
                <>
                  <DrivePublisher token={token} classes={data.classes} subjects={data.subjects} students={data.students} refresh={fetchBootstrap} />
                  <Frame>
                    <FrameHeader className="flex-col items-start gap-1 py-3.5">
                      <FrameTitle>Published Materials &amp; Reader Analytics</FrameTitle>
                      <FrameDescription>
                        Use Delete below a material’s title to remove it from the student library.
                      </FrameDescription>
                    </FrameHeader>
                    <FramePanel className="overflow-hidden p-0">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-muted/40 hover:bg-muted/40">
                            <TableHead className="px-5">Title</TableHead>
                            <TableHead className="px-5">Target</TableHead>
                            <TableHead className="px-5">Source</TableHead>
                            <TableHead className="px-5">Download</TableHead>
                            <TableHead className="px-5 text-right">Views</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {data.materials.map((mat) => (
                            <TableRow key={mat.id}>
                              <TableCell className="px-5">
                                <p className="font-semibold text-foreground">{mat.title}</p>
                                <p className="text-xs text-muted-foreground">
                                  {mat.subjectName} · {mat.category==='past'?'Past test':mat.fileType === 'pdf' ? 'PDF' : mat.fileType==='audio'?'Podcast':'Video'}
                                </p>
                                <div className="inline-flex items-center gap-2">
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="border-primary/45 bg-primary/10 font-semibold text-primary hover:bg-primary/20 hover:text-primary"
                                    onClick={() => setPreviewMaterial(mat)}
                                    aria-label={`Preview ${mat.title}`}
                                  >
                                    <Eye aria-hidden="true" /> Open
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="border-destructive/45 bg-destructive/10 font-semibold text-destructive-foreground hover:bg-destructive/20"
                                    onClick={async () => {
                                      if (!window.confirm(`Delete ${mat.title} from the library?${mat.driveId ? ' Its Drive file will be moved to Trash unless another material or test still needs it.' : ''}`)) return;
                                      try {
                                        await apiRequest(`/api/admin/materials/${encodeURIComponent(mat.id)}`, {
                                          method: 'DELETE',
                                          token,
                                        });
                                        notify('ok', `Removed ${mat.title}.`);
                                        await fetchBootstrap();
                                      } catch (error) {
                                        notify('err', error instanceof Error ? error.message : 'Deletion failed.');
                                      }
                                    }}
                                    aria-label={`Delete ${mat.title}`}
                                  >
                                    <Trash2 aria-hidden="true" /> Delete
                                  </Button>
                                </div>
                              </TableCell>
                              <TableCell className="px-5 text-xs text-foreground">
                                {mat.studentName ? `Only ${mat.studentName}` : mat.className}
                              </TableCell>
                              <TableCell className="px-5 text-xs capitalize text-muted-foreground">
                                {mat.driveId?'Google Drive':mat.uploadedVia}
                              </TableCell>
                              <TableCell className="px-5">
                                {mat.fileType === 'pdf' ? (
                                  <div className="flex items-center gap-2">
                                    <Switch
                                      aria-label={`Toggle download for ${mat.title}`}
                                      checked={mat.downloadEnabled}
                                      onCheckedChange={() => handleToggleDownload(mat)}
                                    />
                                    <span className="text-xs text-muted-foreground">
                                      {mat.downloadEnabled ? 'Allowed' : 'View-Only'}
                                    </span>
                                  </div>
                                ) : (
                                  <span className="text-xs text-muted-foreground">Stream</span>
                                )}
                              </TableCell>
                              <TableCell className="px-5 text-right">
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="xs"
                                  onClick={() => openMaterialAnalytics(mat)}
                                  className="font-mono tabular-nums text-info-foreground"
                                >
                                  <BarChart3 aria-hidden="true" />
                                  <span>
                                    {mat.viewCount || 0} / {mat.downloadCount || 0} dl
                                  </span>
                                </Button>
                              </TableCell>

                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </FramePanel>
                  </Frame>
                </>
              )}

              {/* ─── ONLINE ANTI-COPY TEST BUILDER & SCORES ───────────────── */}
              {section === 'tests' && (
                <>
                  {data.attempts.filter(a=>a.offlineReview).map(a=><details key={a.id} className="rounded border p-3"><summary>Offline answers for review: {a.studentName}: {a.testTitle}</summary><p>These selections arrived after the deadline and were not used for automatic grading.</p>{a.questionResults?.map((q,i)=><p key={q.questionId}>Q{i+1}: {a.lateAnswers?.[q.questionId]!==undefined ? String.fromCharCode(65+a.lateAnswers[q.questionId]) : 'Unanswered'}</p>)}</details>)}
                  <DrivePublisher paper token={token} classes={data.classes} subjects={data.subjects} students={data.students} refresh={fetchBootstrap} />
                  <Frame>
                    <FrameHeader className="flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center">
                      <div>
                        <FrameTitle>Create Anti-Copy Proctored Assessment</FrameTitle>
                        <FrameDescription>
                          Answers are stored exclusively on the server and graded automatically upon
                          submission or strike limit.
                        </FrameDescription>
                      </div>
                      <div className="flex items-center gap-3">
                        <Label className="flex items-center gap-2 cursor-pointer">
                          <Switch
                            checked={testMonitoringEnabled}
                            onCheckedChange={handleTestMonitoringToggle}
                            disabled={testMonitoringSaving}
                            aria-label="Enable real-time test monitoring"
                          />
                          <span className="text-sm font-medium text-foreground">
                            Live Test Monitoring
                          </span>
                        </Label>
                        {testMonitoringSaving && (
                          <span className="text-xs text-muted-foreground">Saving...</span>
                        )}
                      </div>
                    </FrameHeader>
                    <FramePanel className="p-6">
                      <form onSubmit={handleCreateTest} className="flex flex-col gap-5">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                          <Field className="md:col-span-2">
                            <FieldLabel htmlFor="tst-title">Test Title</FieldLabel>
                            <Input
                              id="tst-title"
                              type="text"
                              required
                              value={testTitle}
                              onChange={(e) => setTestTitle(e.target.value)}
                              placeholder="e.g. Chapter 5 Arithmetic Progressions Proctored Quiz"
                            />
                          </Field>
                          <Field>
                            <FieldLabel htmlFor="tst-class">Class</FieldLabel>
                            <CossSelect
                              id="tst-class"
                              value={testClass}
                              onValueChange={(v) => {
                                setTestClass(v);
                                setTestSubject('');
                              }}
                              items={classOptions}
                            />
                          </Field>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                          <Field>
                            <FieldLabel htmlFor="tst-sub">Subject</FieldLabel>
                            <CossSelect
                              id="tst-sub"
                              value={testSubject || testClassSubjects[0]?.id || ''}
                              onValueChange={setTestSubject}
                              items={testClassSubjects.map((s) => ({ label: s.name, value: s.id }))}
                            />
                          </Field>
                          <Field>
                            <FieldLabel htmlFor="tst-dur">Duration (mins)</FieldLabel>
                            <Input
                              id="tst-dur"
                              type="number"
                              min={1}
                              max={180}
                              value={testDuration}
                              onChange={(e) => setTestDuration(e.target.value)}
                              className="font-mono"
                            />
                          </Field>
                          <Field>
                            <FieldLabel htmlFor="tst-pass">Pass %</FieldLabel>
                            <Input
                              id="tst-pass"
                              type="number"
                              min={10}
                              max={100}
                              value={testPassPercent}
                              onChange={(e) => setTestPassPercent(e.target.value)}
                              className="font-mono"
                            />
                          </Field>
                          <Field>
                            <FieldLabel htmlFor="tst-strikes">Max Tab Strikes</FieldLabel>
                            <Input
                              id="tst-strikes"
                              type="number"
                              min={1}
                              max={10}
                              value={testMaxViolations}
                              onChange={(e) => setTestMaxViolations(e.target.value)}
                              className="font-mono"
                            />
                          </Field>
                          <Field>
                            <FieldLabel htmlFor="tst-total-marks">Total Marks</FieldLabel>
                            <Input
                              id="tst-total-marks"
                              type="number"
                              min={1}
                              value={testTotalMarks}
                              onChange={(e) => setTestTotalMarks(e.target.value)}
                              className="font-mono"
                              placeholder="Auto from questions"
                            />
                          </Field>
                          <Field>
                            <Label className="flex items-center gap-2 cursor-pointer">
                              <Switch checked={testAllowRetest} onCheckedChange={setTestAllowRetest} />
                              <span className="text-sm font-medium text-foreground">
                                Allow Retest
                              </span>
                            </Label>
                          </Field>
                        </div>

                        <Field>
                          <Label className="flex items-center gap-2 cursor-pointer">
                            <Switch checked={testStartNow} onCheckedChange={setTestStartNow} />
                            <span className="text-sm font-medium text-foreground">
                              Publish test immediately (students can start right away)
                            </span>
                          </Label>
                        </Field>

                        {!testStartNow && (
                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <Field>
                              <FieldLabel htmlFor="tst-opens-at">Test opens at (IST)</FieldLabel>
                              <Input
                                id="tst-opens-at"
                                type="datetime-local"
                                value={testOpensAt}
                                onChange={(e) => setTestOpensAt(e.target.value)}
                              />
                            </Field>
                            <Field>
                              <FieldLabel htmlFor="tst-closes-at">Test closes at (IST)</FieldLabel>
                              <Input
                                id="tst-closes-at"
                                type="datetime-local"
                                value={testClosesAt}
                                onChange={(e) => setTestClosesAt(e.target.value)}
                              />
                            </Field>
                          </div>
                        )}

                        <Field>
                          <FieldLabel htmlFor="tst-desc">Instructions</FieldLabel>
                          <Input
                            id="tst-desc"
                            type="text"
                            value={testDesc}
                            onChange={(e) => setTestDesc(e.target.value)}
                            placeholder="Instructions shown before student enters locked mode"
                          />
                        </Field>

                        <Separator />

                        {/* Questions Editor */}
                        <div className="flex flex-col gap-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="text-sm font-semibold text-foreground">
                              Questions ({testQuestions.length})
                            </h3>
                            <div className="flex items-center gap-2">
                              <input
                                ref={testImportInputRef}
                                type="file"
                                accept="application/json,.json"
                                onChange={handleImportQuestionsFile}
                                className="hidden"
                              />
                              <Button
                                type="button"
                                variant="outline"
                                size="xs"
                                onClick={() => testImportInputRef.current?.click()}
                              >
                                <Upload aria-hidden="true" />
                                <span>Import JSON</span>
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="xs"
                                onClick={() =>
                                  setTestQuestions((prev) => [
                                    ...prev,
                                    {
                                      prompt: '',
                                      options: ['', '', '', ''],
                                      correctIndex: 0,
                                      marks: 2,
                                    },
                                  ])
                                }
                              >
                                <Plus aria-hidden="true" />
                                <span>Add Question</span>
                              </Button>
                            </div>
                          </div>
                          <details className="rounded-lg border border-border bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
                            <summary className="cursor-pointer font-medium text-foreground">
                              JSON import format
                            </summary>
                            <pre className="mt-2 overflow-x-auto whitespace-pre-wrap font-mono text-[11px] leading-relaxed">{`[
  {
    "prompt": "What is 2 + 2?",
    "options": ["1", "2", "3", "4"],
    "correctIndex": 3,
    "marks": 2
  }
]`}</pre>
                            <p className="mt-2">
                              Also accepts an object with a <code>questions</code> array. The correct
                              answer can be <code>correctIndex</code> (0-based),{' '}
                              <code>answer</code> as a letter (A–D), or the exact option text.
                            </p>
                          </details>

                          {testQuestions.map((q, qIdx) => (
                            <div
                              key={qIdx}
                              className="flex flex-col gap-3 rounded-xl border bg-muted/40 p-4"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-foreground">
                                  Question {qIdx + 1}
                                </span>
                                {testQuestions.length > 1 && (
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="xs"
                                    onClick={() =>
                                      setTestQuestions((prev) =>
                                        prev.filter((_, i) => i !== qIdx)
                                      )
                                    }
                                    className="text-destructive-foreground"
                                  >
                                    Remove
                                  </Button>
                                )}
                              </div>
                              <Input
                                type="text"
                                required
                                value={q.prompt}
                                onChange={(e) =>
                                  setTestQuestions((prev) =>
                                    prev.map((item, i) =>
                                      i === qIdx ? { ...item, prompt: e.target.value } : item
                                    )
                                  )
                                }
                                placeholder="Enter question text; use $x^2$ for LaTeX."
                              />
                              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                {q.options.map((opt, optIdx) => (
                                  <div key={optIdx} className="flex items-center gap-2">
                                    <input
                                      type="radio"
                                      name={`correct-q-${qIdx}`}
                                      checked={q.correctIndex === optIdx}
                                      onChange={() =>
                                        setTestQuestions((prev) =>
                                          prev.map((item, i) =>
                                            i === qIdx ? { ...item, correctIndex: optIdx } : item
                                          )
                                        )
                                      }
                                      aria-label={`Mark option ${optIdx + 1} correct`}
                                      className="accent-primary"
                                    />
                                    <Input
                                      type="text"
                                      required={optIdx < 2}
                                      size="sm"
                                      value={opt}
                                      onChange={(e) =>
                                        setTestQuestions((prev) =>
                                          prev.map((item, i) => {
                                            if (i !== qIdx) return item;
                                            const nextOpts = [...item.options] as [
                                              string,
                                              string,
                                              string,
                                              string,
                                            ];
                                            nextOpts[optIdx] = e.target.value;
                                            return { ...item, options: nextOpts };
                                          })
                                        )
                                      }
                                      placeholder={`Option ${String.fromCharCode(65 + optIdx)}`}
                                    />
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="flex justify-end">
                          <Button type="submit" loading={testSaving}>
                            Publish Proctored Test
                          </Button>
                        </div>
                      </form>
                    </FramePanel>
                  </Frame>

                  {/* Existing Tests List */}
                  {data.tests.length > 0 && (
                    <Frame>
                      <FrameHeader className="flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center">
                        <div>
                          <FrameTitle>Published Tests</FrameTitle>
                          <FrameDescription>
                            Manage your published tests. You can delete tests created by mistake.
                          </FrameDescription>
                        </div>
                      </FrameHeader>
                      <FramePanel className="overflow-hidden p-0">
                        <Table>
                          <TableHeader>
                            <TableRow className="bg-muted/40 hover:bg-muted/40">
                              <TableHead className="px-5">Title</TableHead>
                              <TableHead className="px-5">Class</TableHead>
                              <TableHead className="px-5 text-right">Questions</TableHead>
                              <TableHead className="px-5 text-right">Marks</TableHead>
                              <TableHead className="px-5 text-right">Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {data.tests.map((t) => (
                              <TableRow key={t.id}>
                                <TableCell className="px-5">
                                  <p className="font-semibold text-foreground">{t.title}</p>
                                  <p className="text-xs text-muted-foreground">{t.description}</p>
                                </TableCell>
                                <TableCell className="px-5 text-xs text-muted-foreground">
                                  {data.classes.find((c) => c.id === t.classId)?.name || t.classId}
                                </TableCell>
                                <TableCell className="px-5 text-right font-mono text-muted-foreground">
                                  {t.questionCount || 0}
                                </TableCell>
                                <TableCell className="px-5 text-right font-mono text-muted-foreground">
                                  {t.totalMarks || 0}
                                </TableCell>
                                <TableCell className="px-5 text-right">
                                  <Button
                                    type="button"
                                    variant={t.isPublished ? 'outline' : 'outline'}
                                    size="sm"
                                    className={`border-${t.isPublished ? 'success' : 'muted'}/45 bg-${t.isPublished ? 'success' : 'muted'}/10 font-semibold text-${t.isPublished ? 'success' : 'muted'}-foreground hover:bg-${t.isPublished ? 'success' : 'muted'}/20`}
                                    onClick={() => handleToggleTest(t.id, t.title, t.isPublished)}
                                  >
                                    {t.isPublished ? 'Disable' : 'Enable'}
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="border-destructive/45 bg-destructive/10 font-semibold text-destructive-foreground hover:bg-destructive/20"
                                    onClick={() => handleDeleteTest(t.id, t.title)}
                                  >
                                    <Trash2 aria-hidden="true" /> Delete
                                  </Button>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </FramePanel>
                    </Frame>
                  )}

                  {/* Graded Scores Table */}
                  <Frame>
                    <FrameHeader className="py-3.5">
                      <FrameTitle>
                        Student Scores &amp; Proctoring Log ({data.scores.length})
                      </FrameTitle>
                    </FrameHeader>
                    <FramePanel className="overflow-hidden p-0">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-muted/40 hover:bg-muted/40">
                            <TableHead className="px-5">Student</TableHead>
                            <TableHead className="px-5">Assessment</TableHead>
                            <TableHead className="px-5 text-right">Score</TableHead>
                            <TableHead className="px-5">Remarks / Proctoring</TableHead>
                            <TableHead className="px-5 text-right">Date</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {data.scores.map((sc) => (
                            <TableRow key={sc.id}>
                              <TableCell className="px-5">
                                <p className="font-semibold text-foreground">{sc.studentName}</p>
                                <p className="text-xs text-muted-foreground">{sc.className}</p>
                              </TableCell>
                              <TableCell className="px-5 text-foreground">{sc.testName}</TableCell>
                              <TableCell className="px-5 text-right font-mono font-semibold text-foreground tabular-nums">
                                {sc.marksScored}/{sc.marksTotal} ({sc.percentage}%)
                              </TableCell>
                              <TableCell className="px-5 text-xs text-muted-foreground">
                                {sc.remarks}
                              </TableCell>
                              <TableCell className="px-5 text-right text-xs text-muted-foreground">
                                {formatShortDate(sc.gradedAt)}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </FramePanel>
                  </Frame>
                </>
              )}
            
              {/* ─── LEADERBOARD MANIPULATOR ─────────────────────────────────── */}
              {section === 'leaderboard' && (
                <LeaderboardPanel
                  token={token}
                  classes={data.classes}
                  students={data.students}
                  tests={data.tests}
                  refresh={fetchBootstrap}
                />
              )}
            
              {/* ─── FEES & UPI UTR VERIFICATION ──────────────────────────── */}
              {section === 'fees' && (
                <>
                  <Frame>
                    <FrameHeader className="py-3.5">
                      <FrameTitle>Pending UPI UTR Verification Queue</FrameTitle>
                      <FrameDescription>
                        Review student-submitted 12-digit UTR references and issue verified
                        receipts.
                      </FrameDescription>
                    </FrameHeader>
                    <FramePanel className="p-5">
                      {data.invoices.filter((i) => i.status === 'pending_verification').length ===
                      0 ? (
                        <Empty className="py-6">
                          <EmptyHeader>
                            <EmptyMedia variant="icon">
                              <CreditCard aria-hidden="true" />
                            </EmptyMedia>
                            <EmptyTitle>All clear</EmptyTitle>
                            <EmptyDescription>
                              No pending UTR submissions awaiting review right now.
                            </EmptyDescription>
                          </EmptyHeader>
                        </Empty>
                      ) : (
                        <div className="flex flex-col gap-3">
                          {data.invoices
                            .filter((i) => i.status === 'pending_verification')
                            .map((inv) => (
                              <div
                                key={inv.id}
                                className="flex flex-col justify-between gap-4 rounded-xl border bg-muted/35 p-4 sm:flex-row sm:items-center"
                              >
                                <div>
                                  <p className="text-sm font-semibold text-foreground">
                                    {inv.studentName} · {inv.invoiceCode} ·{' '}
                                    <span className="font-mono text-info-foreground tabular-nums">
                                      {formatInr(inv.amountInr)}
                                    </span>
                                  </p>
                                  <p className="mt-1 text-xs text-muted-foreground">
                                    UTR:{' '}
                                    <span className="font-mono font-semibold text-foreground">
                                      {inv.utrReference}
                                    </span>
                                    {inv.paymentNote ? ` · ${inv.paymentNote}` : ''}
                                  </p>
                                </div>
                                <div className="flex shrink-0 items-center gap-2">
                                  <Button
                                    type="button"
                                    variant="destructive-outline"
                                    size="sm"
                                    onClick={() => handleVerifyInvoice(inv, 'reject')}
                                  >
                                    Reject
                                  </Button>
                                  <Button
                                    type="button"
                                    size="sm"
                                    onClick={() => handleVerifyInvoice(inv, 'approve')}
                                  >
                                    <Check aria-hidden="true" />
                                    <span>Verify Payment</span>
                                  </Button>
                                </div>
                              </div>
                            ))}
                        </div>
                      )}
                    </FramePanel>
                  </Frame>

                  {/* Generate Custom Invoice & Institute UPI Settings */}
                  <Frame>
                    <div className="grid grid-cols-1 divide-y divide-border lg:grid-cols-12 lg:divide-x lg:divide-y-0">
                      <FramePanel className="p-6 lg:col-span-7">
                        <h3 className="text-base font-bold text-foreground">
                          Assign Personalized Fee Invoice
                        </h3>
                        <form onSubmit={handleCreateInvoice} className="mt-4 flex flex-col gap-4">
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <Field>
                              <FieldLabel htmlFor="inv-stu">Student</FieldLabel>
                              <CossSelect
                                id="inv-stu"
                                value={invStudent}
                                onValueChange={setInvStudent}
                                items={studentOptions}
                              />
                            </Field>
                            <Field>
                              <FieldLabel htmlFor="inv-amt">Amount (INR)</FieldLabel>
                              <Input
                                id="inv-amt"
                                type="number"
                                min={1}
                                required
                                value={invAmount}
                                onChange={(e) => setInvAmount(e.target.value)}
                                className="font-mono"
                              />
                            </Field>
                            <Field>
                              <FieldLabel htmlFor="inv-title">Invoice Title</FieldLabel>
                              <Input
                                id="inv-title"
                                type="text"
                                required
                                value={invTitle}
                                onChange={(e) => setInvTitle(e.target.value)}
                              />
                            </Field>
                            <Field>
                              <FieldLabel htmlFor="inv-due">Due Date</FieldLabel>
                              <Input
                                id="inv-due"
                                type="date"
                                value={invDueDate}
                                onChange={(e) => setInvDueDate(e.target.value)}
                              />
                            </Field>
                          </div>
                          <div>
                            <Button type="submit" size="sm">
                              Generate Student UPI QR Invoice
                            </Button>
                          </div>
                        </form>
                      </FramePanel>

                      <FramePanel className="p-6 lg:col-span-5">
                        <h3 className="text-base font-bold text-foreground">
                          Institute UPI Merchant
                        </h3>
                        <form onSubmit={handleSaveUpiSettings} className="mt-4 flex flex-col gap-4">
                          <Field>
                            <FieldLabel htmlFor="upi-id">UPI VPA ID</FieldLabel>
                            <Input
                              id="upi-id"
                              type="text"
                              required
                              value={upiIdInput}
                              onChange={(e) => setUpiIdInput(e.target.value)}
                              placeholder="d3v3ndraclasses@upi"
                              className="font-mono"
                            />
                          </Field>
                          <Field>
                            <FieldLabel htmlFor="upi-name">Payee Display Name</FieldLabel>
                            <Input
                              id="upi-name"
                              type="text"
                              required
                              value={upiNameInput}
                              onChange={(e) => setUpiNameInput(e.target.value)}
                            />
                          </Field>
                          <div>
                            <Button type="submit" variant="outline" size="sm">
                              Save UPI Merchant Details
                            </Button>
                          </div>
                        </form>
                      </FramePanel>
                    </div>
                  </Frame>

                  {/* Default Monthly Fee — simple, no per-class/subject complexity */}
                  <Frame>
                    <FrameHeader className="py-3.5">
                      <FrameTitle>Default Monthly Fee</FrameTitle>
                    </FrameHeader>
                    <FramePanel className="p-6">
                      <p className="text-sm text-muted-foreground mb-4">
                        Single default monthly fee used when creating new invoices. Individual invoices can still be customised.
                      </p>
                      <form onSubmit={handleSaveDefaultFee} className="max-w-sm">
                        <Field>
                          <FieldLabel htmlFor="default-monthly-fee">Default Monthly Fee (INR)</FieldLabel>
                          <Input
                            id="default-monthly-fee"
                            type="number"
                            min={0}
                            required
                            value={defaultMonthlyFee}
                            onChange={(e) => setDefaultMonthlyFee(Number(e.target.value))}
                            className="font-mono text-lg"
                          />
                        </Field>
                        <div className="mt-4 flex gap-2">
                          <Button type="submit" disabled={defaultFeeSaving}>
                            {defaultFeeSaving ? 'Saving...' : 'Save Default Fee'}
                          </Button>
                          <Button type="button" variant="ghost" onClick={handleFetchDefaultFee}>
                            Reload from Server
                          </Button>
                        </div>
                      </form>
                    </FramePanel>
                  </Frame>

                  {/* Full Invoices Ledger */}
                  <Frame>
                    <FrameHeader className="flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center">
                      <div>
                        <FrameTitle>All Student Invoices</FrameTitle>
                        <FrameDescription>
                          Change a notice&apos;s amount, due date or status, or delete it. Filter by
                          student to manage one learner&apos;s fee notices.
                        </FrameDescription>
                      </div>
                      <div className="w-full sm:w-64">
                        <CossSelect
                          value={invoiceFilterStudent}
                          onValueChange={setInvoiceFilterStudent}
                          items={[
                            { label: 'All students', value: '' },
                            ...(data?.students || []).map((s) => ({
                              label: `${s.fullName} (${s.rollNumber})`,
                              value: s.id,
                            })),
                          ]}
                          placeholder="Filter by student"
                        />
                      </div>
                    </FrameHeader>
                    <FramePanel className="overflow-hidden p-0">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-muted/40 hover:bg-muted/40">
                            <TableHead className="px-5">Student</TableHead>
                            <TableHead className="px-5">Invoice</TableHead>
                            <TableHead className="px-5 text-right">Amount</TableHead>
                            <TableHead className="px-5">Status</TableHead>
                            <TableHead className="px-5">UTR</TableHead>
                            <TableHead className="px-5 text-right">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredInvoices.length === 0 ? (
                            <TableRow>
                              <TableCell
                                colSpan={6}
                                className="px-5 py-8 text-center text-sm text-muted-foreground"
                              >
                                No fee notices yet. Generate one above.
                              </TableCell>
                            </TableRow>
                          ) : (
                            filteredInvoices.map((inv) => (
                              <TableRow key={inv.id}>
                                <TableCell className="px-5">
                                  <p className="font-semibold text-foreground">{inv.studentName}</p>
                                  <p className="text-xs text-muted-foreground">{inv.className}</p>
                                </TableCell>
                                <TableCell className="px-5">
                                  <p className="font-mono text-xs font-semibold text-foreground">
                                    {inv.invoiceCode}
                                  </p>
                                  <p className="text-xs text-muted-foreground">{inv.title}</p>
                                </TableCell>
                                <TableCell className="px-5 text-right font-mono font-semibold text-foreground tabular-nums">
                                  {formatInr(inv.amountInr)}
                                </TableCell>
                                <TableCell className="px-5">
                                  <CossSelect
                                    value={inv.status}
                                    onValueChange={(next) =>
                                      handleUpdateInvoiceStatus(inv, next as InvoiceStatus)
                                    }
                                    items={[
                                      { label: 'Due', value: 'due' },
                                      { label: 'Pending verification', value: 'pending_verification' },
                                      { label: 'Paid', value: 'paid' },
                                      { label: 'Rejected', value: 'rejected' },
                                    ]}
                                    className="w-[170px]"
                                  />
                                </TableCell>
                                <TableCell className="px-5 font-mono text-xs text-muted-foreground">
                                  {inv.utrReference || '-'}
                                </TableCell>
                                <TableCell className="px-5 text-right">
                                  <div className="flex items-center justify-end gap-1">
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="xs"
                                      onClick={() => setQrPreviewInvoice(inv)}
                                      className="text-info-foreground"
                                    >
                                      <QrCode aria-hidden="true" />
                                      <span>QR</span>
                                    </Button>
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="xs"
                                      onClick={() => openInvoiceEditor(inv)}
                                    >
                                      <span>Edit</span>
                                    </Button>
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="xs"
                                      onClick={() => handleDeleteInvoice(inv)}
                                      className="text-destructive-foreground"
                                      aria-label={`Delete ${inv.invoiceCode}`}
                                    >
                                      <Trash2 aria-hidden="true" />
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </FramePanel>
                  </Frame>
                </>
              )}

              {/* ─── LIVE NOTIFICATIONS BROADCASTER ───────────────────────── */}
              {section === 'notifications' && (
                <>
                  <Frame>
                    <FrameHeader className="py-3.5">
                      <FrameTitle>Broadcast Live Student Notification</FrameTitle>
                      <FrameDescription>
                        Appears instantly as a live notification toast on connected student phones
                        and web portals.
                      </FrameDescription>
                    </FrameHeader>
                    <FramePanel className="p-6">
                      <form onSubmit={handleBroadcastNotice} className="flex flex-col gap-4">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                          <Field>
                            <FieldLabel htmlFor="ann-title">Notification Headline</FieldLabel>
                            <Input
                              id="ann-title"
                              type="text"
                              required
                              value={annTitle}
                              onChange={(e) => setAnnTitle(e.target.value)}
                              placeholder="e.g. Tomorrow's Physics Class Moved to 6:00 PM"
                            />
                          </Field>

                          <div className="grid grid-cols-2 gap-3">
                            <Field>
                              <FieldLabel htmlFor="ann-audience">Audience</FieldLabel>
                              <CossSelect
                                id="ann-audience"
                                value={annTargetType}
                                onValueChange={(v) =>
                                  setAnnTargetType(v as 'all' | 'class' | 'student')
                                }
                                items={[
                                  { label: 'All Classes', value: 'all' },
                                  { label: 'Specific Class', value: 'class' },
                                  { label: 'Single Student', value: 'student' },
                                  { label: 'Multiple Students', value: 'students' },
                                ]}
                              />
                            </Field>

                            <Field>
                              <FieldLabel htmlFor="ann-priority">Priority</FieldLabel>
                              <CossSelect
                                id="ann-priority"
                                value={annPriority}
                                onValueChange={(v) => setAnnPriority(v as 'normal' | 'urgent')}
                                items={[
                                  { label: 'Standard Notice', value: 'normal' },
                                  { label: 'Urgent Alert', value: 'urgent' },
                                ]}
                              />
                            </Field>
                          </div>
                        </div>

                        {annTargetType === 'class' && (
                          <Field className="sm:w-80">
                            <FieldLabel htmlFor="ann-class">Select Target Class</FieldLabel>
                            <CossSelect
                              id="ann-class"
                              value={annClass}
                              onValueChange={setAnnClass}
                              items={classOptions}
                            />
                          </Field>
                        )}

                        {annTargetType === 'student' && (
                          <Field className="sm:w-80">
                            <FieldLabel htmlFor="ann-stu">Select Target Student</FieldLabel>
                            <CossSelect
                              id="ann-stu"
                              value={annStudent}
                              onValueChange={setAnnStudent}
                              items={studentOptions}
                            />
                          </Field>
                        )}

                        {annTargetType === 'students' && (
                          <Field>
                            <FieldLabel htmlFor="ann-students">Select Target Students</FieldLabel>
                            <div
                              id="ann-students"
                              role="group"
                              aria-label="Select target students"
                              className="grid max-h-56 gap-2 overflow-y-auto rounded-lg border border-border p-3 sm:grid-cols-2"
                            >
                              {data.students.map((student) => (
                                <label
                                  key={student.id}
                                  className="flex cursor-pointer items-center gap-2 text-sm text-foreground"
                                >
                                  <input
                                    type="checkbox"
                                    className="size-4"
                                    checked={annStudents.includes(student.id)}
                                    onChange={(e) =>
                                      setAnnStudents((prev) =>
                                        e.target.checked
                                          ? [...prev, student.id]
                                          : prev.filter((id) => id !== student.id)
                                      )
                                    }
                                  />
                                  {student.fullName}
                                </label>
                              ))}
                            </div>
                            {annStudents.length === 0 && (
                              <p className="mt-2 text-xs text-muted-foreground">
                                Pick at least one student.
                              </p>
                            )}
                          </Field>
                        )}

                        <Field>
                          <FieldLabel htmlFor="ann-body">Message Body</FieldLabel>
                          <Textarea
                            id="ann-body"
                            rows={3}
                            required
                            value={annBody}
                            onChange={(e) => setAnnBody(e.target.value)}
                            placeholder="Write clear instructions for your students..."
                          />
                        </Field>

                        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                          <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs font-medium text-foreground">
                            <Switch
                              checked={annPinned}
                              onCheckedChange={(checked) => setAnnPinned(checked)}
                            />
                            <span>Pin to top of student dashboard</span>
                          </label>

                          <Button type="submit" loading={annSaving}>
                            <Send aria-hidden="true" />
                            <span>Broadcast Notification</span>
                          </Button>
                        </div>
                      </form>
                    </FramePanel>
                  </Frame>

                  <Frame>
                    <FrameHeader className="py-3.5">
                      <FrameTitle>Published Notices ({data.announcements.length})</FrameTitle>
                    </FrameHeader>
                    <div className="flex flex-col divide-y divide-border">
                      {data.announcements.map((ann) => (
                        <FramePanel
                          key={ann.id}
                          className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-start"
                        >
                          <div className="flex flex-col gap-1.5">
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              {ann.pinned && (
                                <Pin aria-hidden="true" className="size-3.5 text-info" />
                              )}
                              <span>
                                {ann.audienceLabel || 'All Classes'}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{formatShortDate(ann.createdAt)}</span>
                            </div>
                            <h3 className="text-base font-semibold text-foreground">{ann.title}</h3>
                            <p className="text-sm text-muted-foreground">{ann.body}</p>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="font-semibold"
                              onClick={async () => {
                                await apiRequest(`/api/admin/announcements/${ann.id}`, {
                                  method: 'PATCH',
                                  token,
                                  body: { pinned: !ann.pinned },
                                });
                                notify('ok', ann.pinned ? 'Notice unpinned.' : 'Notice pinned to the top.');
                                fetchBootstrap();
                              }}
                            >
                              {ann.pinned ? 'Unpin' : 'Pin'}
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="border-destructive/45 bg-destructive/10 font-semibold text-destructive-foreground hover:bg-destructive/20"
                              onClick={async () => {
                                if (!window.confirm(`Delete the notice "${ann.title}"? Students stop seeing it immediately.`)) return;
                                try {
                                  await apiRequest(`/api/admin/announcements/${ann.id}`, {
                                    method: 'DELETE',
                                    token,
                                  });
                                  notify('ok', 'Announcement deleted.');
                                  await fetchBootstrap();
                                } catch (error) {
                                  notify('err', error instanceof Error ? error.message : 'Could not delete the notice.');
                                }
                              }}
                              aria-label={`Delete ${ann.title}`}
                            >
                              <Trash2 aria-hidden="true" /> Delete
                            </Button>
                          </div>
                        </FramePanel>
                      ))}
                    </div>
                  </Frame>
                </>
              )}

              {/* ─── TELEGRAM BOT, EXTERNAL SUPABASE & PLAY STORE TWA ─────── */}
              {section === 'telegram' && (
                <>
                  <Frame>
                    <div className="grid grid-cols-1 divide-y divide-border lg:grid-cols-2 lg:divide-x lg:divide-y-0">
                      <FramePanel className="flex flex-col gap-4 p-6">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <h2 className="text-lg font-bold text-foreground">
                            Telegram Bot Phone Upload Pipeline
                          </h2>
                          <Button
                            size="xs"
                            variant="outline"
                            loading={tgStatusLoading}
                            onClick={() => void fetchTelegramStatus()}
                          >
                            Refresh status
                          </Button>
                        </div>
                        <p className="text-sm leading-relaxed text-muted-foreground">
                          Send any PDF note directly from your phone to your D3V3NDRA Telegram Bot.
                          The bot downloads the real file, asks for Class, Subject, Title, and
                          Downloads permission, then publishes it live to matching student
                          dashboards. New admission enquiries and fee payment proofs are also
                          pushed to this chat.
                        </p>

                        {tgStatus && !tgStatus.configured && (
                          <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
                            Telegram is not fully configured. Set{' '}
                            <span className="font-mono">TELEGRAM_BOT_TOKEN</span> and{' '}
                            <span className="font-mono">TELEGRAM_ADMIN_CHAT_ID</span> on the server,
                            then reload this page. Optional:{' '}
                            <span className="font-mono">TELEGRAM_WEBHOOK_SECRET</span> and{' '}
                            <span className="font-mono">APP_URL</span>.
                          </div>
                        )}

                        <dl className="grid gap-2 rounded-xl border bg-muted/40 p-4 text-xs">
                          <div className="flex flex-wrap justify-between gap-2">
                            <dt className="text-muted-foreground">Bot</dt>
                            <dd className="font-medium text-foreground">
                              {tgStatusLoading && !tgStatus
                                ? 'Checking…'
                                : tgStatus?.botUsername
                                  ? `@${tgStatus.botUsername}`
                                  : tgStatus?.botConfigured
                                    ? 'Token set, bot did not answer'
                                    : 'Not configured'}
                            </dd>
                          </div>
                          <div className="flex flex-wrap justify-between gap-2">
                            <dt className="text-muted-foreground">Admin chat</dt>
                            <dd className="font-mono text-foreground">
                              {tgStatus?.adminChatId || 'Not configured'}
                            </dd>
                          </div>
                          <div className="flex flex-wrap justify-between gap-2">
                            <dt className="text-muted-foreground">Webhook</dt>
                            <dd className="max-w-[70%] break-all text-right font-mono text-foreground">
                              {tgStatus?.webhook?.url || 'Not registered'}
                            </dd>
                          </div>
                          {tgStatus?.webhook && tgStatus.webhook.pendingUpdateCount > 0 && (
                            <div className="flex flex-wrap justify-between gap-2">
                              <dt className="text-muted-foreground">Pending updates</dt>
                              <dd className="font-medium text-amber-700">
                                {tgStatus.webhook.pendingUpdateCount}
                              </dd>
                            </div>
                          )}
                          {tgStatus?.webhook?.lastErrorMessage && (
                            <div className="flex flex-wrap justify-between gap-2">
                              <dt className="text-muted-foreground">Last delivery error</dt>
                              <dd className="max-w-[70%] break-words text-right text-red-700">
                                {tgStatus.webhook.lastErrorMessage}
                                {tgStatus.webhook.lastErrorAt
                                  ? ` (${formatShortDate(tgStatus.webhook.lastErrorAt)})`
                                  : ''}
                              </dd>
                            </div>
                          )}
                          <div className="flex flex-wrap justify-between gap-2">
                            <dt className="text-muted-foreground">Webhook secret</dt>
                            <dd
                              className={
                                tgStatus?.secretConfigured
                                  ? 'font-medium text-foreground'
                                  : 'font-medium text-amber-700'
                              }
                            >
                              {tgStatus?.secretConfigured ? 'Configured' : 'Not set'}
                            </dd>
                          </div>
                        </dl>

                        {tgStatus?.botConfigured && !tgStatus.secretConfigured && (
                          <p className="text-xs leading-relaxed text-amber-700">
                            Set <span className="font-mono">TELEGRAM_WEBHOOK_SECRET</span> and
                            re-register the webhook. Without it, anyone who learns the webhook URL
                            could post fake updates.
                          </p>
                        )}

                        {tgStatus && !tgStatus.webhook?.url && tgStatus.suggestedUrl && (
                          <p className="text-xs leading-relaxed text-muted-foreground">
                            Registering will point Telegram at{' '}
                            <span className="break-all font-mono text-foreground">
                              {tgStatus.suggestedUrl}
                            </span>
                            .
                          </p>
                        )}
                        {tgStatus && !tgStatus.suggestedUrl && tgStatus.suggestedUrlReason && (
                          <p className="text-xs leading-relaxed text-amber-700">
                            {tgStatus.suggestedUrlReason}
                          </p>
                        )}

                        <div className="flex flex-wrap gap-2">
                          <Button
                            size="sm"
                            loading={tgBusy === 'register'}
                            disabled={!tgStatus?.botConfigured || Boolean(tgBusy)}
                            onClick={() => void runTelegramAction('register')}
                          >
                            <Send aria-hidden="true" />
                            {tgStatus?.webhook?.url ? 'Re-register webhook' : 'Register webhook'}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            loading={tgBusy === 'remove'}
                            disabled={!tgStatus?.webhook?.url || Boolean(tgBusy)}
                            onClick={() => void runTelegramAction('remove')}
                          >
                            Remove webhook
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            loading={tgBusy === 'test'}
                            disabled={!tgStatus?.configured || Boolean(tgBusy)}
                            onClick={() => void runTelegramAction('test')}
                          >
                            <Send aria-hidden="true" />
                            Send test message
                          </Button>
                        </div>

                        <div className="flex flex-col gap-1.5 rounded-xl border bg-muted/40 p-4 font-mono text-xs text-foreground">
                          <p className="text-muted-foreground">Webhook Endpoint</p>
                          <p className="break-all">POST /api/telegram/webhook</p>
                          <p className="pt-2 text-muted-foreground">Teacher Reply Format</p>
                          <p>Class: Class 10</p>
                          <p>Subject: Mathematics</p>
                          <p>Title: Chapter 4 Notes</p>
                          <p>Downloads: yes</p>
                          <p className="pt-2 text-muted-foreground">Bot Commands</p>
                          <p>/status — is the bot ready for an upload?</p>
                          <p>/help — the reply format above</p>
                        </div>
                      </FramePanel>

                      <FramePanel className="flex flex-col gap-4 p-6">
                        <h2 className="text-lg font-bold text-foreground">
                          Google Play Protect TWA &amp; Supabase Deploy
                        </h2>
                        <p className="text-sm leading-relaxed text-muted-foreground">
                          To publish your Android app on Google Play without Play Protect sideload
                          warnings, deploy this portal to Vercel HTTPS, add your Supabase
                          environment secrets, and build the signed Android App Bundle using the
                          bundled Trusted Web Activity configuration.
                        </p>
                        <ol className="list-decimal space-y-2 ps-5 text-xs leading-relaxed text-foreground">
                          <li>
                            Run <span className="font-mono">supabase/schema.sql</span> in your
                            Supabase SQL Editor and set{' '}
                            <span className="font-mono">SUPABASE_URL</span>,{' '}
                            <span className="font-mono">SUPABASE_ANON_KEY</span>, and{' '}
                            <span className="font-mono">SUPABASE_SERVICE_ROLE_KEY</span> on Vercel.
                          </li>
                          <li>
                            Update <span className="font-mono">twa/twa-manifest.json</span> with
                            your Vercel domain and run{' '}
                            <span className="font-mono">npx @bubblewrap/cli build</span>.
                          </li>
                          <li>
                            Paste your Play App Signing SHA-256 fingerprint into{' '}
                            <span className="font-mono">public/.well-known/assetlinks.json</span> so
                            the Android app opens full-screen without an address bar and passes Play
                            Protect automatically.
                          </li>
                        </ol>
                      </FramePanel>
                    </div>
                  </Frame>

                  <Frame>
                    <FrameHeader className="py-3.5">
                      <FrameTitle>Recent Telegram Upload Events</FrameTitle>
                    </FrameHeader>
                    <FramePanel className="divide-y p-0">
                      {data.telegramLogs.length === 0 && (
                        <p className="px-5 py-6 text-sm text-muted-foreground">
                          No Telegram activity yet. Send a PDF to the bot, or use the test button
                          above.
                        </p>
                      )}
                      {data.telegramLogs.map((log) => (
                        <div
                          key={log.id}
                          className="flex flex-col justify-between gap-2 px-5 py-4 sm:flex-row sm:items-center"
                        >
                          <div>
                            <p className="text-sm font-semibold text-foreground">
                              {log.action} ·{' '}
                              <span className="font-mono text-xs">{log.fileName}</span>
                            </p>
                            <p className="mt-0.5 text-xs text-muted-foreground">{log.summary}</p>
                          </div>
                          <div className="flex items-center gap-2 sm:flex-col sm:items-end">
                            <span
                              className={
                                log.status === 'published' || log.status === 'sent'
                                  ? 'text-xs font-medium text-emerald-700'
                                  : log.status === 'failed' || log.status === 'rejected'
                                    ? 'text-xs font-medium text-red-700'
                                    : 'text-xs font-medium text-amber-700'
                              }
                            >
                              {log.status}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {formatShortDate(log.createdAt)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </FramePanel>
                  </Frame>
                </>
              )}

              {section === 'enquiries' && (
                <>
                  <Frame>
                    <FrameHeader className="py-3.5">
                      <FrameTitle>Admission Enquiries</FrameTitle>
                    </FrameHeader>
                    <FramePanel className="p-4">
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        Enquiries submitted through the public landing page are recorded here.
                        Contact the parent or guardian on the number provided to confirm programme
                        availability, scheduling, and next steps.
                      </p>
                    </FramePanel>
                  </Frame>

                  {data.enquiries.length === 0 ? (
                    <Frame>
                      <FramePanel className="p-8 text-center text-sm text-muted-foreground">
                        No admission enquiries yet. New submissions will appear here
                        automatically.
                      </FramePanel>
                    </Frame>
                  ) : (
                    <div className="grid gap-3">
                      {data.enquiries.map((enquiry) => (
                        <Frame key={enquiry.id}>
                          <FramePanel className="flex flex-col gap-3 p-4">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div>
                                <p className="text-sm font-bold text-foreground">
                                  {enquiry.studentName}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {enquiry.studentClass} · {enquiry.subject}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <AntTag
                                  color={
                                    enquiry.status === 'new'
                                      ? 'blue'
                                      : enquiry.status === 'contacted'
                                        ? 'gold'
                                        : 'default'
                                  }
                                  className="m-0"
                                >
                                  {enquiry.status === 'new'
                                    ? 'New'
                                    : enquiry.status === 'contacted'
                                      ? 'Contacted'
                                      : 'Closed'}
                                </AntTag>
                                <span className="text-xs text-muted-foreground">
                                  {formatShortDate(enquiry.createdAt)}
                                  <select aria-label="Follow-up status" value={enquiry.status} onChange={async e=>{try{await apiRequest(`/api/admin/enquiries/${enquiry.id}`,{token,method:'PATCH',body:{status:e.target.value}});await fetchBootstrap();}catch{notify('err','Could not update follow-up.');}}}>{['new','contacted','closed'].map(v=><option key={v}>{v}</option>)}</select>
                                </span>
                              </div>
                            </div>

                            <div className="grid gap-x-6 gap-y-1.5 text-xs sm:grid-cols-2 lg:grid-cols-3">
                              <p className="text-muted-foreground">
                                Parent/Guardian:{' '}
                                <span className="font-medium text-foreground">
                                  {enquiry.guardianName || 'Not provided'}
                                </span>
                              </p>
                              <p className="text-muted-foreground">
                                Contact:{' '}
                                <a
                                  href={`tel:${enquiry.contactNumber.replace(/[^+\d]/g, '')}`}
                                  className="font-medium text-info-foreground hover:underline"
                                >
                                  {enquiry.contactNumber}
                                </a>
                              </p>
                              <p className="text-muted-foreground">
                                Tuition type:{' '}
                                <span className="font-medium text-foreground">
                                  {enquiry.tuitionType
                                    ? TUITION_TYPE_LABELS[enquiry.tuitionType] ?? enquiry.tuitionType
                                    : 'Not specified'}
                                </span>
                              </p>
                              <p className="text-muted-foreground">
                                Academic goal:{' '}
                                <span className="font-medium text-foreground">
                                  {enquiry.academicGoal}
                                </span>
                              </p>
                              <p className="font-mono text-[11px] text-muted-foreground">
                                Ref: {enquiry.id}
                              </p>
                            </div>

                            {enquiry.message && (
                              <p className="rounded-lg bg-muted/50 px-3 py-2 text-xs leading-relaxed text-foreground/80">
                                {enquiry.message}
                              </p>
                            )}
                          </FramePanel>
                        </Frame>
                      ))}
                    </div>
                  )}
                </>
              )}
            </motion.div>
          )}
        </main>
      </div>

      {/* Document Preview Dialog */}
      <DocumentViewerModal
        material={previewMaterial}
        token={token}
        role="admin"
        onClose={() => setPreviewMaterial(null)}
      />

      {/* Per-Document Reader Analytics Dialog */}
      <Dialog
        open={Boolean(analyticsModal)}
        onOpenChange={(open) => {
          if (!open) setAnalyticsModal(null);
        }}
      >
        <DialogPopup className="max-w-lg">
          {analyticsModal && (
            <>
              <DialogHeader>
                <DialogTitle>Reader &amp; Download Log</DialogTitle>
                <DialogDescription>{analyticsModal.material.title}</DialogDescription>
              </DialogHeader>
              <DialogPanel>
                {analyticsModal.views.length === 0 ? (
                  <p className="py-6 text-center text-sm text-muted-foreground">
                    No student has opened this resource yet.
                  </p>
                ) : (
                  <div className="divide-y">
                    {analyticsModal.views.map((v) => (
                      <div key={v.id} className="flex items-center justify-between py-3 text-xs">
                        <div>
                          <p className="font-semibold text-foreground">{v.studentName}</p>
                          <p className="text-muted-foreground">{v.studentEmail}</p>
                        </div>
                        <div className="text-right">
                          <p
                            className={
                              v.downloaded
                                ? 'font-semibold text-info-foreground'
                                : 'text-muted-foreground'
                            }
                          >
                            {v.downloaded ? 'Downloaded PDF' : 'Viewed In-App'}
                          </p>
                          <p className="text-muted-foreground">{formatShortDate(v.viewedAt)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </DialogPanel>
              <DialogFooter>
                <DialogClose render={<Button type="button" variant="ghost" />}>Close</DialogClose>
              </DialogFooter>
            </>
          )}
        </DialogPopup>
      </Dialog>

      {/* Invoice QR Preview Dialog */}
      <Dialog
        open={Boolean(qrPreviewInvoice)}
        onOpenChange={(open) => {
          if (!open) setQrPreviewInvoice(null);
        }}
      >
        <DialogPopup className="max-w-sm">
          {qrPreviewInvoice && (
            <>
              <DialogHeader>
                <DialogTitle>{qrPreviewInvoice.studentName}</DialogTitle>
                <DialogDescription className="font-mono">
                  {qrPreviewInvoice.invoiceCode} · {qrPreviewInvoice.title}
                </DialogDescription>
              </DialogHeader>
              <DialogPanel className="flex flex-col items-center gap-3 text-center">
                <p className="font-mono text-2xl font-bold text-foreground tabular-nums">
                  {formatInr(qrPreviewInvoice.amountInr)}
                </p>
                {qrPreviewInvoice.qrDataUrl && (
                  <div className="rounded-xl border bg-background p-2.5 shadow-xs/5">
                    <img
                      src={qrPreviewInvoice.qrDataUrl}
                      alt={`QR code for ${qrPreviewInvoice.invoiceCode}`}
                      className="size-52 object-contain"
                    />
                  </div>
                )}
                <p className="font-mono text-xs text-muted-foreground">{qrPreviewInvoice.upiId}</p>
              </DialogPanel>
              <DialogFooter>
                <DialogClose render={<Button type="button" variant="ghost" />}>Close</DialogClose>
              </DialogFooter>
            </>
          )}
        </DialogPopup>
      </Dialog>

      {/* Edit Individual Fee Notice Dialog */}
      <Dialog
        open={Boolean(invoiceEditor)}
        onOpenChange={(open) => {
          if (!open) setInvoiceEditor(null);
        }}
      >
        <DialogPopup className="max-w-md">
          {invoiceEditor && (
            <form onSubmit={handleSaveInvoiceEdit}>
              <DialogHeader>
                <DialogTitle>Edit Fee Notice</DialogTitle>
                <DialogDescription>
                  {invoiceEditor.studentName} · {invoiceEditor.invoiceCode}
                </DialogDescription>
              </DialogHeader>
              <DialogPanel className="flex flex-col gap-4">
                <Field>
                  <FieldLabel htmlFor="inv-edit-title">Title</FieldLabel>
                  <Input
                    id="inv-edit-title"
                    type="text"
                    required
                    value={invEditTitle}
                    onChange={(e) => setInvEditTitle(e.target.value)}
                  />
                </Field>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="inv-edit-amount">Amount (INR)</FieldLabel>
                    <Input
                      id="inv-edit-amount"
                      type="number"
                      min={1}
                      required
                      value={invEditAmount}
                      onChange={(e) => setInvEditAmount(e.target.value)}
                      className="font-mono"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="inv-edit-due">Due Date</FieldLabel>
                    <Input
                      id="inv-edit-due"
                      type="date"
                      value={invEditDue}
                      onChange={(e) => setInvEditDue(e.target.value)}
                    />
                  </Field>
                </div>
                <Field>
                  <FieldLabel htmlFor="inv-edit-status">Status</FieldLabel>
                  <CossSelect
                    id="inv-edit-status"
                    value={invEditStatus}
                    onValueChange={(next) => setInvEditStatus(next as InvoiceStatus)}
                    items={[
                      { label: 'Due', value: 'due' },
                      { label: 'Pending verification', value: 'pending_verification' },
                      { label: 'Paid', value: 'paid' },
                      { label: 'Rejected', value: 'rejected' },
                    ]}
                  />
                </Field>
              </DialogPanel>
              <DialogFooter className="flex-col-reverse gap-2 sm:flex-row sm:justify-between">
                <Button
                  type="button"
                  variant="destructive-outline"
                  onClick={() => handleDeleteInvoice(invoiceEditor)}
                >
                  <Trash2 aria-hidden="true" />
                  <span>Delete notice</span>
                </Button>
                <div className="flex justify-end gap-2">
                  <DialogClose render={<Button type="button" variant="ghost" />}>
                    Cancel
                  </DialogClose>
                  <Button type="submit" loading={invEditSaving}>
                    Save changes
                  </Button>
                </div>
              </DialogFooter>
            </form>
          )}
        </DialogPopup>
      </Dialog>
    </div>
  );
};
