import {
  FormEvent,
  PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  ExternalLink,
  Film,
  Lock,
  MoveHorizontal,
  PencilLine,
  Play,
  Plus,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  FoodGalleryVideoItem,
  VIDEO_GALLERY_CATEGORIES,
  VideoGalleryCategory,
} from '../data/cateringData';
import {
  EDITORIAL_EASE,
  SECTION_VIEWPORT,
  createStaggerChildVariants,
  createStaggerContainerVariants,
  elementInProps,
} from '../lib/sectionMotion';

const GALLERY_TAB_CONTAINER = createStaggerContainerVariants(0.14, 0.035);
const GALLERY_TAB_ITEM = createStaggerChildVariants(10, 0, 0.36);
const GALLERY_CAROUSEL_CONTAINER = createStaggerContainerVariants(0.08, 0.06);
const GALLERY_CARD_ITEM = createStaggerChildVariants(20, 14, 0.42);

interface FoodGallerySectionProps {
  videos: FoodGalleryVideoItem[];
  isAdmin: boolean;
  adminEmail: string | null;
  onSaveVideo: (video: FoodGalleryVideoItem) => Promise<void>;
  onDeleteVideo: (videoId: string) => Promise<void>;
  onOpenAdminModal: () => void;
}

type GalleryFilter = 'Semua' | VideoGalleryCategory;

const FILTER_OPTIONS: GalleryFilter[] = ['Semua', ...VIDEO_GALLERY_CATEGORIES];

function extractYouTubeId(url: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{6,20}$/.test(id) ? id : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (parsed.pathname === '/watch') {
        const v = parsed.searchParams.get('v');
        return v && /^[a-zA-Z0-9_-]{6,20}$/.test(v) ? v : null;
      }
      if (
        parsed.pathname.startsWith('/shorts/') ||
        parsed.pathname.startsWith('/embed/')
      ) {
        const id = parsed.pathname.split('/')[2];
        return id && /^[a-zA-Z0-9_-]{6,20}$/.test(id) ? id : null;
      }
    }
  } catch {
    return null;
  }
  return null;
}

function isDirectVideoFile(url: string): boolean {
  if (!url) return false;
  if (url.startsWith('/')) {
    return /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url);
  }
  try {
    const parsed = new URL(url);
    return /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(parsed.pathname);
  } catch {
    return false;
  }
}

