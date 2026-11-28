import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CLASS_BADGE_IMAGES,
  COMPANION_POSE_IMAGES,
  computeLearningProgress,
  extractClassNumber,
  getClassBadgeImageUrl,
  getSubjectImageUrl,
  getSubjectTheme,
  HERO_BANNER_IMAGE,
  resolveSubjectArtKey,
} from './studentGamification';

test('extractClassNumber parses ordinal and numeric class names between 1 and 12', () => {
  assert.equal(extractClassNumber('Class 7th'), 7);
  assert.equal(extractClassNumber('Class 2'), 2);
  assert.equal(extractClassNumber('Class 10 - CBSE Science & Math'), 10);
  assert.equal(extractClassNumber('Class 12 - JEE/Boards'), 12);
  assert.equal(extractClassNumber('Foundation Batch'), null);
});

test('resolveSubjectArtKey, getSubjectImageUrl, and getClassBadgeImageUrl map uploaded assets', () => {
  assert.equal(resolveSubjectArtKey('Mathematics'), 'math');
  assert.equal(getSubjectImageUrl('Maths'), '/assets/aistudio/Math_a1f9e0b0.png');
  assert.equal(getSubjectImageUrl('Physics'), '/assets/aistudio/Science_d1a853d0.png');
  assert.equal(getSubjectImageUrl('Chemistry'), '/assets/aistudio/Science_d1a853d0.png');
  assert.equal(getSubjectImageUrl('History'), '/assets/aistudio/History_34e47f33.png');
  assert.equal(getSubjectImageUrl('Civics'), '/assets/aistudio/Civics_bcef1854.png');
  assert.equal(getSubjectImageUrl('Geography'), '/assets/aistudio/Geography_0c98eaa6.png');
  assert.equal(getSubjectTheme('Unknown Elective').imageUrl, null);

  assert.equal(HERO_BANNER_IMAGE, '/assets/aistudio/hero_banner_055d520e.png');
  assert.equal(Object.keys(CLASS_BADGE_IMAGES).length, 10);
  assert.equal(getClassBadgeImageUrl(7), '/assets/aistudio/Class_7_ad3031cd.png');
  assert.equal(getClassBadgeImageUrl(2), '/assets/aistudio/Class_2_1b0c5821.png');
  assert.equal(getClassBadgeImageUrl(12), null);
  assert.equal(Object.keys(COMPANION_POSE_IMAGES).length, 5);
});

test('computeLearningProgress unlocks achievements, class badge image, and companion pose from real records', () => {
  const beginner = computeLearningProgress({
    className: 'Class 2',
    subjects: [{ id: 's1', classId: 'c2', name: 'Maths' }],
    materials: [],
    tests: [],
    scores: [],
    invoices: [
      {
        id: 'i1',
        studentId: 'u1',
        invoiceCode: 'INV-001',
        title: 'Nov Fee',
        billingPeriod: 'Nov 2026',
        amountInr: 2500,
        dueDate: '2026-11-25',
        upiId: 'd3v3ndra@upi',
        upiPayeeName: 'D3V3NDRA Classes',
        upiUri: 'upi://pay',
        status: 'due',
        utrReference: null,
        paymentNote: null,
        submittedAt: null,
        verifiedAt: null,
        adminRemarks: null,
        createdAt: '2026-11-10T00:00:00Z',
      },
    ],
  });

  assert.equal(beginner.classNumber, 2);
  assert.equal(beginner.classBadgeImage, '/assets/aistudio/Class_2_1b0c5821.png');
  assert.equal(beginner.companionMood, 'studying');
  assert.equal(beginner.companionPoseImage, '/assets/aistudio/Studying_0b7f2b5a.png');
  assert.equal(beginner.unlockedCount, 0);

  const highPerformer = computeLearningProgress({
    className: 'Class 7th',
    subjects: [
      { id: 's1', classId: 'c7', name: 'Maths' },
      { id: 's2', classId: 'c7', name: 'Physics' },
      { id: 's3', classId: 'c7', name: 'Chemistry' },
    ],
    materials: [
      {
        id: 'm1',
        title: 'Algebra Notes',
        description: 'Notes',
        classId: 'c7',
        subjectId: 's1',
        studentId: null,
        fileType: 'pdf',
        downloadEnabled: true,
        uploadedVia: 'web',
        createdAt: '2026-10-01T00:00:00Z',
      },
    ],
    tests: [],
    scores: [
      {
        id: 'sc1',
        studentId: 'u7',
        testId: 't1',
        testName: 'Unit Quiz 1',
        subjectName: 'Maths',
        marksScored: 18,
        marksTotal: 20,
        percentage: 90,
        remarks: 'Great work',
        gradedAt: '2026-10-15T00:00:00Z',
      },
      {
        id: 'sc2',
        studentId: 'u7',
        testId: 't2',
        testName: 'Physics Motion',
        subjectName: 'Physics',
        marksScored: 16,
        marksTotal: 20,
        percentage: 80,
        remarks: 'Strong accuracy',
        gradedAt: '2026-10-20T00:00:00Z',
      },
    ],
    invoices: [],
  });

  assert.equal(highPerformer.classNumber, 7);
  assert.equal(highPerformer.classBadgeImage, '/assets/aistudio/Class_7_ad3031cd.png');
  assert.equal(highPerformer.unlockedCount, 6);
  assert.equal(highPerformer.companionMood, 'level_up');
  assert.equal(highPerformer.companionPoseImage, '/assets/aistudio/Level_Up_bca3a752.png');
  assert.ok(highPerformer.filledSegments >= 8);
});
