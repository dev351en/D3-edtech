import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { hashPassword } from './auth.ts';
import { createStudyNotePdfBuffer } from './pdfGenerator.ts';
import type {
  AnnouncementItem,
  ClassGroup,
  DocumentViewLog,
  FeeInvoice,
  MaterialItem,
  ScoreRecord,
  SubjectItem,
  TelegramLogEntry,
  TestAttemptSummary,
  TestQuestionFull,
  UserProfile,
} from '../src/types.ts';
import { buildUpiPaymentUri } from '../src/lib/portalLogic.ts';
import { isSupabaseStoreEnabled, loadStoreSnapshot, saveStoreSnapshot } from './supabaseStore.ts';

export interface StoredUser extends UserProfile {
  passwordHash: string;
}

export interface StoredTest {
  id: string;
  title: string;
  description: string;
  classId: string;
  subjectId: string;
  durationMinutes: number;
  passingPercent: number;
  maxViolations: number;
  isPublished: boolean;
  questions: TestQuestionFull[];
  createdAt: string;
}

export interface StoredTelegramSession {
  chatId: string;
  state: 'idle' | 'waiting_metadata';
  tempFileName?: string;
  tempFilePath?: string;
  fileType?: 'pdf' | 'video_link';
  externalUrl?: string;
  updatedAt: string;
}

