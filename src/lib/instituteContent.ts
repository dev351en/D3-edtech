/**
 * Single source of truth for D3V3NDRA Classes institutional content.
 *
 * All public-facing figures, qualifications, facilities, policies and contact
 * details live here so they can be updated in one place without drifting
 * between the landing page, metadata and structured data.
 *
 * Figures reflect the verified institutional data:
 *  - 172+ students taught across the first two academic years
 *  - 21 students enrolled in the current 2026 (third) academic session
 *  - 30 NEET, 50 JEE Main and 21 JEE Advanced qualifiers
 *  - Educator: IIT Gandhinagar M.Sc. Chemistry (CGPA 8.45), IIT JAM AIR 403
 */

export const CONTACT = {
  phoneDisplay: '+91 87798 51143',
  phoneE164: '+918779851143',
  telHref: 'tel:+918779851143',
  whatsappHref: 'https://wa.me/918779851143',
} as const;

export const BRAND = {
  name: 'D3V3NDRA Classes',
  legalName: 'D3V3NDRA Edtech Solutions',
  tagline: 'Learn from an IITian',
  logoSrc: '/assets/aistudio/image_b4e16012.png',
  founderName: 'Devendra Dubey',
  location: 'Gandhinagar, Gujarat',
} as const;

export const HERO = {
  eyebrow: '',
  /** Short enough to hold two or three lines at display size. */
  title: 'Learn from an IITian',
  lead:
    'I teach for all classes from 1–12th, NEET, JEE, Olympiads in subjects: Maths, Science, Social Sciences.',
  support:
    'Every chapter ends in an assessment, and every assessment ends in a plan for what we do next.',
  primaryAction: 'Start an admission enquiry',
  secondaryAction: 'Meet Devendra Dubey',
} as const;

/**
 * Primary navigation. `wide` links only appear once the header has room for
 * them (xl and up); below that they stay in the sheet and the footer.
 */
export interface NavLink {
  href: string;
  label: string;
  wide?: boolean;
}

export const NAV_LINKS: NavLink[] = [
  { href: '#classes', label: 'Classes' },
  { href: '#educator', label: 'Educator' },
  { href: '#how-we-teach', label: 'How We Teach' },
  { href: '#results', label: 'Results' },
  { href: '#what-you-get', label: 'What You Get', wide: true },
  { href: '#admissions', label: 'Admissions' },
  { href: '#faq', label: 'FAQ', wide: true },
];

export const METRICS = {
  /** Students taught across the first two academic years. */
  taughtFirstTwoYears: 172,
  /** Students enrolled in the current 2026 (third) academic session. */
  enrolled2026: 21,
  neetQualified: 30,
  jeeMainQualified: 50,
  jeeAdvancedQualified: 21,
  iitJamRank: 403,
} as const;

export const STATS = [
  {
    key: 'taught',
    value: METRICS.taughtFirstTwoYears,
    suffix: '+',
    label: 'Students Taught',
    detail: 'Across our first two academic years',
  },
  {
    key: 'enrolled',
    value: METRICS.enrolled2026,
    suffix: '',
    label: 'Students Enrolled',
    detail: 'Current 2026 session · third year',
  },
  {
    key: 'neet',
    value: METRICS.neetQualified,
    suffix: '',
    label: 'NEET Qualified',
    detail: 'Students associated with the institute',
  },
  {
    key: 'jeemain',
    value: METRICS.jeeMainQualified,
    suffix: '',
    label: 'JEE Main Qualified',
    detail: 'National engineering entrance',
  },
  {
    key: 'jeeadvanced',
    value: METRICS.jeeAdvancedQualified,
    suffix: '',
    label: 'JEE Advanced Qualified',
    detail: 'One of India\'s toughest exams',
  },
  {
    key: 'jam',
    value: METRICS.iitJamRank,
    suffix: '',
    label: 'IIT JAM All India Rank',
    detail: 'Educator\'s own achievement',
  },
] as const;

export interface CourseClass {
  grade: number;
  /** Card title. Kept identical to the matching enquiry option. */
  name: string;
  /** One-line descriptor shown under the title. */
  track: string;
  /** Must exist in `CLASS_OPTIONS` so a card can prefill the form. */
  formValue: string;
  focus: string;
  subjects: string[];
}

