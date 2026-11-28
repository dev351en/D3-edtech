import type {
  FeeInvoice,
  MaterialItem,
  OnlineTestSummary,
  ScoreRecord,
  SubjectItem,
} from '../types';

export type SubjectArtKey =
  | 'math'
  | 'physics'
  | 'chemistry'
  | 'science'
  | 'history'
  | 'civics'
  | 'geography'
  | 'biology'
  | 'english'
  | 'general';

export type CompanionMoodKey = 'level_up' | 'success' | 'studying' | 'thinking' | 'relax';

export const HERO_BANNER_IMAGE = '/assets/aistudio/hero_banner_055d520e.png';

export const SUBJECT_ART_IMAGES: Partial<Record<SubjectArtKey, string>> = {
  math: '/assets/aistudio/Math_a1f9e0b0.png',
  science: '/assets/aistudio/Science_d1a853d0.png',
  physics: '/assets/aistudio/Science_d1a853d0.png',
  chemistry: '/assets/aistudio/Science_d1a853d0.png',
  biology: '/assets/aistudio/Science_d1a853d0.png',
  history: '/assets/aistudio/History_34e47f33.png',
  geography: '/assets/aistudio/Geography_0c98eaa6.png',
  civics: '/assets/aistudio/Civics_bcef1854.png',
};

export const CLASS_BADGE_IMAGES: Record<number, string> = {
  1: '/assets/aistudio/Class_1_c1afa845.png',
  2: '/assets/aistudio/Class_2_1b0c5821.png',
  3: '/assets/aistudio/Class_3_b8cad42c.png',
  4: '/assets/aistudio/Class_4_d051ad77.png',
  5: '/assets/aistudio/Class_5_a8bb5e72.png',
  6: '/assets/aistudio/Class_6_e7d244b1.png',
  7: '/assets/aistudio/Class_7_ad3031cd.png',
  8: '/assets/aistudio/Class_8_0fb91498.png',
  9: '/assets/aistudio/Class_9_0726b5aa.png',
  10: '/assets/aistudio/Class_10_9f0e26e5.png',
};

export const COMPANION_POSE_IMAGES: Record<
  CompanionMoodKey,
  { src: string; label: string; tip: string }
> = {
  studying: {
    src: '/assets/aistudio/Studying_0b7f2b5a.png',
    label: 'Studying',
    tip: 'Dive into your illustrated notes and video lessons one chapter at a time.',
  },
  thinking: {
    src: '/assets/aistudio/Thinking_21033272.png',
    label: 'Thinking',
    tip: 'Warm up your brain and try a timed quiz to check what you mastered.',
  },
  success: {
    src: '/assets/aistudio/Success_4332e18d.png',
    label: 'Success!',
    tip: 'Great momentum! Keep reviewing your analytics to turn strengths into streaks.',
  },
  level_up: {
    src: '/assets/aistudio/Level_Up_bca3a752.png',
    label: 'Level Up!',
    tip: 'Top score unlocked! You are soaring up the D3V3NDRA mastery ladder.',
  },
  relax: {
    src: '/assets/aistudio/Relax_Break_1a934cd5.png',
    label: 'Relax / Break',
    tip: 'All caught up for now. Take a breather and come back refreshed for your next goal.',
  },
};

export interface SubjectThemeMeta {
  key: SubjectArtKey;
  label: string;
  tagline: string;
  gradientFrom: string;
  gradientTo: string;
  ringColor: string;
  accentText: string;
  imageUrl: string | null;
}

export interface StudentAchievement {
  id: string;
  title: string;
  subtitle: string;
  icon: 'book' | 'medal' | 'trophy' | 'star' | 'compass' | 'crown';
  unlocked: boolean;
}

export interface LearningProgressSummary {
  classNumber: number | null;
  classLabel: string;
  classBadgeImage: string | null;
  level: number;
  levelTitle: string;
  filledSegments: number;
  totalSegments: number;
  masteryPercent: number;
  companionMood: CompanionMoodKey;
  companionPoseImage: string;
  companionLabel: string;
  companionMessage: string;
  achievements: StudentAchievement[];
  unlockedCount: number;
}

