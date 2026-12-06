import {
  FormEvent,
  PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Lock,
  MessageCircle,
  Minus,
  Moon,
  MoveHorizontal,
  PencilLine,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sun,
  Undo2,
} from 'lucide-react';
import {
  CateringPackageId,
  CateringPackageInfo,
  DELIVERY_TIME_WINDOWS,
  FoodGalleryVideoItem,
  MealSession,
  OrderMealSession,
  PACKAGING_OPTIONS,
  PRICELIST_TIERS,
  PackagingType,
  PricelistTierId,
  WEEKDAYS,
  WHATSAPP_ORDER_CONFIG,
  WeekdayName,
  WeeklyMenuEntry,
  buildWhatsAppOrderMessage,
  buildWhatsAppOrderUrl,
  formatMenuNameForPackage,
  formatRupiah,
} from '../data/cateringData';
import FaqSection from './FaqSection';
import FoodGallerySection from './FoodGallerySection';
import HowToOrderSection from './HowToOrderSection';
import PackagePricelistPanel from './PackagePricelistPanel';
import PackageRealpictSlot from './PackageRealpictSlot';
import WhatsAppOrderModal from './WhatsAppOrderModal';
import {
  EDITORIAL_EASE,
  SECTION_VIEWPORT,
  createStaggerChildVariants,
  createStaggerContainerVariants,
  elementInProps,
  staggeredItemProps,
} from '../lib/sectionMotion';

const STRIP_CONTAINER_VARIANTS = createStaggerContainerVariants(0.14, 0.035);
const STRIP_ITEM_VARIANTS = createStaggerChildVariants(10, 0, 0.36);
const CAROUSEL_CONTAINER_VARIANTS = createStaggerContainerVariants(0.1, 0.055);
const CAROUSEL_CARD_VARIANTS = createStaggerChildVariants(18, 16, 0.42);

interface MenuAndOrderSectionProps {
  weeklyMenu: WeeklyMenuEntry[];
  packages: CateringPackageInfo[];
  galleryVideos: FoodGalleryVideoItem[];
  isMenuLoading: boolean;
  isAdmin: boolean;
  adminEmail: string | null;
  editorOpenSignal: number;
  onSaveDayMenu: (entries: WeeklyMenuEntry[]) => Promise<void>;
  onResetDayMenu: (menuIds: string[]) => Promise<void>;
  onSavePackagePricelist: (pkg: CateringPackageInfo) => Promise<void>;
  onResetPackagePricelist: (packageId: CateringPackageId) => Promise<void>;
  onSaveGalleryVideo: (video: FoodGalleryVideoItem) => Promise<void>;
  onDeleteGalleryVideo: (videoId: string) => Promise<void>;
  onOpenAdminModal: () => void;
  onSignOutAdmin: () => Promise<void>;
  selectedMenuIds: string[];
  onToggleMenu: (id: string) => void;
  portions: number;
  onChangePortions: (next: number) => void;
}