/** Mirrors the verified course catalogue used by the portal. */
export const COURSE_CATALOGUE: CourseClass[] = [
  {
    grade: 1,
    name: 'Classes 1–5',
    track: 'Primary foundations',
    formValue: 'Class 2',
    focus: 'Number sense, reading confidence, curiosity about the world.',
    subjects: ['Maths', 'Science', 'English', 'Social Studies'],
  },
  {
    grade: 6,
    name: 'Classes 6–8',
    track: 'Middle-school foundations',
    formValue: 'Class 7',
    focus: 'The three sciences start to separate. We keep them connected.',
    subjects: ['Maths', 'Physics', 'Chemistry', 'Biology', 'Social Sciences'],
  },
  {
    grade: 9,
    name: 'Classes 9–10',
    track: 'Board foundation',
    formValue: 'Class 10',
    focus: 'Board examination readiness, built on understanding rather than recall.',
    subjects: ['Mathematics', 'Science', 'English', 'Social Sciences'],
  },
  {
    grade: 11,
    name: 'Classes 11–12',
    track: 'Boards + JEE / NEET',
    formValue: 'Class 12 Science',
    focus: 'Boards and competitive preparation taught as one programme, not two.',
    subjects: ['Physics', 'Calculus & Algebra', 'Chemistry', 'Biology'],
  },
];

export interface EducatorQualification {
  title: string;
  institution: string;
  affiliation?: string;
  department?: string;
  grade?: string;
  rank?: string;
}

export const EDUCATOR = {
  heading: 'Meet Your Educator',
  intro:
    'I am Devendra Dubey. I hold an M.Sc. in Chemistry from IIT Gandhinagar and an undergraduate degree from DSPM\'s K. V. Pendharkar College, University of Mumbai. I teach by explaining the reasoning first, then checking whether it actually stuck.',
  qualifications: [
    {
      title: 'Master of Science in Chemistry',
      institution: 'Indian Institute of Technology Gandhinagar (IIT Gandhinagar)',
      department: 'Department of Chemistry',
      grade: 'CGPA 8.45',
    },
    {
      title: "Bachelor's Degree",
      institution: "DSPM's K. V. Pendharkar College",
      affiliation: 'Affiliated with the University of Mumbai',
      grade: 'CGPA 9.95',
    },
    {
      title: 'IIT Joint Admission Test for Masters (IIT JAM)',
      institution: 'Competitive examination achievement',
      rank: 'All India Rank 403',
    },
  ] as EducatorQualification[],
  badges: [
    'IIT Gandhinagar Postgraduate',
    'M.Sc. Chemistry',
    'IIT JAM AIR 403',
    'Undergraduate CGPA 9.95',
    'Postgraduate CGPA 8.45',
  ],
  biography: [
    'My academic journey has been shaped by curiosity, determination, and a passion for understanding science.',
    "I completed my bachelor's degree from DSPM's K. V. Pendharkar College, affiliated with the University of Mumbai, securing a CGPA of 9.95.",
    'My academic preparation helped me achieve All India Rank 403 in the prestigious IIT Joint Admission Test for Masters (IIT JAM).',
    'I subsequently pursued my Master of Science in Chemistry at the Indian Institute of Technology Gandhinagar, graduating with a CGPA of 8.45.',
    'My experience in higher education strengthened my interest in scientific reasoning, analytical thinking, conceptual understanding, and effective problem-solving.',
    'Teaching is how I keep that discipline alive. A student who cannot explain an idea back to me in their own words has not understood it yet — and that single rule shapes every class I take.',
    'Learning should not stop at memorising answers or completing a syllabus. I want students to understand the reasoning behind concepts, apply them with confidence, and keep learning independently once they leave my classroom.',
    'My goal is to give every student high-quality teaching, honest academic guidance, and learning resources I have prepared myself.',
  ],
} as const;

export type FacilityId = 'home' | 'individual' | 'group';

export interface Facility {
  id: FacilityId;
  title: string;
  subtitle: string;
  description: string;
  features: string[];
  note?: string;
}