const SUBJECT_THEMES: Record<SubjectArtKey, Omit<SubjectThemeMeta, 'imageUrl'>> = {
  math: {
    key: 'math',
    label: 'Math',
    tagline: 'Numbers, geometry, and problem solving',
    gradientFrom: '#0A4FC4',
    gradientTo: '#1EA0FF',
    ringColor: 'rgba(30, 160, 255, 0.45)',
    accentText: '#7DD3FC',
  },
  physics: {
    key: 'physics',
    label: 'Physics',
    tagline: 'Motion, forces, optics, and energy',
    gradientFrom: '#073B8C',
    gradientTo: '#0EA5E9',
    ringColor: 'rgba(14, 165, 233, 0.45)',
    accentText: '#7DD3FC',
  },
  chemistry: {
    key: 'chemistry',
    label: 'Chemistry',
    tagline: 'Elements, reactions, and lab concepts',
    gradientFrom: '#055E68',
    gradientTo: '#14B8A6',
    ringColor: 'rgba(20, 184, 166, 0.45)',
    accentText: '#5EEAD4',
  },
  science: {
    key: 'science',
    label: 'Science',
    tagline: 'Experiments, atoms, and discovery',
    gradientFrom: '#0B5394',
    gradientTo: '#22C55E',
    ringColor: 'rgba(34, 197, 94, 0.42)',
    accentText: '#86EFAC',
  },
  history: {
    key: 'history',
    label: 'History',
    tagline: 'Civilizations, timelines, and heritage',
    gradientFrom: '#1E3A8A',
    gradientTo: '#D97706',
    ringColor: 'rgba(217, 119, 6, 0.42)',
    accentText: '#FCD34D',
  },
  civics: {
    key: 'civics',
    label: 'Civics',
    tagline: 'Constitution, governance, and rights',
    gradientFrom: '#0F3D7A',
    gradientTo: '#3B82F6',
    ringColor: 'rgba(59, 130, 246, 0.45)',
    accentText: '#93C5FD',
  },
  geography: {
    key: 'geography',
    label: 'Geography',
    tagline: 'Earth, maps, climate, and exploration',
    gradientFrom: '#0C4A6E',
    gradientTo: '#10B981',
    ringColor: 'rgba(16, 185, 129, 0.45)',
    accentText: '#6EE7B7',
  },
  biology: {
    key: 'biology',
    label: 'Biology',
    tagline: 'Cells, ecosystems, and life science',
    gradientFrom: '#065F46',
    gradientTo: '#34D399',
    ringColor: 'rgba(52, 211, 153, 0.45)',
    accentText: '#6EE7B7',
  },
  english: {
    key: 'english',
    label: 'English',
    tagline: 'Reading, grammar, and expression',
    gradientFrom: '#1D4ED8',
    gradientTo: '#60A5FA',
    ringColor: 'rgba(96, 165, 250, 0.45)',
    accentText: '#93C5FD',
  },
  general: {
    key: 'general',
    label: 'Studies',
    tagline: 'Class notes, videos, and practice',
    gradientFrom: '#032356',
    gradientTo: '#008EF5',
    ringColor: 'rgba(0, 142, 245, 0.45)',
    accentText: '#7DD3FC',
  },
};

export function resolveSubjectArtKey(subjectName?: string | null): SubjectArtKey {
  const normalized = (subjectName || '').trim().toLowerCase();
  if (!normalized) return 'general';
  if (normalized.includes('math')) return 'math';
  if (normalized.includes('phys')) return 'physics';
  if (normalized.includes('chem')) return 'chemistry';
  if (normalized.includes('bio')) return 'biology';
  if (normalized.includes('sci')) return 'science';
  if (normalized.includes('hist')) return 'history';
  if (normalized.includes('civic') || normalized.includes('pol')) return 'civics';
  if (normalized.includes('geo')) return 'geography';
  if (normalized.includes('eng') || normalized.includes('lit')) return 'english';
  return 'general';
}

export function getSubjectImageUrl(subjectName?: string | null): string | null {
  const key = resolveSubjectArtKey(subjectName);
  return SUBJECT_ART_IMAGES[key] || null;
}

export function getClassBadgeImageUrl(classNumber: number | null): string | null {
  if (!classNumber) return null;
  return CLASS_BADGE_IMAGES[classNumber] || null;
}

export function getSubjectTheme(subjectName?: string | null): SubjectThemeMeta {
  const key = resolveSubjectArtKey(subjectName);
  return {
    ...SUBJECT_THEMES[key],
    imageUrl: SUBJECT_ART_IMAGES[key] || null,
  };
}

export function extractClassNumber(className?: string | null): number | null {
  if (!className) return null;
  const match = className.match(/\b(1[0-2]|[1-9])(?:st|nd|rd|th)?\b/i);
  if (!match) return null;
  const num = Number(match[1]);
  return Number.isFinite(num) && num >= 1 && num <= 12 ? num : null;
}

