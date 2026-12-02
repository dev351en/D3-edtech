import { HomeworkPanel } from './HomeworkPanel';
import type { Homework } from '../types';
import React, { useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  App as AntdApp,
  Avatar,
  Badge,
  Breadcrumb,
  Button,
  Card,
  Col,
  Descriptions,
  Empty,
  Form,
  Input,
  Layout,
  Menu,
  Progress,
  Row,
  Segmented,
  Skeleton,
  Space,
  Statistic,
  Table,
  Tabs,
  Tag,
  Typography,
  Upload,
} from 'antd';
import type { MenuProps } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  ArrowRightOutlined,
  BellOutlined,
  BookOutlined,
  CheckCircleOutlined,
  CheckOutlined,
  CopyOutlined,
  CreditCardOutlined,
  DashboardOutlined,
  FilePdfOutlined,
  FileTextOutlined,
  LockOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  NotificationOutlined,
  PlayCircleOutlined,
  PlaySquareOutlined,
  PushpinOutlined,
  SafetyCertificateOutlined,
  SearchOutlined,
  StarOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { apiRequest, subscribePortalEvents } from '../lib/api';
import { formatInr, formatShortDate, validateUtrReference } from '../lib/portalLogic';
import { computeLearningProgress } from '../lib/studentGamification';
import type {
  AnnouncementItem,
  FeeInvoice,
  MaterialItem,
  OnlineTestSummary,
  ScoreRecord,
  StudentTestAnalytics,
  SubjectItem,
  UserProfile,
} from '../types';
import { AntiCopyTestRunner, type ActiveExamPayload } from './AntiCopyTestRunner';
import { DocumentViewerModal } from './DocumentViewerModal';
import { PWAInstallButton } from './PWAInstallButton';
import { StudentLeaderboardPanel } from './StudentLeaderboardPanel';
import { TestAnalyticsDashboard } from './TestAnalyticsDashboard';
import { ThemeToggle } from './ui/theme-toggle';

const { Header, Sider, Content } = Layout;
const { Title, Text, Paragraph } = Typography;

interface StudentBootstrapData {
  paymentAccount?: { upiId: string; qr: string };
  profile: UserProfile;
  subjects: SubjectItem[];
  materials: MaterialItem[];
  homework?: Homework[];
  announcements: AnnouncementItem[];
  invoices: FeeInvoice[];
  tests: OnlineTestSummary[];
  scores: ScoreRecord[];
  analytics: StudentTestAnalytics;
}

type StudentTab = 'homework' | 'home' | 'library' | 'tests' | 'fees' | 'notices' | 'profile' | 'leaderboard';
type TestsSubTab = 'tests' | 'analytics';

interface StudentPortalProps {
  token: string;
  initialUser: UserProfile;
  onLogout: () => void;
}

const TAB_LABELS: Record<StudentTab, string> = {
  homework: 'Homework',
  home: 'Overview',
  library: 'Course Library',
  tests: 'Assessments & Analytics',
  fees: 'Tuition & UPI Fees',
  notices: 'Announcements',
  profile: 'Learner Profile',
  leaderboard: 'My Leaderboard',
};