export const FACILITIES: Facility[] = [
  {
    id: 'home',
    title: 'Home Tuition',
    subtitle: 'I teach at the student\'s home',
    description:
      'I come to your house and teach the student there, without a commute, a classroom, or a group to keep up with. It suits younger students and anyone who learns better in a familiar room.',
    features: [
      'Teaching at the student\'s home',
      'Concept-based explanations',
      'Guided problem-solving',
      'Regular evaluations',
      'Comprehensive study resources',
      'Progress monitoring',
      'Academic support based on the student\'s requirements',
    ],
    note: 'Availability depends on location, schedule, and programme arrangements.',
  },
  {
    id: 'individual',
    title: 'Individual Tuition',
    subtitle: 'One-on-one, at the student\'s pace',
    description:
      'Just the student and me. I can slow down on the part that is not landing, spend extra time on the chapter that is blocking progress, and change the plan the moment the assessment says I should.',
    features: [
      'One-on-one teaching sessions',
      'Individual attention',
      'Personalised conceptual explanations',
      'Detailed doubt-solving',
      'Targeted practice assignments',
      'Regular academic assessments',
      'Performance feedback',
      'Comprehensive study materials',
    ],
  },
  {
    id: 'group',
    title: 'Group Tuition',
    subtitle: 'A small table, shared working',
    description:
      'A handful of students working through the same chapter with me. They explain their approach out loud, compare solutions, and find out early that a doubt was not unusual.',
    features: [
      'Interactive teaching sessions',
      'Collaborative problem-solving',
      'Structured syllabus coverage',
      'Regular chapter tests',
      'Group revision activities',
      'Comprehensive notes and worksheets',
      'Healthy academic competition',
      'Opportunities for peer learning',
    ],
  },
];

export const ACHIEVEMENTS = [
  {
    id: 'neet',
    count: METRICS.neetQualified,
    title: 'Students Qualified NEET',
    exam: 'NEET',
    description:
      'Qualified the National Eligibility cum Entrance Test while studying with the institute.',
    accent: 'from-primary/14 to-primary/2',
    icon: 'medical' as const,
  },
  {
    id: 'jee-main',
    count: METRICS.jeeMainQualified,
    title: 'Students Qualified JEE Main',
    exam: 'JEE Main',
    description:
      'Qualified the national engineering entrance examination while studying with the institute.',
    accent: 'from-primary/10 to-primary/2',
    icon: 'engineering' as const,
  },
  {
    id: 'jee-advanced',
    count: METRICS.jeeAdvancedQualified,
    title: 'Students Qualified JEE Advanced',
    exam: 'JEE Advanced',
    description:
      'Qualified one of India\'s most competitive engineering entrance examinations while studying with the institute.',
    accent: 'from-primary/18 to-primary/4',
    icon: 'iit' as const,
  },
] as const;

export const STUDY_MATERIALS = {
  heading: 'The notes, worksheets and question sets come from me.',
  intro:
    'I write the notes, worksheets, formula sheets and practice sets my students work from, so you are not left hunting for extra books. Below is what a student actually gets in the programme.',
  commitmentTitle: 'No extra coaching package to buy',
  commitment:
    'Students do not need to purchase additional third-party coaching modules, question banks, or preparation packages to complete the programme I prescribe.',
  resources: [
    'Chapter-wise conceptual notes',
    'Detailed explanations',
    'Carefully selected practice questions',
    'Previous-year examination questions',
    'Regular worksheets',
    'Topic-wise assignments',
    'Important formulas and definitions',
    'Revision notes',
    'Mock assessments',
    'Higher-level problem-solving exercises',
    'Examination-oriented question collections',
    'Supplementary learning materials where appropriate',
  ],
  curated:
    'I choose each resource for conceptual depth, syllabus relevance, examination pattern and problem-solving quality. For IIT-oriented preparation, the material is deliberately harder than the exam so the exam feels familiar.',
  policy:
    'This commitment applies to the coaching resources prescribed by the institute. School-mandated textbooks, external examination registration fees, and materials required by independent authorities may be separate.',
} as const;