export default function MenuAndOrderSection({
  weeklyMenu,
  packages,
  galleryVideos,
  isMenuLoading,
  isAdmin,
  adminEmail,
  editorOpenSignal,
  onSaveDayMenu,
  onResetDayMenu,
  onSavePackagePricelist,
  onResetPackagePricelist,
  onSaveGalleryVideo,
  onDeleteGalleryVideo,
  onOpenAdminModal,
  onSignOutAdmin,
  selectedMenuIds,
  portions,
  onChangePortions,
}: MenuAndOrderSectionProps) {
  const [selectedPackageId, setSelectedPackageId] =
    useState<CateringPackageId>('reguler');
  const [selectedDay, setSelectedDay] = useState<WeekdayName>('Senin');
  const [sessionFilter, setSessionFilter] = useState<'Semua' | MealSession>(
    'Semua'
  );

  // Inline manual weekly menu input & cross-package copy state (Admin/Author only)
  const [isEditMode, setIsEditMode] = useState(false);
  const [syncTargetPackageIds, setSyncTargetPackageIds] = useState<
    CateringPackageId[]
  >(['reguler']);
  const [syncTargetDays, setSyncTargetDays] = useState<WeekdayName[]>([
    'Senin',
  ]);
  const [isCopyMode, setIsCopyMode] = useState(false);
  const [copySourcePackageId, setCopySourcePackageId] =
    useState<CateringPackageId>('reguler');
  const [copyTargetPackageIds, setCopyTargetPackageIds] = useState<
    CateringPackageId[]
  >([]);
  const [copySelectedDays, setCopySelectedDays] = useState<WeekdayName[]>([
    ...WEEKDAYS,
  ]);
  const [copySessions, setCopySessions] = useState<'Semua' | MealSession>(
    'Semua'
  );
  const [copyMenuError, setCopyMenuError] = useState<string | null>(null);
  const [lunchTitleDraft, setLunchTitleDraft] = useState('');
  const [lunchDescDraft, setLunchDescDraft] = useState('');
  const [dinnerTitleDraft, setDinnerTitleDraft] = useState('');
  const [dinnerDescDraft, setDinnerDescDraft] = useState('');
  const [isSavingMenu, setIsSavingMenu] = useState(false);
  const [menuSaveError, setMenuSaveError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [undoMenuSnapshot, setUndoMenuSnapshot] = useState<{
    label: string;
    entries: WeeklyMenuEntry[];
  } | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.localStorage.getItem('dcj_last_menu_undo');
      if (!raw) return null;
      const parsed = JSON.parse(raw) as {
        label?: string;
        entries?: WeeklyMenuEntry[];
      };
      if (
        typeof parsed?.label === 'string' &&
        Array.isArray(parsed?.entries) &&
        parsed.entries.length > 0
      ) {
        return { label: parsed.label, entries: parsed.entries };
      }
    } catch {
      // Ignore invalid storage
    }
    return null;
  });

  // Pricelist selection state (2 kemasan x 6 tier paket)
  const [selectedPackaging, setSelectedPackaging] =
    useState<PackagingType>('reusable');
  const [selectedTierId, setSelectedTierId] =
    useState<PricelistTierId>('makan5');
  const [isPricelistModalOpen, setIsPricelistModalOpen] = useState(false);

  // Single-row interactive package carousel state
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const dragStateRef = useRef({
    isDown: false,
    startX: 0,
    scrollLeft: 0,
    hasMoved: false,
  });
  const [isDraggingCarousel, setIsDraggingCarousel] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // WhatsApp order session, customer details & copy feedback state
  const [selectedMealSession, setSelectedMealSession] =
    useState<OrderMealSession>('Lunch');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [houseLandmark, setHouseLandmark] = useState('');
  const [dropOffSpot, setDropOffSpot] = useState('');
  const [mapsLink, setMapsLink] = useState('');
  const [allergies, setAllergies] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [copiedWa, setCopiedWa] = useState(false);

  useEffect(() => {
    if (!isAdmin) {
      setIsEditMode(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (editorOpenSignal > 0 && isAdmin) {
      setIsCopyMode(false);
      setIsEditMode(true);
    }
  }, [editorOpenSignal, isAdmin]);

  useEffect(() => {
    if (!isPricelistModalOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsPricelistModalOpen(false);
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPricelistModalOpen]);

  const updateCarouselScrollState = useCallback(() => {
    const el = carouselRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 10);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 10);
  }, []);

  useEffect(() => {
    updateCarouselScrollState();
    window.addEventListener('resize', updateCarouselScrollState);
    return () => window.removeEventListener('resize', updateCarouselScrollState);
  }, [updateCarouselScrollState, packages.length]);

  const activePackageIndex = Math.max(
    0,
    packages.findIndex((p) => p.id === selectedPackageId)
  );

  const selectAndCenterPackage = useCallback((pkgId: CateringPackageId) => {
    setSelectedPackageId(pkgId);
    const container = carouselRef.current;
    const card = cardRefs.current[pkgId];
    if (container && card) {
      const targetLeft =
        card.offsetLeft - (container.clientWidth - card.clientWidth) / 2;
      container.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: 'smooth',
      });
    }
  }, []);

  const stepCarousel = useCallback(
    (direction: -1 | 1) => {
      if (packages.length === 0) return;
      const nextIndex =
        (activePackageIndex + direction + packages.length) % packages.length;
      const nextPkg = packages[nextIndex];
      if (nextPkg) {
        selectAndCenterPackage(nextPkg.id);
      }
    },
    [activePackageIndex, packages, selectAndCenterPackage]
  );

  const handleCarouselPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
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
    setIsDraggingCarousel(true);
  };

  const handleCarouselPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.isDown) return;
    const el = carouselRef.current;
    if (!el) return;
    const delta = e.clientX - dragStateRef.current.startX;
    if (Math.abs(delta) > 6) {
      dragStateRef.current.hasMoved = true;
    }
    el.scrollLeft = dragStateRef.current.scrollLeft - delta;
  };

  const handleCarouselPointerEnd = () => {
    if (!dragStateRef.current.isDown) return;
    dragStateRef.current.isDown = false;
    setIsDraggingCarousel(false);
    setTimeout(() => {
      dragStateRef.current.hasMoved = false;
    }, 60);
  };

  const currentLunch = weeklyMenu.find(
    (item) =>
      item.packageId === selectedPackageId &&
      item.day === selectedDay &&
      item.session === 'Lunch'
  );
  const currentDinner = weeklyMenu.find(
    (item) =>
      item.packageId === selectedPackageId &&
      item.day === selectedDay &&
      item.session === 'Dinner'
  );

  // Default only to the active package & active day so admin explicitly chooses any extra days/packages to sync
  useEffect(() => {
    setSyncTargetPackageIds([selectedPackageId]);
    setSyncTargetDays([selectedDay]);
  }, [selectedPackageId, selectedDay, isEditMode]);

  // Initialize copy panel defaults when opened
  useEffect(() => {
    if (isCopyMode) {
      setCopySourcePackageId(selectedPackageId);
      setCopyTargetPackageIds([]);
      setCopySelectedDays([...WEEKDAYS]);
      setCopySessions('Semua');
      setCopyMenuError(null);
    }
  }, [isCopyMode, selectedPackageId]);

  const effectiveTargetPackageIds = Array.from(
    new Set<CateringPackageId>([selectedPackageId, ...syncTargetPackageIds])
  );
  const targetPackages = packages.filter((pkg) =>
    effectiveTargetPackageIds.includes(pkg.id)
  );
  const targetDays = WEEKDAYS.filter(
    (day) => day === selectedDay || syncTargetDays.includes(day)
  );

  const toggleSyncTargetPackage = (pkgId: CateringPackageId) => {
    if (pkgId === selectedPackageId) return;
    setSyncTargetPackageIds((prev) =>
      prev.includes(pkgId)
        ? prev.filter((id) => id !== pkgId)
        : [...prev, pkgId]
    );
  };

  const handleSelectAllTargetPackages = () => {
    setSyncTargetPackageIds(packages.map((pkg) => pkg.id));
  };

  const handleResetTargetPackages = () => {
    setSyncTargetPackageIds([selectedPackageId]);
  };

  const toggleSyncTargetDay = (day: WeekdayName) => {
    if (day === selectedDay) return;
    setSyncTargetDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleSelectAllTargetDays = () => {
    setSyncTargetDays([...WEEKDAYS]);
  };

  const handleResetTargetDays = () => {
    setSyncTargetDays([selectedDay]);
  };

  const copySourcePackage =
    packages.find((pkg) => pkg.id === copySourcePackageId) ?? packages[0];
  const copyAvailableTargets = packages.filter(
    (pkg) => pkg.id !== copySourcePackageId
  );
  const copyTargetPackages = copyAvailableTargets.filter((pkg) =>
    copyTargetPackageIds.includes(pkg.id)
  );
  const copyOrderedDays = WEEKDAYS.filter((day) =>
    copySelectedDays.includes(day)
  );

  const handleChangeCopySourcePackage = (pkgId: CateringPackageId) => {
    setCopySourcePackageId(pkgId);
    setCopyTargetPackageIds((prev) => prev.filter((id) => id !== pkgId));
    setCopyMenuError(null);
  };

  const toggleCopyTargetPackage = (pkgId: CateringPackageId) => {
    if (pkgId === copySourcePackageId) return;
    setCopyTargetPackageIds((prev) =>
      prev.includes(pkgId)
        ? prev.filter((id) => id !== pkgId)
        : [...prev, pkgId]
    );
    setCopyMenuError(null);
  };

  const toggleCopyDay = (day: WeekdayName) => {
    setCopySelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
    setCopyMenuError(null);
  };

  // Sync draft inputs when switching day/package or entering edit mode
  useEffect(() => {
    setLunchTitleDraft(currentLunch?.name ?? '');
    setLunchDescDraft(currentLunch?.description ?? '');
    setDinnerTitleDraft(currentDinner?.name ?? '');
    setDinnerDescDraft(currentDinner?.description ?? '');
    setMenuSaveError(null);
  }, [selectedPackageId, selectedDay, isEditMode, currentLunch, currentDinner]);

  const filteredMenu = weeklyMenu.filter((item) => {
    const matchesPkg = item.packageId === selectedPackageId;
    const matchesDay = item.day === selectedDay;
    const matchesSession =
      sessionFilter === 'Semua' || item.session === sessionFilter;
    return matchesPkg && matchesDay && matchesSession;
  });

  const activePackage =
    packages.find((p) => p.id === selectedPackageId) ?? packages[0];
  const activeTier =
    PRICELIST_TIERS.find((t) => t.id === selectedTierId) ?? PRICELIST_TIERS[0];

  const effectiveMealSession: OrderMealSession =
    !activeTier.supportsLunchAndDinner &&
    selectedMealSession === 'Lunch & Dinner'
      ? 'Lunch'
      : selectedMealSession;

  const availableDeliveryWindows = activeTier.supportsLunchAndDinner
    ? DELIVERY_TIME_WINDOWS
    : DELIVERY_TIME_WINDOWS.filter((win) => win.id !== 'Lunch & Dinner');

  useEffect(() => {
    if (
      !activeTier.supportsLunchAndDinner &&
      selectedMealSession === 'Lunch & Dinner'
    ) {
      setSelectedMealSession('Lunch');
    }
  }, [activeTier.supportsLunchAndDinner, selectedMealSession]);

  const effectivePackaging: PackagingType =
    !activeTier.supportsReusable && selectedPackaging === 'reusable'
      ? 'disposable'
      : selectedPackaging;
  const activePackagingInfo =
    PACKAGING_OPTIONS.find((p) => p.id === effectivePackaging) ??
    PACKAGING_OPTIONS[0];
  const unitTierPrice = activePackage[effectivePackaging][selectedTierId];
  const totalOrderPrice = unitTierPrice * portions;
  const whatsappMessage = buildWhatsAppOrderMessage({
    packageName: activePackage.name,
    packagingLabel: activePackagingInfo.label,
    tierLabel: activeTier.label,
    tierSublabel: activeTier.sublabel,
    mealSession: effectiveMealSession,
    portions,
    totalPrice: totalOrderPrice,
    selectedMenusCount: selectedMenuIds.length,
    customerName,
    customerPhone,
    deliveryAddress,
    houseLandmark,
    dropOffSpot,
    mapsLink,
    allergies,
    notes: orderNotes,
  });
  const whatsappOrderUrl = buildWhatsAppOrderUrl(whatsappMessage);

  const handleSaveManualMenu = async (event: FormEvent) => {
    event.preventDefault();
    if (!isAdmin || !currentLunch || !currentDinner) return;

    const rawLunchTitle = (lunchTitleDraft.trim() || currentLunch.name).slice(
      0,
      120
    );
    const rawLunchDesc = (
      lunchDescDraft.trim() || currentLunch.description
    ).slice(0, 500);
    const rawDinnerTitle = (
      dinnerTitleDraft.trim() || currentDinner.name
    ).slice(0, 120);
    const rawDinnerDesc = (
      dinnerDescDraft.trim() || currentDinner.description
    ).slice(0, 500);

    const entriesToSave: WeeklyMenuEntry[] = targetPackages.flatMap((pkg) =>
      targetDays.flatMap((day) => {
        const targetLunch = weeklyMenu.find(
          (item) =>
            item.packageId === pkg.id &&
            item.day === day &&
            item.session === 'Lunch'
        );
        const targetDinner = weeklyMenu.find(
          (item) =>
            item.packageId === pkg.id &&
            item.day === day &&
            item.session === 'Dinner'
        );
        const isCurrentPackage = pkg.id === selectedPackageId;
        const batch: WeeklyMenuEntry[] = [];
        if (targetLunch) {
          batch.push({
            ...targetLunch,
            name: isCurrentPackage
              ? rawLunchTitle
              : formatMenuNameForPackage(rawLunchTitle, pkg.id),
            description: rawLunchDesc,
          });
        }
        if (targetDinner) {
          batch.push({
            ...targetDinner,
            name: isCurrentPackage
              ? rawDinnerTitle
              : formatMenuNameForPackage(rawDinnerTitle, pkg.id),
            description: rawDinnerDesc,
          });
        }
        return batch;
      })
    );

    if (entriesToSave.length === 0) return;

    const entryIds = new Set(entriesToSave.map((item) => item.id));
    const previousEntries = weeklyMenu
      .filter((item) => entryIds.has(item.id))
      .map((item) => ({ ...item }));

    const targetCount = targetPackages.length;
    const daySummary =
      targetDays.length === WEEKDAYS.length
        ? 'Senin–Jumat'
        : targetDays.join(', ');

    setIsSavingMenu(true);
    setMenuSaveError(null);
    try {
      await onSaveDayMenu(entriesToSave);
      const snapshot = {
        label:
          targetCount === packages.length
            ? `Semua Paket (${daySummary})`
            : targetCount === 1
              ? `${activePackage.name} (${daySummary})`
              : `${targetCount} Paket (${daySummary})`,
        entries: previousEntries,
      };
      setUndoMenuSnapshot(snapshot);
      try {
        window.localStorage.setItem(
          'dcj_last_menu_undo',
          JSON.stringify(snapshot)
        );
      } catch {
        // Ignore storage quota errors
      }
      setIsEditMode(false);
      setSavedNotice(
        targetCount > 1
          ? `Menu ${daySummary} berhasil diterapkan ke ${targetCount} paket.`
          : `Menu ${activePackage.name} (${daySummary}) berhasil diperbarui.`
      );
      setTimeout(() => setSavedNotice(null), 4000);
    } catch (err) {
      setMenuSaveError(
        err instanceof Error && err.message.includes('{')
          ? 'Akses ditolak atau koneksi bermasalah. Pastikan akun Admin masih aktif.'
          : err instanceof Error
            ? err.message
            : 'Gagal menyimpan perubahan menu ke server.'
      );
    } finally {
      setIsSavingMenu(false);
    }
  };

  const handleCopyMenusBetweenPackages = async (event: FormEvent) => {
    event.preventDefault();
    if (!isAdmin) return;
    if (copyOrderedDays.length === 0) {
      setCopyMenuError('Pilih minimal 1 hari yang ingin disalin.');
      return;
    }
    if (copyTargetPackages.length === 0) {
      setCopyMenuError('Pilih minimal 1 paket tujuan.');
      return;
    }

    const sessionsToCopy: MealSession[] =
      copySessions === 'Semua' ? ['Lunch', 'Dinner'] : [copySessions];

    const entriesToSave: WeeklyMenuEntry[] = copyTargetPackages.flatMap(
      (targetPkg) =>
        copyOrderedDays.flatMap((day) =>
          sessionsToCopy.flatMap((session) => {
            const sourceEntry = weeklyMenu.find(
              (item) =>
                item.packageId === copySourcePackageId &&
                item.day === day &&
                item.session === session
            );
            const targetEntry = weeklyMenu.find(
              (item) =>
                item.packageId === targetPkg.id &&
                item.day === day &&
                item.session === session
            );
            if (!sourceEntry || !targetEntry) return [];
            return [
              {
                ...targetEntry,
                name: formatMenuNameForPackage(sourceEntry.name, targetPkg.id),
                description: sourceEntry.description,
              },
            ];
          })
        )
    );

    if (entriesToSave.length === 0) return;

    const entryIds = new Set(entriesToSave.map((item) => item.id));
    const previousEntries = weeklyMenu
      .filter((item) => entryIds.has(item.id))
      .map((item) => ({ ...item }));

    const sourceShort = copySourcePackage.name.replace('Paket ', '');
    const targetSummary =
      copyTargetPackages.length === 1
        ? copyTargetPackages[0].name.replace('Paket ', '')
        : `${copyTargetPackages.length} Paket`;
    const daySummary =
      copyOrderedDays.length === WEEKDAYS.length
        ? 'Senin–Jumat'
        : copyOrderedDays.join(', ');

    setIsSavingMenu(true);
    setCopyMenuError(null);
    try {
      await onSaveDayMenu(entriesToSave);
      const snapshot = {
        label: `Salin ${sourceShort} → ${targetSummary}`,
        entries: previousEntries,
      };
      setUndoMenuSnapshot(snapshot);
      try {
        window.localStorage.setItem(
          'dcj_last_menu_undo',
          JSON.stringify(snapshot)
        );
      } catch {
        // Ignore storage quota errors
      }
      setIsCopyMode(false);
      setSavedNotice(
        `Menu ${daySummary} dari ${copySourcePackage.name} berhasil diterapkan ke ${
          copyTargetPackages.length === 1
            ? copyTargetPackages[0].name
            : `${copyTargetPackages.length} paket tujuan`
        }.`
      );
      setTimeout(() => setSavedNotice(null), 4500);
    } catch (err) {
      setCopyMenuError(
        err instanceof Error && err.message.includes('{')
          ? 'Akses ditolak atau koneksi bermasalah. Pastikan akun Admin masih aktif.'
          : err instanceof Error
            ? err.message
            : 'Gagal menyalin menu antar paket.'
      );
    } finally {
      setIsSavingMenu(false);
    }
  };

  const handleResetWeeklyMenu = async (allPackages = false) => {
    if (!isAdmin || !currentLunch || !currentDinner) return;
    const idsToReset = allPackages
      ? weeklyMenu
          .filter((item) => item.day === selectedDay)
          .map((item) => item.id)
      : [currentLunch.id, currentDinner.id];

    const resetIdSet = new Set(idsToReset);
    const previousEntries = weeklyMenu
      .filter((item) => resetIdSet.has(item.id))
      .map((item) => ({ ...item }));

    setIsSavingMenu(true);
    setMenuSaveError(null);
    try {
      await onResetDayMenu(idsToReset);
      const snapshot = {
        label: allPackages
          ? `Reset Semua Paket (${selectedDay})`
          : `Reset ${activePackage.name} (${selectedDay})`,
        entries: previousEntries,
      };
      setUndoMenuSnapshot(snapshot);
      try {
        window.localStorage.setItem(
          'dcj_last_menu_undo',
          JSON.stringify(snapshot)
        );
      } catch {
        // Ignore storage quota errors
      }
      setIsEditMode(false);
      setSavedNotice(
        allPackages
          ? `Menu semua paket (${selectedDay}) direset ke bawaan.`
          : `Menu ${activePackage.name} (${selectedDay}) direset ke bawaan.`
      );
      setTimeout(() => setSavedNotice(null), 4000);
    } catch (err) {
      let friendly = 'Gagal mereset menu ke setelan awal.';
      if (err instanceof Error) {
        try {
          const parsed = JSON.parse(err.message) as { error?: string };
          if (parsed?.error) {
            friendly =
              'Akses ditolak atau koneksi bermasalah. Pastikan akun Admin masih aktif.';
          }
        } catch {
          friendly = err.message;
        }
      }
      setMenuSaveError(friendly);
    } finally {
      setIsSavingMenu(false);
    }
  };

  const handleUndoLastMenuChange = async () => {
    if (!isAdmin || !undoMenuSnapshot || undoMenuSnapshot.entries.length === 0) {
      return;
    }
    setIsSavingMenu(true);
    setMenuSaveError(null);
    try {
      await onSaveDayMenu(undoMenuSnapshot.entries);
      setUndoMenuSnapshot(null);
      try {
        window.localStorage.removeItem('dcj_last_menu_undo');
      } catch {
        // Ignore storage errors
      }
      setSavedNotice('Perubahan menu terakhir berhasil dibatalkan (Undo).');
      setTimeout(() => setSavedNotice(null), 4000);
    } catch (err) {
      setMenuSaveError(
        err instanceof Error && err.message.includes('{')
          ? 'Akses ditolak atau koneksi bermasalah. Pastikan akun Admin masih aktif.'
          : err instanceof Error
            ? err.message
            : 'Gagal membatalkan perubahan menu.'
      );
    } finally {
      setIsSavingMenu(false);
    }
  };

  const handleCopyWaMessage = async () => {
    try {
      await navigator.clipboard.writeText(whatsappMessage);
      setCopiedWa(true);
      setTimeout(() => setCopiedWa(false), 2000);
    } catch {
      setCopiedWa(false);
    }
  };

  return (
    <div className="bg-white text-[#0D1917]">
      {/* Section 01: Interactive Weekly Menu (Senin - Jumat, Lunch & Dinner, 7 Paket) */}
      <section
        id="menu"
        className="max-w-5xl mx-auto px-6 sm:px-8 py-14 sm:py-20 border-b border-neutral-200 scroll-mt-20"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-6 sm:mb-8">
          <div>
            <motion.h2
              {...elementInProps(0.02, 16)}
              className="text-[22px] sm:text-3xl font-semibold tracking-tight text-[#0D1917] text-balance"
            >
              01. Menu Minggu Ini
            </motion.h2>
            <motion.p
              {...elementInProps(0.08, 14)}
              className="text-sm sm:text-[15px] text-neutral-500 mt-1.5 sm:mt-2 max-w-xl leading-relaxed"
            >
              Jadwal Menu Catering Senin sampai Jumat untuk Lunch &amp; Dinner di
              Setiap Paket.
            </motion.p>
          </div>

          <motion.div
            {...elementInProps(0.12, 14)}
            className="flex flex-wrap items-center gap-2 self-start"
          >
            {/* Session Filter Segmented Control */}
            <div className="inline-flex items-center gap-1 p-1 bg-neutral-100 rounded-xl">
              {(['Semua', 'Lunch', 'Dinner'] as const).map((sess) => {
                const isActive = sessionFilter === sess;
                return (
                  <button
                    key={sess}
                    type="button"
                    onClick={() => setSessionFilter(sess)}
                    className={`relative px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'text-[#0D1917]'
                        : 'text-neutral-600 hover:text-[#0D1917]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="active-session-pill"
                        transition={{
                          type: 'spring',
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute inset-0 bg-white rounded-lg shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{sess}</span>
                  </button>
                );
              })}
            </div>

            {/* Manual Menu Input & Cross-Package Copy Toggles — only visible to verified Authors/Admins */}
            {isAdmin && (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditMode((prev) => {
                      const next = !prev;
                      if (next) setIsCopyMode(false);
                      return next;
                    });
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isEditMode
                      ? 'bg-[#0D1917] border-[#0D1917] text-[#9EFF4D]'
                      : 'bg-white border-neutral-200 text-[#0D1917] hover:border-neutral-300'
                  }`}
                >
                  <PencilLine className="w-3.5 h-3.5" />
                  <span>
                    {isEditMode ? 'Tutup Editor' : 'Input Menu Manual'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsCopyMode((prev) => {
                      const next = !prev;
                      if (next) setIsEditMode(false);
                      return next;
                    });
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isCopyMode
                      ? 'bg-[#0D1917] border-[#0D1917] text-[#9EFF4D]'
                      : 'bg-white border-neutral-200 text-[#0D1917] hover:border-neutral-300'
                  }`}
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>
                    {isCopyMode
                      ? 'Tutup Salin Menu'
                      : 'Salin Menu Antar Paket'}
                  </span>
                </button>
              </div>
            )}
          </motion.div>
        </div>

        {/* 7 Catering Package Selector */}
        <div className="mb-4 sm:mb-5">
          <motion.span
            {...elementInProps(0.14, 10)}
            className="block text-xs font-medium text-neutral-500 mb-2"
          >
            Pilih Paket Catering
          </motion.span>
          <motion.div
            variants={STRIP_CONTAINER_VARIANTS}
            initial="hidden"
            whileInView="visible"
            viewport={SECTION_VIEWPORT}
            className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 overflow-x-auto no-scrollbar -mx-6 px-6 sm:mx-0 sm:px-0 pb-1"
          >
            {packages.map((pkg) => {
              const isActive = selectedPackageId === pkg.id;
              return (
                <motion.button
                  key={pkg.id}
                  type="button"
                  variants={STRIP_ITEM_VARIANTS}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setSelectedPackageId(pkg.id)}
                  className={`relative px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
                    isActive
                      ? 'border-[#0D1917] text-[#0D1917]'
                      : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 hover:text-[#0D1917]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="active-pkg-pill"
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-0 bg-[#9EFF4D] rounded-[11px]"
                    />
                  )}
                  <span className="relative z-10">{pkg.name}</span>
                </motion.button>
              );
            })}
          </motion.div>
        </div>

        {/* Day Selector Tabs (Senin - Jumat) */}
        <motion.div
          role="tablist"
          aria-label="Pilih hari menu katering Senin sampai Jumat"
          variants={STRIP_CONTAINER_VARIANTS}
          initial="hidden"
          whileInView="visible"
          viewport={SECTION_VIEWPORT}
          className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar -mx-6 px-6 sm:mx-0 sm:px-0 pb-1 mb-6 sm:mb-8"
        >
          {WEEKDAYS.map((day) => {
            const isActive = selectedDay === day;
            return (
              <motion.button
                key={day}
                role="tab"
                aria-selected={isActive}
                type="button"
                variants={STRIP_ITEM_VARIANTS}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setSelectedDay(day)}
                className={`relative px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-[#9EFF4D]'
                    : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200/70'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="active-day-pill"
                    transition={{
                      type: 'spring',
                      stiffness: 420,
                      damping: 32,
                    }}
                    className="absolute inset-0 bg-[#0D1917] rounded-xl"
                  />
                )}
                <span className="relative z-10">{day}</span>
              </motion.button>
            );
          })}

          <div className="ml-auto flex flex-wrap items-center gap-2.5">
            {isAdmin && undoMenuSnapshot && (
              <button
                type="button"
                disabled={isSavingMenu}
                onClick={() => void handleUndoLastMenuChange()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-200 bg-white hover:border-[#0D1917] text-xs font-medium text-[#0D1917] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Undo2 className="w-3.5 h-3.5 text-[#035E2A]" />
                <span>Undo ({undoMenuSnapshot.label})</span>
              </button>
            )}
            {savedNotice && (
              <span className="text-xs font-medium text-[#035E2A]">
                {savedNotice}
              </span>
            )}
            {isMenuLoading && !savedNotice && (
              <span className="text-xs text-neutral-400">
                Menyinkronkan menu...
              </span>
            )}
          </div>
        </motion.div>

        {/* Inline Manual Menu Input Form (Admin/Author Only) */}
        <AnimatePresence>
          {isAdmin && isEditMode && (
            <motion.form
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              onSubmit={handleSaveManualMenu}
              className="mb-8 rounded-2xl border border-[#0D1917] bg-[#F7F9F8] p-5 sm:p-6 space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-[#0D1917]">
                      Input Menu Mingguan · {activePackage.name} ({selectedDay})
                    </h3>
                    {adminEmail && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#035E2A]">
                        <ShieldCheck className="w-3 h-3" />
                        {adminEmail}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Perubahan disimpan langsung ke database dan tampil untuk
                    seluruh pelanggan.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  {undoMenuSnapshot && (
                    <button
                      type="button"
                      disabled={isSavingMenu}
                      onClick={() => void handleUndoLastMenuChange()}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#035E2A] hover:underline disabled:opacity-50 cursor-pointer"
                    >
                      <Undo2 className="w-3.5 h-3.5" />
                      <span>Undo Terakhir</span>
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={isSavingMenu}
                    onClick={() => void handleResetWeeklyMenu(false)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 hover:text-[#0D1917] disabled:opacity-50 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset {activePackage.name.replace('Paket ', '')}</span>
                  </button>
                  <button
                    type="button"
                    disabled={isSavingMenu}
                    onClick={() => void handleResetWeeklyMenu(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 hover:text-[#0D1917] disabled:opacity-50 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Semua Paket</span>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenAdminModal}
                    className="text-xs font-medium text-neutral-600 hover:text-[#0D1917] underline cursor-pointer"
                  >
                    Kelola Admin
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2.5 rounded-xl bg-white border border-neutral-200 p-4">
                  <span className="block text-xs font-semibold text-[#0D1917]">
                    Sesi Lunch
                  </span>
                  <input
                    type="text"
                    maxLength={120}
                    value={lunchTitleDraft}
                    onChange={(e) => setLunchTitleDraft(e.target.value)}
                    placeholder="Nama menu Lunch"
                    className="w-full px-3 py-2 rounded-lg border border-neutral-200 text-base sm:text-sm text-[#0D1917] focus:outline-none focus:border-[#0D1917]"
                  />
                  <textarea
                    rows={2}
                    maxLength={500}
                    value={lunchDescDraft}
                    onChange={(e) => setLunchDescDraft(e.target.value)}
                    placeholder="Deskripsi lauk, sayur, dan pelengkap"
                    className="w-full px-3 py-2 rounded-lg border border-neutral-200 text-base sm:text-xs text-neutral-700 focus:outline-none focus:border-[#0D1917] resize-none"
                  />
                </div>

                <div className="space-y-2.5 rounded-xl bg-white border border-neutral-200 p-4">
                  <span className="block text-xs font-semibold text-[#0D1917]">
                    Sesi Dinner
                  </span>
                  <input
                    type="text"
                    maxLength={120}
                    value={dinnerTitleDraft}
                    onChange={(e) => setDinnerTitleDraft(e.target.value)}
                    placeholder="Nama menu Dinner"
                    className="w-full px-3 py-2 rounded-lg border border-neutral-200 text-base sm:text-sm text-[#0D1917] focus:outline-none focus:border-[#0D1917]"
                  />
                  <textarea
                    rows={2}
                    maxLength={500}
                    value={dinnerDescDraft}
                    onChange={(e) => setDinnerDescDraft(e.target.value)}
                    placeholder="Deskripsi lauk, sayur, dan pelengkap"
                    className="w-full px-3 py-2 rounded-lg border border-neutral-200 text-base sm:text-xs text-neutral-700 focus:outline-none focus:border-[#0D1917] resize-none"
                  />
                </div>
              </div>

              {/* Day & Package Multi-Select Matrix */}
              <div className="rounded-xl border border-neutral-200 bg-white px-3.5 py-3 space-y-4">
                {/* Day Multi-Select */}
                <div className="space-y-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="text-xs leading-relaxed text-neutral-700">
                      <strong className="font-semibold text-[#0D1917]">
                        Terapkan ke hari lain (opsional)
                      </strong>
                      <span className="block text-[11px] text-neutral-500 mt-0.5">
                        Centang hari apa saja yang ingin memakai menu yang sama.
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={targetDays.length === WEEKDAYS.length}
                        onClick={handleSelectAllTargetDays}
                        className="text-[11px] font-semibold text-[#0D1917] underline hover:opacity-75 disabled:opacity-40 cursor-pointer disabled:cursor-default"
                      >
                        Semua Hari
                      </button>
                      {targetDays.length > 1 && (
                        <button
                          type="button"
                          onClick={handleResetTargetDays}
                          className="text-[11px] font-medium text-neutral-500 underline hover:text-[#0D1917] cursor-pointer"
                        >
                          Hanya {selectedDay}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {WEEKDAYS.map((day) => {
                      const isCurrent = day === selectedDay;
                      const isChecked = targetDays.includes(day);
                      return (
                        <label
                          key={day}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition-colors select-none ${
                            isCurrent
                              ? 'border-[#0D1917] bg-[#0D1917] text-white font-semibold cursor-default'
                              : isChecked
                                ? 'border-[#0D1917] bg-[#F4F7F3] text-[#0D1917] font-semibold cursor-pointer'
                                : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 cursor-pointer'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            disabled={isCurrent}
                            onChange={() => toggleSyncTargetDay(day)}
                            className={`h-3.5 w-3.5 rounded border-neutral-300 accent-[#0D1917] ${
                              isCurrent ? 'cursor-default' : 'cursor-pointer'
                            }`}
                          />
                          <span>{day}</span>
                          {isCurrent && (
                            <span className="text-[10px] font-medium text-[#9EFF4D]">
                              (Aktif)
                            </span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Package Multi-Select */}
                <div className="border-t border-neutral-100 pt-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="text-xs leading-relaxed text-neutral-700">
                      <strong className="font-semibold text-[#0D1917]">
                        Terapkan juga ke paket lain (opsional)
                      </strong>
                      <span className="block text-[11px] text-neutral-500 mt-0.5">
                        Centang paket mana saja yang ingin ikut terisi otomatis
                        dengan lauk &amp; deskripsi ini (label paket tetap
                        menyesuaikan).
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={targetPackages.length === packages.length}
                        onClick={handleSelectAllTargetPackages}
                        className="text-[11px] font-semibold text-[#0D1917] underline hover:opacity-75 disabled:opacity-40 cursor-pointer disabled:cursor-default"
                      >
                        Pilih Semua
                      </button>
                      {targetPackages.length > 1 && (
                        <button
                          type="button"
                          onClick={handleResetTargetPackages}
                          className="text-[11px] font-medium text-neutral-500 underline hover:text-[#0D1917] cursor-pointer"
                        >
                          Hanya {activePackage.name.replace('Paket ', '')}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {packages.map((pkg) => {
                      const isCurrent = pkg.id === selectedPackageId;
                      const isChecked = effectiveTargetPackageIds.includes(
                        pkg.id
                      );
                      const shortName = pkg.name.replace('Paket ', '');
                      return (
                        <label
                          key={pkg.id}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition-colors select-none ${
                            isCurrent
                              ? 'border-[#0D1917] bg-[#0D1917] text-white font-semibold cursor-default'
                              : isChecked
                                ? 'border-[#0D1917] bg-[#F4F7F3] text-[#0D1917] font-semibold cursor-pointer'
                                : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 cursor-pointer'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            disabled={isCurrent}
                            onChange={() => toggleSyncTargetPackage(pkg.id)}
                            className={`h-3.5 w-3.5 rounded border-neutral-300 accent-[#0D1917] ${
                              isCurrent ? 'cursor-default' : 'cursor-pointer'
                            }`}
                          />
                          <span>{shortName}</span>
                          {isCurrent && (
                            <span className="text-[10px] font-medium text-[#9EFF4D]">
                              (Aktif)
                            </span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              {menuSaveError && (
                <p role="alert" className="text-xs font-medium text-red-600">
                  {menuSaveError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={isSavingMenu}
                  onClick={() => setIsEditMode(false)}
                  className="px-4 py-2 rounded-lg text-xs font-medium text-neutral-600 hover:text-[#0D1917] disabled:opacity-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSavingMenu}
                  className="px-4 py-2 rounded-lg bg-[#0D1917] text-[#9EFF4D] text-xs font-semibold hover:bg-[#192C28] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {isSavingMenu
                    ? targetPackages.length > 1 || targetDays.length > 1
                      ? `Menyimpan (${targetDays.length} hari · ${targetPackages.length} paket)...`
                      : 'Menyimpan...'
                    : `Simpan ke ${
                        targetPackages.length === packages.length
                          ? 'Semua Paket'
                          : targetPackages.length > 1
                            ? `${targetPackages.length} Paket`
                            : activePackage.name.replace('Paket ', '')
                      } (${
                        targetDays.length === WEEKDAYS.length
                          ? 'Senin–Jumat'
                          : targetDays.join(', ')
                      })`}
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Cross-Package & Multi-Day Menu Sync Form (Admin/Author Only) */}
        <AnimatePresence>
          {isAdmin && isCopyMode && (
            <motion.form
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              onSubmit={handleCopyMenusBetweenPackages}
              className="mb-8 rounded-2xl border border-[#0D1917] bg-[#F7F9F8] p-5 sm:p-6 space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-[#0D1917]">
                      Salin Menu Antar Paket (Per Hari)
                    </h3>
                    {adminEmail && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#035E2A]">
                        <ShieldCheck className="w-3 h-3" />
                        {adminEmail}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Salin jadwal menu dari satu paket ke paket lainnya sesuai
                    hari masing-masing (Senin → Senin, Selasa → Selasa, dst).
                  </p>
                </div>
                {undoMenuSnapshot && (
                  <button
                    type="button"
                    disabled={isSavingMenu}
                    onClick={() => void handleUndoLastMenuChange()}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#035E2A] hover:underline disabled:opacity-50 cursor-pointer"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                    <span>Undo Terakhir</span>
                  </button>
                )}
              </div>

              <div className="rounded-xl border border-neutral-200 bg-white px-4 py-3.5 space-y-4">
                {/* Step 1: Source Package */}
                <div className="space-y-2">
                  <span className="block text-xs font-semibold text-[#0D1917]">
                    1. Ambil menu dari paket sumber
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {packages.map((pkg) => {
                      const isSource = pkg.id === copySourcePackageId;
                      return (
                        <button
                          key={pkg.id}
                          type="button"
                          onClick={() => handleChangeCopySourcePackage(pkg.id)}
                          className={`px-2.5 py-1.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                            isSource
                              ? 'border-[#0D1917] bg-[#0D1917] text-[#9EFF4D] font-semibold'
                              : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300'
                          }`}
                        >
                          {pkg.name.replace('Paket ', '')}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Step 2: Days & Sessions */}
                <div className="border-t border-neutral-100 pt-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#0D1917]">
                      2. Pilih hari yang ingin disalin
                    </span>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        disabled={copyOrderedDays.length === WEEKDAYS.length}
                        onClick={() => setCopySelectedDays([...WEEKDAYS])}
                        className="text-[11px] font-semibold text-[#0D1917] underline hover:opacity-75 disabled:opacity-40 cursor-pointer disabled:cursor-default"
                      >
                        Semua Hari (Senin–Jumat)
                      </button>
                      <button
                        type="button"
                        onClick={() => setCopySelectedDays([selectedDay])}
                        className="text-[11px] font-medium text-neutral-500 underline hover:text-[#0D1917] cursor-pointer"
                      >
                        Hanya {selectedDay}
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-2">
                      {WEEKDAYS.map((day) => {
                        const isChecked = copySelectedDays.includes(day);
                        return (
                          <label
                            key={day}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition-colors select-none cursor-pointer ${
                              isChecked
                                ? 'border-[#0D1917] bg-[#F4F7F3] text-[#0D1917] font-semibold'
                                : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleCopyDay(day)}
                              className="h-3.5 w-3.5 rounded border-neutral-300 accent-[#0D1917] cursor-pointer"
                            />
                            <span>{day}</span>
                          </label>
                        );
                      })}
                    </div>

                    <div className="inline-flex items-center rounded-lg border border-neutral-200 bg-neutral-50 p-0.5">
                      {(['Semua', 'Lunch', 'Dinner'] as const).map((sess) => {
                        const active = copySessions === sess;
                        return (
                          <button
                            key={sess}
                            type="button"
                            onClick={() => setCopySessions(sess)}
                            className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#0D1917] text-[#9EFF4D]'
                                : 'text-neutral-600 hover:text-[#0D1917]'
                            }`}
                          >
                            {sess === 'Semua' ? 'Lunch & Dinner' : sess}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Step 3: Target Packages */}
                <div className="border-t border-neutral-100 pt-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#0D1917]">
                      3. Terapkan otomatis ke paket tujuan
                    </span>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        disabled={
                          copyTargetPackages.length ===
                          copyAvailableTargets.length
                        }
                        onClick={() =>
                          setCopyTargetPackageIds(
                            copyAvailableTargets.map((pkg) => pkg.id)
                          )
                        }
                        className="text-[11px] font-semibold text-[#0D1917] underline hover:opacity-75 disabled:opacity-40 cursor-pointer disabled:cursor-default"
                      >
                        Pilih Semua Paket Lain
                      </button>
                      {copyTargetPackages.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setCopyTargetPackageIds([])}
                          className="text-[11px] font-medium text-neutral-500 underline hover:text-[#0D1917] cursor-pointer"
                        >
                          Kosongkan
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {copyAvailableTargets.map((pkg) => {
                      const isChecked = copyTargetPackageIds.includes(pkg.id);
                      return (
                        <label
                          key={pkg.id}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition-colors select-none cursor-pointer ${
                            isChecked
                              ? 'border-[#0D1917] bg-[#F4F7F3] text-[#0D1917] font-semibold'
                              : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleCopyTargetPackage(pkg.id)}
                            className="h-3.5 w-3.5 rounded border-neutral-300 accent-[#0D1917] cursor-pointer"
                          />
                          <span>{pkg.name.replace('Paket ', '')}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {copyTargetPackages.length > 0 && copyOrderedDays.length > 0 && (
                  <p className="text-[11px] text-[#035E2A] bg-[#F4F7F3] border border-[#035E2A]/15 rounded-lg px-3 py-2">
                    Menu{' '}
                    <strong>
                      {copyOrderedDays.length === WEEKDAYS.length
                        ? 'Senin–Jumat'
                        : copyOrderedDays.join(', ')}
                    </strong>{' '}
                    ({copySessions === 'Semua' ? 'Lunch & Dinner' : copySessions}
                    ) dari <strong>{copySourcePackage.name}</strong> akan
                    disalin sesuai harinya ke{' '}
                    <strong>
                      {copyTargetPackages
                        .map((pkg) => pkg.name.replace('Paket ', ''))
                        .join(', ')}
                    </strong>
                    .
                  </p>
                )}
              </div>

              {copyMenuError && (
                <p role="alert" className="text-xs font-medium text-red-600">
                  {copyMenuError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={isSavingMenu}
                  onClick={() => setIsCopyMode(false)}
                  className="px-4 py-2 rounded-lg text-xs font-medium text-neutral-600 hover:text-[#0D1917] disabled:opacity-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={
                    isSavingMenu ||
                    copyTargetPackages.length === 0 ||
                    copyOrderedDays.length === 0
                  }
                  className="px-4 py-2 rounded-lg bg-[#0D1917] text-[#9EFF4D] text-xs font-semibold hover:bg-[#192C28] disabled:opacity-50 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  {isSavingMenu
                    ? `Menyalin (${copyTargetPackages.length} Paket · ${copyOrderedDays.length} Hari)...`
                    : copyTargetPackages.length === 0
                      ? 'Pilih Paket Tujuan'
                      : `Terapkan ke ${copyTargetPackages.length} Paket (${copyOrderedDays.length} Hari)`}
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Lunch & Dinner Menu Cards */}
        <motion.div {...elementInProps(0.2, 18)}>
          <AnimatePresence mode="wait">
            <motion.div
              key={`${selectedPackageId}-${selectedDay}-${sessionFilter}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
              className={`grid grid-cols-1 gap-5 ${
                filteredMenu.length > 1 ? 'md:grid-cols-2' : 'md:grid-cols-1'
              }`}
            >
              {filteredMenu.map((item, idx) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.28,
                    delay: idx * 0.06,
                    ease: EDITORIAL_EASE,
                  }}
                  whileHover={{ y: -3 }}
                  className="rounded-2xl border border-neutral-200 bg-white hover:border-neutral-300 p-5 sm:p-6 transition-colors flex flex-col justify-between gap-4 sm:gap-5"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs text-neutral-500">
                      <span className="font-semibold text-[#0D1917]">
                        {item.session}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{activePackage.name}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.day}</span>
                    </div>

                    <h3 className="text-base sm:text-lg font-semibold text-[#0D1917] mt-1.5 sm:mt-2">
                      {item.name}
                    </h3>
                    <p className="text-[13px] sm:text-sm text-neutral-600 mt-1.5 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="pt-3.5 sm:pt-4 border-t border-neutral-100 flex items-center justify-between gap-4">
                    <span className="text-xs text-neutral-500">{item.note}</span>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </section>

      {/* Section 02: 7 Paket Catering & Pricelist Lengkap */}
      <section
        id="paket"
        className="max-w-5xl mx-auto px-6 sm:px-8 py-14 sm:py-20 border-b border-neutral-200 scroll-mt-20"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-5 sm:mb-6">
          <div>
            <motion.h2
              {...elementInProps(0.02, 16)}
              className="text-[22px] sm:text-3xl font-semibold tracking-tight text-[#0D1917] text-balance"
            >
              02. Pilihan Paket &amp; Pricelist Lengkap
            </motion.h2>
            <motion.p
              {...elementInProps(0.08, 14)}
              className="text-sm sm:text-[15px] text-neutral-500 mt-1.5 sm:mt-2 max-w-2xl leading-relaxed"
            >
              Geser atau pilih langsung salah satu dari tujuh paket katering,
              lalu klik{' '}
              <span className="font-medium text-[#0D1917]">
                Lihat Pricelist
              </span>{' '}
              untuk melihat harga Box Reusable &amp; Disposable.
            </motion.p>
          </div>

          {/* Interactive Slider Controls & Live Counter */}
          <motion.div
            {...elementInProps(0.12, 14)}
            className="flex items-center gap-2.5 self-start md:self-end shrink-0"
          >
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-neutral-500 mr-1">
              <MoveHorizontal className="w-3.5 h-3.5 text-[#035E2A]" />
              <span>Geser row</span>
            </span>
            <span className="font-mono text-xs font-medium text-neutral-600 tabular-nums px-2.5 py-1.5 rounded-lg bg-[#F7F9F8] border border-neutral-200">
              {String(activePackageIndex + 1).padStart(2, '0')} /{' '}
              {String(packages.length).padStart(2, '0')}
            </span>
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => stepCarousel(-1)}
              aria-label="Geser ke paket sebelumnya"
              className="w-9 h-9 rounded-xl border border-neutral-200 bg-white hover:border-[#0D1917] hover:bg-[#0D1917] hover:text-[#9EFF4D] text-[#0D1917] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => stepCarousel(1)}
              aria-label="Geser ke paket berikutnya"
              className="w-9 h-9 rounded-xl border border-neutral-200 bg-white hover:border-[#0D1917] hover:bg-[#0D1917] hover:text-[#9EFF4D] text-[#0D1917] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </motion.button>
          </motion.div>
        </div>

        {/* Interactive Quick-Jump Package Strip */}
        <motion.div
          variants={STRIP_CONTAINER_VARIANTS}
          initial="hidden"
          whileInView="visible"
          viewport={SECTION_VIEWPORT}
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2 mb-4"
        >
          {packages.map((pkg) => {
            const isActive = selectedPackageId === pkg.id;
            return (
              <motion.button
                key={pkg.id}
                type="button"
                variants={STRIP_ITEM_VARIANTS}
                onClick={() => selectAndCenterPackage(pkg.id)}
                className={`relative px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
                  isActive
                    ? 'border-[#0D1917] text-[#9EFF4D]'
                    : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 hover:text-[#0D1917]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="paket-slider-tab"
                    transition={{
                      type: 'spring',
                      stiffness: 420,
                      damping: 32,
                    }}
                    className="absolute inset-0 bg-[#0D1917] rounded-[11px]"
                  />
                )}
                <span className="relative z-10">{pkg.name}</span>
              </motion.button>
            );
          })}
        </motion.div>

        {/* Single-Row Interactive Swipeable & Animated Package Carousel */}
        <div
          className="relative"
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') {
              e.preventDefault();
              stepCarousel(-1);
            } else if (e.key === 'ArrowRight') {
              e.preventDefault();
              stepCarousel(1);
            }
          }}
        >
          {/* Subtle edge fade indicators when horizontally scrollable */}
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

          <motion.div
            ref={carouselRef}
            variants={CAROUSEL_CONTAINER_VARIANTS}
            initial="hidden"
            whileInView="visible"
            viewport={SECTION_VIEWPORT}
            onScroll={updateCarouselScrollState}
            onPointerDown={handleCarouselPointerDown}
            onPointerMove={handleCarouselPointerMove}
            onPointerUp={handleCarouselPointerEnd}
            onPointerLeave={handleCarouselPointerEnd}
            onPointerCancel={handleCarouselPointerEnd}
            className={`flex flex-nowrap items-stretch gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory py-3 px-0.5 select-none ${
              isDraggingCarousel ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            {packages.map((pkg) => {
              const active = selectedPackageId === pkg.id;
              return (
                <motion.div
                  key={pkg.id}
                  ref={(node) => {
                    cardRefs.current[pkg.id] = node;
                  }}
                  variants={CAROUSEL_CARD_VARIANTS}
                  className="shrink-0 w-[256px] sm:w-[296px] snap-start flex"
                >
                  <motion.div
                    role="button"
                    tabIndex={0}
                    animate={{
                      y: active ? -4 : 0,
                    }}
                    whileHover={{ y: -5 }}
                    transition={{
                      duration: 0.2,
                      ease: EDITORIAL_EASE,
                    }}
                    onClick={() => {
                      if (dragStateRef.current.hasMoved) return;
                      selectAndCenterPackage(pkg.id);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        selectAndCenterPackage(pkg.id);
                      }
                    }}
                    className={`group w-full text-left rounded-2xl border p-3.5 transition-all duration-200 flex flex-col justify-between gap-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D1917] ${
                      active
                        ? 'border-[#0D1917] bg-[#0D1917] text-white shadow-lg'
                        : 'border-neutral-200/80 bg-white text-[#0D1917] hover:border-neutral-300 hover:shadow-sm'
                    }`}
                  >
                    <div className="space-y-3">
                      <PackageRealpictSlot pkg={pkg} isActive={active} />

                      <div className="px-0.5">
                        <span
                          className={`block text-[11px] font-medium tracking-tight ${
                            active ? 'text-[#9EFF4D]' : 'text-[#035E2A]'
                          }`}
                        >
                          {pkg.tagline}
                        </span>
                        <h3 className="text-[17px] font-semibold tracking-tight mt-0.5">
                          {pkg.name}
                        </h3>
                        <p
                          className={`text-xs mt-1 leading-relaxed line-clamp-2 ${
                            active ? 'text-neutral-300' : 'text-neutral-500'
                          }`}
                        >
                          {pkg.summary}
                        </p>
                      </div>
                    </div>

                    <div
                      className={`pt-3 px-0.5 border-t flex items-center justify-between gap-2 ${
                        active ? 'border-white/10' : 'border-black/[0.06]'
                      }`}
                    >
                      <div>
                        <span
                          className={`block text-[10px] ${
                            active ? 'text-neutral-400' : 'text-neutral-500'
                          }`}
                        >
                          Mulai dari
                        </span>
                        <span className="font-mono text-[15px] font-bold tabular-nums">
                          {formatRupiah(pkg.disposable.harian1)}
                        </span>
                      </div>
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          selectAndCenterPackage(pkg.id);
                          setIsPricelistModalOpen(true);
                        }}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer shrink-0 ${
                          active
                            ? 'bg-[#9EFF4D] text-[#0D1917] hover:bg-[#b5ff78]'
                            : 'bg-[#F3F5F4] text-[#0D1917] hover:bg-[#0D1917] hover:text-[#9EFF4D]'
                        }`}
                      >
                        <span>Lihat Pricelist</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </motion.button>
                    </div>
                  </motion.div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>

        {/* Interactive Bottom Progress & Direct Modal Bar */}
        <motion.div
          {...elementInProps(0.22, 12)}
          className="mt-4 pt-4 border-t border-neutral-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-center gap-2" role="tablist" aria-label="Indikator geser paket">
            {packages.map((pkg) => {
              const isActive = pkg.id === selectedPackageId;
              return (
                <button
                  key={pkg.id}
                  type="button"
                  aria-label={`Pilih paket ${pkg.name}`}
                  aria-selected={isActive}
                  onClick={() => selectAndCenterPackage(pkg.id)}
                  className="py-1.5 cursor-pointer group/dot"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all duration-300 ${
                      isActive
                        ? 'w-8 bg-[#0D1917]'
                        : 'w-2 bg-neutral-200 group-hover/dot:bg-neutral-400'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 text-xs">
            <span className="text-neutral-500">
              Terpilih:{' '}
              <span className="font-semibold text-[#0D1917]">
                {activePackage.name}
              </span>{' '}
              <span aria-hidden="true">·</span>{' '}
              <span className="font-mono tabular-nums text-[#035E2A] font-medium">
                {formatRupiah(activePackage.disposable.harian1)}
              </span>
            </span>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => setIsPricelistModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0D1917] hover:bg-[#192C28] text-[#9EFF4D] text-xs font-semibold transition-colors cursor-pointer"
            >
              <span>Buka Pricelist {activePackage.name}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </motion.button>
          </div>
        </motion.div>

        {/* Animated Pricelist Modal Window (opens when clicking Lihat Pricelist) */}
        <AnimatePresence>
          {isPricelistModalOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsPricelistModalOpen(false)}
              role="dialog"
              aria-modal="true"
              aria-label={`Pricelist Lengkap ${activePackage.name}`}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-3 sm:p-6"
            >
              <motion.div
                initial={{ opacity: 0, y: 28, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 18, scale: 0.96 }}
                transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl"
              >
                <PackagePricelistPanel
                  activePackage={activePackage}
                  selectedPackaging={effectivePackaging}
                  onChangePackaging={setSelectedPackaging}
                  selectedTierId={selectedTierId}
                  onChangeTierId={setSelectedTierId}
                  portions={portions}
                  onChangePortions={onChangePortions}
                  totalOrderPrice={totalOrderPrice}
                  isAdmin={isAdmin}
                  adminEmail={adminEmail}
                  onSavePackagePricelist={onSavePackagePricelist}
                  onResetPackagePricelist={onResetPackagePricelist}
                  onClose={() => setIsPricelistModalOpen(false)}
                  onProceedToOrder={() => {
                    setIsPricelistModalOpen(false);
                    setTimeout(() => {
                      document
                        .getElementById('pesan')
                        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }, 120);
                  }}
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Section 03: Interactive How to Order (5 Steps) */}
      <HowToOrderSection
        packages={packages}
        selectedPackageId={selectedPackageId}
        onSelectPackage={setSelectedPackageId}
        selectedPackaging={effectivePackaging}
        selectedTierId={selectedTierId}
        selectedMealSession={effectiveMealSession}
        onChangeMealSession={setSelectedMealSession}
        portions={portions}
        onNavigateToSection={(sectionId) => {
          document
            .getElementById(sectionId)
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
      />

      {/* Section 04: Interactive Video Food Gallery */}
      <FoodGallerySection
        videos={galleryVideos}
        isAdmin={isAdmin}
        adminEmail={adminEmail}
        onSaveVideo={onSaveGalleryVideo}
        onDeleteVideo={onDeleteGalleryVideo}
        onOpenAdminModal={onOpenAdminModal}
      />

      {/* Section 05: Interactive Animated FAQ */}
      <FaqSection
        onNavigateToSection={(sectionId) => {
          document
            .getElementById(sectionId)
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
      />

      {/* Section 06 (Last Section): Direct WhatsApp Ordering */}
      <section
        id="pesan"
        className="max-w-5xl mx-auto px-6 sm:px-8 py-14 sm:py-20 scroll-mt-20"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
          {/* Left Column: Official Delivery Hours & Direct WhatsApp Ordering Info */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4 sm:gap-5">
            <div className="space-y-4 sm:space-y-5">
              <div>
                <motion.h2
                  {...elementInProps(0.02, 16)}
                  className="text-[22px] sm:text-3xl font-semibold tracking-tight text-[#0D1917] text-balance"
                >
                  06. Pemesanan via WhatsApp
                </motion.h2>
                <motion.p
                  {...elementInProps(0.08, 14)}
                  className="text-sm sm:text-[15px] text-neutral-500 mt-1.5 sm:mt-2 leading-relaxed"
                >
                  Seluruh pemesanan Daily Catering Jogja diproses langsung
                  melalui WhatsApp resmi kami. Atur paket pilihan Anda lalu
                  lengkapi data pengiriman pada jendela pesan.
                </motion.p>
              </div>

              {/* Official Lunch & Dinner Delivery Hours */}
              <div className="grid grid-cols-2 gap-2.5">
                <motion.div
                  {...elementInProps(0.12, 14)}
                  className="rounded-xl border border-neutral-200 bg-[#F7F9F8] p-3.5"
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#035E2A]">
                    <Sun className="w-3.5 h-3.5" />
                    <span>Catering Lunch</span>
                  </div>
                  <p className="font-mono text-xs sm:text-sm font-bold text-[#0D1917] mt-1 tabular-nums">
                    10.00 – 13.00 WIB
                  </p>
                </motion.div>
                <motion.div
                  {...elementInProps(0.17, 14)}
                  className="rounded-xl border border-neutral-200 bg-[#F7F9F8] p-3.5"
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#035E2A]">
                    <Moon className="w-3.5 h-3.5" />
                    <span>Catering Dinner</span>
                  </div>
                  <p className="font-mono text-xs sm:text-sm font-bold text-[#0D1917] mt-1 tabular-nums">
                    16.00 – 19.00 WIB
                  </p>
                </motion.div>
              </div>
            </div>

            {/* Concise WhatsApp Booking Highlights */}
            <motion.div
              {...elementInProps(0.22, 16)}
              className="flex-1 flex flex-col justify-between rounded-2xl border border-neutral-200 bg-[#F7F9F8] p-5 gap-4"
            >
              <div className="space-y-3">
                <span className="block text-xs font-semibold text-[#0D1917]">
                  Keuntungan Pesan Langsung via WhatsApp
                </span>
                <ul className="space-y-2.5 text-xs text-neutral-600 leading-relaxed">
                  <motion.li
                    {...staggeredItemProps(0, 0.24, 0.05, 8)}
                    className="flex items-start gap-2"
                  >
                    <Check className="w-3.5 h-3.5 text-[#035E2A] shrink-0 mt-0.5" />
                    <span>
                      Bebas pilih karbohidrat (Nasi Putih, Nasi Merah, atau
                      Kentang Rebus) untuk seluruh paket personal.
                    </span>
                  </motion.li>
                  <motion.li
                    {...staggeredItemProps(1, 0.24, 0.05, 8)}
                    className="flex items-start gap-2"
                  >
                    <Check className="w-3.5 h-3.5 text-[#035E2A] shrink-0 mt-0.5" />
                    <span>
                      Konfirmasi alamat pengantaran Yogyakarta, link maps, dan
                      catatan alergi langsung bersama admin.
                    </span>
                  </motion.li>
                  <motion.li
                    {...staggeredItemProps(2, 0.24, 0.05, 8)}
                    className="flex items-start gap-2"
                  >
                    <Check className="w-3.5 h-3.5 text-[#035E2A] shrink-0 mt-0.5" />
                    <span>
                      Jadwal mulai antar dan jeda hari libur dapat diatur dengan
                      fleksibel lewat chat.
                    </span>
                  </motion.li>
                </ul>
              </div>

              <div className="pt-3 border-t border-neutral-200/80 flex items-center justify-between gap-2 text-xs">
                <span className="text-neutral-500">WhatsApp Resmi</span>
                <span className="font-mono font-semibold text-[#0D1917] tabular-nums">
                  {WHATSAPP_ORDER_CONFIG.displayNumber}
                </span>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Balanced Compact Order Configurator + Modal Trigger */}
          <motion.div
            {...elementInProps(0.08, 20)}
            className="lg:col-span-7 flex"
          >
            <div className="w-full rounded-2xl border border-neutral-200 bg-white p-5 sm:p-7 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <motion.div
                  {...elementInProps(0.12, 10)}
                  className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-neutral-100"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs font-medium text-[#035E2A]">
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>{WHATSAPP_ORDER_CONFIG.accountName}</span>
                    </div>
                    <h3 className="text-base sm:text-xl font-semibold text-[#0D1917] mt-1">
                      Atur Pesanan WhatsApp
                    </h3>
                  </div>
                  <span className="font-mono text-xs sm:text-sm font-semibold text-[#0D1917] bg-[#9EFF4D] px-3 py-1.5 rounded-lg tabular-nums">
                    {formatRupiah(totalOrderPrice)}
                  </span>
                </motion.div>

                {/* Quick Package Selector */}
                <motion.div {...elementInProps(0.16, 12)}>
                  <span className="block text-xs font-medium text-neutral-700 mb-1.5">
                    Pilih Paket Catering
                  </span>
                  <div className="flex flex-nowrap sm:flex-wrap gap-1.5 overflow-x-auto no-scrollbar pb-1">
                    {packages.map((pkg) => {
                      const active = selectedPackageId === pkg.id;
                      return (
                        <button
                          key={pkg.id}
                          type="button"
                          onClick={() => setSelectedPackageId(pkg.id)}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-[#0D1917] border-[#0D1917] text-[#9EFF4D]'
                              : 'bg-white border-neutral-200 text-neutral-700 hover:border-neutral-300'
                          }`}
                        >
                          {pkg.name.replace('Paket ', '')}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>

                {/* Meal Session Selector: Lunch / Dinner / Lunch & Dinner (Harian 1 & 5x Makan only allow Lunch or Dinner) */}
                <motion.div {...elementInProps(0.2, 12)}>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-medium text-neutral-700">
                      Pilih Sesi Antar (Lunch / Dinner)
                    </span>
                    {!activeTier.supportsLunchAndDinner && (
                      <span className="text-[11px] text-neutral-500">
                        Durasi {activeTier.label}: Lunch only atau Dinner only
                      </span>
                    )}
                  </div>
                  <div
                    className={`grid grid-cols-1 gap-2 ${
                      availableDeliveryWindows.length === 2
                        ? 'sm:grid-cols-2'
                        : 'sm:grid-cols-3'
                    }`}
                  >
                    {availableDeliveryWindows.map((win) => {
                      const active = effectiveMealSession === win.id;
                      const sessionLabel =
                        !activeTier.supportsLunchAndDinner
                          ? `${win.label} Only`
                          : win.label;
                      return (
                        <motion.button
                          key={win.id}
                          type="button"
                          whileTap={{ scale: 0.97 }}
                          onClick={() => setSelectedMealSession(win.id)}
                          className={`rounded-xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#0D1917] border-[#0D1917] text-white'
                              : 'bg-white border-neutral-200 text-[#0D1917] hover:border-neutral-300'
                          }`}
                        >
                          <span className="block text-xs font-semibold">
                            {sessionLabel}
                          </span>
                          <span
                            className={`block font-mono text-[11px] mt-0.5 tabular-nums ${
                              active ? 'text-[#9EFF4D]' : 'text-neutral-500'
                            }`}
                          >
                            {win.id === 'Lunch & Dinner'
                              ? '10–13 & 16–19'
                              : win.timeRange}
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>

                {/* Packaging & Portions Quick Sync */}
                <motion.div
                  {...elementInProps(0.24, 12)}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                >
                  <div>
                    <span className="block text-xs font-medium text-neutral-700 mb-1.5">
                      Pilihan Kemasan
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {PACKAGING_OPTIONS.map((pack) => {
                        const disabled =
                          pack.id === 'reusable' &&
                          !activeTier.supportsReusable;
                        const active = effectivePackaging === pack.id;
                        return (
                          <button
                            key={pack.id}
                            type="button"
                            disabled={disabled}
                            onClick={() => setSelectedPackaging(pack.id)}
                            className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                              active
                                ? 'bg-[#0D1917] border-[#0D1917] text-[#9EFF4D]'
                                : 'bg-white border-neutral-200 text-neutral-700 hover:border-neutral-300'
                            }`}
                          >
                            {pack.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-neutral-700 mb-1.5">
                      Jumlah Porsi
                    </span>
                    <div className="inline-flex items-center gap-3 bg-[#F7F9F8] border border-neutral-200 rounded-xl px-2 py-1">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.88 }}
                        onClick={() =>
                          onChangePortions(Math.max(1, portions - 1))
                        }
                        aria-label="Kurangi jumlah porsi"
                        className="w-7 h-7 rounded-lg bg-white border border-neutral-200 hover:bg-neutral-100 flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </motion.button>
                      <span className="font-mono text-xs font-semibold w-7 text-center tabular-nums">
                        {portions}
                      </span>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.88 }}
                        onClick={() =>
                          onChangePortions(Math.min(20, portions + 1))
                        }
                        aria-label="Tambah jumlah porsi"
                        className="w-7 h-7 rounded-lg bg-white border border-neutral-200 hover:bg-neutral-100 flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </motion.button>
                    </div>
                  </div>
                </motion.div>

                {/* Tier / Duration Selector */}
                <motion.div {...elementInProps(0.28, 12)}>
                  <span className="block text-xs font-medium text-neutral-700 mb-1.5">
                    Durasi Paket ({activePackage.name})
                  </span>
                  <div className="flex flex-nowrap sm:flex-wrap gap-1.5 overflow-x-auto no-scrollbar pb-1">
                    {PRICELIST_TIERS.map((tier) => {
                      const active = selectedTierId === tier.id;
                      return (
                        <button
                          key={tier.id}
                          type="button"
                          onClick={() => setSelectedTierId(tier.id)}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-[#9EFF4D] border-[#0D1917] text-[#0D1917] font-semibold'
                              : 'bg-white border-neutral-200 text-neutral-600 hover:border-neutral-300'
                          }`}
                        >
                          {tier.label}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              </div>

              {/* Bottom Action Bar: Open Pop-up Order Form + Direct WA / Copy */}
              <motion.div
                {...elementInProps(0.32, 12)}
                className="pt-4 border-t border-neutral-100 space-y-2.5"
              >
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <motion.button
                    type="button"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setIsOrderModalOpen(true)}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[#0D1917] hover:bg-[#162825] text-white text-sm font-semibold transition-colors cursor-pointer shadow-sm"
                  >
                    <PencilLine className="w-4 h-4 text-[#9EFF4D]" />
                    <span>Isi Data &amp; Pesan via WhatsApp</span>
                    <ArrowUpRight className="w-4 h-4 text-[#9EFF4D]" />
                  </motion.button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => void handleCopyWaMessage()}
                    className="inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl border border-neutral-200 bg-white hover:border-neutral-300 text-xs font-semibold text-[#0D1917] transition-colors cursor-pointer shrink-0"
                  >
                    {copiedWa ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#035E2A]" />
                        <span className="text-[#035E2A]">Format Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Salin Format</span>
                      </>
                    )}
                  </motion.button>
                </div>

                <div className="flex items-center justify-between gap-2 text-[11px] text-neutral-500">
                  <span>
                    {customerName.trim()
                      ? `Data penerima tersimpan: ${customerName.trim()}`
                      : 'Klik tombol di atas untuk mengisi Nama, Alamat, Maps & Alergi'}
                  </span>
                  <a
                    href={whatsappOrderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#035E2A] hover:underline shrink-0"
                  >
                    <Clock className="w-3 h-3" />
                    <span>Langsung ke WA</span>
                  </a>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* Animated Pop-up Window for Full WhatsApp Order Form */}
        <AnimatePresence>
          {isOrderModalOpen && (
            <WhatsAppOrderModal
              packageName={activePackage.name}
              packagingLabel={activePackagingInfo.label}
              tierLabel={activeTier.label}
              mealSession={effectiveMealSession}
              portions={portions}
              totalOrderPrice={totalOrderPrice}
              customerName={customerName}
              onChangeCustomerName={setCustomerName}
              customerPhone={customerPhone}
              onChangeCustomerPhone={setCustomerPhone}
              deliveryAddress={deliveryAddress}
              onChangeDeliveryAddress={setDeliveryAddress}
              houseLandmark={houseLandmark}
              onChangeHouseLandmark={setHouseLandmark}
              dropOffSpot={dropOffSpot}
              onChangeDropOffSpot={setDropOffSpot}
              mapsLink={mapsLink}
              onChangeMapsLink={setMapsLink}
              allergies={allergies}
              onChangeAllergies={setAllergies}
              orderNotes={orderNotes}
              onChangeOrderNotes={setOrderNotes}
              whatsappMessage={whatsappMessage}
              whatsappOrderUrl={whatsappOrderUrl}
              copiedWa={copiedWa}
              onCopyWaMessage={() => void handleCopyWaMessage()}
              onClose={() => setIsOrderModalOpen(false)}
            />
          )}
        </AnimatePresence>
      </section>

      {/* Quiet Editorial Footer */}
      <motion.footer
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={SECTION_VIEWPORT}
        transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
        className="border-t border-neutral-200 py-8 px-5 sm:px-8"
      >
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <span>© {new Date().getFullYear()} Daily Catering Jogja</span>
          <div>
            {isAdmin ? (
              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenAdminModal}
                  className="inline-flex items-center gap-1 text-[#035E2A] font-medium hover:underline cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Admin Aktif</span>
                </button>
                <span aria-hidden="true" className="text-neutral-300">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => void onSignOutAdmin()}
                  className="text-neutral-500 hover:text-[#0D1917] cursor-pointer"
                >
                  Keluar
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenAdminModal}
                className="inline-flex items-center gap-1 text-neutral-400 hover:text-[#0D1917] transition-colors cursor-pointer"
              >
                <Lock className="w-3 h-3" />
                <span>Login Admin</span>
              </button>
            )}
          </div>
        </div>
      </motion.footer>
    </div>
  );
}