export function computeLearningProgress(input: {
  className?: string | null;
  subjects: SubjectItem[];
  materials: MaterialItem[];
  tests: OnlineTestSummary[];
  scores: ScoreRecord[];
  invoices: FeeInvoice[];
}): LearningProgressSummary {
  const classNumber = extractClassNumber(input.className);
  const classLabel = classNumber ? `Class ${classNumber}` : input.className || 'Academy Scholar';
  const classBadgeImage = getClassBadgeImageUrl(classNumber);

  const completedTests = input.scores.length;
  const avgPercent =
    completedTests > 0
      ? Math.round(
          input.scores.reduce((sum, item) => sum + item.percentage, 0) / completedTests
        )
      : 0;
  const bestPercent =
    completedTests > 0 ? Math.max(...input.scores.map((item) => item.percentage)) : 0;

  const hasMaterials = input.materials.length > 0;
  const distinctSubjectsCount = new Set(
    input.subjects.map((s) => s.id).concat(input.materials.map((m) => m.subjectId))
  ).size;
  const hasDueFees = input.invoices.some(
    (inv) => inv.status === 'due' || inv.status === 'rejected'
  );
  const unattemptedTests = input.tests.filter((t) => !t.attempted).length;

  const achievements: StudentAchievement[] = [
    {
      id: 'first-lesson',
      title: 'First Lesson',
      subtitle: hasMaterials
        ? `${input.materials.length} study resource${input.materials.length === 1 ? '' : 's'} unlocked`
        : 'Unlock your first study sheet',
      icon: 'book',
      unlocked: hasMaterials,
    },
    {
      id: 'quiz-master',
      title: 'Quiz Master',
      subtitle:
        completedTests > 0
          ? `${completedTests} timed assessment${completedTests === 1 ? '' : 's'} completed`
          : 'Complete your first online test',
      icon: 'medal',
      unlocked: completedTests >= 1,
    },
    {
      id: 'top-scorer',
      title: 'Top Scorer',
      subtitle:
        bestPercent >= 80
          ? `Personal best ${bestPercent}% achieved`
          : 'Score 80% or higher on a test',
      icon: 'trophy',
      unlocked: bestPercent >= 80,
    },
    {
      id: 'subject-star',
      title: 'Subject Star',
      subtitle:
        avgPercent >= 70
          ? `${avgPercent}% average accuracy across tests`
          : 'Maintain 70% average test accuracy',
      icon: 'star',
      unlocked: completedTests >= 1 && avgPercent >= 70,
    },
    {
      id: 'explorer',
      title: 'Explorer',
      subtitle:
        distinctSubjectsCount >= 2
          ? `Studying across ${distinctSubjectsCount} subjects`
          : 'Explore materials across 2+ subjects',
      icon: 'compass',
      unlocked: distinctSubjectsCount >= 2 || input.materials.length >= 3,
    },
    {
      id: 'scholar',
      title: 'Scholar',
      subtitle:
        completedTests >= 2 || (!hasDueFees && input.invoices.length > 0)
          ? 'Consistent academic standing'
          : 'Complete 2 tests or clear current dues',
      icon: 'crown',
      unlocked: completedTests >= 2 || (!hasDueFees && input.invoices.length > 0),
    },
  ];

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  const milestoneScore = Math.round((unlockedCount / achievements.length) * 55);
  const accuracyContribution =
    completedTests > 0 ? Math.round((avgPercent / 100) * 45) : hasMaterials ? 15 : 0;
  const masteryPercent = Math.min(100, Math.max(10, milestoneScore + accuracyContribution));

  const totalSegments = 10;
  const filledSegments = Math.min(
    totalSegments,
    Math.max(1, Math.round((masteryPercent / 100) * totalSegments))
  );

  const level = Math.max(1, Math.min(10, 1 + unlockedCount + Math.floor(completedTests / 2)));
  const levelTitles = [
    'Rising Explorer',
    'Curious Learner',
    'Concept Builder',
    'Quiz Challenger',
    'Subject Voyager',
    'Star Achiever',
    'Honor Scholar',
    'Academy Champion',
    'Master Thinker',
    'Grand Scholar',
  ];
  const levelTitle = levelTitles[Math.min(levelTitles.length - 1, level - 1)];

  let companionMood: CompanionMoodKey = 'studying';
  let companionLabel = 'Studying';
  let companionMessage = 'Open your latest class notes and practice sheets to keep growing.';

  if (bestPercent >= 80 && completedTests > 0) {
    companionMood = 'level_up';
    companionLabel = 'Level Up!';
    companionMessage = `Awesome work hitting ${bestPercent}% on your assessments. Keep the streak alive!`;
  } else if (completedTests > 0 && avgPercent >= 60 && unattemptedTests === 0) {
    companionMood = 'success';
    companionLabel = 'Success!';
    companionMessage = `Solid ${avgPercent}% average across your completed tests. Review your analytics anytime.`;
  } else if (unattemptedTests > 0) {
    companionMood = 'thinking';
    companionLabel = 'Quiz Ready';
    companionMessage = `${unattemptedTests} timed quiz${unattemptedTests === 1 ? ' is' : 'zes are'} ready whenever you want to test your skills.`;
  } else if (!hasDueFees && completedTests > 0) {
    companionMood = 'relax';
    companionLabel = 'Relax / Break';
    companionMessage = 'Your quizzes and dues are all caught up. Take a breather or replay videos.';
  }

  return {
    classNumber,
    classLabel,
    classBadgeImage,
    level,
    levelTitle,
    filledSegments,
    totalSegments,
    masteryPercent,
    companionMood,
    companionPoseImage: COMPANION_POSE_IMAGES[companionMood].src,
    companionLabel,
    companionMessage,
    achievements,
    unlockedCount,
  };
}
