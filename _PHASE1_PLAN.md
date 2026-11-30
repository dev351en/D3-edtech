/**
 * Phase 1: Landing page + fees changes
 * 
 * 1. Hero: "Maths & Science tuition in Gandhinagar, taught personally." → "Learn from an IITian"
 * 2. Remove Tuition Options section (LandingOfferings/LandingHowWeTeach)
 * 3. Shrink Results section (LandingResults) - make it smaller
 * 4. Footer: add calling hours 9 AM - 5 PM
 * 5. Educator text: "no second teacher/no substitute" → "monitored by me, specialist teachers for specialist subjects if required"
 * 6. Remove demo chapter resources (LandingLessonPractice)
 * 4. Add students: RNH Mayo (₹4,000), ArchunMank (₹10,000)
 * 5. Remove per-class/subject fee configuration (feeConfig in server)
 */

// ============================================================================
// 1. HERO TEXT UPDATE (instituteContent.ts)
// ============================================================================
// HERO.title: 'Maths & Science tuition in Gandhinagar, taught personally.' 
//   → 'Learn from an IITian'

// ============================================================================
// 2. REMOVE TUITION OPTIONS SECTION
// ============================================================================
// AuthScreen.tsx: Remove <LandingOfferings /> import and usage
// NAV_LINKS: Remove { href: '#how-we-teach', label: 'Tuition Options' }
// LandingOfferings.tsx: Delete or archive

// ============================================================================
// 3. SHRINK RESULTS SECTION (LandingResults.tsx)
// ============================================================================
// - Reduce padding: py-16 → py-12, lg:py-24 → lg:py-16
// - Smaller numbers: text-[54px] → text-[40px]
// - Remove the accent gradient backgrounds
// - Keep 3 cards but more compact

// ============================================================================
// 4. FOOTER CALL HOURS (LandingFooter.tsx)
// ============================================================================
// Add: "Available for calls: Mon–Sat, 9 AM – 5 PM"
// Position: below phone/email, above "Enquire about admissions"

// ============================================================================
// 5. EDUCATOR TEXT CHANGE (instituteContent.ts + LandingHero.tsx)
// ============================================================================
// FAQ[0].a: "Every class is taught by me personally; there are no other teachers."
//   → "All classes are monitored by me; specialist teachers for specialist subjects if required."
// LandingHero.tsx line 127: "Every class on this page is taught by me — there is no second teacher and no substitute."
//   → "All classes are monitored by me; specialist teachers for specialist subjects if required."

// ============================================================================
// 6. REMOVE DEMO CHAPTER RESOURCES (LandingLessonPractice.tsx)
// ============================================================================
// Option A: Delete the entire component
// Option B: Keep 4-step loop, remove "What a chapter resource actually looks like" section
// User said: "what the chapter resource actually looks like this whole demo stuff should be removed"
// → Remove the entire LandingLessonPractice component

// ============================================================================
// 7. UPDATE EXISTING STUDENTS' FEES
// ============================================================================
// Aryansh Mayank (stu-aryansh-mayank): monthlyFee 2500 → 4000
// Arjun Mayank (stu-arjun-mayank): monthlyFee 3500 → 10000
// data/portal-store.json: Update these two records

// ============================================================================
// 8. REMOVE PER-CLASS/SUBJECT FEE CONFIG
// ============================================================================
// server.ts: feeConfig in settings - simplify to just default monthly fee
// AdminConsole.tsx: Remove fee config UI (per-class/subject matrix)
// Keep only institute-level UPI and default monthly fee

// ============================================================================
// FILES TO MODIFY:
// ============================================================================
// 1. src/lib/instituteContent.ts - HERO, FAQ, EDUCATOR text
// 2. src/components/AuthScreen.tsx - Remove LandingOfferings import/usage
// 3. src/components/landing/LandingHero.tsx - Hero text, educator line
// 4. src/components/landing/LandingResults.tsx - Shrink section
// 5. src/components/landing/LandingFooter.tsx - Add call hours
// 6. src/components/landing/LandingLessonPractice.tsx - DELETE or archive
// 7. data/portal-store.json - Add RNH Mayo, ArchunMank; update fees
// 8. server.ts - Simplify feeConfig
// 9. src/components/AdminConsole.tsx - Remove fee config UI
// 10. src/lib/instituteContent.ts - Remove TUITION_TYPE_OPTIONS if unused