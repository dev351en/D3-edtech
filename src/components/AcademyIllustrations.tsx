import React, { useState } from 'react';
import {
  COMPANION_POSE_IMAGES,
  getClassBadgeImageUrl,
  getSubjectImageUrl,
  getSubjectTheme,
  resolveSubjectArtKey,
  type CompanionMoodKey,
  type StudentAchievement,
  type SubjectArtKey,
} from '../lib/studentGamification';

interface SubjectEmblemProps {
  subjectName: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

function SubjectGlyph({ artKey }: { artKey: SubjectArtKey }) {
  switch (artKey) {
    case 'math':
      return (
        <g stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <rect x="11" y="10" width="26" height="28" rx="5" fill="rgba(255,255,255,0.12)" />
          <path d="M18 19h12M21 19v10M27 19v8.5c0 1 .7 1.5 1.8 1.5" strokeWidth="2.3" />
          <circle cx="17" cy="32" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="24" cy="32" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="31" cy="32" r="1.4" fill="currentColor" stroke="none" />
        </g>
      );
    case 'physics':
    case 'science':
      return (
        <g stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <ellipse cx="24" cy="24" rx="14" ry="6" transform="rotate(-30 24 24)" />
          <ellipse cx="24" cy="24" rx="14" ry="6" transform="rotate(30 24 24)" />
          <circle cx="24" cy="24" r="3.4" fill="#FDE68A" stroke="none" />
        </g>
      );
    case 'chemistry':
      return (
        <g stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M19 10h10M21 10v8l-8 14a4 4 0 0 0 3.5 6h15a4 4 0 0 0 3.5-6l-8-14v-8" />
          <path d="M16.5 29h15l2.2 3.8A2 2 0 0 1 32 36H16a2 2 0 0 1-1.7-3.2L16.5 29Z" fill="rgba(167,243,208,0.45)" stroke="none" />
        </g>
      );
    default:
      return (
        <g stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M11 19l13-7 13 7-13 7-13-7Z" fill="rgba(255,255,255,0.16)" />
          <path d="M16 22v8c0 2.5 3.6 4.5 8 4.5s8-2 8-4.5v-8" />
          <path d="M37 19v9" />
        </g>
      );
  }
}

/* Key uploaded subject artwork framed cleanly inside a matte navy editorial plate */
export const SubjectEmblem: React.FC<SubjectEmblemProps> = ({
  subjectName,
  size = 'md',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const artKey = resolveSubjectArtKey(subjectName);
  const theme = getSubjectTheme(subjectName);
  const imageUrl = getSubjectImageUrl(subjectName);

  const sizeClass =
    size === 'sm'
      ? 'size-10 rounded-lg p-0.5'
      : size === 'lg'
        ? 'size-14 rounded-lg p-1'
        : size === 'xl'
          ? 'size-20 rounded-xl p-1'
          : 'size-12 rounded-lg p-0.5';

  if (imageUrl && !imgFailed) {
    return (
      <div
        className={`plate-zoom relative flex shrink-0 items-center justify-center overflow-hidden border border-[#0D2347] bg-[#071A36] ${sizeClass} ${className}`}
      >
        <img
          src={imageUrl}
          alt={subjectName}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="size-full object-contain"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden border border-[#0D2347] bg-[#071A36] text-white ${sizeClass} ${className}`}
      style={{
        background: `linear-gradient(145deg, ${theme.gradientFrom} 0%, #071A36 100%)`,
      }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 48 48" className="relative size-[76%]">
        <SubjectGlyph artKey={artKey} />
      </svg>
    </div>
  );
};

interface ClassShieldCrestProps {
  classNumber: number | null;
  classLabel?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/* Key uploaded Class 1-10 shield artwork framed inside a crisp matte navy specimen plate */
export const ClassShieldCrest: React.FC<ClassShieldCrestProps> = ({
  classNumber,
  classLabel,
  size = 'md',
  className,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const imageUrl = getClassBadgeImageUrl(classNumber);

  const dims =
    size === 'sm'
      ? 'size-10 rounded-lg p-1'
      : size === 'lg'
        ? 'size-16 rounded-xl p-1.5'
        : 'size-13 rounded-lg p-1';

  const label = classLabel || (classNumber ? `Class ${classNumber}` : 'Academy Batch');

  if (imageUrl && !imgFailed) {
    return (
      <div
        className={`plate-zoom relative inline-flex shrink-0 items-center justify-center overflow-hidden border border-[#0D2347] bg-[#071A36] select-none ${dims} ${className || ''}`}
        title={label}
      >
        <img
          src={imageUrl}
          alt={label}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="size-full object-contain"
        />
      </div>
    );
  }

  const displayNum = classNumber ? String(classNumber) : '3D';
  const topWord = classNumber ? 'CLASS' : 'BATCH';

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden border border-[#0D2347] bg-[#071A36] select-none ${dims} ${className || ''}`}
      title={label}
      aria-label={label}
    >
      <svg viewBox="0 0 80 90" className="size-full">
        <path
          d="M40 12 L65 21 V48 C65 65 54 76 40 82 C26 76 15 65 15 48 V21 Z"
          fill="#1447B8"
          stroke="#93C5FD"
          strokeWidth="2.5"
        />
        <text
          x="40"
          y="37"
          textAnchor="middle"
          fill="#DBEAFE"
          fontSize="9.5"
          fontWeight="700"
          fontFamily="Bricolage Grotesque, Plus Jakarta Sans, sans-serif"
          letterSpacing="0.8"
        >
          {topWord}
        </text>
        <text
          x="40"
          y="63"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="26"
          fontWeight="800"
          fontFamily="Bricolage Grotesque, Plus Jakarta Sans, sans-serif"
        >
          {displayNum}
        </text>
      </svg>
    </div>
  );
};

interface CompanionPoseAvatarProps {
  mood: CompanionMoodKey;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const CompanionPoseAvatar: React.FC<CompanionPoseAvatarProps> = ({
  mood,
  size = 'md',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const pose = COMPANION_POSE_IMAGES[mood];
  const dims =
    size === 'sm' ? 'h-14 w-12' : size === 'lg' ? 'h-24 w-20' : 'h-20 w-18';

  if (imgFailed) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center rounded-lg border border-[#0D2347] bg-[#071A36] text-xs font-semibold text-white ${dims} ${className}`}
      >
        {pose.label}
      </div>
    );
  }

  return (
    <div
      className={`plate-zoom relative shrink-0 overflow-hidden rounded-lg border border-[#0D2347] bg-[#071A36] p-1 ${dims} ${className}`}
    >
      <img
        src={pose.src}
        alt={pose.label}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="size-full object-contain"
      />
    </div>
  );
};

export const AchievementMedallion: React.FC<{ achievement: StudentAchievement }> = ({
  achievement,
}) => {
  const { icon, unlocked, title, subtitle } = achievement;

  const renderGlyph = () => {
    switch (icon) {
      case 'book':
        return (
          <path
            d="M14 16a3 3 0 0 1 3-3h7v18h-7a3 3 0 0 0-3 3V16Zm20 0a3 3 0 0 0-3-3h-7v18h7a3 3 0 0 1 3 3V16Z"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        );
      case 'medal':
        return (
          <>
            <circle cx="24" cy="22" r="8.5" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="2" />
            <path d="M24 16.8l1.6 3.2 3.5.5-2.6 2.5.6 3.5-3.1-1.7-3.1 1.7.6-3.5-2.6-2.5 3.5-.5L24 16.8Z" fill="currentColor" />
            <path d="M19 29.5l-2 7 7-3.2 7 3.2-2-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          </>
        );
      case 'trophy':
        return (
          <>
            <path d="M17 14h14v7a7 7 0 0 1-14 0v-7Z" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="2" />
            <path d="M17 16h-3.5a3 3 0 0 0 3 4.5M31 16h3.5a3 3 0 0 1-3 4.5M24 28v5M19 35h10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </>
        );
      case 'star':
        return (
          <path
            d="M24 11l3.6 7.4 8.1 1.2-5.8 5.7 1.4 8.1-7.3-3.9-7.3 3.9 1.4-8.1-5.8-5.7 8.1-1.2L24 11Z"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        );
      case 'compass':
        return (
          <>
            <circle cx="24" cy="24" r="11" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="2" />
            <path d="M28.5 19.5l-2.8 7.2-7.2 2.8 2.8-7.2 7.2-2.8Z" fill="currentColor" />
          </>
        );
      case 'crown':
        return (
          <path
            d="M12 31l2.5-13 6.5 5 3-7 3 7 6.5-5L36 31H12Z"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        );
    }
  };

  return (
    <div
      className={`flex flex-col gap-2.5 rounded-lg border p-3.5 transition-colors ${
        unlocked
          ? 'border-[#C7D5EC] bg-[#F6F9FE]'
          : 'border-border bg-muted/45 opacity-65'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div
          className={`flex size-9 items-center justify-center rounded-lg ${
            unlocked
              ? 'bg-[#1447B8] text-white'
              : 'bg-[#E5E9F0] text-[#697A8F]'
          }`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 48 48" className="size-6">
            {renderGlyph()}
          </svg>
        </div>
        <span
          className={`text-[11px] font-medium ${
            unlocked ? 'text-[#1447B8]' : 'text-muted-foreground'
          }`}
        >
          {unlocked ? 'Earned' : 'Locked'}
        </span>
      </div>
      <div className="flex flex-col gap-0.5">
        <p className="font-heading text-xs font-semibold text-foreground">{title}</p>
        <p className="line-clamp-2 text-[11px] leading-snug text-muted-foreground">{subtitle}</p>
      </div>
    </div>
  );
};

interface SegmentedProgressBarProps {
  filled: number;
  total?: number;
  label?: string;
}

export const SegmentedProgressBar: React.FC<SegmentedProgressBarProps> = ({
  filled,
  total = 10,
  label,
}) => {
  return (
    <div className="flex flex-col gap-1.5" aria-label={label || `Progress ${filled} of ${total}`}>
      <div className="flex items-center gap-1">
        {Array.from({ length: total }).map((_, idx) => {
          const active = idx < filled;
          return (
            <span
              key={idx}
              className={`h-2 flex-1 rounded-xs transition-colors ${
                active ? 'bg-[#1447B8]' : 'bg-[#E2E6EC]'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
};
