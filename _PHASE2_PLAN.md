/**
 * Phase 2: Telegram video + bot UX
 * 
 * 1. Telegram bot inline keyboards for metadata selection
 *    - Class: buttons for each class (Class 1-5, Class 6-8, Class 9-10, Class 11-12)
 *    - Subject: buttons based on selected class
 *    - Title: still text input (or preset options)
 *    - Downloads: Yes/No buttons
 * 
 * 2. Video upload via Telegram
 *    - Accept video files (not just external URLs)
 *    - Download and store video files
 *    - Support both video files and video links
 * 
 * 3. Video streaming in portal
 *    - HTML5 video player for uploaded videos
 *    - Support for video file streaming (byte-range requests)
 *    - Keep external URL support for YouTube embeds
 */

// ============================================================================
// 1. TELEGRAM BOT INLINE KEYBOARDS
// ============================================================================
// Current flow: User sends PDF → Bot asks for Class/Subject/Title/Downloads via text
// New flow: User sends PDF → Bot shows inline keyboard for Class → Subject → Title → Downloads

// Key changes in server/telegram.ts:
// - sendTelegramMessage: Add reply_markup support for inline_keyboard
// - Webhook handler: Handle callback_query (button presses)
// - Session state: Track step (class → subject → title → downloads)

// ============================================================================
// 2. VIDEO UPLOAD VIA TELEGRAM
// ============================================================================
// Current: Only PDF documents accepted, video_link only via external URL
// New: Accept video files (video, video_note, document with video mime)
// - Download video file from Telegram (up to 20MB limit, or larger with file_id)
// - Store in uploads directory
// - Create material with fileType: 'video' and filePath

// ============================================================================
// 3. VIDEO STREAMING IN PORTAL
// ============================================================================
// Current: video_link uses iframe with externalUrl (YouTube embed)
// New: Support both:
// - fileType: 'video' with filePath → stream via /api/materials/:id/file (byte-range)
// - fileType: 'video_link' with externalUrl → iframe embed (existing)

// Need:
// - Server endpoint: /api/materials/:id/file with Range header support
// - StudentPortal.tsx: HTML5 <video> player for local videos
// - DocumentViewerModal: Video player mode

// ============================================================================
// FILES TO MODIFY:
// ============================================================================
// 1. server/telegram.ts - Inline keyboards, callback queries, video download
// 2. server.ts - Video streaming endpoint, webhook callback handling
// 3. src/components/DocumentViewerModal.tsx - Video player support
// 4. src/components/StudentPortal.tsx - Video library display
// 5. src/types.ts - MaterialItem fileType: 'pdf' | 'video' | 'video_link'