export interface ActiveExamSession {
  sessionId: string;
  testId: string;
  studentId: string;
  startedAt: string;
  expiresAt: string;
  durationSeconds: number;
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

export interface PortalDatabase {
  settings: {
    adminClaimedEmail: string | null;
    adminClaimedHash: string | null;
    instituteUpiId: string;
    instituteUpiName: string;
    feeConfig: Record<string, Record<string, { monthlyFee: number; currency: string; description: string }>>;
  };
  classes: ClassGroup[];
  subjects: SubjectItem[];
  users: StoredUser[];
  materials: MaterialItem[];
  documentViews: DocumentViewLog[];
  announcements: AnnouncementItem[];
  announcementReads: Record<string, string[]>; // userId -> announcementIds[]
  invoices: Omit<FeeInvoice, 'qrDataUrl'>[];
  tests: StoredTest[];
  activeExamSessions: Record<string, ActiveExamSession>; // `${studentId}:${testId}` -> ActiveExamSession
  attempts: TestAttemptSummary[];
  scores: ScoreRecord[];
  telegramSessions: Record<string, StoredTelegramSession>;
  telegramLogs: TelegramLogEntry[];
  enquiries: EnquiryRecord[];
}

export const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const STORE_PATH = path.resolve(DATA_DIR, 'portal-store.json');

function ensureDirs(): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function writeSeededPdf(filename: string, title: string, subtitle: string, lines: string[]): string {
  ensureDirs();
  const safeName = path.basename(filename);
  const fullPath = path.resolve(UPLOADS_DIR, safeName);
  if (!fullPath.startsWith(UPLOADS_DIR + path.sep)) {
    throw new Error('Invalid file path');
  }
  if (!fs.existsSync(fullPath)) {
    const buf = createStudyNotePdfBuffer({ title, subtitle, lines });
    fs.writeFileSync(fullPath, buf);
  }
  return safeName;
}

function createInitialSeed(): PortalDatabase {
  ensureDirs();
  const now = Date.now();
  const hoursAgo = (h: number) => new Date(now - h * 3600_000).toISOString();
  const daysAgo = (d: number) => new Date(now - d * 86400_000).toISOString();

  const upiId = process.env.INSTITUTE_UPI_ID || '8779851143@slc';
  const upiName = process.env.INSTITUTE_UPI_NAME || 'D3V3NDRA Classes';

  const classes: ClassGroup[] = [
    { id: 'cls-2', name: 'Class 2', grade: 2, createdAt: '2026-11-01T00:00:00.000Z' },
    { id: 'cls-7', name: 'Class 7th', grade: 7, createdAt: '2026-09-01T00:00:00.000Z' },
    { id: 'cls-10', name: 'Class 10 Board Foundation', grade: 10, createdAt: daysAgo(90) },
    { id: 'cls-12', name: 'Class 12 Science & JEE', grade: 12, createdAt: daysAgo(90) },
  ];

  const subjects: SubjectItem[] = [
    { id: 'sub-2-math', name: 'Maths', classId: 'cls-2' },
    { id: 'sub-7-math', name: 'Maths', classId: 'cls-7' },
    { id: 'sub-7-phy', name: 'Physics', classId: 'cls-7' },
    { id: 'sub-7-chem', name: 'Chemistry', classId: 'cls-7' },
    { id: 'sub-10-math', name: 'Mathematics', classId: 'cls-10' },
    { id: 'sub-10-sci', name: 'Science', classId: 'cls-10' },
    { id: 'sub-10-eng', name: 'English', classId: 'cls-10' },
    { id: 'sub-12-phy', name: 'Physics', classId: 'cls-12' },
    { id: 'sub-12-math', name: 'Calculus & Algebra', classId: 'cls-12' },
    { id: 'sub-12-chem', name: 'Chemistry', classId: 'cls-12' },
  ];

  const defaultStudentHash = hashPassword('student123');
  const arjunPasswordHash = hashPassword('12345678');
  const aryanshPasswordHash = hashPassword('12345678');

  const users: StoredUser[] = [
    {
      id: 'stu-aarav',
      email: 'aarav@d3v3ndra.edu',
      passwordHash: defaultStudentHash,
      fullName: 'Aarav Sharma',
      role: 'student',
      classId: 'cls-10',
      rollNumber: 'D3V-10-014',
      phone: '+91 98112 40918',
      guardianName: 'Rajesh Sharma',
      guardianPhone: '+91 98112 40910',
      monthlyFee: 4500,
      approved: true,
      createdAt: daysAgo(60),
    },
    {
      id: 'stu-ananya',
      email: 'ananya@d3v3ndra.edu',
      passwordHash: defaultStudentHash,
      fullName: 'Ananya Verma',
      role: 'student',
      classId: 'cls-12',
      rollNumber: 'D3V-12-007',
      phone: '+91 98204 77125',
      guardianName: 'Meera Verma',
      guardianPhone: '+91 98204 77100',
      monthlyFee: 6200,
      approved: true,
      createdAt: daysAgo(54),
    },
    {
      id: 'stu-rohan',
      email: 'rohan@d3v3ndra.edu',
      passwordHash: defaultStudentHash,
      fullName: 'Rohan Deshmukh',
      role: 'student',
      classId: 'cls-10',
      rollNumber: 'D3V-10-022',
      phone: '+91 97655 31804',
      guardianName: 'Sanjay Deshmukh',
      guardianPhone: '+91 97655 31800',
      monthlyFee: 4800,
      approved: true,
      createdAt: daysAgo(45),
    },
    {
      id: 'stu-meera',
      email: 'meera@d3v3ndra.edu',
      passwordHash: defaultStudentHash,
      fullName: 'Meera Nair',
      role: 'student',
      classId: 'cls-10',
      rollNumber: 'D3V-10-009',
      phone: '+91 98450 22310',
      guardianName: 'Arvind Nair',
      guardianPhone: '+91 98450 22300',
      monthlyFee: 4500,
      approved: true,
      createdAt: daysAgo(58),
    },
    {
      id: 'stu-kabir',
      email: 'kabir@d3v3ndra.edu',
      passwordHash: defaultStudentHash,
      fullName: 'Kabir Malhotra',
      role: 'student',
      classId: 'cls-12',
      rollNumber: 'D3V-12-011',
      phone: '+91 98119 54210',
      guardianName: 'Vikram Malhotra',
      guardianPhone: '+91 98119 54200',
      monthlyFee: 6200,
      approved: true,
      createdAt: daysAgo(50),
    },
    {
      id: 'stu-arjun-mayank',
      email: 'DSMG7@12',
      passwordHash: arjunPasswordHash,
      fullName: 'Arjun Mayank',
      role: 'student',
      classId: 'cls-7',
      rollNumber: 'DSMG7@12',
      phone: '',
      guardianName: '',
      guardianPhone: '',
      monthlyFee: 3500,
      approved: true,
      createdAt: '2026-09-30T00:00:00.000Z',
    },
    {
      id: 'stu-aryansh-mayank',
      email: 'DSMG2@01',
      passwordHash: aryanshPasswordHash,
      fullName: 'Aryansh Mayank',
      role: 'student',
      classId: 'cls-2',
      rollNumber: 'DSMG2@01',
      phone: '',
      guardianName: '',
      guardianPhone: '',
      monthlyFee: 2500,
      approved: true,
      createdAt: '2026-11-10T00:00:00.000Z',
    },
    {
      // The only student record that may be published on the public landing
      // page. It carries no personal details on purpose — the public preview
      // must never expose a real student's name, class or fees.
      id: 'stu-demo',
      email: 'demo.student',
      passwordHash: defaultStudentHash,
      fullName: 'Demo Student',
      role: 'student',
      classId: 'cls-10',
      rollNumber: 'DEMO-10-001',
      phone: '',
      guardianName: '',
      guardianPhone: '',
      monthlyFee: 0,
      approved: true,
      createdAt: daysAgo(1),
    },
  ];

  const pdfQuad = writeSeededPdf(
    'class10-quadratic-equations-handbook.pdf',
    'Quadratic Equations - Complete Formula & Problem Handbook',
    'Class 10 Board Foundation | Mathematics | Prepared by D3V3NDRA Faculty',
    [
      '1. Standard Form: ax^2 + bx + c = 0, where a != 0 and a, b, c are real numbers.',
      '2. Quadratic Formula: x = (-b +/- sqrt(b^2 - 4ac)) / (2a).',
      '3. Discriminant Analysis (D = b^2 - 4ac):',
      '   - D > 0 : Two distinct real roots.',
      '   - D = 0 : Two equal real roots (x = -b / 2a).',
      '   - D < 0 : No real roots (complex conjugate pair).',
      '4. Sum and Product of Roots:',
      '   - alpha + beta = -b / a',
      '   - alpha * beta = c / a',
      '5. Practice Set (Board Pattern):',
      '   Q1. Solve 2x^2 - 7x + 3 = 0 by completing the square.',
      '   Q2. Find k so that kx(x - 2) + 6 = 0 has two equal real roots.',
      '   Q3. A train travels 360 km at uniform speed; find speed if +5 km/h saves 1 hour.',
      '   Q4. Check whether (x + 1)^2 = 2(x - 3) represents a quadratic equation.',
      '6. Revision Checklist: Always verify roots by substituting back into the original equation.',
    ]
  );

  const pdfOptics = writeSeededPdf(
    'class10-light-reflection-refraction.pdf',
    'Light: Reflection, Spherical Mirrors & Snell Law Notes',
    'Class 10 Board Foundation | Science | Read-Only Exam Prep Pack',
    [
      '1. Laws of Reflection: Angle of incidence equals angle of reflection (i = r).',
      '2. Mirror Formula: 1/f = 1/v + 1/u   (Sign convention: New Cartesian).',
      '3. Linear Magnification for Mirrors: m = h_i / h_o = -v / u.',
      '4. Refractive Index: n_21 = sin(i) / sin(r) = speed in medium 1 / speed in medium 2.',
      '5. Lens Formula: 1/f = 1/v - 1/u   and   Power P = 1 / f(in metres) in Dioptre (D).',
      '6. Concave vs Convex Applications:',
      '   - Concave mirrors: Solar concentrators, dentist mirrors, headlights.',
      '   - Convex mirrors: Rear-view vehicle mirrors (always erect and diminished).',
      '7. Board Numerical Tip: Write given quantities with signs before substituting.',
    ]
  );

  const pdfPersonal = writeSeededPdf(
    'aarav-remedial-trigonometry-sheet.pdf',
    'Personalized Practice Sheet - Trigonometry Identities',
    'Assigned Individually to Aarav Sharma (D3V-10-014) | Mathematics',
    [
      'Focus Area: Trigonometric Identities & Heights and Distances',
      'Target: Improve accuracy on 4-mark proof questions before Pre-Board 1.',
      '1. Core Identities:',
      '   - sin^2(A) + cos^2(A) = 1',
      '   - 1 + tan^2(A) = sec^2(A)',
      '   - 1 + cot^2(A) = cosec^2(A)',
      '2. Assigned Problems (Submit solved notebook on Friday):',
      '   P1. Prove (cosec A - cot A)^2 = (1 - cos A) / (1 + cos A).',
      '   P2. Prove (sin A + cosec A)^2 + (cos A + sec A)^2 = 7 + tan^2 A + cot^2 A.',
      '   P3. From top of a 7 m building, angle of elevation of cable tower is 60 deg...',
    ]
  );

  const pdfElectro = writeSeededPdf(
    'class12-electrostatics-gauss-law.pdf',
    'Electrostatics, Electric Flux & Gauss Law Master Notes',
    'Class 12 Science & JEE | Physics | D3V3NDRA Edtech Solutions',
    [
      '1. Coulomb Law in Vector Form: F_12 = (1 / 4*pi*eps0) * (q1*q2 / r^2) r_hat.',
      '2. Electric Dipole Field:',
      '   - Axial point (r >> a): E = (1 / 4*pi*eps0) * (2p / r^3).',
      '   - Equatorial point (r >> a): E = (1 / 4*pi*eps0) * (p / r^3).',
      '3. Gauss Law: Integral(E . dA) = q_enclosed / eps0.',
      '4. Standard Field Derivations:',
      '   - Infinite line charge: E = lambda / (2 * pi * eps0 * r).',
      '   - Infinite plane sheet: E = sigma / (2 * eps0).',
      '   - Spherical conducting shell: E = 0 inside; E = kQ/r^2 outside.',
      '5. JEE Advanced Drill: Evaluate flux through one face of a cube with charge at corner.',
    ]
  );

  const pdfClass7Math = writeSeededPdf(
    'class7-maths-integers-simple-equations.pdf',
    'Class 7th Maths — Integers, Fractions & Simple Equations Notes',
    'Class 7th | Maths | Prepared by D3V3NDRA Faculty',
    [
      '1. Integers: Closure, Commutative, Associative & Distributive properties.',
      '2. Sign Rules for Multiplication & Division:',
      '   - (+) x (+) = (+),  (-) x (-) = (+),  (+) x (-) = (-).',
      '3. Fractions & Decimals: Multiplying fractions (a/b) x (c/d) = (ac)/(bd).',
      '4. Simple Equations: Transposing terms across the equals sign changes sign.',
      '5. Practice Set:',
      '   Q1. Solve 3x + 7 = 22.',
      '   Q2. Evaluate (-15) x 8 + (-15) x 2 using distributive property.',
    ]
  );

  const pdfClass7Phy = writeSeededPdf(
    'class7-physics-motion-time-heat.pdf',
    'Class 7th Physics — Motion, Time & Heat Transfer Handbook',
    'Class 7th | Physics | Prepared by D3V3NDRA Faculty',
    [
      '1. Speed = Distance / Time  (SI unit: m/s; common unit: km/h).',
      '2. Uniform vs Non-Uniform Motion: Straight line on a distance-time graph.',
      '3. Simple Pendulum: Time Period T = Total Time / Number of Oscillations.',
      '4. Heat Transfer Modes:',
      '   - Conduction (solids), Convection (liquids & gases), Radiation (no medium needed).',
      '5. Temperature Scales: Clinical thermometer range 35 C to 42 C.',
    ]
  );

  const pdfClass7Chem = writeSeededPdf(
    'class7-chemistry-acids-bases-physical-changes.pdf',
    'Class 7th Chemistry — Acids, Bases, Salts & Chemical Changes',
    'Class 7th | Chemistry | Prepared by D3V3NDRA Faculty',
    [
      '1. Acids turn blue litmus red; Bases turn red litmus blue.',
      '2. Natural Indicators: Litmus, Turmeric, China Rose petals.',
      '3. Neutralisation Reaction: Acid + Base -> Salt + Water + Heat.',
      '4. Physical vs Chemical Changes:',
      '   - Physical: Reversible, no new substance formed (e.g., melting of ice).',
      '   - Chemical: New substance formed (e.g., rusting of iron, burning magnesium).',
    ]
  );

  const pdfClass2Math = writeSeededPdf(
    'class2-maths-addition-subtraction-tables.pdf',
    'Class 2 Maths — Place Value, Addition, Subtraction & Tables',
    'Class 2 | Maths | Prepared by D3V3NDRA Faculty',
    [
      '1. Place Value (Hundreds, Tens, Ones): Example 345 = 300 + 40 + 5.',
      '2. Addition with Carry-Over: Align ones and tens columns carefully.',
      '3. Subtraction with Borrowing: Check your answer by adding back.',
      '4. Multiplication Tables (2 to 10): Practice skip-counting every day.',
      '5. Practice Sums:',
      '   Q1. Add 47 + 36.',
      '   Q2. Subtract 29 from 64.',
      '   Q3. Find 6 x 4 using repeated addition.',
    ]
  );

  const materials: MaterialItem[] = [
    {
      id: 'mat-1',
      title: 'Quadratic Equations — Complete Formula & Problem Handbook',
      description: 'Chapter 4 board notes with discriminant chart and solved 4-mark numericals.',
      subjectId: 'sub-10-math',
      classId: 'cls-10',
      studentId: null,
      fileType: 'pdf',
      fileName: pdfQuad,
      filePath: pdfQuad,
      downloadEnabled: true,
      uploadedVia: 'web',
      createdAt: hoursAgo(8),
    },
    {
      id: 'mat-2',
      title: 'Light: Reflection, Spherical Mirrors & Snell Law Notes',
      description: 'Protected view-only revision pack for upcoming Science unit test.',
      subjectId: 'sub-10-sci',
      classId: 'cls-10',
      studentId: null,
      fileType: 'pdf',
      fileName: pdfOptics,
      filePath: pdfOptics,
      downloadEnabled: false,
      uploadedVia: 'telegram',
      createdAt: hoursAgo(22),
    },
    {
      id: 'mat-3',
      title: 'Trigonometry Visual Derivation — Recorded Concept Session',
      description: '24-minute walkthrough of identity proofs and elevation word problems.',
      subjectId: 'sub-10-math',
      classId: 'cls-10',
      studentId: null,
      fileType: 'video_link',
      externalUrl: 'https://www.youtube.com/embed/M7lc1UVf-VE?rel=0&modestbranding=1',
      downloadEnabled: false,
      uploadedVia: 'web',
      createdAt: daysAgo(2),
    },
    {
      id: 'mat-4',
      title: 'Personalized Trigonometry Practice Sheet (Aarav)',
      description: 'Targeted 1-on-1 identity proof exercises prepared after weekly evaluation.',
      subjectId: 'sub-10-math',
      classId: 'cls-10',
      studentId: 'stu-aarav',
      fileType: 'pdf',
      fileName: pdfPersonal,
      filePath: pdfPersonal,
      downloadEnabled: true,
      uploadedVia: 'web',
      createdAt: hoursAgo(14),
    },
    {
      id: 'mat-5',
      title: 'Electrostatics & Gauss Law — Master Formula & Derivation PDF',
      description: 'Complete Class 12 & JEE Mains/Advanced Gauss Law problem taxonomy.',
      subjectId: 'sub-12-phy',
      classId: 'cls-12',
      studentId: null,
      fileType: 'pdf',
      fileName: pdfElectro,
      filePath: pdfElectro,
      downloadEnabled: true,
      uploadedVia: 'telegram',
      createdAt: hoursAgo(10),
    },
    {
      id: 'mat-6',
      title: 'Definite Integration & King Property — Video Lecture',
      description: 'High-yield JEE Calculus lecture covering symmetry properties and reduction.',
      subjectId: 'sub-12-math',
      classId: 'cls-12',
      studentId: null,
      fileType: 'video_link',
      externalUrl: 'https://www.youtube.com/embed/M7lc1UVf-VE?rel=0&modestbranding=1',
      downloadEnabled: false,
      uploadedVia: 'web',
      createdAt: daysAgo(3),
    },
    {
      id: 'mat-7-math',
      title: 'Integers, Fractions & Simple Equations — Chapter Notes',
      description: 'Core Class 7th Maths concepts with distributive law and equation practice problems.',
      subjectId: 'sub-7-math',
      classId: 'cls-7',
      studentId: null,
      fileType: 'pdf',
      fileName: pdfClass7Math,
      filePath: pdfClass7Math,
      downloadEnabled: true,
      uploadedVia: 'web',
      createdAt: daysAgo(2),
    },
    {
      id: 'mat-7-phy',
      title: 'Motion, Time & Heat Transfer — Foundation Handbook',
      description: 'Class 7th Physics notes on speed-time graphs, simple pendulums, and modes of heat transfer.',
      subjectId: 'sub-7-phy',
      classId: 'cls-7',
      studentId: null,
      fileType: 'pdf',
      fileName: pdfClass7Phy,
      filePath: pdfClass7Phy,
      downloadEnabled: true,
      uploadedVia: 'web',
      createdAt: daysAgo(2),
    },
    {
      id: 'mat-7-chem',
      title: 'Acids, Bases, Salts & Chemical Changes — Revision Sheet',
      description: 'Class 7th Chemistry summary covering litmus tests, neutralisation, and rusting prevention.',
      subjectId: 'sub-7-chem',
      classId: 'cls-7',
      studentId: null,
      fileType: 'pdf',
      fileName: pdfClass7Chem,
      filePath: pdfClass7Chem,
      downloadEnabled: true,
      uploadedVia: 'web',
      createdAt: daysAgo(1),
    },
    {
      id: 'mat-2-math',
      title: 'Place Value, Addition, Subtraction & Tables — Practice Notes',
      description: 'Class 2 Maths workbook with carry-over addition, borrowing subtraction, and tables 2–10.',
      subjectId: 'sub-2-math',
      classId: 'cls-2',
      studentId: null,
      fileType: 'pdf',
      fileName: pdfClass2Math,
      filePath: pdfClass2Math,
      downloadEnabled: true,
      uploadedVia: 'web',
      createdAt: daysAgo(1),
    },
  ];

  const documentViews: DocumentViewLog[] = [
    {
      id: 'view-1',
      documentId: 'mat-1',
      studentId: 'stu-rohan',
      studentName: 'Rohan Deshmukh',
      studentEmail: 'rohan@d3v3ndra.edu',
      viewedAt: hoursAgo(5),
      downloaded: true,
    },
    {
      id: 'view-2',
      documentId: 'mat-5',
      studentId: 'stu-ananya',
      studentName: 'Ananya Verma',
      studentEmail: 'ananya@d3v3ndra.edu',
      viewedAt: hoursAgo(3),
      downloaded: false,
    },
  ];

  const announcements: AnnouncementItem[] = [
    {
      id: 'ann-1',
      title: 'Pre-Board Anti-Copy Mock Assessment Live This Week',
      body: 'All students must complete their scheduled chapter assessment from a quiet desk. Right-click, copy-paste, and tab switching are monitored automatically; exceeding 3 tab switches auto-submits the test.',
      classId: null,
      studentId: null,
      priority: 'urgent',
      pinned: true,
      createdAt: hoursAgo(4),
    },
    {
      id: 'ann-2',
      title: 'Class 10 Doubt Clearing Clinic — Saturday 5:00 PM',
      body: 'Bring your solved Quadratic Equations handbook. We will cover Board Case-Study problems and Trigonometry proof shortcuts.',
      classId: 'cls-10',
      studentId: null,
      priority: 'normal',
      pinned: false,
      createdAt: hoursAgo(18),
    },
    {
      id: 'ann-3',
      title: 'Class 12 Physics Numerical Marathon & Lab Viva Prep',
      body: 'Electrostatics Gauss Law derivations uploaded via Telegram. Download and revise before Sunday morning session.',
      classId: 'cls-12',
      studentId: null,
      priority: 'normal',
      pinned: true,
      createdAt: hoursAgo(11),
    },
    {
      id: 'ann-7-welcome',
      title: 'Class 7th Maths, Physics & Chemistry Notes Uploaded',
      body: 'Chapter handbooks for Integers & Simple Equations (Maths), Motion & Heat (Physics), and Acids, Bases & Salts (Chemistry) are now available in your Library.',
      classId: 'cls-7',
      studentId: null,
      priority: 'normal',
      pinned: true,
      createdAt: hoursAgo(6),
    },
    {
      id: 'ann-2-welcome',
      title: 'Class 2 Maths Practice Workbook & Quiz Ready',
      body: 'Place Value, Addition, Subtraction, and Multiplication Tables practice notes are now available in your Maths Library.',
      classId: 'cls-2',
      studentId: null,
      priority: 'normal',
      pinned: true,
      createdAt: hoursAgo(5),
    },
  ];

  const makeInvoice = (
    id: string,
    studentId: string,
    invoiceCode: string,
    title: string,
    billingPeriod: string,
    amountInr: number,
    dueDate: string,
    status: FeeInvoice['status'],
    utrReference: string | null = null,
    paymentNote: string | null = null,
    submittedAt: string | null = null,
    verifiedAt: string | null = null
  ): Omit<FeeInvoice, 'qrDataUrl'> => ({
    id,
    studentId,
    invoiceCode,
    title,
    billingPeriod,
    amountInr,
    dueDate,
    upiId,
    upiPayeeName: upiName,
    upiUri: buildUpiPaymentUri({
      pa: upiId,
      pn: upiName,
      am: amountInr,
      tn: `${invoiceCode} ${billingPeriod}`,
      tr: invoiceCode.replace(/[^A-Za-z0-9]/g, ''),
    }),
    status,
    utrReference,
    paymentNote,
    submittedAt,
    verifiedAt,
    adminRemarks: null,
    createdAt: daysAgo(12),
  });

  const invoices: Omit<FeeInvoice, 'qrDataUrl'>[] = [
    makeInvoice(
      'inv-aarav-nov',
      'stu-aarav',
      'INV-2026-1014',
      'November Monthly Tuition Fee',
      'Nov 2026',
      4500,
      '2026-12-05',
      'due'
    ),
    makeInvoice(
      'inv-aarav-oct',
      'stu-aarav',
      'INV-2026-0914',
      'October Monthly Tuition Fee',
      'Oct 2026',
      4500,
      '2026-10-05',
      'paid',
      '428910394812',
      'Paid via GPay',
      daysAgo(48),
      daysAgo(47)
    ),
    makeInvoice(
      'inv-ananya-nov',
      'stu-ananya',
      'INV-2026-1207',
      'November JEE + Board Tuition Fee',
      'Nov 2026',
      6200,
      '2026-12-05',
      'due'
    ),
    makeInvoice(
      'inv-ananya-lab',
      'stu-ananya',
      'INV-2026-1207B',
      'Physics Test Series & Lab Kit Fee',
      'Term 2',
      1200,
      '2026-11-30',
      'pending_verification',
      '432819402811',
      'Paid via PhonePe',
      hoursAgo(6),
      null
    ),
    makeInvoice(
      'inv-rohan-nov',
      'stu-rohan',
      'INV-2026-1022',
      'November Tuition + Test Pack',
      'Nov 2026',
      4800,
      '2026-12-05',
      'pending_verification',
      '432910482715',
      'Paid from father UPI',
      hoursAgo(9),
      null
    ),
  ];

  const tests: StoredTest[] = [
    {
      id: 'tst-10-math',
      title: 'Class 10 Mathematics — Quadratic Equations & Trigonometry Unit Test',
      description: 'Proctored 15-minute objective test. Copy-paste, right-click, and tab switching are strictly restricted.',
      classId: 'cls-10',
      subjectId: 'sub-10-math',
      durationMinutes: 15,
      passingPercent: 50,
      maxViolations: 3,
      isPublished: true,
      createdAt: daysAgo(2),
      questions: [
        {
          id: 'q-10-1',
          prompt: 'If the quadratic equation 2x² + kx + 3 = 0 has two equal real roots, what is the value of k²?',
          options: ['12', '24', '36', '18'],
          correctIndex: 1,
          marks: 2,
          topic: 'Discriminant & Nature of Roots',
        },
        {
          id: 'q-10-2',
          prompt: 'For ax² + bx + c = 0 (a ≠ 0), the sum of roots α + β equals:',
          options: ['b / a', '-b / a', 'c / a', '-c / a'],
          correctIndex: 1,
          marks: 2,
          topic: 'Roots & Coefficients Relations',
        },
        {
          id: 'q-10-3',
          prompt: 'What is the value of 9 sec²A − 9 tan²A for any acute angle A?',
          options: ['1', '0', '9', '8'],
          correctIndex: 2,
          marks: 2,
          topic: 'Trigonometric Identities',
        },
        {
          id: 'q-10-4',
          prompt: 'If sin θ = 3/5 and θ is acute, then cos θ equals:',
          options: ['4/5', '3/4', '5/4', '2/5'],
          correctIndex: 0,
          marks: 2,
          topic: 'Trigonometric Ratios',
        },
        {
          id: 'q-10-5',
          prompt: 'When the discriminant D = b² − 4ac is strictly negative (D < 0), the quadratic equation has:',
          options: [
            'Two equal real roots',
            'Two distinct rational roots',
            'No real roots',
            'One real root at zero',
          ],
          correctIndex: 2,
          marks: 2,
          topic: 'Discriminant & Nature of Roots',
        },
      ],
    },
    {
      id: 'tst-12-phy',
      title: 'Class 12 Physics — Electrostatics & Gauss Law Proctored Quiz',
      description: 'Timed JEE/Board conceptual checkpoint covering electric flux, dipoles, and spherical shells.',
      classId: 'cls-12',
      subjectId: 'sub-12-phy',
      durationMinutes: 20,
      passingPercent: 50,
      maxViolations: 3,
      isPublished: true,
      createdAt: daysAgo(1),
      questions: [
        {
          id: 'q-12-1',
          prompt: 'Inside a uniformly charged hollow conducting sphere in electrostatic equilibrium, the electric field is:',
          options: ['Proportional to r', 'Inversely proportional to r²', 'Zero everywhere inside', 'Constant non-zero'],
          correctIndex: 2,
          marks: 4,
          topic: 'Gauss Law & Conductors',
        },
        {
          id: 'q-12-2',
          prompt: 'The SI unit of electric flux Φ = E · A is:',
          options: ['N·m²/C', 'N/C', 'C·m', 'V/m'],
          correctIndex: 0,
          marks: 4,
          topic: 'Electric Flux & SI Units',
        },
        {
          id: 'q-12-3',
          prompt: 'The ratio of electric field magnitude at an axial point to an equatorial point at the same large distance r from a short dipole is:',
          options: ['1 : 1', '1 : 2', '2 : 1', '4 : 1'],
          correctIndex: 2,
          marks: 4,
          topic: 'Electric Dipole Fields',
        },
      ],
    },
    {
      id: 'tst-7-math',
      title: 'Class 7th Maths — Integers & Simple Equations Checkpoint',
      description: 'Timed 15-minute Class 7th Maths objective quiz covering integer operations and linear equations.',
      classId: 'cls-7',
      subjectId: 'sub-7-math',
      durationMinutes: 15,
      passingPercent: 50,
      maxViolations: 3,
      isPublished: true,
      createdAt: daysAgo(1),
      questions: [
        {
          id: 'q-7-1',
          prompt: 'What is the value of (-12) × 4 + (-12) × 6?',
          options: ['-120', '120', '-24', '-72'],
          correctIndex: 0,
          marks: 2,
          topic: 'Integer Properties',
        },
        {
          id: 'q-7-2',
          prompt: 'If 3x + 7 = 22, what is the value of x?',
          options: ['3', '4', '5', '6'],
          correctIndex: 2,
          marks: 2,
          topic: 'Simple Equations',
        },
        {
          id: 'q-7-3',
          prompt: 'Which fraction is equivalent to 3/4 × 8/9?',
          options: ['1/2', '2/3', '3/8', '4/9'],
          correctIndex: 1,
          marks: 2,
          topic: 'Fractions & Decimals',
        },
        {
          id: 'q-7-4',
          prompt: 'A car covers 120 km in 2 hours at uniform speed. What is its speed?',
          options: ['40 km/h', '50 km/h', '60 km/h', '80 km/h'],
          correctIndex: 2,
          marks: 2,
          topic: 'Speed & Proportion',
        },
      ],
    },
    {
      id: 'tst-2-math',
      title: 'Class 2 Maths — Numbers, Addition & Tables Checkpoint',
      description: 'Fun 10-minute Class 2 Maths quiz covering place value, addition, subtraction, and tables.',
      classId: 'cls-2',
      subjectId: 'sub-2-math',
      durationMinutes: 10,
      passingPercent: 50,
      maxViolations: 3,
      isPublished: true,
      createdAt: daysAgo(1),
      questions: [
        {
          id: 'q-2-1',
          prompt: 'What is 47 + 36?',
          options: ['73', '83', '84', '93'],
          correctIndex: 1,
          marks: 2,
          topic: 'Addition with Carry-Over',
        },
        {
          id: 'q-2-2',
          prompt: 'What is 64 − 29?',
          options: ['35', '36', '45', '25'],
          correctIndex: 0,
          marks: 2,
          topic: 'Subtraction with Borrowing',
        },
        {
          id: 'q-2-3',
          prompt: 'What is the place value of 4 in the number 345?',
          options: ['4', '40', '400', '45'],
          correctIndex: 1,
          marks: 2,
          topic: 'Place Value',
        },
        {
          id: 'q-2-4',
          prompt: 'What is 6 × 4?',
          options: ['18', '20', '24', '28'],
          correctIndex: 2,
          marks: 2,
          topic: 'Multiplication Tables',
        },
      ],
    },
  ];

  const scores: ScoreRecord[] = [
    {
      id: 'scr-1',
      studentId: 'stu-aarav',
      testId: null,
      subjectName: 'Mathematics',
      testName: 'Polynomials & Linear Equations Diagnostic',
      marksScored: 22,
      marksTotal: 25,
      percentage: 88,
      remarks: 'Strong algebraic accuracy; keep revising word problems.',
      gradedAt: daysAgo(14),
    },
    {
      id: 'scr-2',
      studentId: 'stu-aarav',
      testId: null,
      subjectName: 'Science',
      testName: 'Chemical Reactions & Equations Test',
      marksScored: 19,
      marksTotal: 25,
      percentage: 76,
      remarks: 'Good balancing steps; memorize redox definitions.',
      gradedAt: daysAgo(7),
    },
    {
      id: 'scr-peer-rohan-1',
      studentId: 'stu-rohan',
      testId: null,
      subjectName: 'Mathematics',
      testName: 'Polynomials & Linear Equations Diagnostic',
      marksScored: 17,
      marksTotal: 25,
      percentage: 68,
      remarks: 'Revise factorization signs and graph slopes.',
      gradedAt: daysAgo(14),
    },
    {
      id: 'scr-peer-rohan-2',
      studentId: 'stu-rohan',
      testId: null,
      subjectName: 'Science',
      testName: 'Chemical Reactions & Equations Test',
      marksScored: 16,
      marksTotal: 25,
      percentage: 64,
      remarks: 'Practice displacement reaction equations.',
      gradedAt: daysAgo(7),
    },
    {
      id: 'scr-peer-rohan-3',
      studentId: 'stu-rohan',
      testId: 'tst-10-math',
      subjectName: 'Mathematics',
      testName: 'Class 10 Mathematics — Quadratic Equations & Trigonometry Unit Test',
      marksScored: 6,
      marksTotal: 10,
      percentage: 60,
      remarks: 'Passed proctored assessment cleanly.',
      gradedAt: daysAgo(2),
    },
    {
      id: 'scr-peer-meera-1',
      studentId: 'stu-meera',
      testId: null,
      subjectName: 'Mathematics',
      testName: 'Polynomials & Linear Equations Diagnostic',
      marksScored: 24,
      marksTotal: 25,
      percentage: 96,
      remarks: 'Outstanding board precision across all steps.',
      gradedAt: daysAgo(14),
    },
    {
      id: 'scr-peer-meera-2',
      studentId: 'stu-meera',
      testId: null,
      subjectName: 'Science',
      testName: 'Chemical Reactions & Equations Test',
      marksScored: 22,
      marksTotal: 25,
      percentage: 88,
      remarks: 'Clear explanations and balanced equations.',
      gradedAt: daysAgo(7),
    },
    {
      id: 'scr-peer-meera-3',
      studentId: 'stu-meera',
      testId: 'tst-10-math',
      subjectName: 'Mathematics',
      testName: 'Class 10 Mathematics — Quadratic Equations & Trigonometry Unit Test',
      marksScored: 8,
      marksTotal: 10,
      percentage: 80,
      remarks: 'Passed proctored assessment cleanly.',
      gradedAt: daysAgo(2),
    },
    {
      id: 'scr-3',
      studentId: 'stu-ananya',
      testId: null,
      subjectName: 'Physics',
      testName: 'Coulomb Law & Superposition JEE Drill',
      marksScored: 36,
      marksTotal: 40,
      percentage: 90,
      remarks: 'Excellent vector decomposition speed.',
      gradedAt: daysAgo(5),
    },
    {
      id: 'scr-peer-kabir-1',
      studentId: 'stu-kabir',
      testId: null,
      subjectName: 'Physics',
      testName: 'Coulomb Law & Superposition JEE Drill',
      marksScored: 30,
      marksTotal: 40,
      percentage: 75,
      remarks: 'Solid fundamentals; watch unit conversions.',
      gradedAt: daysAgo(5),
    },
    {
      id: 'scr-peer-kabir-2',
      studentId: 'stu-kabir',
      testId: 'tst-12-phy',
      subjectName: 'Physics',
      testName: 'Class 12 Physics — Electrostatics & Gauss Law Proctored Quiz',
      marksScored: 8,
      marksTotal: 12,
      percentage: 66.67,
      remarks: 'Passed proctored assessment cleanly.',
      gradedAt: daysAgo(1),
    },
  ];

  const telegramLogs: TelegramLogEntry[] = [
    {
      id: 'tg-log-1',
      chatId: process.env.TELEGRAM_ADMIN_CHAT_ID || '987654321',
      action: 'PDF Upload',
      fileName: pdfOptics,
      status: 'published',
      summary: 'Published to Class 10 Board Foundation · Science (Downloads: Off)',
      createdAt: hoursAgo(22),
    },
    {
      id: 'tg-log-2',
      chatId: process.env.TELEGRAM_ADMIN_CHAT_ID || '987654321',
      action: 'PDF Upload',
      fileName: pdfElectro,
      status: 'published',
      summary: 'Published to Class 12 Science & JEE · Physics (Downloads: On)',
      createdAt: hoursAgo(10),
    },
  ];

  const defaultFeeConfig = {
    'cls-2': {
      'sub-2-math': { monthlyFee: 2500, currency: 'INR', description: 'Class 2 Maths - Place Value, Addition, Subtraction & Tables' }
    },
    'cls-7': {
      'sub-7-math': { monthlyFee: 3500, currency: 'INR', description: 'Class 7 Maths - Integers, Fractions & Simple Equations' },
      'sub-7-phy': { monthlyFee: 3000, currency: 'INR', description: 'Class 7 Physics - Motion, Time & Heat Transfer' },
      'sub-7-chem': { monthlyFee: 3000, currency: 'INR', description: 'Class 7 Chemistry - Acids, Bases, Salts & Chemical Changes' }
    },
    'cls-10': {
      'sub-10-math': { monthlyFee: 4500, currency: 'INR', description: 'Class 10 Maths - Quadratic Equations, Trigonometry, Polynomials' },
      'sub-10-sci': { monthlyFee: 4500, currency: 'INR', description: 'Class 10 Science - Physics, Chemistry, Biology' },
      'sub-10-eng': { monthlyFee: 3000, currency: 'INR', description: 'Class 10 English - Grammar, Literature & Writing' }
    },
    'cls-12': {
      'sub-12-phy': { monthlyFee: 5500, currency: 'INR', description: 'Class 12 Physics - Electrostatics, Magnetism, Optics, Modern Physics' },
      'sub-12-math': { monthlyFee: 5500, currency: 'INR', description: 'Class 12 Maths - Calculus, Algebra, Vectors, Probability' },
      'sub-12-chem': { monthlyFee: 5000, currency: 'INR', description: 'Class 12 Chemistry - Physical, Organic, Inorganic Chemistry' }
    }
  };

  return {
    settings: {
      adminClaimedEmail: null,
      adminClaimedHash: null,
      instituteUpiId: upiId,
      instituteUpiName: upiName,
      feeConfig: defaultFeeConfig,
    },
    classes,
    subjects,
    users,
    materials,
    documentViews,
    announcements,
    announcementReads: {},
    invoices,
    tests,
    activeExamSessions: {},
    attempts: [],
    scores,
    telegramSessions: {},
    telegramLogs,
    enquiries: [],
  };
}

let memoryStore: PortalDatabase | null = null;

export function getStore(): PortalDatabase {
  if (memoryStore) return memoryStore;
  ensureDirs();
  if (fs.existsSync(STORE_PATH)) {
    try {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      memoryStore = JSON.parse(raw) as PortalDatabase;
      let upgraded = false;
      if (!memoryStore.activeExamSessions) {
        memoryStore.activeExamSessions = {};
        upgraded = true;
      }
      if (!Array.isArray(memoryStore.enquiries)) {
        memoryStore.enquiries = [];
        upgraded = true;
      }

      // Non-destructively hydrate seeded cohort peers & question topics on older store files
      const topicByQId: Record<string, string> = {
        'q-10-1': 'Discriminant & Nature of Roots',
        'q-10-2': 'Roots & Coefficients Relations',
        'q-10-3': 'Trigonometric Identities',
        'q-10-4': 'Trigonometric Ratios',
        'q-10-5': 'Discriminant & Nature of Roots',
        'q-12-1': 'Gauss Law & Conductors',
        'q-12-2': 'Electric Flux & SI Units',
        'q-12-3': 'Electric Dipole Fields',
      };
      for (const tst of memoryStore.tests) {
        for (const q of tst.questions) {
          if (!q.topic && topicByQId[q.id]) {
            q.topic = topicByQId[q.id];
            upgraded = true;
          }
        }
      }

      // NOTE: seed cohort peers are intentionally NOT re-hydrated here.
      // Re-adding them on every boot resurrected deleted demo students.

      // Non-destructively hydrate Class 7th, Maths/Physics/Chemistry, and student Arjun Mayank (DSMG7@12)
      if (!memoryStore.users.some((u) => u.id === 'stu-arjun-mayank')) {
        const freshSeed = createInitialSeed();
        for (const cls of freshSeed.classes) {
          if (!memoryStore.classes.some((c) => c.id === cls.id)) {
            memoryStore.classes.push(cls);
          }
        }
        for (const sub of freshSeed.subjects) {
          if (!memoryStore.subjects.some((s) => s.id === sub.id)) {
            memoryStore.subjects.push(sub);
          }
        }
        const arjun = freshSeed.users.find((u) => u.id === 'stu-arjun-mayank');
        if (arjun) {
          memoryStore.users.push(arjun);
        }
        for (const mat of freshSeed.materials) {
          if (mat.classId === 'cls-7' && !memoryStore.materials.some((m) => m.id === mat.id)) {
            memoryStore.materials.push(mat);
          }
        }
        for (const ann of freshSeed.announcements) {
          if (ann.classId === 'cls-7' && !memoryStore.announcements.some((a) => a.id === ann.id)) {
            memoryStore.announcements.push(ann);
          }
        }
        for (const tst of freshSeed.tests) {
          if (tst.classId === 'cls-7' && !memoryStore.tests.some((t) => t.id === tst.id)) {
            memoryStore.tests.push(tst);
          }
        }
        upgraded = true;
      }

      // Non-destructively hydrate Class 2, Maths, and student Aryansh Mayank (DSMG2@01)
      if (!memoryStore.users.some((u) => u.id === 'stu-aryansh-mayank')) {
        const freshSeed = createInitialSeed();
        for (const cls of freshSeed.classes) {
          if (!memoryStore.classes.some((c) => c.id === cls.id)) {
            memoryStore.classes.push(cls);
          }
        }
        for (const sub of freshSeed.subjects) {
          if (!memoryStore.subjects.some((s) => s.id === sub.id)) {
            memoryStore.subjects.push(sub);
          }
        }
        const aryansh = freshSeed.users.find((u) => u.id === 'stu-aryansh-mayank');
        if (aryansh) {
          memoryStore.users.push(aryansh);
        }
        for (const mat of freshSeed.materials) {
          if (mat.classId === 'cls-2' && !memoryStore.materials.some((m) => m.id === mat.id)) {
            memoryStore.materials.push(mat);
          }
        }
        for (const ann of freshSeed.announcements) {
          if (ann.classId === 'cls-2' && !memoryStore.announcements.some((a) => a.id === ann.id)) {
            memoryStore.announcements.push(ann);
          }
        }
        for (const tst of freshSeed.tests) {
          if (tst.classId === 'cls-2' && !memoryStore.tests.some((t) => t.id === tst.id)) {
            memoryStore.tests.push(tst);
          }
        }
        upgraded = true;
      }

      // Non-destructively hydrate the public demo account (no personal data)
      if (!memoryStore.users.some((u) => u.id === 'stu-demo')) {
        const freshSeed = createInitialSeed();
        const demo = freshSeed.users.find((u) => u.id === 'stu-demo');
        if (demo) {
          memoryStore.users.push(demo);
          upgraded = true;
        }
      }

      // Environment settings win over the persisted store, so changing
      // INSTITUTE_UPI_ID on the host takes effect without a data migration.
      const envUpiId = process.env.INSTITUTE_UPI_ID?.trim();
      if (envUpiId && memoryStore.settings.instituteUpiId !== envUpiId) {
        memoryStore.settings.instituteUpiId = envUpiId;
        upgraded = true;
      }
      const envUpiName = process.env.INSTITUTE_UPI_NAME?.trim();
      if (envUpiName && memoryStore.settings.instituteUpiName !== envUpiName) {
        memoryStore.settings.instituteUpiName = envUpiName;
        upgraded = true;
      }

      if (upgraded) {
        saveStore();
      }
      // Ensure seeded PDFs exist on disk if container restarted
      for (const m of memoryStore.materials) {
        if (m.fileType === 'pdf' && m.filePath) {
          const fp = path.resolve(UPLOADS_DIR, path.basename(m.filePath));
          if (fp.startsWith(UPLOADS_DIR + path.sep) && !fs.existsSync(fp)) {
            const buf = createStudyNotePdfBuffer({
              title: m.title,
              subtitle: 'D3V3NDRA Classes Study Resource',
              lines: [m.description || 'Official class study note PDF.'],
            });
            fs.writeFileSync(fp, buf);
          }
        }
      }
      return memoryStore;
    } catch {
      // Fallback to fresh seed if JSON corrupted
    }
  }
  memoryStore = createInitialSeed();
  saveStore();
  return memoryStore;
}

export function saveStore(): void {
  if (!memoryStore) return;
  ensureDirs();
  const tmpPath = `${STORE_PATH}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(memoryStore, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
  scheduleSupabasePersist();
}

// ─── SUPABASE DURABLE STORAGE ────────────────────────────────────────────────
// The local JSON file is a working copy. When Supabase is configured it becomes
// the source of truth so state survives redeploys on hosts without a disk.
const SUPABASE_SYNC_DELAY_MS = 600;
let supabaseSyncTimer: ReturnType<typeof setTimeout> | null = null;
let supabaseSyncInFlight = false;
let supabaseSyncQueued = false;
let supabaseStoreActive = false;
let supabaseStoreError: string | null = null;

/** True only after Supabase hydration actually succeeded. */
export function isSupabaseStoreActive(): boolean {
  return supabaseStoreActive;
}

function supabaseConfigIssue(): string | null {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url) return 'missing_url';
  if (!url.startsWith('https://')) return 'invalid_url';
  if (!key) return 'missing_service_key';
  if (key.length <= 20) return 'invalid_service_key';
  return null;
}

function classifySupabaseError(err: unknown): string {
  const message = (err instanceof Error ? err.message : String(err)).toLowerCase();
  if (message.includes('does not exist') || message.includes('42p01') || message.includes('schema cache')) {
    return 'table_missing';
  }
  if (message.includes('permission denied') || message.includes('row-level security') || message.includes('42501')) {
    return 'permission_denied';
  }
  if (message.includes('invalid api key') || message.includes('jwt') || message.includes('unauthorized')) {
    return 'invalid_key';
  }
  if (message.includes('fetch failed') || message.includes('enotfound') || message.includes('timeout')) {
    return 'unreachable';
  }
  return 'error';
}

export interface SupabaseStoreDiagnostics {
  configured: boolean;
  active: boolean;
  reason: string | null;
}

/** Safe-to-expose storage diagnostics (no URLs, keys or error text). */
export function getSupabaseStoreDiagnostics(): SupabaseStoreDiagnostics {
  const configIssue = supabaseConfigIssue();
  return {
    configured: configIssue === null,
    active: supabaseStoreActive,
    reason: supabaseStoreActive ? null : (configIssue ?? supabaseStoreError ?? 'pending'),
  };
}

function isPortalDatabase(value: unknown): value is PortalDatabase {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<PortalDatabase>;
  return Boolean(
    candidate.settings &&
      typeof candidate.settings === 'object' &&
      Array.isArray(candidate.users) &&
      Array.isArray(candidate.classes) &&
      Array.isArray(candidate.subjects) &&
      Array.isArray(candidate.tests)
  );
}

function scheduleSupabasePersist(): void {
  if (!memoryStore || !isSupabaseStoreEnabled()) return;
  if (supabaseSyncTimer) return;
  supabaseSyncTimer = setTimeout(() => {
    supabaseSyncTimer = null;
    void flushSupabasePersist();
  }, SUPABASE_SYNC_DELAY_MS);
}

async function flushSupabasePersist(): Promise<void> {
  if (!memoryStore || !isSupabaseStoreEnabled()) return;
  if (supabaseSyncInFlight) {
    supabaseSyncQueued = true;
    return;
  }
  supabaseSyncInFlight = true;
  try {
    await saveStoreSnapshot(memoryStore);
  } catch (err) {
    console.error('[store] Supabase sync failed:', err instanceof Error ? err.message : err);
  } finally {
    supabaseSyncInFlight = false;
    if (supabaseSyncQueued) {
      supabaseSyncQueued = false;
      scheduleSupabasePersist();
    }
  }
}

/**
 * Pulls the latest state from Supabase into the local working copy.
 * Must be awaited before the first `getStore()` call.
 *
 * If the remote table does not exist yet (or the project is briefly
 * unreachable), it retries in the background for a few minutes so that
 * creating the table is enough — no redeploy required.
 */
const HYDRATION_MAX_RETRIES = 12;
const HYDRATION_RETRY_MS = 20_000;
let hydrationRetries = 0;
let hydrationRetryTimer: ReturnType<typeof setTimeout> | null = null;

function scheduleHydrationRetry(): void {
  if (supabaseStoreActive || hydrationRetryTimer) return;
  if (hydrationRetries >= HYDRATION_MAX_RETRIES) return;
  hydrationRetryTimer = setTimeout(() => {
    hydrationRetryTimer = null;
    hydrationRetries += 1;
    void hydrateStoreFromSupabase();
  }, HYDRATION_RETRY_MS);
}

function markHydrated(): void {
  supabaseStoreActive = true;
  supabaseStoreError = null;
  if (hydrationRetryTimer) {
    clearTimeout(hydrationRetryTimer);
    hydrationRetryTimer = null;
  }
}

export async function hydrateStoreFromSupabase(): Promise<void> {
  const configIssue = supabaseConfigIssue();
  if (configIssue) {
    console.log(`[store] Supabase storage not configured (${configIssue}); using local JSON file.`);
    return;
  }
  try {
    const snapshot = await loadStoreSnapshot<unknown>();
    if (snapshot != null) {
      if (!isPortalDatabase(snapshot)) {
        throw new Error('remote snapshot does not look like a portal database');
      }
      ensureDirs();
      const tmpPath = `${STORE_PATH}.${crypto.randomBytes(4).toString('hex')}.tmp`;
      fs.writeFileSync(tmpPath, JSON.stringify(snapshot, null, 2), 'utf8');
      fs.renameSync(tmpPath, STORE_PATH);
      memoryStore = null;
      markHydrated();
      console.log('[store] Loaded portal state from Supabase.');
      return;
    }
    const db = getStore();
    await saveStoreSnapshot(db);
    markHydrated();
    console.log('[store] Supabase table was empty — uploaded the current local state.');
  } catch (err) {
    supabaseStoreError = classifySupabaseError(err);
    console.error(
      `[store] Supabase hydration failed (${supabaseStoreError}); continuing with the local JSON file:`,
      err instanceof Error ? err.message : err
    );
    if (supabaseStoreError === 'table_missing' || supabaseStoreError === 'unreachable') {
      scheduleHydrationRetry();
    }
  }
}

export function newId(prefix: string): string {
  return `${prefix}-${crypto.randomBytes(6).toString('hex')}`;
}
