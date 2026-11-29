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

test('resolveSubjectArtKey maps subjects to emblem keys and no raster artwork is referenced', () => {
  assert.equal(resolveSubjectArtKey('Mathematics'), 'math');
  assert.equal(resolveSubjectArtKey('Physics'), 'physics');
  assert.equal(resolveSubjectArtKey('Chemistry'), 'chemistry');
  assert.equal(resolveSubjectArtKey('History'), 'history');
  assert.equal(resolveSubjectArtKey('Civics'), 'civics');
  assert.equal(resolveSubjectArtKey('Geography'), 'geography');
  assert.equal(getSubjectTheme('Unknown Elective').imageUrl, null);

  // The site is logo-only: no artwork map may point at a file on disk.
  assert.equal(HERO_BANNER_IMAGE, null);
  assert.equal(Object.keys(CLASS_BADGE_IMAGES).length, 0);
  assert.equal(getClassBadgeImageUrl(7), null);
  assert.equal(getClassBadgeImageUrl(2), null);
  assert.equal(getClassBadgeImageUrl(12), null);
  assert.equal(getSubjectImageUrl('Maths'), null);
  assert.equal(getSubjectImageUrl('Physics'), null);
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
  assert.equal(beginner.classBadgeImage, null);
  assert.equal(beginner.companionMood, 'studying');
  assert.equal(beginner.companionPoseImage, null);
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
  assert.equal(highPerformer.classBadgeImage, null);
  assert.equal(highPerformer.unlockedCount, 6);
  assert.equal(highPerformer.companionMood, 'level_up');
  assert.equal(highPerformer.companionPoseImage, null);
  assert.ok(highPerformer.filledSegments >= 8);
});