export const EVALUATION = {
  heading: 'How I know whether it is working',
  intro:
    'Teaching without testing is guesswork. I test after every chapter so a weak concept is caught while it is still cheap to fix.',
  features: [
    {
      title: 'Topic-Wise Assessments',
      detail: 'I check understanding immediately after an important concept is taught.',
    },
    {
      title: 'Chapter-Wise Tests',
      detail: 'The student applies what was learnt across a whole chapter, not one formula.',
    },
    {
      title: 'Periodic Progress Reviews',
      detail: 'We review performance together and agree what needs revision.',
    },
    {
      title: 'Practice Assignments',
      detail: 'Structured work for independent problem-solving between sessions.',
    },
    {
      title: 'Revision Assessments',
      detail: 'Earlier topics come back, so understanding does not fade after a month.',
    },
    {
      title: 'Competitive Examination Practice',
      detail:
        'Examination-style questions and timed papers where the enrolled programme calls for it.',
    },
    {
      title: 'Targeted Improvement Support',
      detail:
        'The test result decides the next step — what we revise, what we re-explain, and what we drop.',
    },
  ],
  workflow: ['Learn', 'Practise', 'Evaluate', 'Analyse', 'Improve'],
} as const;

export const PHILOSOPHY = {
  heading: 'I would rather explain it twice than let a student memorise it once.',
  intro:
    'These are the rules I hold myself to in every class, whether it is at a student\'s home, one-on-one, or around a table with a few others.',
  principles: [
    'I explain the reasoning, not just the answer',
    'I ask students to attempt a question before I show the method',
    'I correct the misconception, not the symptom',
    'I keep the group small enough to notice who has drifted',
    'I test after every chapter so nothing piles up',
    'I tell a student plainly when they are behind',
    'I keep the syllabus honest — no topic skipped to save time',
    'I set practice harder than the exam, so the exam feels familiar',
  ],
  founderMessage:
    'I started teaching because the subject I love was being taught badly. I could not accept that a student who understood the chemistry was still losing marks because the method had never been practised properly. So I built my teaching around one rule: if a student cannot explain the idea back to me in their own words, we have not finished teaching it. That is still how I run a class today — at a student\'s home, one-on-one, or around a table with a few others. Bring me a chapter, a doubt, or a rank you are not happy with, and we will start there.',
} as const;

export const TIMELINE = {
  heading: 'Three years in, still the same standard.',
  milestones: [
    {
      label: 'First Two Academic Years',
      value: `${METRICS.taughtFirstTwoYears}+`,
      unit: 'Students Taught',
      detail:
        'Two years of teaching in Gandhinagar, building the resource library I teach from and refining what actually works in a classroom.',
    },
    {
      label: 'Current Academic Session — 2026',
      value: `${METRICS.enrolled2026}`,
      unit: 'Students Enrolled',
      detail:
        'My third year, with 21 students currently learning with me across home, one-on-one and group formats.',
    },
    {
      label: 'Our Continuing Commitment',
      value: '3rd',
      unit: 'Teaching Year',
      detail:
        'The same promise as year one: concepts explained properly, evaluations marked honestly, and a clear plan after every test.',
    },
  ],
} as const;

export const CLASS_OPTIONS = [
  'Class 1',
  'Class 2',
  'Class 3',
  'Class 4',
  'Class 5',
  'Class 6',
  'Class 7',
  'Class 8',
  'Class 9',
  'Class 10',
  'Class 11',
  'Class 12 Science',
  'Other / Not sure',
] as const;

export const SUBJECT_OPTIONS = [
  'Mathematics',
  'Science',
  'English',
  'Social Sciences',
  'Physics',
  'Chemistry',
  'Biology',
  'Calculus & Algebra',
  'Multiple subjects',
] as const;

export const TUITION_TYPE_OPTIONS = [
  { value: 'home', label: 'Home Tuition' },
  { value: 'individual', label: 'Individual Tuition' },
  { value: 'group', label: 'Group Tuition' },
] as const;

export const ACADEMIC_GOAL_OPTIONS = [
  'School Academic Improvement',
  'JEE Main Preparation',
  'JEE Advanced Preparation',
  'NEET Preparation',
  'Olympiad Preparation',
  'General Academic Support',
  'Other',
] as const;

