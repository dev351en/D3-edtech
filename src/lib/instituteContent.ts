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
  tagline: 'Learn · Practice · Grow',
  logoSrc: '/assets/aistudio/image_b4e16012.png',
  heroBanner: '/assets/aistudio/hero_banner_055d520e.png',
  heroScene: '/assets/aistudio/image_d4d6d81d.png',
  founderName: 'Devendra Dubey',
  location: 'Gandhinagar, Gujarat',
} as const;

export const HERO = {
  eyebrow: 'Admissions open · 2026 academic session',
  title: 'Empowering Students Through Knowledge, Guidance & Excellence',
  subtitle:
    'Expert academic mentorship from an IIT Gandhinagar postgraduate, combining strong conceptual foundations, personalised teaching, regular evaluations, and comprehensive learning resources.',
  support:
    'We believe every student deserves access to high-quality education, regardless of their preferred learning environment. Our institute provides flexible tuition arrangements and structured academic support for students pursuing school-level and competitive examination preparation.',
} as const;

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
    detail: 'One of India’s toughest exams',
  },
  {
    key: 'jam',
    value: METRICS.iitJamRank,
    suffix: '',
    label: 'IIT JAM All India Rank',
    detail: 'Educator’s own achievement',
  },
] as const;

export interface CourseClass {
  grade: number;
  name: string;
  focus: string;
  subjects: string[];
}

/** Mirrors the verified course catalogue used by the portal. */
export const COURSE_CATALOGUE: CourseClass[] = [
  {
    grade: 2,
    name: 'Class 2',
    focus: 'Early foundations',
    subjects: ['Maths'],
  },
  {
    grade: 7,
    name: 'Class 7th',
    focus: 'Middle-school foundations',
    subjects: ['Maths', 'Physics', 'Chemistry'],
  },
  {
    grade: 10,
    name: 'Class 10 Board Foundation',
    focus: 'Board examination readiness',
    subjects: ['Mathematics', 'Science', 'English'],
  },
  {
    grade: 12,
    name: 'Class 12 Science & JEE',
    focus: 'Boards + competitive preparation',
    subjects: ['Physics', 'Calculus & Algebra', 'Chemistry'],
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
    'The institute is guided by Devendra Dubey, an educator with a strong academic background in chemistry and a commitment to conceptual, student-centred teaching.',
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
    'Through my teaching, I aim to make these qualities accessible to students at different stages of their academic journeys.',
    'I believe that learning should not be limited to memorising answers or completing a syllabus. Students should understand the reasoning behind concepts, develop confidence in applying them, and become independent learners.',
    'My goal is to provide students with high-quality education, meaningful academic guidance, and thoughtfully prepared learning resources.',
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
    subtitle: 'Personalised Education at Your Doorstep',
    description:
      'Our home tuition facility allows students to receive academic instruction in the comfort of their own homes. This format is suitable for students and families who prefer a convenient and familiar learning environment.',
    features: [
      "Teaching at the student's home",
      'Concept-based explanations',
      'Guided problem-solving',
      'Regular evaluations',
      'Comprehensive study resources',
      'Progress monitoring',
      "Academic support based on the student's requirements",
    ],
    note: 'Availability depends on location, schedule, and programme arrangements.',
  },
  {
    id: 'individual',
    title: 'Individual Tuition',
    subtitle: 'Focused One-on-One Academic Mentorship',
    description:
      'Individual tuition provides direct interaction between the student and educator, allowing instruction to be adapted to the learner’s pace and academic requirements.',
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
    subtitle: 'Collaborative Learning. Stronger Academic Foundations.',
    description:
      'Group tuition creates a structured environment where students learn alongside peers through guided teaching, shared discussions, and regular assessments.',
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
      'Celebrating the efforts of students who successfully qualified the National Eligibility cum Entrance Test.',
    accent: 'from-emerald-500/15 to-emerald-500/5',
    icon: 'medical' as const,
  },
  {
    id: 'jee-main',
    count: METRICS.jeeMainQualified,
    title: 'Students Qualified JEE Main',
    exam: 'JEE Main',
    description:
      'Recognising students who successfully qualified the national engineering entrance examination.',
    accent: 'from-sky-500/15 to-sky-500/5',
    icon: 'engineering' as const,
  },
  {
    id: 'jee-advanced',
    count: METRICS.jeeAdvancedQualified,
    title: 'Students Qualified JEE Advanced',
    exam: 'JEE Advanced',
    description:
      'Celebrating students who qualified one of India’s most challenging engineering entrance examinations.',
    accent: 'from-indigo-500/15 to-indigo-500/5',
    icon: 'iit' as const,
  },
] as const;

export const STUDY_MATERIALS = {
  heading: 'Everything You Need to Learn, All in One Place.',
  intro:
    'At our institute, we believe students should focus their energy on learning and practising, not searching for additional books and coaching resources. We carefully develop, select, and curate comprehensive study materials to support each prescribed academic programme.',
  commitmentTitle: 'Our Educational Resource Commitment',
  commitment:
    'Students do not need to purchase additional third-party coaching modules, question banks, or preparation packages to complete our prescribed academic programme.',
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
    'Resources are selected with attention to conceptual depth, syllabus relevance, examination patterns, and problem-solving quality. For IIT-oriented preparation, materials support strong conceptual foundations and appropriately challenging practice.',
  policy:
    'This commitment applies to the coaching resources prescribed by our institute. School-mandated textbooks, external examination registration fees, and materials required by independent authorities may be separate.',
} as const;

