import { useState } from 'react';
import { Camera } from 'lucide-react';
import { CateringPackageId, CateringPackageInfo } from '../data/cateringData';

interface PackageRealpictSlotProps {
  pkg: CateringPackageInfo;
  isActive: boolean;
}

function BentoLayoutIllustration({
  packageId,
  isActive,
}: {
  packageId: CateringPackageId;
  isActive: boolean;
}) {
  const stroke = isActive ? '#9EFF4D' : '#035E2A';
  const mutedStroke = isActive ? 'rgba(255,255,255,0.22)' : 'rgba(13,25,23,0.16)';
  const fillSoft = isActive ? 'rgba(158,255,77,0.1)' : 'rgba(3,94,42,0.06)';

  if (packageId === 'fampack') {
    return (
      <svg
        viewBox="0 0 160 100"
        className="w-28 h-18"
        fill="none"
        aria-hidden="true"
      >
        <rect x="16" y="18" width="58" height="32" rx="6" stroke={stroke} strokeWidth="1.6" fill={fillSoft} />
        <rect x="86" y="18" width="58" height="32" rx="6" stroke={mutedStroke} strokeWidth="1.4" />
        <rect x="16" y="58" width="58" height="26" rx="6" stroke={mutedStroke} strokeWidth="1.4" />
        <rect x="86" y="58" width="58" height="26" rx="6" stroke={stroke} strokeWidth="1.6" fill={fillSoft} />
        <circle cx="45" cy="34" r="7" stroke={stroke} strokeWidth="1.4" />
        <circle cx="115" cy="34" r="7" stroke={mutedStroke} strokeWidth="1.4" />
      </svg>
    );
  }

  if (packageId === 'funsize') {
    return (
      <svg
        viewBox="0 0 160 100"
        className="w-28 h-18"
        fill="none"
        aria-hidden="true"
      >
        <rect x="36" y="20" width="88" height="60" rx="10" stroke={stroke} strokeWidth="1.6" fill={fillSoft} />
        <line x1="82" y1="20" x2="82" y2="80" stroke={mutedStroke} strokeWidth="1.4" />
        <line x1="82" y1="50" x2="124" y2="50" stroke={mutedStroke} strokeWidth="1.4" />
        <circle cx="59" cy="50" r="11" stroke={stroke} strokeWidth="1.4" />
      </svg>
    );
  }

  if (packageId === 'bigsize') {
    return (
      <svg
        viewBox="0 0 160 100"
        className="w-28 h-18"
        fill="none"
        aria-hidden="true"
      >
        <rect x="14" y="14" width="132" height="72" rx="10" stroke={stroke} strokeWidth="1.6" fill={fillSoft} />
        <line x1="68" y1="14" x2="68" y2="86" stroke={mutedStroke} strokeWidth="1.4" />
        <line x1="68" y1="50" x2="146" y2="50" stroke={mutedStroke} strokeWidth="1.4" />
        <line x1="108" y1="14" x2="108" y2="50" stroke={mutedStroke} strokeWidth="1.4" />
        <circle cx="41" cy="50" r="14" stroke={stroke} strokeWidth="1.5" />
        <rect x="78" y="60" width="56" height="16" rx="4" stroke={stroke} strokeWidth="1.3" />
      </svg>
    );
  }

  if (packageId === 'diet' || packageId === 'freshealthy') {
    return (
      <svg
        viewBox="0 0 160 100"
        className="w-28 h-18"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="80" cy="50" r="34" stroke={stroke} strokeWidth="1.6" fill={fillSoft} />
        <path d="M80 16V50L109 67" stroke={mutedStroke} strokeWidth="1.4" />
        <path d="M80 50L50 66" stroke={mutedStroke} strokeWidth="1.4" />
        <circle cx="95" cy="37" r="6" stroke={stroke} strokeWidth="1.4" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 160 100"
      className="w-28 h-18"
      fill="none"
      aria-hidden="true"
    >
      <rect x="24" y="16" width="112" height="68" rx="10" stroke={stroke} strokeWidth="1.6" fill={fillSoft} />
      <line x1="78" y1="16" x2="78" y2="84" stroke={mutedStroke} strokeWidth="1.4" />
      <line x1="78" y1="50" x2="136" y2="50" stroke={mutedStroke} strokeWidth="1.4" />
      <circle cx="51" cy="50" r="12" stroke={stroke} strokeWidth="1.4" />
      <rect x="88" y="25" width="38" height="16" rx="4" stroke={mutedStroke} strokeWidth="1.3" />
    </svg>
  );
}

export default function PackageRealpictSlot({
  pkg,
  isActive,
}: PackageRealpictSlotProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const showRealImage = Boolean(pkg.image) && !imgFailed;

  return (
    <div
      className={`relative w-full aspect-[4/3] rounded-xl overflow-hidden border transition-colors ${
        isActive
          ? 'bg-[#162825] border-white/15'
          : 'bg-[#F7F9F8] border-neutral-200/80'
      }`}
    >
      {showRealImage ? (
        <img
          src={pkg.image}
          alt={pkg.imageAlt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-3 relative">
          {/* Corner viewfinder brackets signaling photo drop-in space */}
          <span
            aria-hidden="true"
            className={`absolute top-2.5 left-2.5 w-2.5 h-2.5 border-t border-l ${
              isActive ? 'border-[#9EFF4D]/50' : 'border-neutral-300'
            }`}
          />
          <span
            aria-hidden="true"
            className={`absolute top-2.5 right-2.5 w-2.5 h-2.5 border-t border-r ${
              isActive ? 'border-[#9EFF4D]/50' : 'border-neutral-300'
            }`}
          />
          <span
            aria-hidden="true"
            className={`absolute bottom-2.5 left-2.5 w-2.5 h-2.5 border-b border-l ${
              isActive ? 'border-[#9EFF4D]/50' : 'border-neutral-300'
            }`}
          />
          <span
            aria-hidden="true"
            className={`absolute bottom-2.5 right-2.5 w-2.5 h-2.5 border-b border-r ${
              isActive ? 'border-[#9EFF4D]/50' : 'border-neutral-300'
            }`}
          />

          <BentoLayoutIllustration packageId={pkg.id} isActive={isActive} />

          <div
            className={`mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-medium ${
              isActive ? 'text-neutral-300' : 'text-neutral-500'
            }`}
          >
            <Camera
              className={`w-3 h-3 shrink-0 ${
                isActive ? 'text-[#9EFF4D]' : 'text-[#035E2A]'
              }`}
              aria-hidden="true"
            />
            <span>Space Realpict · {pkg.name}</span>
          </div>
        </div>
      )}
    </div>
  );
}