export const FAQS = [
  {
    q: 'Who teaches at the institute?',
    a: 'I do. I am Devendra Dubey — M.Sc. Chemistry from IIT Gandhinagar (CGPA 8.45), a bachelor\'s degree from DSPM\'s K. V. Pendharkar College, University of Mumbai (CGPA 9.95), and IIT JAM All India Rank 403. Every class here is taught by me.',
  },
  {
    q: 'How many students have been taught?',
    a: `More than ${METRICS.taughtFirstTwoYears} students in my first two academic years, and ${METRICS.enrolled2026} students are enrolled with me in the 2026 session. That is my third year of teaching.`,
  },
  {
    q: 'Which tuition facilities are available?',
    a: 'I take three formats: home tuition at your house, one-on-one individual tuition, and group tuition for a handful of students. Tell me what the student needs and I will recommend the one that fits.',
  },
  {
    q: 'Are study materials included?',
    a: 'Yes. Notes, worksheets, formula sheets, practice sets and mock assessments are prepared by me and included in the programme — there is nothing extra to buy for the coaching part.',
  },
  {
    q: 'Do students need additional coaching books?',
    a: 'Not for the programme I prescribe. School-mandated textbooks and exam registration fees are separate, but you do not need a third-party coaching package to follow my classes.',
  },
  {
    q: 'Are tests conducted regularly?',
    a: 'After every chapter, and often after a single topic when a concept is tricky. I mark the tests myself and use the result to decide what we revise next — that is the whole point of testing.',
  },
  {
    q: 'Does the institute offer competitive examination preparation?',
    a: 'Yes — JEE Main, JEE Advanced, NEET and Olympiad preparation sit inside the class 11–12 programmes. During the enquiry I will tell you honestly whether I think I can help with a specific goal, and I will say so if I cannot.',
  },
  {
    q: 'How can parents contact the institute?',
    a: `Call or WhatsApp ${CONTACT.phoneDisplay}, or send the enquiry form on this page. Either way the details reach me directly — there is no call centre in between.`,
  },
] as const;

export const SEO = {
  title:
    'Learn from an IITian | Expert Academic Coaching | Classes 1–12, NEET, JEE, Olympiads',
  description:
    'Learn from an IIT Gandhinagar postgraduate. Home tuition, individual and group classes for Classes 1–12, NEET, JEE, Olympiads in Maths, Science, Social Sciences. Comprehensive study materials, regular assessments, structured academic guidance.',
  keywords: [
    'learn from an iitian',
    'iit gandhinagar tutor',
    'home tuition',
    'one-on-one coaching',
    'group tuition classes',
    'class 1-12 coaching',
    'neet preparation',
    'jee preparation',
    'olympiad preparation',
    'maths science social sciences tuition',
    'concept-based teaching',
  ],
} as const;

/**
 * Lightweight cross-section intent: a card can ask the admissions form to
 * preselect a class or tuition format without prop-drilling through the page.
 */
export const ENQUIRY_PREFILL_EVENT = 'd3v:prefill-enquiry';

export interface EnquiryPrefill {
  studentClass?: string;
  tuitionType?: FacilityId;
}

export function requestEnquiryPrefill(prefill: EnquiryPrefill): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<EnquiryPrefill>(ENQUIRY_PREFILL_EVENT, { detail: prefill }));
}

/** @deprecated Use `requestEnquiryPrefill({ tuitionType })`. */
export function requestTuitionSelection(id: FacilityId): void {
  requestEnquiryPrefill({ tuitionType: id });
}

/** Prefill a WhatsApp message with the enquiry details, for the user to send. */
export function buildEnquiryWhatsAppLink(input: {
  studentName?: string;
  guardianName?: string;
  contactNumber?: string;
  studentClass?: string;
  subject?: string;
  tuitionType?: string;
  academicGoal?: string;
  message?: string;
}): string {
  const lines = [
    'Admission enquiry — D3V3NDRA Classes',
    input.studentName ? `Student: ${input.studentName}` : '',
    input.guardianName ? `Parent/Guardian: ${input.guardianName}` : '',
    input.contactNumber ? `Contact: ${input.contactNumber}` : '',
    input.studentClass ? `Class: ${input.studentClass}` : '',
    input.subject ? `Subject: ${input.subject}` : '',
    input.tuitionType ? `Preferred tuition: ${input.tuitionType}` : '',
    input.academicGoal ? `Academic goal: ${input.academicGoal}` : '',
    input.message ? `Message: ${input.message}` : '',
  ].filter(Boolean);
  return `${CONTACT.whatsappHref}?text=${encodeURIComponent(lines.join('\n'))}`;
}