export const EVALUATION = {
  heading: 'Consistent Evaluation. Continuous Improvement.',
  intro:
    'Our teaching methodology is built around regular evaluation and meaningful academic feedback. Students are assessed throughout their learning journey so that weaknesses can be identified and addressed progressively.',
  features: [
    {
      title: 'Topic-Wise Assessments',
      detail: 'Measure understanding immediately after important concepts are taught.',
    },
    {
      title: 'Chapter-Wise Tests',
      detail: "Evaluate the student's ability to apply knowledge across an entire chapter.",
    },
    {
      title: 'Periodic Progress Reviews',
      detail: 'Review academic performance and identify areas requiring revision.',
    },
    {
      title: 'Practice Assignments',
      detail: 'Provide structured opportunities for independent problem-solving.',
    },
    {
      title: 'Revision Assessments',
      detail: 'Revisit earlier topics to strengthen long-term understanding.',
    },
    {
      title: 'Competitive Examination Practice',
      detail:
        'Introduce examination-style questions and timed assessments where relevant to the enrolled programme.',
    },
    {
      title: 'Targeted Improvement Support',
      detail:
        'Use evaluation results to guide revision, explain difficult topics, and improve preparation strategies.',
    },
  ],
  workflow: ['Learn', 'Practise', 'Evaluate', 'Analyse', 'Improve'],
} as const;

export const PHILOSOPHY = {
  heading: 'Beyond Memorisation. Towards Understanding.',
  intro:
    'We believe that excellent education develops the ability to think, analyse, question, and solve problems independently.',
  principles: [
    'Developing strong conceptual foundations',
    'Encouraging curiosity and scientific thinking',
    'Strengthening mathematical and analytical reasoning',
    'Building confidence through guided practice',
    'Promoting disciplined study habits',
    'Helping students recognise and improve their weaknesses',
    'Preparing students for examinations through structured learning',
    'Supporting individual academic development',
  ],
  founderMessage:
    'Education should not be limited to completing textbooks or memorising answers. My goal is to help every student develop the conceptual understanding, confidence, discipline, and problem-solving ability needed to succeed academically. With the right guidance, continuous effort, and high-quality learning resources, students can make meaningful progress towards their ambitions.',
} as const;

export const TIMELINE = {
  heading: 'Growing Together Through Education',
  milestones: [
    {
      label: 'First Two Academic Years',
      value: `${METRICS.taughtFirstTwoYears}+`,
      unit: 'Students Taught',
      detail:
        'Two years of teaching experience, developing academic resources, supporting students, and refining teaching methodologies.',
    },
    {
      label: 'Current Academic Session — 2026',
      value: `${METRICS.enrolled2026}`,
      unit: 'Students Enrolled',
      detail:
        'Now entering our third year, we continue our focus on personalised academic guidance, comprehensive study resources, and consistent student improvement.',
    },
    {
      label: 'Our Continuing Commitment',
      value: '3rd',
      unit: 'Teaching Year',
      detail:
        'Maintain high-quality teaching, regular evaluations, conceptual clarity, and a supportive academic environment.',
    },
  ],
} as const;

export const CLASS_OPTIONS = [
  'Class 2',
  'Class 7',
  'Class 10',
  'Class 12 Science',
  'Other / Not sure',
] as const;

export const SUBJECT_OPTIONS = [
  'Mathematics',
  'Science',
  'English',
  'Physics',
  'Chemistry',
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
  'General Academic Support',
  'Other',
] as const;

export const FAQS = [
  {
    q: 'Who teaches at the institute?',
    a: 'Our institute is guided by an M.Sc. Chemistry graduate from IIT Gandhinagar, with a bachelor’s degree from DSPM’s K. V. Pendharkar College, University of Mumbai, an undergraduate CGPA of 9.95, a postgraduate CGPA of 8.45, and IIT JAM All India Rank 403.',
  },
  {
    q: 'How many students have been taught?',
    a: `More than ${METRICS.taughtFirstTwoYears} students were taught in the first two academic years. Another ${METRICS.enrolled2026} students are enrolled in the current 2026 session.`,
  },
  {
    q: 'Which tuition facilities are available?',
    a: 'We offer home tuition, individual one-on-one tuition, and group tuition.',
  },
  {
    q: 'Are study materials included?',
    a: 'Yes. Comprehensive institute-prescribed coaching resources are provided as part of our academic programmes.',
  },
  {
    q: 'Do students need additional coaching books?',
    a: 'Our programmes are designed to include the necessary coaching materials, reducing the need for separate third-party preparation packages.',
  },
  {
    q: 'Are tests conducted regularly?',
    a: 'Yes. Regular evaluations, practice assignments, and performance reviews are part of our teaching methodology.',
  },
  {
    q: 'Does the institute offer competitive examination preparation?',
    a: 'Our teaching approach supports competitive examination skills, including conceptual understanding and analytical problem-solving. Specific programme availability should be confirmed during admission enquiries.',
  },
  {
    q: 'How can parents contact the institute?',
    a: `Call ${CONTACT.phoneDisplay} or use the website’s enquiry form.`,
  },
] as const;

export const SEO = {
  title:
    'Expert Academic Coaching | IIT Gandhinagar Educator | Home, Individual & Group Tuition',
  description:
    'Learn from an IIT Gandhinagar postgraduate. Home tuition, individual and group classes, comprehensive study materials, regular assessments, and structured academic guidance.',
  keywords: [
    'home tuition',
    'one-on-one coaching',
    'group tuition classes',
    'IIT graduate tutor',
    'Chemistry coaching',
    'JEE preparation',
    'NEET preparation',
    'Science tuition',
    'academic mentorship',
    'concept-based teaching',
  ],
} as const;

/**
 * Lightweight cross-section intent: a facility card can ask the admissions
 * form to preselect its tuition type without prop-drilling through the page.
 */
export const TUITION_SELECT_EVENT = 'd3v:select-tuition';

export function requestTuitionSelection(id: FacilityId): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(TUITION_SELECT_EVENT, { detail: id }));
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