function CategoryReelBackdrop({
  category,
  isFocused,
}: {
  category: VideoGalleryCategory;
  isFocused: boolean;
}) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-gradient-to-br from-[#F7F9F8] via-[#F2F5F3] to-[#E9EFEA]">
      {/* Category-specific minimalist culinary line illustration */}
      <div
        className={`absolute inset-0 flex items-center justify-center pointer-events-none transition-transform duration-500 ${
          isFocused ? 'scale-[1.03]' : 'scale-100'
        }`}
      >
        {category === 'Menu Harian' && (
          <svg
            viewBox="0 0 220 220"
            className="w-40 h-40 text-[#035E2A]/20"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="110"
              cy="115"
              r="64"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="6 5"
            />
            <circle
              cx="110"
              cy="115"
              r="46"
              stroke="currentColor"
              strokeWidth="1.4"
            />
            <motion.path
              d="M84 56C84 44 92 40 92 28"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              animate={{ y: [0, -5, 0], opacity: [0.35, 0.85, 0.35] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.path
              d="M110 52C110 38 118 34 118 22"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              animate={{ y: [0, -6, 0], opacity: [0.45, 0.95, 0.45] }}
              transition={{
                duration: 3.1,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: 0.4,
              }}
            />
            <motion.path
              d="M136 56C136 44 144 40 144 28"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              animate={{ y: [0, -5, 0], opacity: [0.35, 0.85, 0.35] }}
              transition={{
                duration: 2.6,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: 0.8,
              }}
            />
          </svg>
        )}

        {category === 'Proses Masak' && (
          <svg
            viewBox="0 0 220 220"
            className="w-40 h-40 text-[#035E2A]/20"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M52 128C52 154 78 168 110 168C142 168 168 154 168 128H52Z"
              stroke="currentColor"
              strokeWidth="1.8"
            />
            <path
              d="M168 128L192 114"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <motion.circle
              cx="92"
              cy="98"
              r="7"
              stroke="currentColor"
              strokeWidth="1.6"
              animate={{ y: [0, -8, 0], opacity: [0.4, 0.9, 0.4] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.circle
              cx="124"
              cy="92"
              r="5"
              stroke="currentColor"
              strokeWidth="1.6"
              animate={{ y: [0, -10, 0], opacity: [0.3, 0.85, 0.3] }}
              transition={{
                duration: 2.9,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: 0.5,
              }}
            />
          </svg>
        )}

        {category === 'Packing Higienis' && (
          <svg
            viewBox="0 0 220 220"
            className="w-40 h-40 text-[#035E2A]/20"
            fill="none"
            aria-hidden="true"
          >
            <rect
              x="54"
              y="68"
              width="112"
              height="84"
              rx="14"
              stroke="currentColor"
              strokeWidth="1.8"
            />
            <line
              x1="110"
              y1="68"
              x2="110"
              y2="152"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeDasharray="4 4"
            />
            <line
              x1="54"
              y1="110"
              x2="166"
              y2="110"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeDasharray="4 4"
            />
            <motion.rect
              x="64"
              y="78"
              width="36"
              height="22"
              rx="6"
              stroke="currentColor"
              strokeWidth="1.4"
              animate={{ scale: [1, 1.04, 1] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '82px 89px' }}
            />
          </svg>
        )}

        {category === 'Pengantaran' && (
          <svg
            viewBox="0 0 220 220"
            className="w-40 h-40 text-[#035E2A]/20"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M42 142C72 96 102 152 132 104C152 74 172 92 184 78"
              stroke="currentColor"
              strokeWidth="2"
              strokeDasharray="5 5"
              strokeLinecap="round"
            />
            <circle cx="42" cy="142" r="5" fill="currentColor" />
            <motion.circle
              cx="184"
              cy="78"
              r="7"
              stroke="currentColor"
              strokeWidth="2"
              animate={{ scale: [1, 1.35, 1], opacity: [0.9, 0.35, 0.9] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '184px 78px' }}
            />
          </svg>
        )}
      </div>
    </div>
  );
}

export default function FoodGallerySection({
  videos,
  isAdmin,
  adminEmail,
  onSaveVideo,
  onDeleteVideo,
  onOpenAdminModal,
}: FoodGallerySectionProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<GalleryFilter>('Semua');
  const [activeVideoId, setActiveVideoId] = useState<string>(
    videos[0]?.id ?? ''
  );
  const [modalVideoId, setModalVideoId] = useState<string | null>(null);

  // Horizontal carousel refs & drag state
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const dragStateRef = useRef({
    isDown: false,
    startX: 0,
    scrollLeft: 0,
    hasMoved: false,
  });
  const [isDragging, setIsDragging] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // Admin manual video editor state
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [titleDraft, setTitleDraft] = useState('');
  const [captionDraft, setCaptionDraft] = useState('');
  const [categoryDraft, setCategoryDraft] =
    useState<VideoGalleryCategory>('Menu Harian');
  const [durationDraft, setDurationDraft] = useState('00:30');
  const [packageTagDraft, setPackageTagDraft] = useState('Paket Reguler');
  const [videoUrlDraft, setVideoUrlDraft] = useState('');
  const [thumbnailUrlDraft, setThumbnailUrlDraft] = useState('');
  const [sortOrderDraft, setSortOrderDraft] = useState(videos.length);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  const filteredVideos = useMemo(() => {
    if (selectedCategory === 'Semua') return videos;
    return videos.filter((v) => v.category === selectedCategory);
  }, [videos, selectedCategory]);

  useEffect(() => {
    if (
      filteredVideos.length > 0 &&
      !filteredVideos.some((v) => v.id === activeVideoId)
    ) {
      setActiveVideoId(filteredVideos[0].id);
    }
  }, [filteredVideos, activeVideoId]);

  useEffect(() => {
    if (!isAdmin) {
      setIsEditorOpen(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!modalVideoId) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModalVideoId(null);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [modalVideoId]);

  const updateScrollState = useCallback(() => {
    const el = carouselRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 10);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 10);
  }, []);

  useEffect(() => {
    updateScrollState();
    window.addEventListener('resize', updateScrollState);
    return () => window.removeEventListener('resize', updateScrollState);
  }, [updateScrollState, filteredVideos.length]);

  const activeIndex = Math.max(
    0,
    filteredVideos.findIndex((v) => v.id === activeVideoId)
  );

  const centerVideoCard = useCallback((videoId: string) => {
    setActiveVideoId(videoId);
    const container = carouselRef.current;
    const card = cardRefs.current[videoId];
    if (container && card) {
      const targetLeft =
        card.offsetLeft - (container.clientWidth - card.clientWidth) / 2;
      container.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: 'smooth',
      });
    }
  }, []);

  const stepCarousel = (direction: -1 | 1) => {
    if (filteredVideos.length === 0) return;
    const nextIdx =
      (activeIndex + direction + filteredVideos.length) % filteredVideos.length;
    const nextVid = filteredVideos[nextIdx];
    if (nextVid) centerVideoCard(nextVid.id);
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    if ((e.target as HTMLElement).closest('button')) return;
    const el = carouselRef.current;
    if (!el) return;
    dragStateRef.current = {
      isDown: true,
      startX: e.clientX,
      scrollLeft: el.scrollLeft,
      hasMoved: false,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.isDown) return;
    const el = carouselRef.current;
    if (!el) return;
    const delta = e.clientX - dragStateRef.current.startX;
    if (Math.abs(delta) > 6) {
      dragStateRef.current.hasMoved = true;
    }
    el.scrollLeft = dragStateRef.current.scrollLeft - delta;
  };

  const handlePointerEnd = () => {
    if (!dragStateRef.current.isDown) return;
    dragStateRef.current.isDown = false;
    setIsDragging(false);
    setTimeout(() => {
      dragStateRef.current.hasMoved = false;
    }, 60);
  };

  const openNewVideoForm = () => {
    setEditingId(null);
    setTitleDraft('');
    setCaptionDraft('');
    setCategoryDraft('Menu Harian');
    setDurationDraft('00:30');
    setPackageTagDraft('Paket Reguler');
    setVideoUrlDraft('');
    setThumbnailUrlDraft('');
    setSortOrderDraft(videos.length);
    setFormError(null);
    setIsEditorOpen(true);
  };

  const openEditVideoForm = (video: FoodGalleryVideoItem) => {
    setEditingId(video.id);
    setTitleDraft(video.title);
    setCaptionDraft(video.caption);
    setCategoryDraft(video.category);
    setDurationDraft(video.duration);
    setPackageTagDraft(video.packageTag);
    setVideoUrlDraft(video.videoUrl);
    setThumbnailUrlDraft(video.thumbnailUrl);
    setSortOrderDraft(video.sortOrder);
    setFormError(null);
    setIsEditorOpen(true);
  };

  const handleSubmitVideo = async (e: FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    if (!titleDraft.trim() || !captionDraft.trim()) {
      setFormError('Judul dan deskripsi singkat video wajib diisi.');
      return;
    }

    const generatedId =
      editingId ??
      `vid_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;

    const payload: FoodGalleryVideoItem = {
      id: generatedId,
      title: titleDraft.trim(),
      caption: captionDraft.trim(),
      category: categoryDraft,
      duration: durationDraft.trim() || '00:30',
      packageTag: packageTagDraft.trim() || 'Daily Catering',
      videoUrl: videoUrlDraft.trim(),
      thumbnailUrl: thumbnailUrlDraft.trim(),
      sortOrder: Math.max(0, Math.min(9999, Math.round(sortOrderDraft))),
    };

    setIsSaving(true);
    setFormError(null);
    try {
      await onSaveVideo(payload);
      setIsEditorOpen(false);
      setActiveVideoId(payload.id);
      setSaveNotice(
        editingId
          ? 'Video galeri berhasil diperbarui.'
          : 'Video baru berhasil ditambahkan ke galeri.'
      );
      setTimeout(() => setSaveNotice(null), 2600);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Gagal menyimpan video galeri.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (videoId: string) => {
    if (!isAdmin) return;
    setIsSaving(true);
    setFormError(null);
    try {
      await onDeleteVideo(videoId);
      if (editingId === videoId) {
        setIsEditorOpen(false);
      }
      setSaveNotice('Video dihapus dari galeri.');
      setTimeout(() => setSaveNotice(null), 2400);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Gagal menghapus video.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const modalVideo =
    videos.find((v) => v.id === modalVideoId) ?? null;
  const modalVideoIndex = modalVideo
    ? filteredVideos.findIndex((v) => v.id === modalVideo.id)
    : -1;

  const modalYouTubeId = modalVideo
    ? extractYouTubeId(modalVideo.videoUrl)
    : null;
  const modalDirectFile = modalVideo
    ? isDirectVideoFile(modalVideo.videoUrl)
    : false;

  return (
    <section
      id="galeri"
      className="max-w-5xl mx-auto px-6 sm:px-8 py-14 sm:py-20 border-b border-neutral-200 scroll-mt-20"
    >
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-5 sm:mb-6">
        <div>
          <motion.div
            {...elementInProps(0.02, 12)}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#035E2A] mb-2"
          >
            <Clapperboard className="w-3.5 h-3.5" />
            <span>Cuplikan Dapur &amp; Sajian Asli</span>
          </motion.div>
          <motion.h2
            {...elementInProps(0.07, 16)}
            className="text-[22px] sm:text-3xl font-semibold tracking-tight text-[#0D1917] text-balance"
          >
            04. Galeri Makanan (Video)
          </motion.h2>
          <motion.p
            {...elementInProps(0.12, 14)}
            className="text-sm sm:text-[15px] text-neutral-500 mt-1.5 sm:mt-2 max-w-xl leading-relaxed"
          >
            Penyajian menu setiap harinya.
          </motion.p>
        </div>

        {/* Right Controls: Manual Input + Slider Arrows */}
        <motion.div
          {...elementInProps(0.14, 14)}
          className="flex flex-wrap items-center gap-2 self-start md:self-end"
        >
          {isAdmin ? (
            <button
              type="button"
              onClick={() => {
                if (isEditorOpen) {
                  setIsEditorOpen(false);
                } else {
                  openNewVideoForm();
                }
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isEditorOpen
                  ? 'bg-[#0D1917] border-[#0D1917] text-[#9EFF4D]'
                  : 'bg-white border-neutral-200 text-[#0D1917] hover:border-neutral-300'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isEditorOpen ? 'Tutup Input' : 'Input Video Manual'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAdminModal}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-neutral-200 bg-white hover:border-neutral-300 text-xs font-medium text-neutral-600 hover:text-[#0D1917] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Lock className="w-3 h-3" />
              <span>Input Video (Admin)</span>
            </button>
          )}

          <span className="font-mono text-xs font-medium text-neutral-600 tabular-nums px-2.5 py-1.5 rounded-lg bg-[#F7F9F8] border border-neutral-200">
            {String(filteredVideos.length > 0 ? activeIndex + 1 : 0).padStart(
              2,
              '0'
            )}{' '}
            / {String(filteredVideos.length).padStart(2, '0')}
          </span>

          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={() => stepCarousel(-1)}
            aria-label="Video sebelumnya"
            className="w-9 h-9 rounded-xl border border-neutral-200 bg-white hover:border-[#0D1917] hover:bg-[#0D1917] hover:text-[#9EFF4D] text-[#0D1917] flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={() => stepCarousel(1)}
            aria-label="Video berikutnya"
            className="w-9 h-9 rounded-xl border border-neutral-200 bg-white hover:border-[#0D1917] hover:bg-[#0D1917] hover:text-[#9EFF4D] text-[#0D1917] flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </motion.button>
        </motion.div>
      </div>

      {/* Category Segmented Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <motion.div
          variants={GALLERY_TAB_CONTAINER}
          initial="hidden"
          whileInView="visible"
          viewport={SECTION_VIEWPORT}
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar -mx-6 px-6 sm:mx-0 sm:px-0 pb-1"
        >
          {FILTER_OPTIONS.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <motion.button
                key={cat}
                type="button"
                variants={GALLERY_TAB_ITEM}
                onClick={() => setSelectedCategory(cat)}
                className={`relative px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
                  active
                    ? 'border-[#0D1917] text-[#9EFF4D]'
                    : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 hover:text-[#0D1917]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="gallery-cat-pill"
                    transition={{
                      type: 'spring',
                      stiffness: 420,
                      damping: 32,
                    }}
                    className="absolute inset-0 bg-[#0D1917] rounded-[11px]"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </motion.button>
            );
          })}
        </motion.div>

        {saveNotice ? (
          <span className="text-xs font-medium text-[#035E2A]">
            {saveNotice}
          </span>
        ) : (
          <motion.span
            {...elementInProps(0.2, 10)}
            className="hidden sm:inline-flex items-center gap-1.5 text-xs text-neutral-500"
          >
            <MoveHorizontal className="w-3.5 h-3.5 text-[#035E2A]" />
            <span>Geser &amp; klik kartu untuk memutar video</span>
          </motion.span>
        )}
      </div>

      {/* Admin Manual Video Input Drawer */}
      <AnimatePresence>
        {isAdmin && isEditorOpen && (
          <motion.form
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            onSubmit={handleSubmitVideo}
            className="mb-7 rounded-2xl border border-[#0D1917] bg-[#F7F9F8] p-5 sm:p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-[#0D1917]">
                    {editingId
                      ? 'Edit Video Galeri Makanan'
                      : 'Input Video Galeri Baru'}
                  </h3>
                  {adminEmail && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#035E2A]">
                      <ShieldCheck className="w-3 h-3" />
                      {adminEmail}
                    </span>
                  )}
                </div>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Tempel link video MP4, YouTube / Shorts, atau path lokal
                  (contoh: /assets/videos/menu.mp4).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsEditorOpen(false)}
                className="p-1.5 rounded-lg text-neutral-500 hover:text-[#0D1917] cursor-pointer"
                aria-label="Tutup form video"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-medium text-neutral-600 mb-1">
                  Judul Video
                </label>
                <input
                  type="text"
                  maxLength={100}
                  required
                  value={titleDraft}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  placeholder="Contoh: Penyajian Ayam Bakar Madu"
                  className="w-full px-3 py-2 rounded-lg border border-neutral-200 bg-white text-base sm:text-xs text-[#0D1917] focus:outline-none focus:border-[#0D1917]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-neutral-600 mb-1">
                  Kategori
                </label>
                <select
                  value={categoryDraft}
                  onChange={(e) =>
                    setCategoryDraft(e.target.value as VideoGalleryCategory)
                  }
                  className="w-full px-3 py-2 rounded-lg border border-neutral-200 bg-white text-base sm:text-xs text-[#0D1917] focus:outline-none focus:border-[#0D1917]"
                >
                  {VIDEO_GALLERY_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-medium text-neutral-600 mb-1">
                    Durasi
                  </label>
                  <input
                    type="text"
                    maxLength={16}
                    value={durationDraft}
                    onChange={(e) => setDurationDraft(e.target.value)}
                    placeholder="00:28"
                    className="w-full px-3 py-2 rounded-lg border border-neutral-200 bg-white text-base sm:text-xs font-mono text-[#0D1917] focus:outline-none focus:border-[#0D1917]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-neutral-600 mb-1">
                    Urutan
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={9999}
                    value={sortOrderDraft}
                    onChange={(e) =>
                      setSortOrderDraft(Number(e.target.value || 0))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-neutral-200 bg-white text-base sm:text-xs font-mono text-[#0D1917] focus:outline-none focus:border-[#0D1917]"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-medium text-neutral-600 mb-1">
                  URL Video (MP4 / YouTube / Shorts / /assets/...)
                </label>
                <input
                  type="text"
                  maxLength={500}
                  value={videoUrlDraft}
                  onChange={(e) => setVideoUrlDraft(e.target.value)}
                  placeholder="https://youtube.com/shorts/... atau /assets/videos/reel.mp4"
                  className="w-full px-3 py-2 rounded-lg border border-neutral-200 bg-white text-base sm:text-xs text-[#0D1917] focus:outline-none focus:border-[#0D1917]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-neutral-600 mb-1">
                  Label Paket
                </label>
                <input
                  type="text"
                  maxLength={40}
                  value={packageTagDraft}
                  onChange={(e) => setPackageTagDraft(e.target.value)}
                  placeholder="Paket Reguler"
                  className="w-full px-3 py-2 rounded-lg border border-neutral-200 bg-white text-base sm:text-xs text-[#0D1917] focus:outline-none focus:border-[#0D1917]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-neutral-600 mb-1">
                  URL Thumbnail (Opsional)
                </label>
                <input
                  type="text"
                  maxLength={500}
                  value={thumbnailUrlDraft}
                  onChange={(e) => setThumbnailUrlDraft(e.target.value)}
                  placeholder="https://... atau kosongkan"
                  className="w-full px-3 py-2 rounded-lg border border-neutral-200 bg-white text-base sm:text-xs text-[#0D1917] focus:outline-none focus:border-[#0D1917]"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-4">
                <label className="block text-[11px] font-medium text-neutral-600 mb-1">
                  Deskripsi Singkat Video
                </label>
                <textarea
                  rows={2}
                  maxLength={240}
                  required
                  value={captionDraft}
                  onChange={(e) => setCaptionDraft(e.target.value)}
                  placeholder="Jelaskan menu atau proses dapur yang ditampilkan dalam video ini..."
                  className="w-full px-3 py-2 rounded-lg border border-neutral-200 bg-white text-base sm:text-xs text-neutral-700 focus:outline-none focus:border-[#0D1917] resize-none"
                />
              </div>
            </div>

            {formError && (
              <p role="alert" className="text-xs font-medium text-red-600">
                {formError}
              </p>
            )}

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={isSaving}
                onClick={() => setIsEditorOpen(false)}
                className="px-4 py-2 rounded-lg text-xs font-medium text-neutral-600 hover:text-[#0D1917] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-4 py-2 rounded-lg bg-[#0D1917] text-[#9EFF4D] text-xs font-semibold hover:bg-[#192C28] disabled:opacity-60 cursor-pointer"
              >
                {isSaving
                  ? 'Menyimpan...'
                  : editingId
                    ? 'Simpan Perubahan Video'
                    : 'Tambahkan ke Galeri'}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Single-Row Interactive Swipeable Cinema Reel Carousel */}
      <div className="relative">
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-white to-transparent z-10 transition-opacity duration-200 ${
            canScrollLeft ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white to-transparent z-10 transition-opacity duration-200 ${
            canScrollRight ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {filteredVideos.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-neutral-300 bg-[#F7F9F8] p-10 text-center space-y-2">
            <Film className="w-6 h-6 text-neutral-400 mx-auto" />
            <p className="text-sm font-medium text-[#0D1917]">
              Belum ada video pada kategori {selectedCategory}.
            </p>
            <button
              type="button"
              onClick={() => setSelectedCategory('Semua')}
              className="text-xs font-semibold text-[#035E2A] hover:underline cursor-pointer"
            >
              Tampilkan Semua Video
            </button>
          </div>
        ) : (
          <motion.div
            key={`${selectedCategory}-${filteredVideos.length}`}
            ref={carouselRef}
            variants={GALLERY_CAROUSEL_CONTAINER}
            initial="hidden"
            whileInView="visible"
            viewport={SECTION_VIEWPORT}
            onScroll={updateScrollState}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerLeave={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            className={`flex flex-nowrap items-stretch gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory py-2 px-0.5 select-none ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            {filteredVideos.map((video) => {
              const isFocused = video.id === activeVideoId;
              const ytId = extractYouTubeId(video.videoUrl);
              const directMp4 = isDirectVideoFile(video.videoUrl);
              const derivedThumb =
                video.thumbnailUrl ||
                (ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : '');

              return (
                <motion.div
                  key={video.id}
                  ref={(node) => {
                    cardRefs.current[video.id] = node;
                  }}
                  role="button"
                  tabIndex={0}
                  variants={GALLERY_CARD_ITEM}
                  whileHover={{ y: -4, transition: { duration: 0.18, ease: EDITORIAL_EASE } }}
                  onClick={() => {
                    if (dragStateRef.current.hasMoved) return;
                    centerVideoCard(video.id);
                    setModalVideoId(video.id);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      centerVideoCard(video.id);
                      setModalVideoId(video.id);
                    }
                  }}
                  className={`group shrink-0 w-[252px] sm:w-[300px] snap-start text-left rounded-2xl overflow-hidden border transition-all flex flex-col bg-white text-[#0D1917] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D1917] ${
                    isFocused
                      ? 'border-[#0D1917] shadow-md'
                      : 'border-neutral-200 hover:border-neutral-300 shadow-[0_1px_2px_rgba(0,0,0,0.03)]'
                  }`}
                >
                  {/* Minimalist Video Frame */}
                  <div className="p-3 pb-0">
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#F4F6F4]">
                      {derivedThumb ? (
                        <img
                          src={derivedThumb}
                          alt={video.title}
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        />
                      ) : directMp4 ? (
                        <video
                          src={video.videoUrl}
                          muted
                          playsInline
                          preload="metadata"
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        />
                      ) : (
                        <CategoryReelBackdrop
                          category={video.category}
                          isFocused={isFocused}
                        />
                      )}

                      {/* Subtle Scrim */}
                      <div
                        aria-hidden="true"
                        className={`absolute inset-0 transition-opacity duration-300 ${
                          derivedThumb || directMp4
                            ? 'bg-gradient-to-t from-black/35 via-transparent to-transparent'
                            : 'bg-black/0 group-hover:bg-black/5'
                        }`}
                      />

                      {/* Minimalist Center Play Button */}
                      <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
                        <span className="w-11 h-11 rounded-full bg-white/95 text-[#0D1917] shadow-md border border-black/5 flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
                          <Play className="w-4 h-4 fill-current translate-x-0.5" />
                        </span>
                      </div>

                      {/* Clean Duration Badge */}
                      <span className="absolute bottom-2.5 right-2.5 z-10 text-[11px] font-medium text-white bg-black/60 backdrop-blur-xs px-2 py-0.5 rounded-md tabular-nums">
                        {video.duration}
                      </span>
                    </div>
                  </div>

                  {/* Minimalist Editorial Caption Body */}
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <span className="block text-[11px] font-medium text-[#035E2A] mb-1 truncate">
                        {video.category}
                        {video.packageTag ? ` · ${video.packageTag}` : ''}
                      </span>
                      <h3 className="text-[15px] font-semibold text-[#0D1917] leading-snug group-hover:text-[#035E2A] transition-colors">
                        {video.title}
                      </h3>
                      <p className="text-xs text-neutral-500 mt-1.5 leading-relaxed line-clamp-2">
                        {video.caption}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-neutral-100 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#0D1917] group-hover:text-[#035E2A] transition-colors">
                        <span>Putar Video</span>
                        <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>

                      {isAdmin && (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openEditVideoForm(video);
                            }}
                            aria-label={`Edit video ${video.title}`}
                            className="p-1.5 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-neutral-600 cursor-pointer transition-colors"
                          >
                            <PencilLine className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              void handleDelete(video.id);
                            }}
                            aria-label={`Hapus video ${video.title}`}
                            className="p-1.5 rounded-lg bg-neutral-100 hover:bg-red-50 hover:text-red-600 text-neutral-600 cursor-pointer transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>

      {/* Bottom Interactive Dots Strip */}
      {filteredVideos.length > 1 && (
        <motion.div
          {...elementInProps(0.2, 12)}
          className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-2">
            {filteredVideos.map((vid) => {
              const active = vid.id === activeVideoId;
              return (
                <button
                  key={vid.id}
                  type="button"
                  aria-label={`Pilih video ${vid.title}`}
                  onClick={() => centerVideoCard(vid.id)}
                  className="py-1.5 cursor-pointer group/dot"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all duration-300 ${
                      active
                        ? 'w-8 bg-[#0D1917]'
                        : 'w-2 bg-neutral-200 group-hover/dot:bg-neutral-400'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <span className="text-xs text-neutral-500">
            {filteredVideos.length} video tersedia
          </span>
        </motion.div>
      )}

      {/* Cinema Video Player Lightbox Modal */}
      <AnimatePresence>
        {modalVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setModalVideoId(null)}
            role="dialog"
            aria-modal="true"
            aria-label={`Pemutar Video: ${modalVideo.title}`}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.96 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl rounded-2xl bg-white text-[#0D1917] border border-neutral-200 overflow-hidden shadow-2xl"
            >
              {/* Modal Top Bar */}
              <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-neutral-200">
                <div className="min-w-0">
                  <span className="block text-[11px] font-medium text-[#035E2A]">
                    {modalVideo.category}
                    {modalVideo.packageTag ? ` · ${modalVideo.packageTag}` : ''}
                    {' · '}
                    <span className="tabular-nums">{modalVideo.duration}</span>
                  </span>
                  <h3 className="text-base sm:text-lg font-semibold text-[#0D1917] truncate mt-0.5">
                    {modalVideo.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setModalVideoId(null)}
                  aria-label="Tutup pemutar video"
                  className="w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 text-[#0D1917] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Video Stage */}
              <div className="relative aspect-video bg-[#111312] flex items-center justify-center">
                {modalDirectFile ? (
                  <video
                    key={modalVideo.videoUrl}
                    src={modalVideo.videoUrl}
                    controls
                    autoPlay
                    playsInline
                    className="w-full h-full object-contain"
                  />
                ) : modalYouTubeId ? (
                  <iframe
                    key={modalYouTubeId}
                    src={`https://www.youtube.com/embed/${modalYouTubeId}?autoplay=1&rel=0`}
                    title={modalVideo.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full border-0"
                  />
                ) : modalVideo.videoUrl ? (
                  <div className="p-8 text-center space-y-4 max-w-md">
                    <Film className="w-10 h-10 text-[#9EFF4D] mx-auto" />
                    <p className="text-sm font-medium text-white">
                      Video terhubung ke tautan eksternal
                    </p>
                    <p className="text-xs text-neutral-400 break-all">
                      {modalVideo.videoUrl}
                    </p>
                    <a
                      href={modalVideo.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-neutral-100 text-[#0D1917] text-xs font-semibold transition-colors"
                    >
                      <span>Buka Video</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                ) : (
                  <div className="relative w-full h-full flex flex-col items-center justify-center p-6 text-center">
                    <CategoryReelBackdrop
                      category={modalVideo.category}
                      isFocused={true}
                    />
                    <div className="relative z-10 max-w-md space-y-3">
                      <div className="w-12 h-12 rounded-full bg-white border border-neutral-200 text-[#035E2A] shadow-xs flex items-center justify-center mx-auto">
                        <Clapperboard className="w-5 h-5" />
                      </div>
                      <h4 className="text-sm sm:text-base font-semibold text-[#0D1917]">
                        Slot Video Siap Diisi Manual
                      </h4>
                      <p className="text-xs text-neutral-600 leading-relaxed">
                        {modalVideo.caption}
                      </p>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => {
                            const target = modalVideo;
                            setModalVideoId(null);
                            openEditVideoForm(target);
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0D1917] text-white text-xs font-semibold cursor-pointer hover:bg-[#192C28] transition-colors"
                        >
                          <PencilLine className="w-3.5 h-3.5" />
                          <span>Tempel URL Video Sekarang</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer Description + Prev/Next */}
              <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-neutral-200 bg-white">
                <p className="text-xs text-neutral-600 leading-relaxed max-w-xl">
                  {modalVideo.caption}
                </p>

                {filteredVideos.length > 1 && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        const prevIdx =
                          (modalVideoIndex - 1 + filteredVideos.length) %
                          filteredVideos.length;
                        const prev = filteredVideos[prevIdx];
                        if (prev) {
                          setModalVideoId(prev.id);
                          setActiveVideoId(prev.id);
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#F7F9F8] hover:bg-neutral-200 border border-neutral-200 text-xs font-medium text-[#0D1917] flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>Prev</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const nextIdx =
                          (modalVideoIndex + 1) % filteredVideos.length;
                        const next = filteredVideos[nextIdx];
                        if (next) {
                          setModalVideoId(next.id);
                          setActiveVideoId(next.id);
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#0D1917] hover:bg-[#192C28] text-xs font-semibold text-white flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
