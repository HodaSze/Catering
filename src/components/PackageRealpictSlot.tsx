import {
  MouseEvent,
  PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { Camera, Minus, Plus, RotateCcw, X, ZoomIn } from 'lucide-react';
import { CateringPackageId, CateringPackageInfo } from '../data/cateringData';
import { getImageCandidateUrls } from '../lib/imageUtils';

interface PackageRealpictSlotProps {
  pkg: CateringPackageInfo;
  isActive: boolean;
  enableZoom?: boolean;
}

function BentoLayoutIllustration({
  packageId,
  isActive,
}: {
  packageId: CateringPackageId;
  isActive: boolean;
}) {
  const stroke = isActive ? '#9EFF4D' : '#035E2A';
  const mutedStroke = isActive
    ? 'rgba(255,255,255,0.18)'
    : 'rgba(13,25,23,0.14)';
  const fillSoft = isActive ? 'rgba(158,255,77,0.08)' : 'rgba(3,94,42,0.05)';

  if (packageId === 'fampack') {
    return (
      <svg
        viewBox="0 0 160 100"
        className="w-24 h-16"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="16"
          y="18"
          width="58"
          height="32"
          rx="6"
          stroke={stroke}
          strokeWidth="1.4"
          fill={fillSoft}
        />
        <rect
          x="86"
          y="18"
          width="58"
          height="32"
          rx="6"
          stroke={mutedStroke}
          strokeWidth="1.2"
        />
        <rect
          x="16"
          y="58"
          width="58"
          height="26"
          rx="6"
          stroke={mutedStroke}
          strokeWidth="1.2"
        />
        <rect
          x="86"
          y="58"
          width="58"
          height="26"
          rx="6"
          stroke={stroke}
          strokeWidth="1.4"
          fill={fillSoft}
        />
        <circle cx="45" cy="34" r="7" stroke={stroke} strokeWidth="1.2" />
        <circle cx="115" cy="34" r="7" stroke={mutedStroke} strokeWidth="1.2" />
      </svg>
    );
  }

  if (packageId === 'funsize') {
    return (
      <svg
        viewBox="0 0 160 100"
        className="w-24 h-16"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="36"
          y="20"
          width="88"
          height="60"
          rx="10"
          stroke={stroke}
          strokeWidth="1.4"
          fill={fillSoft}
        />
        <line
          x1="82"
          y1="20"
          x2="82"
          y2="80"
          stroke={mutedStroke}
          strokeWidth="1.2"
        />
        <line
          x1="82"
          y1="50"
          x2="124"
          y2="50"
          stroke={mutedStroke}
          strokeWidth="1.2"
        />
        <circle cx="59" cy="50" r="11" stroke={stroke} strokeWidth="1.2" />
      </svg>
    );
  }

  if (packageId === 'bigsize') {
    return (
      <svg
        viewBox="0 0 160 100"
        className="w-24 h-16"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="14"
          y="14"
          width="132"
          height="72"
          rx="10"
          stroke={stroke}
          strokeWidth="1.4"
          fill={fillSoft}
        />
        <line
          x1="68"
          y1="14"
          x2="68"
          y2="86"
          stroke={mutedStroke}
          strokeWidth="1.2"
        />
        <line
          x1="68"
          y1="50"
          x2="146"
          y2="50"
          stroke={mutedStroke}
          strokeWidth="1.2"
        />
        <line
          x1="108"
          y1="14"
          x2="108"
          y2="50"
          stroke={mutedStroke}
          strokeWidth="1.2"
        />
        <circle cx="41" cy="50" r="14" stroke={stroke} strokeWidth="1.3" />
        <rect
          x="78"
          y="60"
          width="56"
          height="16"
          rx="4"
          stroke={stroke}
          strokeWidth="1.2"
        />
      </svg>
    );
  }

  if (packageId === 'diet' || packageId === 'freshealthy') {
    return (
      <svg
        viewBox="0 0 160 100"
        className="w-24 h-16"
        fill="none"
        aria-hidden="true"
      >
        <circle
          cx="80"
          cy="50"
          r="34"
          stroke={stroke}
          strokeWidth="1.4"
          fill={fillSoft}
        />
        <path
          d="M80 16V50L109 67"
          stroke={mutedStroke}
          strokeWidth="1.2"
        />
        <path d="M80 50L50 66" stroke={mutedStroke} strokeWidth="1.2" />
        <circle cx="95" cy="37" r="6" stroke={stroke} strokeWidth="1.2" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 160 100"
      className="w-24 h-16"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="24"
        y="16"
        width="112"
        height="68"
        rx="10"
        stroke={stroke}
        strokeWidth="1.4"
        fill={fillSoft}
      />
      <line
        x1="78"
        y1="16"
        x2="78"
        y2="84"
        stroke={mutedStroke}
        strokeWidth="1.2"
      />
      <line
        x1="78"
        y1="50"
        x2="136"
        y2="50"
        stroke={mutedStroke}
        strokeWidth="1.2"
      />
      <circle cx="51" cy="50" r="12" stroke={stroke} strokeWidth="1.2" />
      <rect
        x="88"
        y="25"
        width="38"
        height="16"
        rx="4"
        stroke={mutedStroke}
        strokeWidth="1.2"
      />
    </svg>
  );
}

export default function PackageRealpictSlot({
  pkg,
  isActive,
  enableZoom = true,
}: PackageRealpictSlotProps) {
  const candidates = getImageCandidateUrls(pkg.image ?? '');
  const [candidateIndex, setCandidateIndex] = useState(0);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [zoomScale, setZoomScale] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);

  const slotPointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const panStartRef = useRef<{
    clientX: number;
    clientY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);

  useEffect(() => {
    setCandidateIndex(0);
  }, [pkg.image]);

  useEffect(() => {
    if (!isZoomOpen) return;
    setZoomScale(1);
    setPanOffset({ x: 0, y: 0 });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setIsZoomOpen(false);
      } else if (event.key === '+' || event.key === '=') {
        setZoomScale((prev) => Math.min(2.5, Number((prev + 0.5).toFixed(1))));
      } else if (event.key === '-') {
        setZoomScale((prev) => {
          const next = Math.max(1, Number((prev - 0.5).toFixed(1)));
          if (next === 1) setPanOffset({ x: 0, y: 0 });
          return next;
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [isZoomOpen]);

  const activeSrc = candidates[candidateIndex] ?? '';
  const showRealImage = Boolean(activeSrc);

  const handleSlotPointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    slotPointerStartRef.current = { x: event.clientX, y: event.clientY };
  };

  const handleOpenZoom = (event: MouseEvent<HTMLElement>) => {
    if (!enableZoom || !showRealImage) return;
    const start = slotPointerStartRef.current;
    if (start) {
      const distance = Math.hypot(
        event.clientX - start.x,
        event.clientY - start.y
      );
      if (distance > 6) {
        return;
      }
    }
    event.stopPropagation();
    setIsZoomOpen(true);
  };

  const handlePanStart = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (zoomScale <= 1) {
      panStartRef.current = {
        clientX: event.clientX,
        clientY: event.clientY,
        originX: panOffset.x,
        originY: panOffset.y,
        moved: false,
      };
      return;
    }
    setIsPanning(true);
    panStartRef.current = {
      clientX: event.clientX,
      clientY: event.clientY,
      originX: panOffset.x,
      originY: panOffset.y,
      moved: false,
    };
  };

  const handlePanMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = panStartRef.current;
    if (!start) return;
    const dx = event.clientX - start.clientX;
    const dy = event.clientY - start.clientY;
    if (Math.hypot(dx, dy) > 4) {
      start.moved = true;
    }
    if (zoomScale > 1 && isPanning) {
      setPanOffset({ x: start.originX + dx, y: start.originY + dy });
    }
  };

  const handlePanEnd = () => {
    setIsPanning(false);
  };

  const handleImageToggleZoom = (event: MouseEvent<HTMLDivElement>) => {
    event.stopPropagation();
    if (panStartRef.current?.moved) {
      panStartRef.current = null;
      return;
    }
    setZoomScale((prev) => {
      if (prev > 1) {
        setPanOffset({ x: 0, y: 0 });
        return 1;
      }
      return 1.8;
    });
  };

  return (
    <>
      <div
        onPointerDown={enableZoom && showRealImage ? handleSlotPointerDown : undefined}
        onClick={enableZoom && showRealImage ? handleOpenZoom : undefined}
        role={enableZoom && showRealImage ? 'button' : undefined}
        tabIndex={enableZoom && showRealImage ? 0 : undefined}
        aria-label={
          enableZoom && showRealImage
            ? `Perbesar foto ${pkg.name}`
            : undefined
        }
        onKeyDown={
          enableZoom && showRealImage
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsZoomOpen(true);
                }
              }
            : undefined
        }
        className={`group/photo relative w-full aspect-[4/3] rounded-[10px] overflow-hidden transition-colors ${
          showRealImage
            ? 'bg-white'
            : isActive
              ? 'bg-[#152522]'
              : 'bg-neutral-50'
        } ${enableZoom && showRealImage ? 'cursor-zoom-in' : ''}`}
      >
        {showRealImage ? (
          <>
            <img
              src={activeSrc}
              alt={pkg.imageAlt}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setCandidateIndex((prev) => prev + 1)}
              className={`w-full h-full transition-transform duration-300 ${
                pkg.id === 'funhealthy'
                  ? 'object-contain object-center scale-[1.34] group-hover/photo:scale-[1.38]'
                  : 'object-contain p-1.5 group-hover/photo:scale-[1.02]'
              }`}
            />
            {enableZoom && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2 right-2 w-7 h-7 rounded-lg bg-[#0D1917]/65 backdrop-blur-xs text-white flex items-center justify-center opacity-85 sm:opacity-0 sm:group-hover/photo:opacity-100 transition-opacity duration-200"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </span>
            )}
          </>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-3">
            <BentoLayoutIllustration packageId={pkg.id} isActive={isActive} />
            <div
              className={`mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-medium ${
                isActive ? 'text-neutral-400' : 'text-neutral-500'
              }`}
            >
              <Camera
                className={`w-3 h-3 shrink-0 ${
                  isActive ? 'text-[#9EFF4D]/80' : 'text-[#035E2A]/80'
                }`}
                aria-hidden="true"
              />
              <span>Foto {pkg.name.replace('Paket ', '')}</span>
            </div>
          </div>
        )}
      </div>

      {isZoomOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Foto ${pkg.name}`}
            onClick={(e) => {
              e.stopPropagation();
              setIsZoomOpen(false);
            }}
            className="fixed inset-0 z-[80] bg-black/88 backdrop-blur-sm flex flex-col justify-between p-4 sm:p-6 select-none"
          >
            {/* Top Bar */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex items-center justify-between gap-4 max-w-5xl w-full mx-auto text-white"
            >
              <div className="min-w-0">
                <p className="text-sm sm:text-base font-semibold truncate">
                  {pkg.name}
                </p>
                <p className="text-xs text-neutral-400 truncate">
                  {pkg.tagline}
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={zoomScale <= 1}
                  onClick={() =>
                    setZoomScale((prev) => {
                      const next = Math.max(1, Number((prev - 0.5).toFixed(1)));
                      if (next === 1) setPanOffset({ x: 0, y: 0 });
                      return next;
                    })
                  }
                  aria-label="Perkecil foto"
                  className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-35 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center font-mono text-xs tabular-nums text-neutral-200">
                  {Math.round(zoomScale * 100)}%
                </span>
                <button
                  type="button"
                  disabled={zoomScale >= 2.5}
                  onClick={() =>
                    setZoomScale((prev) =>
                      Math.min(2.5, Number((prev + 0.5).toFixed(1)))
                    )
                  }
                  aria-label="Perbesar foto"
                  className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-35 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
                {zoomScale > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      setZoomScale(1);
                      setPanOffset({ x: 0, y: 0 });
                    }}
                    aria-label="Reset zoom"
                    className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsZoomOpen(false)}
                  aria-label="Tutup tampilan foto"
                  className="ml-1 w-9 h-9 rounded-lg bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Zoomable Canvas */}
            <div
              onPointerDown={handlePanStart}
              onPointerMove={handlePanMove}
              onPointerUp={handlePanEnd}
              onPointerCancel={handlePanEnd}
              onClick={handleImageToggleZoom}
              className={`flex-1 flex items-center justify-center overflow-hidden my-3 ${
                zoomScale > 1
                  ? isPanning
                    ? 'cursor-grabbing'
                    : 'cursor-grab'
                  : 'cursor-zoom-in'
              }`}
            >
              <img
                src={activeSrc}
                alt={pkg.imageAlt}
                referrerPolicy="no-referrer"
                draggable={false}
                style={{
                  transform: `translate3d(${panOffset.x}px, ${panOffset.y}px, 0) scale(${zoomScale})`,
                }}
                className={`max-w-full max-h-[78vh] object-contain rounded-xl shadow-2xl ${
                  isPanning ? '' : 'transition-transform duration-200 ease-out'
                }`}
              />
            </div>

            {/* Subtle Hint Footer */}
            <p className="text-center text-[11px] text-neutral-400">
              {zoomScale > 1
                ? 'Geser foto untuk melihat detail · Klik foto untuk kembali ke ukuran normal'
                : 'Klik foto atau tombol + untuk memperbesar detail'}
            </p>
          </div>,
          document.body
        )}
    </>
  );
}