export const StudentPortal: React.FC<StudentPortalProps> = ({
  token,
  initialUser,
  onLogout,
}) => {
  const { notification, message } = AntdApp.useApp();

  const [tab, setTab] = useState<StudentTab>(()=>{const section=new URLSearchParams(location.search).get('section');return ['fees','homework','tests','notices'].includes(section || '') ? section as StudentTab : 'home';});
  const [testsSubTab, setTestsSubTab] = useState<TestsSubTab>('tests');
  const [siderCollapsed, setSiderCollapsed] = useState(false);
  const [data, setData] = useState<StudentBootstrapData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Library filters & viewer
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<'notes' | 'past' | 'media'>('notes');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeMaterial, setActiveMaterial] = useState<MaterialItem | null>(null);

  // Anti-copy exam state
  const [activeExam, setActiveExam] = useState<ActiveExamPayload | null>(null);
  const [examError, setExamError] = useState<string | null>(null);

  // Fee UTR form state
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(()=>new URLSearchParams(location.search).get('section')==='fees'?new URLSearchParams(location.search).get('item'):null);
  const [utrInput, setUtrInput] = useState('');
  const [paymentNote, setPaymentNote] = useState('');
  const [utrSubmitting, setUtrSubmitting] = useState(false);
  const [utrFeedback, setUtrFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [copiedUpi, setCopiedUpi] = useState(false);

  // Profile form state
  const [phoneInput, setPhoneInput] = useState(initialUser.phone || '');
  const [guardianNameInput, setGuardianNameInput] = useState(initialUser.guardianName || '');
  const [guardianPhoneInput, setGuardianPhoneInput] = useState(initialUser.guardianPhone || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  // Browser push permission
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>(
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  );

  const fetchBootstrap = useCallback(async () => {
    try {
      const res = await apiRequest<StudentBootstrapData>('/api/student/bootstrap', { token });
      setData(res);
      setPhoneInput(res.profile.phone || '');
      setGuardianNameInput(res.profile.guardianName || '');
      setGuardianPhoneInput(res.profile.guardianPhone || '');
      const firstPayable =
        res.invoices.find((i) => i.status === 'due' || i.status === 'rejected') ||
        res.invoices[0] ||
        null;
      setSelectedInvoiceId((prev) => prev || firstPayable?.id || null);
      setLoadError(null);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load portal data.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchBootstrap();
  }, [fetchBootstrap]);

  // Refresh at the next opening/closing boundary, including after a sleeping tab resumes.
  useEffect(()=>{
    const boundaries=(data?.tests || []).flatMap(t=>[t.opensAt,t.closesAt]).map(v=>Date.parse(v || '')).filter(t=>t>Date.now());
    const next=Math.min(...boundaries);
    const timer=Number.isFinite(next)?window.setTimeout(fetchBootstrap,Math.min(next-Date.now()+100,2147483647)):undefined;
    window.addEventListener('focus',fetchBootstrap);
    return ()=>{clearTimeout(timer);window.removeEventListener('focus',fetchBootstrap);};
  },[data,fetchBootstrap]);

  // Real-time SSE notifications from teacher admin
  useEffect(() => {
    const unsubscribe = subscribePortalEvents(token, (eventType, payload) => {
      if (eventType === 'announcement') {
        const ann = (payload || {}) as { title?: string; body?: string; priority?: string };
        const title = ann.title || 'New Teacher Announcement';
        const body = ann.body || 'Tap Announcements to read the latest update.';

        notification.open({
          title,
          description: body,
          placement: 'topRight',
          type: ann.priority === 'urgent' ? 'warning' : 'info',
        });

        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
          try {
            new Notification(`D3V3NDRA: ${title}`, { body, icon: '/images/logo-light.png' });
          } catch {
            // Browser tab background restriction
          }
        }
        fetchBootstrap();
      } else if (eventType === 'invoice') {
        const update = (payload || {}) as { invoiceCode?: string; status?: string };
        const statusLabel =
          update.status === 'paid'
            ? 'verified and marked Paid'
            : update.status === 'rejected'
              ? 'requires UTR re-submission'
              : 'updated';
        notification.info({
          title: `Fee Receipt ${update.invoiceCode || ''}`.trim(),
          description: `Your payment has been ${statusLabel}.`,
          placement: 'topRight',
        });
        fetchBootstrap();
      } else if (eventType === 'material_deleted') {
        const { id } = (payload || {}) as { id?: string };
        setActiveMaterial((material) => material?.id === id ? null : material);
        fetchBootstrap();
      } else if (eventType === 'homework' || eventType === 'material' || eventType === 'test_published') {
        fetchBootstrap();
      }
    });
    return unsubscribe;
  }, [token, fetchBootstrap, notification]);

  const profile = data?.profile || initialUser;

  const deferredSearchQuery = useDeferredValue(searchQuery);

  const filteredMaterials = useMemo(() => {
    if (!data) return [];
    const q = deferredSearchQuery.trim().toLowerCase();
    return data.materials.filter((m) => {
      if (subjectFilter !== 'all' && m.subjectId !== subjectFilter) return false;
      if ((m.category || (m.fileType==='pdf'?'notes':'media')) !== typeFilter) return false;
      if (q) {
        const hay = `${m.title} ${m.description} ${m.subjectName || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [data, subjectFilter, typeFilter, deferredSearchQuery]);

  const activeInvoice = useMemo(() => {
    if (!data || data.invoices.length === 0) return null;
    return data.invoices.find((i) => i.id === selectedInvoiceId) || data.invoices[0];
  }, [data, selectedInvoiceId]);

  const totalDueInr = useMemo(() => {
    if (!data) return 0;
    return data.invoices
      .filter((i) => i.status === 'due' || i.status === 'rejected')
      .reduce((acc, i) => acc + i.amountInr, 0);
  }, [data]);

  const pendingVerificationInr = useMemo(() => {
    if (!data) return 0;
    return data.invoices
      .filter((i) => i.status === 'pending_verification')
      .reduce((acc, i) => acc + i.amountInr, 0);
  }, [data]);

  const learningProgress = useMemo(
    () =>
      computeLearningProgress({
        className: profile.className,
        subjects: data?.subjects || [],
        materials: data?.materials || [],
        tests: data?.tests || [],
        scores: data?.scores || [],
        invoices: data?.invoices || [],
      }),
    [data, profile.className]
  );

  const unreadNoticesCount = useMemo(
    () => (data ? data.announcements.filter((a) => !a.read).length : 0),
    [data]
  );

  const initials = useMemo(
    () =>
      profile.fullName
        .split(' ')
        .map((p) => p[0])
        .filter(Boolean)
        .slice(0, 2)
        .join('')
        .toUpperCase(),
    [profile.fullName]
  );

  const handleStartTest = async (testId: string) => {
    setExamError(null);
    try {
      const payload = await apiRequest<ActiveExamPayload>(
        `/api/student/tests/${testId}/start`,
        { token }
      );
      setActiveExam(payload);
    } catch (err) {
      setExamError(err instanceof Error ? err.message : 'Unable to start assessment.');
    }
  };

  const handleSubmitUtr = async () => {
    if (!activeInvoice) return;
    setUtrFeedback(null);

    const check = validateUtrReference(utrInput);
    if (!check.valid) {
      setUtrFeedback({ type: 'err', text: check.error || 'Enter a valid UPI UTR number.' });
      return;
    }

    setUtrSubmitting(true);
    try {
      await apiRequest(`/api/student/invoices/${activeInvoice.id}/submit-utr`, {
        method: 'POST',
        token,
        body: { utrReference: check.normalized, paymentNote: paymentNote.trim() },
      });
      setUtrInput('');
      setPaymentNote('');
      setUtrFeedback({
        type: 'ok',
        text: 'UTR submitted. Your administrator will verify and issue the receipt.',
      });
      message.success('UTR reference submitted for verification.');
      await fetchBootstrap();
    } catch (err) {
      setUtrFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Could not submit UTR.',
      });
    } finally {
      setUtrSubmitting(false);
    }
  };

  const handleSaveProfile = async () => {
    setProfileFeedback(null);
    setProfileSaving(true);
    try {
      await apiRequest('/api/student/profile', {
        method: 'PATCH',
        token,
        body: {
          phone: phoneInput.trim(),
          guardianName: guardianNameInput.trim(),
          guardianPhone: guardianPhoneInput.trim(),
          currentPassword: currentPassword || undefined,
          newPassword: newPassword || undefined,
        },
      });
      setCurrentPassword('');
      setNewPassword('');
      setProfileFeedback({ type: 'ok', text: 'Profile details updated successfully.' });
      message.success('Profile updated.');
      await fetchBootstrap();
    } catch (err) {
      setProfileFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to save profile.',
      });
    } finally {
      setProfileSaving(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setProfileSaving(true);
    try {
      const res = await apiRequest('/api/student/profile', {
        method: 'PATCH',
        token,
        body: { removeAvatar: true },
      });
      setProfileFeedback({ type: 'ok', text: 'Photo removed.' });
      await fetchBootstrap();
    } catch (err) {
      setProfileFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to remove photo.',
      });
    } finally {
      setProfileSaving(false);
    }
  };

  const copyUpi = async (upiId: string) => {
    try {
      await navigator.clipboard.writeText(upiId);
      setCopiedUpi(true);
      message.success('UPI ID copied to clipboard.');
      setTimeout(() => setCopiedUpi(false), 1800);
    } catch {
      // Clipboard blocked in non-HTTPS contexts
    }
  };

  const requestPushAlerts = async () => {
    if (typeof Notification === 'undefined') return;
    const perm = await Notification.requestPermission();
    setNotifPermission(perm);
    if (perm === 'granted') {
      try {
        const {key}=await apiRequest<{key?:string}>('/api/student/push',{token});
        if (!key || !('serviceWorker' in navigator) || !('PushManager' in window)) throw Error('Background alerts are not configured on this device. Your inbox still works.');
        const registration=await navigator.serviceWorker.ready;
        const applicationServerKey=Uint8Array.from(atob(key.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
        const sub=await registration.pushManager.getSubscription() || await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey});
        await apiRequest('/api/student/push',{method:'POST',token,body:sub.toJSON()});message.success('Phone alerts enabled.');
      } catch(e){message.error((e as Error).message);}
    }
  };

  const [focusItem,setFocusItem]=useState<string|null>(()=>new URLSearchParams(location.search).get('item'));
  useEffect(()=>{
    if(!focusItem || !data || tab==='fees')return;
    const element=document.getElementById(focusItem);
    if(element){element.scrollIntoView({block:'center'});setFocusItem(null);}
  },[focusItem,tab,data]);
  function openNotice(ann:AnnouncementItem) {
    // A teacher broadcast lands in the inbox without a deeper screen, so only
    // the same-screen destination items need a tab change here.
    if(!ann.destination)return;
    if(ann.destination==='fees')setSelectedInvoiceId(ann.itemId || null);
    if(ann.destination==='tests')setTestsSubTab('tests');
    setFocusItem(ann.itemId || null);
    if(ann.destination!=='announcements')setTab(ann.destination);
    if(!ann.read)void apiRequest(`/api/student/announcements/${ann.id}/read`,{method:'POST',token}).then(fetchBootstrap).catch(()=>{});
  }
  const markAllNoticesRead = async () => {
    if (!data) return;
    const unread = data.announcements.filter((a) => !a.read);
    await Promise.all(
      unread.map((a) =>
        apiRequest(`/api/student/announcements/${a.id}/read`, { method: 'POST', token }).catch(
          () => {}
        )
      )
    );
    fetchBootstrap();
  };

  const invoiceStatusTag = (status: FeeInvoice['status']) => {
    switch (status) {
      case 'paid':
        return { label: 'Paid & Verified', color: 'success' };
      case 'pending_verification':
        return { label: 'Verifying UTR', color: 'warning' };
      case 'rejected':
        return { label: 'UTR Rejected', color: 'error' };
      default:
        return { label: 'Payment Due', color: 'processing' };
    }
  };

  const menuItems: MenuProps['items'] = [
    { key: 'home', icon: <DashboardOutlined />, label: 'Overview' },
    { key: 'homework', icon: <BookOutlined />, label: 'Homework' },
    { key: 'library', icon: <BookOutlined />, label: 'Course Library' },
    { key: 'tests', icon: <SafetyCertificateOutlined />, label: 'Assessments' },
    { key: 'fees', icon: <CreditCardOutlined />, label: 'Tuition & Fees' },
    { key: 'leaderboard', icon: <StarOutlined />, label: 'My Leaderboard' },
    {
      key: 'notices',
      icon: <NotificationOutlined />,
      label: (
        <span className="flex items-center justify-between gap-2">
          <span>Announcements</span>
          {unreadNoticesCount > 0 && <Badge count={unreadNoticesCount} size="small" />}
        </span>
      ),
    },
    { key: 'profile', icon: <UserOutlined />, label: 'Learner Profile' },
  ];

  const mobileNavItems: { id: StudentTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Overview', icon: <DashboardOutlined /> },
    { id: 'homework', icon: <BookOutlined />, label: 'Homework' },
    { id: 'library', label: 'Library', icon: <BookOutlined /> },
    { id: 'tests', label: 'Tests', icon: <SafetyCertificateOutlined /> },
    { id: 'fees', label: 'Fees', icon: <CreditCardOutlined /> },
    { id: 'leaderboard', label: 'Leaderboard', icon: <StarOutlined /> },
  ];

  const scoreColumns: ColumnsType<ScoreRecord> = [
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
      render: (_, sc) => (
        <span className="font-mono font-semibold tabular-nums">
          {sc.marksScored} / {sc.marksTotal}
        </span>
      ),
    },
    {
      title: 'Result',
      dataIndex: 'percentage',
      key: 'percentage',
      align: 'right',
      render: (pct: number) => (
        <Tag
          color={pct >= 60 ? 'success' : pct >= 40 ? 'warning' : 'error'}
          className="m-0 font-mono font-semibold tabular-nums"
        >
          {pct}%
        </Tag>
      ),
    },
    {
      title: 'Remarks',
      dataIndex: 'remarks',
      key: 'remarks',
      render: (r: string) => <Text type="secondary" className="text-xs">{r}</Text>,
    },
    {
      title: 'Date',
      dataIndex: 'gradedAt',
      key: 'gradedAt',
      align: 'right',
      render: (d: string) => <Text type="secondary" className="text-xs">{formatShortDate(d)}</Text>,
    },
  ];

  const invoiceColumns: ColumnsType<FeeInvoice> = [
    {
      title: 'Invoice',
      dataIndex: 'invoiceCode',
      key: 'invoiceCode',
      render: (code: string) => <Text code className="text-xs font-semibold">{code}</Text>,
    },
    {
      title: 'Description',
      dataIndex: 'title',
      key: 'title',
      render: (t: string) => <Text strong>{t}</Text>,
    },
    {
      title: 'Amount',
      dataIndex: 'amountInr',
      key: 'amountInr',
      align: 'right',
      render: (amt: number) => (
        <span className="font-mono font-semibold tabular-nums">{formatInr(amt)}</span>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (st: FeeInvoice['status']) => {
        const tag = invoiceStatusTag(st);
        return <Tag color={tag.color}>{tag.label}</Tag>;
      },
    },
    {
      title: 'UTR Reference',
      dataIndex: 'utrReference',
      key: 'utrReference',
      render: (utr?: string) => (
        <Text type="secondary" className="font-mono text-xs">
          {utr || '-'}
        </Text>
      ),
    },
    {
      title: 'Action',
      key: 'action',
      align: 'right',
      render: (_, inv) => {
        const isSelected = activeInvoice?.id === inv.id;
        return (
          <Button
            size="small"
            type={isSelected ? 'primary' : 'default'}
            ghost={isSelected}
            onClick={() => {
              setSelectedInvoiceId(inv.id);
              setUtrFeedback(null);
            }}
          >
            {isSelected ? 'Viewing' : 'Select QR'}
          </Button>
        );
      },
    },
  ];

  return (
    <Layout className="min-h-screen bg-background">
      <a href="#student-main-content" className="skip-link">
        Skip to content
      </a>

      {/* Desktop Ant Design Enterprise Sider */}
      <Sider
        theme="light"
        width={240}
        collapsedWidth={72}
        collapsible
        collapsed={siderCollapsed}
        trigger={null}
        className="!hidden border-e border-border md:!block"
      >
        <div className="sticky top-0 flex h-screen flex-col">
          <div className="flex h-16 items-center gap-2.5 border-b border-border px-4">
            <img
              src="/assets/aistudio/image_b4e16012.png"
              alt="D3V3NDRA Edtech Solutions"
              referrerPolicy="no-referrer"
              className="size-8 shrink-0 rounded-md border border-border bg-card object-contain p-0.5"
            />
            {!siderCollapsed && (
              <div className="min-w-0 leading-tight">
                <Text strong className="block truncate text-sm text-foreground">
                  D3V3NDRA LMS
                </Text>
                <Text type="secondary" className="block truncate text-[11px]">
                  {profile.className || 'Learner Portal'}
                </Text>
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto py-3">
            <Menu
              mode="inline"
              selectedKeys={[tab]}
              items={menuItems}
              onClick={({ key }) => setTab(key as StudentTab)}
              className="!border-inline-end-0"
            />
          </div>

          {!siderCollapsed && (
            <div className="border-t border-border p-3">
              <div className="rounded-lg bg-muted p-3">
                <Text type="secondary" className="block text-[11px]">
                  Learner ID
                </Text>
                <Text strong className="font-mono text-xs text-foreground">
                  {profile.rollNumber}
                </Text>
              </div>
            </div>
          )}
        </div>
      </Sider>

      <Layout className="bg-background">
        {/* Sticky Corporate Top Header */}
        <Header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-card px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              type="text"
              className="!hidden md:!inline-flex"
              icon={siderCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setSiderCollapsed((c) => !c)}
              aria-label="Toggle sidebar"
            />
            <div className="flex items-center gap-2 md:hidden">
              <img
                src="/assets/aistudio/image_b4e16012.png"
                alt="D3V3NDRA"
                referrerPolicy="no-referrer"
                className="size-7 rounded-md border border-border bg-card object-contain p-0.5"
              />
              <Text strong className="text-sm text-foreground">
                D3V3NDRA LMS
              </Text>
            </div>
            <Breadcrumb
              className="hidden md:block"
              items={[
                { title: 'Learner Workspace' },
                { title: TAB_LABELS[tab] },
              ]}
            />
          </div>

          <Space size="small">
            <div className="hidden sm:block">
              <PWAInstallButton variant="light" />
            </div>
            <ThemeToggle />
            <Badge count={unreadNoticesCount} size="small" offset={[-4, 4]}>
              <Button
                type="text"
                icon={<BellOutlined />}
                onClick={() => setTab('notices')}
                aria-label="Open announcements"
              />
            </Badge>
            <Button
              type={tab === 'profile' ? 'primary' : 'default'}
              ghost={tab === 'profile'}
              onClick={() => setTab('profile')}
              aria-label="Open learner profile"
              className="inline-flex items-center gap-2"
            >
              <Avatar size={20} className="!bg-[var(--primary)] !text-[10px]">
                {initials}
              </Avatar>
              <span className="hidden sm:inline">{profile.fullName.split(' ')[0]}</span>
            </Button>
            <Button
              type="text"
              icon={<LogoutOutlined />}
              onClick={onLogout}
              aria-label="Sign Out"
            />
          </Space>
        </Header>

        <Content
          id="student-main-content"
          className="mx-auto w-full max-w-[1220px] px-4 py-6 pb-24 sm:px-6 md:pb-10"
        >
          {loading && (
            <div className="flex flex-col gap-5">
              <Card className="border-border">
                <Skeleton active paragraph={{ rows: 3 }} />
              </Card>
              <Row gutter={[16, 16]}>
                <Col xs={24} md={8}>
                  <Card className="border-border">
                    <Skeleton active paragraph={{ rows: 2 }} />
                  </Card>
                </Col>
                <Col xs={24} md={8}>
                  <Card className="border-border">
                    <Skeleton active paragraph={{ rows: 2 }} />
                  </Card>
                </Col>
                <Col xs={24} md={8}>
                  <Card className="border-border">
                    <Skeleton active paragraph={{ rows: 2 }} />
                  </Card>
                </Col>
              </Row>
            </div>
          )}

          {loadError && !loading && (
            <Alert
              type="error"
              showIcon
              title="Unable to load workspace"
              description={loadError}
              action={
                <Button size="small" type="primary" onClick={fetchBootstrap}>
                  Retry
                </Button>
              }
            />
          )}

          {!loading && data && (
            <>
              {/* ─── OVERVIEW ─────────────────────────────────────────────── */}
              {tab === 'home' && (
                <div className="flex flex-col gap-5">
                  {/* Corporate Welcome & Mastery Card */}
                  <Card className="border-border">
                    <Row gutter={[24, 20]} align="middle">
                      <Col xs={24} lg={15}>
                        <Space size={8} wrap className="mb-2">
                          <Tag color="blue" className="m-0">
                            {profile.className || 'Enrolled Batch'}
                          </Tag>
                          <Tag className="m-0 font-mono">ID {profile.rollNumber}</Tag>
                        </Space>
                        <Title level={1} className="!mb-1 !text-[22px] !leading-tight !text-foreground">
                          Welcome back, {profile.fullName}
                        </Title>
                        <Paragraph type="secondary" className="!mb-4 max-w-xl text-sm">
                          {learningProgress.companionMessage}
                        </Paragraph>
                        <Space wrap>
                          <Button
                            type="primary"
                            icon={<PlayCircleOutlined />}
                            onClick={() => setTab('library')}
                          >
                            Open Course Library
                          </Button>
                          <Button icon={<CreditCardOutlined />} onClick={() => setTab('fees')}>
                            View Fee QR
                          </Button>
                          <Button
                            onClick={() => {
                              setTestsSubTab('analytics');
                              setTab('tests');
                            }}
                          >
                            Test Analytics
                          </Button>
                        </Space>
                      </Col>

                      <Col xs={24} lg={9}>
                        <div className="rounded-lg border border-border bg-muted p-4">
                          <div className="mb-2 flex items-baseline justify-between">
                            <div>
                              <Text type="secondary" className="block text-xs">
                                Academic Progress
                              </Text>
                              <Text strong className="text-sm text-foreground">
                                Course Mastery
                              </Text>
                            </div>
                            <span className="font-mono text-2xl font-bold text-[var(--primary)] tabular-nums">
                              {learningProgress.masteryPercent}%
                            </span>
                          </div>
                          <Progress
                            percent={learningProgress.masteryPercent}
                            showInfo={false}
                            strokeColor="#4f46e5"
                            steps={10}
                          />
                          <div className="mt-2.5 flex items-center justify-between text-xs text-muted-foreground">
                            <span className="tabular-nums">
                              {data.materials.length} materials · {data.scores.length} graded tests
                            </span>
                            <Button
                              type="link"
                              size="small"
                              className="!px-0 text-xs"
                              onClick={() => {
                                setTestsSubTab('analytics');
                                setTab('tests');
                              }}
                            >
                              Analytics
                            </Button>
                          </div>
                        </div>
                      </Col>
                    </Row>
                  </Card>

                  {/* 3-Column Enterprise Statistic KPI Row */}
                  <Row gutter={[16, 16]}>
                    <Col xs={24} md={8}>
                      <Card className="h-full border-border" styles={{ body: { padding: 20 } }}>
                        <Statistic
                          title={
                            totalDueInr > 0
                              ? 'Fee Balance Due'
                              : pendingVerificationInr > 0
                                ? 'Pending UTR Verification'
                                : 'Fee Balance Due'
                          }
                          value={formatInr(
                            totalDueInr > 0 ? totalDueInr : pendingVerificationInr
                          )}
                          styles={{ content: { fontFamily: 'var(--font-mono)', fontWeight: 700 } }}
                        />
                        <Text type="secondary" className="mt-1 block text-xs">
                          {totalDueInr > 0
                            ? 'Personalized UPI QR ready for instant settlement'
                            : pendingVerificationInr > 0
                              ? 'UTR reference awaiting administrator verification'
                              : 'All current tuition invoices cleared'}
                        </Text>
                        <Button
                          type="link"
                          size="small"
                          className="!mt-2 !px-0"
                          icon={<ArrowRightOutlined />}
                          iconPlacement="end"
                          onClick={() => setTab('fees')}
                        >
                          View invoices and QR
                        </Button>
                      </Card>
                    </Col>

                    <Col xs={24} md={8}>
                      <Card className="h-full border-border" styles={{ body: { padding: 20 } }}>
                        <Statistic
                          title="Study Materials"
                          value={data.materials.length}
                          styles={{ content: { fontFamily: 'var(--font-mono)', fontWeight: 700 } }}
                        />
                        <Text type="secondary" className="mt-1 block text-xs">
                          {data.materials.filter((m) => m.fileType === 'pdf').length} PDF notes ·{' '}
                          {data.materials.filter((m) => m.fileType !== 'pdf').length} media
                          lessons
                        </Text>
                        <Button
                          type="link"
                          size="small"
                          className="!mt-2 !px-0"
                          icon={<ArrowRightOutlined />}
                          iconPlacement="end"
                          onClick={() => setTab('library')}
                        >
                          Open course library
                        </Button>
                      </Card>
                    </Col>

                    <Col xs={24} md={8}>
                      <Card className="h-full border-border" styles={{ body: { padding: 20 } }}>
                        <Statistic
                          title="Online Assessments"
                          value={`${data.tests.length} Active`}
                          styles={{ content: { fontFamily: 'var(--font-mono)', fontWeight: 700 } }}
                        />
                        <Text type="secondary" className="mt-1 block text-xs">
                          {data.scores.length} graded assessment record(s) in ledger
                        </Text>
                        <Button
                          type="link"
                          size="small"
                          className="!mt-2 !px-0"
                          icon={<ArrowRightOutlined />}
                          iconPlacement="end"
                          onClick={() => setTab('tests')}
                        >
                          Open assessments
                        </Button>
                      </Card>
                    </Col>
                  </Row>

                  {/* Enrolled Subjects Grid */}
                  {data.subjects.length > 0 && (
                    <Card
                      className="border-border"
                      title="Assigned Subjects"
                      extra={
                        <Button
                          type="link"
                          size="small"
                          onClick={() => {
                            setSubjectFilter('all');
                            setTab('library');
                          }}
                        >
                          All materials
                        </Button>
                      }
                    >
                      <Row gutter={[14, 14]}>
                        {data.subjects.map((sub) => {
                          const count = data.materials.filter((m) => m.subjectId === sub.id).length;
                          return (
                            <Col
                              xs={24}
                              sm={12}
                              lg={data.subjects.length <= 3 ? 8 : 6}
                              key={sub.id}
                            >
                              <Card
                                hoverable
                                size="small"
                                className="border-border"
                                onClick={() => {
                                  setSubjectFilter(sub.id);
                                  setTab('library');
                                }}
                              >
                                <div className="flex items-center justify-between gap-3">
                                  <div className="min-w-0">
                                    <Text strong className="block truncate text-sm text-foreground">
                                      {sub.name}
                                    </Text>
                                    <Text type="secondary" className="text-xs tabular-nums">
                                      {count} {count === 1 ? 'resource' : 'resources'}
                                    </Text>
                                  </div>
                                  <ArrowRightOutlined className="text-xs text-muted-foreground" />
                                </div>
                              </Card>
                            </Col>
                          );
                        })}
                      </Row>
                    </Card>
                  )}

                  {/* Latest Announcements */}
                  {data.announcements.length > 0 && (
                    <Card
                      className="border-border"
                      title="Latest Announcements"
                      extra={
                        <Button type="link" size="small" onClick={() => setTab('notices')}>
                          View All Notices
                        </Button>
                      }
                    >
                      <Row gutter={[16, 16]}>
                        {data.announcements.slice(0, 2).map((ann) => (
                          <Col xs={24} md={12} key={ann.id}>
                            <div className="flex h-full flex-col gap-2 rounded-lg border border-border bg-muted p-4">
                              <Space size={6} wrap>
                                {ann.pinned && (
                                  <Tag icon={<PushpinOutlined />} color="blue" className="m-0">
                                    Pinned
                                  </Tag>
                                )}
                                <Tag
                                  color={ann.priority === 'urgent' ? 'error' : 'default'}
                                  className="m-0"
                                >
                                  {ann.priority === 'urgent' ? 'Urgent Notice' : 'Class Update'}
                                </Tag>
                                <Text type="secondary" className="text-xs">
                                  {ann.className || 'All Classes'} ·{' '}
                                  {formatShortDate(ann.createdAt)}
                                </Text>
                              </Space>
                              <Text strong className="text-sm text-foreground">
                                {ann.title}
                              </Text>
                              <Text type="secondary" className="line-clamp-2 text-xs leading-relaxed">
                                {ann.body}
                              {ann.destination && <Button type="link" onClick={()=>openNotice(ann)}>Open update</Button>}
                              </Text>
                            </div>
                          </Col>
                        ))}
                      </Row>
                    </Card>
                  )}

                  {/* Recent Notes & Recent Scores Split */}
                  <Row gutter={[16, 16]}>
                    <Col xs={24} lg={14}>
                      <Card
                        className="h-full border-border"
                        title="Recent Notes & Videos"
                        extra={
                          <Button type="link" size="small" onClick={() => setTab('library')}>
                            Browse All
                          </Button>
                        }
                        styles={{ body: { padding: 0 } }}
                      >
                        <div className="divide-y divide-border">
                          {data.materials.slice(0, 4).map((mat) => (
                            <div
                              key={mat.id}
                              className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-accent"
                            >
                              <div className="flex min-w-0 items-center gap-3">
                                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-[var(--primary)]">
                                  {mat.fileType === 'pdf' ? (
                                    <FilePdfOutlined />
                                  ) : (
                                    <PlaySquareOutlined />
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <Text strong className="block truncate text-sm text-foreground">
                                    {mat.title}
                                  </Text>
                                  <Text type="secondary" className="block truncate text-xs">
                                    {mat.subjectName} ·{' '}
                                    {mat.fileType === 'pdf' ? 'PDF Note' : 'Video Lesson'}
                                    {mat.studentId ? ' · Assigned for you' : ''}
                                  </Text>
                                </div>
                              </div>
                              <Button
                                type="link"
                                size="small"
                                onClick={() => setActiveMaterial(mat)}
                              >
                                Open
                              </Button>
                            </div>
                          ))}
                        </div>
                      </Card>
                    </Col>

                    <Col xs={24} lg={10}>
                      <Card
                        className="h-full border-border"
                        title="Recent Scores"
                        extra={
                          <Button
                            type="link"
                            size="small"
                            onClick={() => {
                              setTestsSubTab('analytics');
                              setTab('tests');
                            }}
                          >
                            Test Analytics
                          </Button>
                        }
                      >
                        {data.scores.length === 0 ? (
                          <Empty
                            image={Empty.PRESENTED_IMAGE_SIMPLE}
                            description="No test scores yet. Complete an assigned assessment to view grades."
                          />
                        ) : (
                          <div className="flex flex-col divide-y divide-border">
                            {data.scores.slice(0, 4).map((sc) => (
                              <div
                                key={sc.id}
                                className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                              >
                                <div className="min-w-0">
                                  <Text strong className="block truncate text-sm">
                                    {sc.testName}
                                  </Text>
                                  <Text type="secondary" className="text-xs">
                                    {sc.subjectName} · {formatShortDate(sc.gradedAt)}
                                  </Text>
                                </div>
                                <div className="shrink-0 text-right font-mono tabular-nums">
                                  <Text strong className="block text-sm">
                                    {sc.marksScored}/{sc.marksTotal}
                                  </Text>
                                  <Tag
                                    color={
                                      sc.percentage >= 60
                                        ? 'success'
                                        : sc.percentage >= 40
                                          ? 'warning'
                                          : 'error'
                                    }
                                    className="m-0 text-xs"
                                  >
                                    {sc.percentage}%
                                  </Tag>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </Card>
                    </Col>
                  </Row>
                </div>
              )}

              {/* ─── COURSE LIBRARY ───────────────────────────────────────── */}
              {tab === 'library' && (
                <div className="flex flex-col gap-5">
                  <Card className="border-border">
                    <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                      <div>
                        <Title level={4} className="!mb-1">
                          Notes &amp; Video Library
                        </Title>
                        <Text type="secondary" className="text-sm">
                          Class materials and study sheets assigned to {profile.fullName}.
                        </Text>
                      </div>
                      <Input
                        allowClear
                        prefix={<SearchOutlined className="text-muted-foreground" />}
                        placeholder="Search notes or videos..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full md:w-72"
                      />
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                      <Segmented
                        value={subjectFilter}
                        onChange={(val) => setSubjectFilter(String(val))}
                        options={[
                          { label: 'All Subjects', value: 'all' },
                          ...data.subjects.map((sub) => ({ label: sub.name, value: sub.id })),
                        ]}
                      />
                      <div className="flex min-w-0 flex-wrap gap-2" aria-label="Library sections">
                        {([['notes','Learning Notes'],['past','Past Tests'],['media','Videos and Podcasts']] as const).map(([value,label])=><Button key={value} aria-pressed={typeFilter===value} type={typeFilter===value?'primary':'default'} onClick={()=>setTypeFilter(value)}>{label}</Button>)}
                      </div>
                    </div>
                  </Card>

                  {filteredMaterials.length === 0 ? (
                    <Card className="border-border">
                      <Empty description="No study materials match your current filters.">
                        <Button
                          onClick={() => {
                            setSubjectFilter('all');
                            setTypeFilter('notes');
                            setSearchQuery('');
                          }}
                        >
                          Reset Filters
                        </Button>
                      </Empty>
                    </Card>
                  ) : (
                    <Row gutter={[16, 16]}>
                      {filteredMaterials.map((mat) => (
                        <Col xs={24} md={12} lg={8} key={mat.id}>
                          <Card
                            className="flex h-full flex-col border-border"
                            styles={{
                              body: {
                                flex: 1,
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'space-between',
                                gap: 16,
                              },
                            }}
                          >
                            <div className="flex flex-col gap-3">
                              <div className="flex items-center justify-between gap-2">
                                <Space size={6}>
                                  <Tag color="blue" className="m-0">
                                    {mat.subjectName}
                                  </Tag>
                                  <Tag className="m-0">
                                    {mat.category==='past'?'Past test':mat.fileType === 'pdf' ? 'PDF Note' : mat.fileType==='audio'?'Podcast':'Video'}
                                  </Tag>
                                </Space>
                                <Text type="secondary" className="text-xs">
                                  {formatShortDate(mat.createdAt)}
                                </Text>
                              </div>
                              <div>
                                <Text strong className="block text-base leading-snug text-foreground">
                                  {mat.title}
                                </Text>
                                <Text type="secondary" className="mt-1 block text-xs leading-relaxed">
                                  {mat.description || 'Official class study reference.'}
                                </Text>
                              </div>
                            </div>

                            <div className="flex items-center justify-between border-t border-border pt-3">
                              <Text type="secondary" className="text-xs">
                                {mat.studentId
                                  ? 'Personal assignment'
                                  : mat.fileType === 'video_link'
                                    ? 'In-app stream'
                                    : mat.downloadEnabled
                                      ? 'Download allowed'
                                      : mat.fileType==='pdf'?'View-only PDF':'In-app playback'}
                              </Text>
                              <Button
                                type="primary"
                                size="small"
                                icon={
                                  mat.fileType === 'pdf' ? (
                                    <FilePdfOutlined />
                                  ) : (
                                    <PlaySquareOutlined />
                                  )
                                }
                                onClick={() => setActiveMaterial(mat)}
                              >
                                {mat.fileType === 'pdf' ? 'Open PDF' : mat.fileType==='audio'?'Play podcast':'Watch video'}
                              </Button>
                            </div>
                          </Card>
                        </Col>
                      ))}
                    </Row>
                  )}
                </div>
              )}

              {/* ─── ASSESSMENTS & TEST ANALYTICS ─────────────────────────── */}
              {tab === 'tests' && (
                <div className="flex flex-col gap-5">
                  <Card className="border-border" styles={{ body: { paddingBottom: 0 } }}>
                    <div className="mb-2">
                      <Title level={4} className="!mb-1">
                        {testsSubTab === 'analytics'
                          ? 'Test Analytics & Performance'
                          : 'Proctored Online Assessments'}
                      </Title>
                      <Text type="secondary" className="text-sm">
                        {testsSubTab === 'analytics'
                          ? 'Track historical scores, cohort percentile rank, subject mastery, and focus areas.'
                          : 'Anti-copy timed assessments with tab-switch monitoring and instant server grading.'}
                      </Text>
                    </div>
                    <Tabs
                      activeKey={testsSubTab}
                      onChange={(k) => setTestsSubTab(k as TestsSubTab)}
                      className="!mb-0"
                      items={[
                        { key: 'tests', label: 'Active Tests' },
                        { key: 'analytics', label: 'Test Analytics' },
                      ]}
                    />
                  </Card>

                  {testsSubTab === 'analytics' ? (
                    <TestAnalyticsDashboard
                      analytics={data.analytics}
                      materials={data.materials}
                      onOpenMaterial={(mat) => setActiveMaterial(mat)}
                      onGoToTests={() => setTestsSubTab('tests')}
                    />
                  ) : (
                    <div className="flex flex-col gap-5">
                      {examError && <Alert type="error" showIcon title={examError} />}

                      <Row gutter={[16, 16]}>
                        {data.tests.map((tst) => {
                          const now = Date.now();
                          const closed = !!tst.closesAt && Date.parse(tst.closesAt) <= now;
                          const scheduled = !!tst.opensAt && Date.parse(tst.opensAt) > now;
                          const submitted = !!tst.attempted && !tst.allowRetest;
                          const viewPast = closed && !tst.activeAttempt;
                          const startLabel = viewPast ? 'View past tests'
                            : closed ? 'Finish expired attempt'
                            : scheduled ? 'Scheduled'
                            : submitted ? 'Submitted'
                            : tst.activeAttempt ? 'Resume Test'
                            : tst.attempted ? 'Retake Test' : 'Start Proctored Test';
                          return (
                          <Col xs={24} md={12} key={tst.id} id={tst.id}>
                            <Card className="h-full border-border">
                              <div className="flex h-full flex-col justify-between gap-4">
                                <div className="flex flex-col gap-2">
                                  <Space size={6} wrap>
                                    <Tag color="blue" className="m-0">
                                      {tst.subjectName}
                                    </Tag>
                                    <Tag className="m-0">{tst.durationMinutes} mins</Tag>
                                    {tst.opensAt && tst.closesAt && <Text>{new Date(tst.opensAt).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})} to {new Date(tst.closesAt).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})} IST</Text>}
                                    <Tag className="m-0">{tst.totalMarks} marks</Tag>
                                  </Space>
                                  <Title level={5} className="!mb-0 !text-foreground">
                                    {tst.title}
                                  </Title>
                                  <Text type="secondary" className="text-sm">
                                    {tst.description}
                                  </Text>
                                  <Text type="secondary" className="text-xs">
                                    Auto-submits at timer expiry or {tst.maxViolations} tab
                                    switches · Pass mark {tst.passingPercent}%
                                  </Text>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                                  {tst.latestAttempt ? (
                                    <Tag color="success" className="m-0 font-mono">
                                      Last: {tst.latestAttempt.marksScored}/
                                      {tst.latestAttempt.marksTotal} ({tst.latestAttempt.percentage}
                                      %)
                                    </Tag>
                                  ) : (
                                    <Text type="secondary" className="text-xs">
                                      Not attempted yet
                                    </Text>
                                  )}

                                  <Button
                                    type="primary"
                                    icon={<LockOutlined />}
                                    disabled={!viewPast && (scheduled || submitted)}
                                    onClick={() => {
                                      if (viewPast) {
                                        setTypeFilter('past');
                                        setSubjectFilter('all');
                                        setTab('library');
                                      } else {
                                        void handleStartTest(tst.id);
                                      }
                                    }}
                                  >
                                    {startLabel}
                                  </Button>
                                </div>
                              </div>
                            </Card>
                          </Col>
                          );
                        })}
                      </Row>

                      <Card
                        className="border-border"
                        title="My Scores Ledger"
                        extra={
                          <Button
                            size="small"
                            onClick={() => setTestsSubTab('analytics')}
                          >
                            Open Full Analytics
                          </Button>
                        }
                        styles={{ body: { padding: 0 } }}
                      >
                        <Table<ScoreRecord>
                          rowKey="id"
                          columns={scoreColumns}
                          dataSource={data.scores}
                          pagination={false}
                          scroll={{ x: 'max-content' }}
                          locale={{
                            emptyText: 'No graded scores recorded yet.',
                          }}
                        />
                      </Card>
                    </div>
                  )}
                </div>
              )}

              {/* ─── PERSONALIZED FEES & UPI QR ───────────────────────────── */}
              {tab === 'homework' && <HomeworkPanel homework={data.homework ?? []} materials={data.materials} openMaterial={setActiveMaterial} />}
              {tab === 'fees' && (
                <div className="flex flex-col gap-5">
                  <Card className="border-border">
                    <Title level={4} className="!mb-1">
                      Personalized Fee Payment &amp; UPI QR
                    </Title>
                    <Text type="secondary" className="text-sm">
                      Fee ledger for {profile.fullName} ({profile.rollNumber}) · Monthly Plan{' '}
                      <Text strong className="font-mono">
                        {formatInr(profile.monthlyFee)}
                      </Text>
                    </Text>
                  </Card>

                  {data.paymentAccount && (
                    <Card title="Year-round tuition payment">
                      <img src={data.paymentAccount.qr} alt="Scan to pay tuition by UPI" width={192} height={192} />
                      <Text copyable>{data.paymentAccount.upiId}</Text>
                      <p>Enter the amount in your UPI app. For an issued invoice, use its payment details below.</p>
                    </Card>
                  )}
                  {activeInvoice && (
                    <Card className="border-border">
                      <Row gutter={[28, 24]}>
                        <Col xs={24} lg={10} className="flex flex-col items-center text-center">
                          <div className="flex w-full items-center justify-between">
                            <Text code className="text-xs font-semibold">
                              {activeInvoice.invoiceCode}
                            </Text>
                            <Tag color={invoiceStatusTag(activeInvoice.status).color} className="m-0">
                              {invoiceStatusTag(activeInvoice.status).label}
                            </Tag>
                          </div>

                          <div className="my-4">
                            <Text strong className="block text-base">
                              {activeInvoice.title}
                            </Text>
                            <div className="mt-1 font-mono text-3xl font-bold text-foreground tabular-nums">
                              {formatInr(activeInvoice.amountInr)}
                            </div>
                            <Text type="secondary" className="text-xs">
                              Due {formatShortDate(activeInvoice.dueDate)} ·{' '}
                              {activeInvoice.billingPeriod}
                            </Text>
                          </div>

                          {activeInvoice.qrDataUrl && (
                            <div className="rounded-xl border border-border bg-card p-3.5">
                              <img
                                src={activeInvoice.qrDataUrl}
                                alt={`Personalized UPI QR Code for ${activeInvoice.invoiceCode}`}
                                className="size-48 object-contain"
                              />
                            </div>
                          )}

                          <Space className="mt-4">
                            <Text code>{activeInvoice.upiId}</Text>
                            <Button
                              size="small"
                              icon={copiedUpi ? <CheckOutlined /> : <CopyOutlined />}
                              onClick={() => copyUpi(activeInvoice.upiId)}
                            >
                              {copiedUpi ? 'Copied' : 'Copy'}
                            </Button>
                          </Space>

                          {(activeInvoice.status === 'due' ||
                            activeInvoice.status === 'rejected') && (
                            <Button
                              type="primary"
                              size="large"
                              block
                              icon={<CreditCardOutlined />}
                              href={activeInvoice.upiUri}
                              className="mt-4"
                            >
                              Pay {formatInr(activeInvoice.amountInr)} via UPI App
                            </Button>
                          )}
                        </Col>

                        <Col xs={24} lg={14} className="border-t border-border pt-5 lg:border-t-0 lg:border-s lg:pt-0 lg:ps-7">
                          <Title level={5} className="!mb-1">
                            Confirm Your UPI Payment
                          </Title>
                          <Paragraph type="secondary" className="text-sm">
                            Scan the QR code with GPay, PhonePe, Paytm, or BHIM, then submit your
                            12-digit UTR / Reference Number for verification and receipt issuance.
                          </Paragraph>

                          {activeInvoice.status === 'paid' ? (
                            <Alert
                              type="success"
                              showIcon
                              icon={<CheckCircleOutlined />}
                              title="Payment Verified & Receipt Issued"
                              description={
                                <span>
                                  UTR Reference:{' '}
                                  <Text code>{activeInvoice.utrReference}</Text> · Verified on{' '}
                                  {activeInvoice.verifiedAt
                                    ? formatShortDate(activeInvoice.verifiedAt)
                                    : '-'}
                                </span>
                              }
                            />
                          ) : activeInvoice.status === 'pending_verification' ? (
                            <Alert
                              type="warning"
                              showIcon
                              title="UTR Submitted: Awaiting Verification"
                              description={
                                <span>
                                  Reference: <Text code>{activeInvoice.utrReference}</Text>
                                  {activeInvoice.paymentNote
                                    ? ` · ${activeInvoice.paymentNote}`
                                    : ''}
                                </span>
                              }
                            />
                          ) : (
                            <Form layout="vertical" onFinish={handleSubmitUtr}>
                              {activeInvoice.adminRemarks && (
                                <Alert
                                  type="error"
                                  showIcon
                                  title={`Administrator Note: ${activeInvoice.adminRemarks}`}
                                  className="mb-4"
                                />
                              )}

                              <Form.Item label="12-Digit UPI UTR / Reference Number" required>
                                <Input
                                  id="utr-reference"
                                  value={utrInput}
                                  onChange={(e) => setUtrInput(e.target.value)}
                                  placeholder="e.g. 432910482715"
                                  className="font-mono"
                                />
                              </Form.Item>

                              <Form.Item label="Payment App / Note (Optional)">
                                <Input
                                  id="payment-note"
                                  value={paymentNote}
                                  onChange={(e) => setPaymentNote(e.target.value)}
                                  placeholder="e.g. Paid via Google Pay"
                                />
                              </Form.Item>

                              {utrFeedback && (
                                <Alert
                                  type={utrFeedback.type === 'ok' ? 'success' : 'error'}
                                  showIcon
                                  title={utrFeedback.text}
                                  className="mb-4"
                                />
                              )}

                              <Button type="primary" htmlType="submit" loading={utrSubmitting}>
                                Submit UTR for Verification
                              </Button>
                            </Form>
                          )}
                        </Col>
                      </Row>
                    </Card>
                  )}

                  <Card
                    className="border-border"
                    title="My Fee Ledger"
                    styles={{ body: { padding: 0 } }}
                  >
                    <Table<FeeInvoice>
                      rowKey="id"
                      columns={invoiceColumns}
                      dataSource={data.invoices}
                      pagination={false}
                      scroll={{ x: 'max-content' }}
                      locale={{
                        emptyText: 'No tuition invoices have been assigned to your account yet.',
                      }}
                    />
                  </Card>
                </div>
              )}

              {/* ─── ANNOUNCEMENTS ────────────────────────────────────────── */}
              {tab === 'notices' && (
                <div className="flex flex-col gap-5">
                  <Card className="border-border">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div>
                        <Title level={4} className="!mb-1">
                          Notifications &amp; Announcements
                        </Title>
                        <Text type="secondary" className="text-sm">
                          Live updates for {profile.className || 'your batch'}.
                        </Text>
                      </div>
                      <Space wrap>
                        {notifPermission !== 'denied' && typeof Notification !== 'undefined' && (
                          <Button
                            type="primary"
                            icon={<BellOutlined />}
                            onClick={requestPushAlerts}
                          >
                            Enable Phone Alerts
                          </Button>
                        )}
                        {unreadNoticesCount > 0 && (
                          <Button onClick={markAllNoticesRead}>Mark All Read</Button>
                        )}
                      </Space>
                    </div>
                  </Card>

                  <Card className="border-border" styles={{ body: { padding: 0 } }}>
                    {data.announcements.length === 0 ? (
                      <div className="p-8">
                        <Empty description="No announcements posted yet." />
                      </div>
                    ) : (
                      <div className="divide-y divide-border">
                        {data.announcements.map((ann) => (
                          <div key={ann.id} className="flex flex-col gap-2 p-5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <Space size={6} wrap>
                                {ann.pinned && (
                                  <Tag icon={<PushpinOutlined />} color="blue" className="m-0">
                                    Pinned
                                  </Tag>
                                )}
                                <Tag
                                  color={ann.priority === 'urgent' ? 'error' : 'default'}
                                  className="m-0"
                                >
                                  {ann.priority === 'urgent' ? 'Urgent' : 'Announcement'}
                                </Tag>
                                <Text type="secondary" className="text-xs">
                                  {ann.studentId
                                    ? 'Personal message'
                                    : ann.className || 'All Classes'}
                                </Text>
                                {!ann.read && (
                                  <Tag color="processing" className="m-0">
                                    Unread
                                  </Tag>
                                )}
                              </Space>
                              <Text type="secondary" className="text-xs">
                                {formatShortDate(ann.createdAt)}
                              </Text>
                            </div>
                            <Text strong className="text-base text-foreground">
                              {ann.title}
                            </Text>
                            <Paragraph type="secondary" className="!mb-0 whitespace-pre-line text-sm">
                              {ann.body}
                              {ann.destination && <Button type="link" onClick={()=>openNotice(ann)}>Open update</Button>}
                            </Paragraph>
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>
                </div>
              )}

              {/* ─── LEARNER PROFILE ──────────────────────────────────────── */}
              {tab === 'profile' && (
                <div className="flex flex-col gap-5">
                  <Card className="border-border">
                    <Title level={4} className="!mb-1">
                      Learner Profile &amp; Account Settings
                    </Title>
                    <Text type="secondary" className="text-sm">
                      Official enrollment details and security preferences for {profile.fullName}.
                    </Text>
                  </Card>

                  <Row gutter={[16, 16]}>
                    <Col xs={24} lg={10}>
                      <Card className="h-full border-border">
                        <div className="mb-5 flex items-center gap-3.5">
                          <Avatar size={52} src={profile.avatarPath} alt={profile.fullName} className="!bg-[var(--primary)] !text-lg font-semibold">
                            {initials}
                          </Avatar>
                          <div className="min-w-0">
                            <Text strong className="block truncate text-lg text-foreground">
                              {profile.fullName}
                            </Text>
                            <Text type="secondary" className="block truncate text-xs">
                              {profile.email}
                            </Text>
                          </div>
                        </div>

                        {/* Avatar Upload */}
                        <div className="mt-4 pt-4 border-t border-border">
                          <Form.Item label="Profile Photo" name="avatar">
                            {profile.avatarPath ? (
                              <div className="flex items-center gap-3">
                                <Avatar size={48} src={profile.avatarPath} alt={profile.fullName} />
                                <div className="flex flex-col gap-1">
                                  <Text strong className="text-sm">Current Photo</Text>
                                  <Text type="secondary" className="text-xs">
                                    Click to change or remove
                                  </Text>
                                </div>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2">
                                <Text type="secondary" className="text-sm">No photo uploaded</Text>
                              </div>
                            )}
                            <Form.Item>
                              <Upload.Dragger
                                name="avatar"
                                multiple={false}
                                accept="image/jpeg,image/png,image/webp"
                                maxCount={1}
                                onChange={async (info) => {
                                  if (info.file.status === 'done' && info.file.originFileObj) {
                                    const file = info.file.originFileObj;
                                    const formData = new FormData();
                                    formData.append('avatar', file);
                                    try {
                                      const res = await apiRequest('/api/student/profile', {
                                        method: 'PATCH',
                                        token,
                                        formData,
                                      });
                                      setProfileFeedback({ type: 'ok', text: 'Photo updated successfully.' });
                                      await fetchBootstrap();
                                    } catch (err) {
                                      setProfileFeedback({
                                        type: 'err',
                                        text: err instanceof Error ? err.message : 'Failed to upload photo.',
                                      });
                                    }
                                  }
                                }}
                              >
                                <p className="ant-upload-text">Click or drag photo here to upload</p>
                                <p className="ant-upload-hint">JPG, PNG, WebP up to 5MB</p>
                              </Upload.Dragger>
                            </Form.Item>
                            {profile.avatarPath && (
                              <Form.Item>
                                <Button
                                  danger
                                  size="small"
                                  onClick={async () => {
                                    try {
                                      const res = await apiRequest('/api/student/profile', {
                                        method: 'PATCH',
                                        token,
                                        body: { removeAvatar: true },
                                      });
                                      setProfileFeedback({ type: 'ok', text: 'Photo removed.' });
                                      await fetchBootstrap();
                                    } catch (err) {
                                      setProfileFeedback({
                                        type: 'err',
                                        text: err instanceof Error ? err.message : 'Failed to remove photo.',
                                      });
                                    }
                                  }}
                                >
                                  Remove Photo
                                </Button>
                              </Form.Item>
                            )}
                          </Form.Item>
                        </div>
                      </Card>
                    </Col>

                    <Col xs={24} lg={14}>
                      <Card className="h-full border-border" title="Update Contact & Security">
                        <Form layout="vertical" onFinish={handleSaveProfile}>
                          <Row gutter={16}>
                            <Col xs={24} sm={12}>
                              <Form.Item label="Learner Phone" htmlFor="profile-learner-phone">
                                <Input
                                  id="profile-learner-phone"
                                  type="tel"
                                  autoComplete="tel"
                                  value={phoneInput}
                                  onChange={(e) => setPhoneInput(e.target.value)}
                                  placeholder="+91 98765 43210"
                                />
                              </Form.Item>
                            </Col>
                            <Col xs={24} sm={12}>
                              <Form.Item label="Guardian Name" htmlFor="profile-guardian-name">
                                <Input
                                  id="profile-guardian-name"
                                  value={guardianNameInput}
                                  onChange={(e) => setGuardianNameInput(e.target.value)}
                                  placeholder="Parent / Guardian Name"
                                />
                              </Form.Item>
                            </Col>
                          </Row>

                          <Form.Item label="Guardian Phone" htmlFor="profile-guardian-phone">
                            <Input
                              id="profile-guardian-phone"
                              type="tel"
                              value={guardianPhoneInput}
                              onChange={(e) => setGuardianPhoneInput(e.target.value)}
                              placeholder="+91 98765 43210"
                            />
                          </Form.Item>

                          <Row gutter={16}>
                            <Col xs={24} sm={12}>
                              <Form.Item label="Current Password (Optional)" htmlFor="profile-current-password">
                                <Input.Password
                                  id="profile-current-password"
                                  autoComplete="current-password"
                                  value={currentPassword}
                                  onChange={(e) => setCurrentPassword(e.target.value)}
                                  placeholder="Only if changing password"
                                />
                              </Form.Item>
                            </Col>
                            <Col xs={24} sm={12}>
                              <Form.Item label="New Password (Optional)" htmlFor="profile-new-password">
                                <Input.Password
                                  id="profile-new-password"
                                  autoComplete="new-password"
                                  value={newPassword}
                                  onChange={(e) => setNewPassword(e.target.value)}
                                  placeholder="Min 6 characters"
                                />
                              </Form.Item>
                            </Col>
                          </Row>

                          {profileFeedback && (
                            <Alert
                              type={profileFeedback.type === 'ok' ? 'success' : 'error'}
                              showIcon
                              title={profileFeedback.text}
                              className="mb-4"
                            />
                          )}

                          <Button type="primary" htmlType="submit" loading={profileSaving}>
                            Save Changes
                          </Button>
                        </Form>
                      </Card>
                    </Col>
                  </Row>
                </div>
              )}
            </>
          )}
          {/* ─── STUDENT LEADERBOARD (ANONYMIZED) ────────────────────────── */}
          {tab === 'leaderboard' && (
            <>
              <h2 className="text-lg font-semibold mb-4">My Leaderboard</h2>
              {data ? (
                <StudentLeaderboardPanel token={token} tests={data.tests} refresh={fetchBootstrap} />
              ) : (
                <p className="text-sm text-muted-foreground">Loading leaderboard data…</p>
              )}
            </>
          )}
        </Content>
      </Layout>

      {/* Mobile Bottom Navigation Dock */}
      <nav
        aria-label="Mobile Learner Navigation"
        className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card md:hidden"
      >
        <div className="grid grid-cols-6">
          {mobileNavItems.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                aria-current={active ? 'page' : undefined}
                aria-label={item.label}
                className={`relative flex min-h-[56px] min-w-0 cursor-pointer flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-medium transition-colors ${
                  active ? 'text-[var(--primary)]' : 'text-muted-foreground'
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-4 top-0 h-[2px] rounded-full bg-[var(--primary)]"
                  />
                )}
                <span className="text-base">{item.icon}</span>
                <span className="max-w-full truncate">{item.id === 'leaderboard' ? 'Ranks' : item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* PDF & Video Viewer Modal */}
      <DocumentViewerModal
        material={activeMaterial}
        token={token}
        role="student"
        onClose={() => setActiveMaterial(null)}
      />

      {/* Fullscreen Anti-Copy Exam Runner */}
      {activeExam && (
        <AntiCopyTestRunner
          exam={activeExam}
          token={token}
          studentName={profile.fullName}
          studentEmail={profile.email}
          onFinished={() => {
            fetchBootstrap();
          }}
          onExit={() => {
            setActiveExam(null);
            fetchBootstrap();
          }}
          onViewAnalytics={() => {
            setActiveExam(null);
            setTab('tests');
            setTestsSubTab('analytics');
            fetchBootstrap();
          }}
        />
      )}
    </Layout>
  );
};
