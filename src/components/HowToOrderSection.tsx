import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  MessageCircle,
  Pause,
  Play,
  Sun,
  Moon,
  Truck,
  UtensilsCrossed,
} from 'lucide-react';
import {
  CATERING_PACKAGES,
  CateringPackageId,
  CateringPackageInfo,
  DELIVERY_TIME_WINDOWS,
  OrderMealSession,
  PACKAGING_OPTIONS,
  PRICELIST_TIERS,
  PackagingType,
  PricelistTierId,
  WEEKDAYS,
  WHATSAPP_ORDER_CONFIG,
  WeekdayName,
  buildWhatsAppOrderMessage,
  buildWhatsAppOrderUrl,
  formatRupiah,
} from '../data/cateringData';
import {
  EDITORIAL_EASE,
  SECTION_VIEWPORT,
  elementInProps,
  staggeredItemProps,
} from '../lib/sectionMotion';

interface HowToOrderSectionProps {
  packages?: CateringPackageInfo[];
  selectedPackageId: CateringPackageId;
  onSelectPackage: (id: CateringPackageId) => void;
  selectedPackaging: PackagingType;
  selectedTierId: PricelistTierId;
  selectedMealSession: OrderMealSession;
  onChangeMealSession: (session: OrderMealSession) => void;
  portions: number;
  onNavigateToSection: (sectionId: string) => void;
}

interface OrderStep {
  number: string;
  title: string;
  summary: string;
  actionLabel: string;
  targetSection: string;
}

const ORDER_STEPS: OrderStep[] = [
  {
    number: '01',
    title: 'Lihat Menu Lengkap',
    summary:
      'Cek jadwal menu harian Senin sampai Jumat untuk sesi Lunch maupun Dinner pada tiap paket.',
    actionLabel: 'Lihat Menu Lengkap',
    targetSection: 'menu',
  },
  {
    number: '02',
    title: 'Pilih Paket Sesuai Kebutuhan',
    summary:
      'Tentukan satu dari 7 pilihan paket katering beserta kemasan Box Reusable atau Disposable.',
    actionLabel: 'Pilih Paket & Pricelist',
    targetSection: 'paket',
  },
  {
    number: '03',
    title: 'Pilih untuk Lunch atau Dinner',
    summary:
      'Sesuaikan jadwal makan harian Anda: pilih sesi Lunch, Dinner, atau keduanya setiap hari.',
    actionLabel: 'Atur Sesi & WhatsApp',
    targetSection: 'pesan',
  },
  {
    number: '04',
    title: 'Pemesanan melalui WhatsApp',
    summary:
      'Seluruh pemesanan, konsultasi lokasi, dan jadwal mulai diproses langsung via WhatsApp Daily Catering Jogja.',
    actionLabel: 'Buka Bagian WhatsApp',
    targetSection: 'pesan',
  },
  {
    number: '05',
    title: 'Jadwal Pengantaran Tepat Waktu',
    summary:
      'Catering Lunch diantar pukul 10.00–13.00 WIB dan Dinner pukul 16.00–19.00 WIB.',
    actionLabel: 'Pesan Sekarang via WA',
    targetSection: 'pesan',
  },
];

const CARB_OPTIONS = [
  'Nasi Putih',
  'Nasi Merah',
  'Kentang Rebus',
] as const;

const DELIVERY_STAGES = [
  { label: 'Masak Fresh', detail: 'Dimasak pagi & sore setiap hari' },
  { label: 'Packing Boks', detail: 'Kemasan higienis & rapi' },
  { label: 'Kurir Antar', detail: 'Tiba sesuai jendela waktu' },
];

export default function HowToOrderSection({
  packages = CATERING_PACKAGES,
  selectedPackageId,
  onSelectPackage,
  selectedPackaging,
  selectedTierId,
  selectedMealSession,
  onChangeMealSession,
  portions,
  onNavigateToSection,
}: HowToOrderSectionProps) {
  const [activeStep, setActiveStep] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);

  // Interactive preview states inside stage
  const [previewDay, setPreviewDay] = useState<WeekdayName>('Senin');
  const [selectedCarb, setSelectedCarb] =
    useState<(typeof CARB_OPTIONS)[number]>('Nasi Putih');
  const [deliveryStageIndex, setDeliveryStageIndex] = useState(0);

  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % ORDER_STEPS.length);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying]);

  useEffect(() => {
    if (activeStep !== 4) return;
    setDeliveryStageIndex(0);
    const stageTimer = window.setInterval(() => {
      setDeliveryStageIndex((prev) => (prev + 1) % DELIVERY_STAGES.length);
    }, 1500);
    return () => window.clearInterval(stageTimer);
  }, [activeStep]);

  const activePackage =
    packages.find((p) => p.id === selectedPackageId) ?? packages[0];
  const activeTier =
    PRICELIST_TIERS.find((t) => t.id === selectedTierId) ?? PRICELIST_TIERS[0];
  const effectivePackaging: PackagingType =
    !activeTier.supportsReusable && selectedPackaging === 'reusable'
      ? 'disposable'
      : selectedPackaging;
  const activePackagingInfo =
    PACKAGING_OPTIONS.find((p) => p.id === effectivePackaging) ??
    PACKAGING_OPTIONS[0];

  const effectiveMealSession: OrderMealSession =
    !activeTier.supportsLunchAndDinner &&
    selectedMealSession === 'Lunch & Dinner'
      ? 'Lunch'
      : selectedMealSession;
  const availableDeliveryWindows = activeTier.supportsLunchAndDinner
    ? DELIVERY_TIME_WINDOWS
    : DELIVERY_TIME_WINDOWS.filter((win) => win.id !== 'Lunch & Dinner');

  const unitPrice = activePackage[effectivePackaging][selectedTierId];
  const totalPrice = unitPrice * portions;

  const waMessage = buildWhatsAppOrderMessage({
    packageName: activePackage.name,
    packagingLabel: activePackagingInfo.label,
    tierLabel: activeTier.label,
    tierSublabel: activeTier.sublabel,
    mealSession: effectiveMealSession,
    portions,
    totalPrice,
  });
  const waUrl = buildWhatsAppOrderUrl(waMessage);

  const currentStepData = ORDER_STEPS[activeStep];

  return (
    <section
      id="cara-pesan"
      className="max-w-5xl mx-auto px-6 sm:px-8 py-14 sm:py-20 border-b border-neutral-200 scroll-mt-20"
    >
      {/* Section Header & Interactive Simulation Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-7 sm:mb-10">
        <div>
          <motion.h2
            {...elementInProps(0.02, 16)}
            className="text-[22px] sm:text-3xl font-semibold tracking-tight text-[#0D1917] text-balance"
          >
            03. Proses Pemesanan Catering
          </motion.h2>
          <motion.p
            {...elementInProps(0.08, 14)}
            className="text-sm sm:text-[15px] text-neutral-500 mt-1.5 sm:mt-2 max-w-xl leading-relaxed"
          >
            Pemesanan dilakukan sepenuhnya melalui WhatsApp Daily Catering
            Jogja. Klik tiap langkah untuk melihat simulasi alur pemesanan.
          </motion.p>
        </div>

        <motion.div
          {...elementInProps(0.12, 14)}
          className="flex items-center gap-2 self-start"
        >
          <span className="font-mono text-xs text-neutral-500 tabular-nums mr-1">
            Langkah {currentStepData.number} / 05
          </span>

          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => {
              setIsAutoPlaying(false);
              setActiveStep(
                (prev) => (prev - 1 + ORDER_STEPS.length) % ORDER_STEPS.length
              );
            }}
            aria-label="Langkah sebelumnya"
            className="w-9 h-9 rounded-xl border border-neutral-200 bg-white hover:border-neutral-300 flex items-center justify-center text-[#0D1917] cursor-pointer transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => {
              setIsAutoPlaying(false);
              setActiveStep((prev) => (prev + 1) % ORDER_STEPS.length);
            }}
            aria-label="Langkah berikutnya"
            className="w-9 h-9 rounded-xl border border-neutral-200 bg-white hover:border-neutral-300 flex items-center justify-center text-[#0D1917] cursor-pointer transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => setIsAutoPlaying((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
              isAutoPlaying
                ? 'bg-[#0D1917] border-[#0D1917] text-[#9EFF4D]'
                : 'bg-[#F7F9F8] border-neutral-200 text-[#0D1917] hover:border-neutral-300'
            }`}
          >
            {isAutoPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>Jeda Simulasi</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>Putar Simulasi</span>
              </>
            )}
          </motion.button>
        </motion.div>
      </div>

      {/* Main Interactive Split: Left 5-Step Timeline + Right Live Interactive Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
        {/* Left: Interactive 5-Step Vertical Timeline */}
        <div className="lg:col-span-6 relative pl-6 flex flex-col justify-between gap-2 sm:gap-2.5">
          {/* Background vertical rail */}
          <motion.div
            aria-hidden="true"
            initial={{ scaleY: 0, opacity: 0 }}
            whileInView={{ scaleY: 1, opacity: 1 }}
            viewport={SECTION_VIEWPORT}
            transition={{ duration: 0.55, delay: 0.08, ease: EDITORIAL_EASE }}
            style={{ transformOrigin: 'top center' }}
            className="absolute left-[11px] top-4 bottom-4 w-[2px] bg-neutral-200 rounded-full"
          />
          {/* Animated active progress rail (compositor-only scaleY) */}
          <motion.div
            aria-hidden="true"
            initial={false}
            animate={{ scaleY: (activeStep + 1) / ORDER_STEPS.length }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            style={{ transformOrigin: 'top center' }}
            className="absolute left-[11px] top-4 bottom-4 w-[2px] bg-[#035E2A] rounded-full"
          />

          {ORDER_STEPS.map((step, index) => {
            const isActive = activeStep === index;
            const isCompleted = index < activeStep;
            return (
              <motion.div
                key={step.number}
                {...staggeredItemProps(index, 0.08, 0.06, 14)}
              >
                <motion.button
                  type="button"
                  onClick={() => {
                    setIsAutoPlaying(false);
                    setActiveStep(index);
                  }}
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.99 }}
                  transition={{ duration: 0.16, ease: EDITORIAL_EASE }}
                  className={`relative w-full text-left rounded-2xl border p-3.5 sm:p-4 transition-colors cursor-pointer ${
                    isActive
                      ? 'border-[#0D1917] bg-[#F7F9F8]'
                      : 'border-neutral-200 bg-white hover:border-neutral-300'
                  }`}
                >
                {/* Node indicator on vertical rail */}
                <motion.span
                  aria-hidden="true"
                  animate={{
                    scale: isActive ? 1.15 : 1,
                    backgroundColor: isActive
                      ? '#9EFF4D'
                      : isCompleted
                        ? '#035E2A'
                        : '#FFFFFF',
                    borderColor: isActive || isCompleted ? '#0D1917' : '#D4D4D4',
                  }}
                  transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                  className="absolute -left-[22px] top-5 w-4 h-4 rounded-full border-2 flex items-center justify-center"
                />

                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-mono text-xs font-semibold tabular-nums ${
                          isActive ? 'text-[#035E2A]' : 'text-neutral-400'
                        }`}
                      >
                        {step.number}.
                      </span>
                      <h3 className="text-[15px] font-semibold text-[#0D1917]">
                        {step.title}
                      </h3>
                    </div>
                    <p className="text-xs sm:text-[13px] text-neutral-600 mt-1 leading-relaxed">
                      {step.summary}
                    </p>
                  </div>
                </div>
              </motion.button>
              </motion.div>
            );
          })}
        </div>

        {/* Right: Interactive Live Preview Stage */}
        <motion.div
          {...elementInProps(0.14, 20)}
          className="lg:col-span-6 flex"
        >
          <div className="w-full rounded-2xl bg-[#0D1917] text-white border border-[#1E312E] p-5 sm:p-7 flex flex-col justify-between gap-5 sm:gap-6 overflow-hidden">
            {/* Stage Top Bar */}
            <motion.div
              {...elementInProps(0.2, 10)}
              className="flex items-center justify-between gap-3 pb-4 border-b border-white/10"
            >
              <div className="flex items-center gap-2 text-xs text-neutral-300">
                <span className="font-mono text-[#9EFF4D] tabular-nums">
                  Langkah {currentStepData.number}
                </span>
                <span aria-hidden="true">·</span>
                <span>{currentStepData.title}</span>
              </div>

              {/* Step progress bar (compositor-only scaleX) */}
              <div className="w-20 sm:w-24 h-1.5 bg-white/10 rounded-full overflow-hidden shrink-0">
                <motion.div
                  initial={false}
                  animate={{ scaleX: (activeStep + 1) / ORDER_STEPS.length }}
                  transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                  style={{ transformOrigin: 'left center' }}
                  className="w-full h-full bg-[#9EFF4D]"
                />
              </div>
            </motion.div>

            {/* Animated Dynamic Stage Content */}
            <motion.div
              {...elementInProps(0.25, 14)}
              className="flex-1 flex flex-col justify-center min-h-[240px] sm:min-h-[290px]"
            >
              <AnimatePresence mode="wait">
                {/* Step 01: Lihat Menu Lengkap */}
                {activeStep === 0 && (
                  <motion.div
                    key="stage-0"
                    initial={{ opacity: 0, y: 12, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -12, scale: 0.98 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-5"
                  >
                    <div className="flex items-center gap-2 text-xs text-neutral-300">
                      <CalendarDays className="w-4 h-4 text-[#9EFF4D]" />
                      <span>Jadwal menu Senin–Jumat selalu berganti tiap hari</span>
                    </div>

                    <div className="grid grid-cols-5 gap-2">
                      {WEEKDAYS.map((day) => {
                        const active = previewDay === day;
                        return (
                          <motion.button
                            key={day}
                            type="button"
                            whileTap={{ scale: 0.94 }}
                            onClick={() => setPreviewDay(day)}
                            className={`rounded-xl border py-2.5 px-1 text-center cursor-pointer transition-colors ${
                              active
                                ? 'bg-[#9EFF4D] border-[#9EFF4D] text-[#0D1917]'
                                : 'bg-white/5 border-white/10 text-neutral-300 hover:bg-white/10'
                            }`}
                          >
                            <span className="block text-[11px] font-semibold">
                              {day.slice(0, 3)}
                            </span>
                            <span
                              className={`block text-[10px] mt-0.5 ${
                                active ? 'text-[#0D1917]/80' : 'text-neutral-400'
                              }`}
                            >
                              2 Sesi
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#9EFF4D]">
                          <Sun className="w-3.5 h-3.5" />
                          <span>Sesi Lunch · {previewDay}</span>
                        </span>
                        <p className="text-xs text-neutral-200 mt-1.5 leading-relaxed">
                          Menu makan siang segar untuk {activePackage.name},
                          tersedia jadwal Senin–Jumat.
                        </p>
                      </div>
                      <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#9EFF4D]">
                          <Moon className="w-3.5 h-3.5" />
                          <span>Sesi Dinner · {previewDay}</span>
                        </span>
                        <p className="text-xs text-neutral-200 mt-1.5 leading-relaxed">
                          Menu makan malam rumahan hangat untuk {activePackage.name}
                          .
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Step 02: Pilih Paket Sesuai Kebutuhan */}
                {activeStep === 1 && (
                  <motion.div
                    key="stage-1"
                    initial={{ opacity: 0, y: 12, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -12, scale: 0.98 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-5"
                  >
                    <div className="flex items-center gap-2 text-xs text-neutral-300">
                      <UtensilsCrossed className="w-4 h-4 text-[#9EFF4D]" />
                      <span>Coba pilih paket & jenis karbohidrat</span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {packages.slice(0, 4).map((pkg) => {
                        const selected = pkg.id === selectedPackageId;
                        return (
                          <motion.button
                            key={pkg.id}
                            type="button"
                            whileTap={{ scale: 0.95 }}
                            onClick={() => onSelectPackage(pkg.id)}
                            className={`px-2.5 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#9EFF4D] border-[#9EFF4D] text-[#0D1917]'
                                : 'bg-white/5 border-white/10 text-neutral-200 hover:bg-white/10'
                            }`}
                          >
                            <span className="block text-[11px] font-semibold truncate">
                              {pkg.name.replace('Paket ', '')}
                            </span>
                            <span
                              className={`block text-[11px] font-mono tabular-nums mt-0.5 ${
                                selected ? 'text-[#0D1917]/80' : 'text-neutral-400'
                              }`}
                            >
                              {formatRupiah(pkg.disposable.harian1)}
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>

                    <div>
                      <span className="block text-[11px] text-neutral-400 mb-2">
                        Pilihan Karbohidrat (
                        {selectedPackageId === 'fampack'
                          ? 'Kemasan porsi keluarga'
                          : 'Gratis pilih carb'}
                        )
                      </span>
                      <div className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-white/5 border border-white/10">
                        {CARB_OPTIONS.map((carb) => {
                          const isCarbActive = selectedCarb === carb;
                          return (
                            <button
                              key={carb}
                              type="button"
                              onClick={() => setSelectedCarb(carb)}
                              className={`relative py-2 px-2 rounded-lg text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                                isCarbActive
                                  ? 'text-[#0D1917]'
                                  : 'text-neutral-300 hover:text-white'
                              }`}
                            >
                              {isCarbActive && (
                                <motion.span
                                  layoutId="how-to-carb-active"
                                  transition={{
                                    type: 'spring',
                                    stiffness: 420,
                                    damping: 30,
                                  }}
                                  className="absolute inset-0 bg-[#9EFF4D] rounded-lg"
                                />
                              )}
                              <span className="relative z-10">{carb}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="rounded-xl bg-white/5 border border-white/10 px-4 py-3 flex items-center justify-between gap-2 text-xs">
                      <span className="text-neutral-300">
                        {activePackage.name} ·{' '}
                        {selectedPackageId === 'fampack'
                          ? '3–4 Pax'
                          : selectedCarb}
                      </span>
                      <span className="font-mono font-semibold text-[#9EFF4D] tabular-nums">
                        Mulai {formatRupiah(activePackage.disposable.harian1)}
                      </span>
                    </div>
                  </motion.div>
                )}

                {/* Step 03: Pilih untuk Lunch atau Dinner */}
                {activeStep === 2 && (
                  <motion.div
                    key="stage-2"
                    initial={{ opacity: 0, y: 12, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -12, scale: 0.98 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-4"
                  >
                    <div className="flex items-center gap-2 text-xs text-neutral-300">
                      <Clock className="w-4 h-4 text-[#9EFF4D]" />
                      <span>Tentukan sesi makan pilihan Anda</span>
                    </div>

                    <div className="space-y-2.5">
                      {availableDeliveryWindows.map((win) => {
                        const isSelected = effectiveMealSession === win.id;
                        const sessionLabel = !activeTier.supportsLunchAndDinner
                          ? `${win.label} Only`
                          : win.label;
                        return (
                          <motion.button
                            key={win.id}
                            type="button"
                            whileTap={{ scale: 0.98 }}
                            onClick={() => onChangeMealSession(win.id)}
                            className={`w-full text-left rounded-xl border p-3.5 transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-[#9EFF4D] border-[#9EFF4D] text-[#0D1917]'
                                : 'bg-white/5 border-white/10 text-neutral-200 hover:bg-white/10'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold">
                                {sessionLabel}
                              </span>
                              <span
                                className={`font-mono text-[11px] font-semibold tabular-nums ${
                                  isSelected
                                    ? 'text-[#0D1917]'
                                    : 'text-[#9EFF4D]'
                                }`}
                              >
                                {win.timeRange}
                              </span>
                            </div>
                            <p
                              className={`text-[11px] mt-1 ${
                                isSelected
                                  ? 'text-[#0D1917]/80'
                                  : 'text-neutral-400'
                              }`}
                            >
                              {win.detail}
                            </p>
                          </motion.button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}

                {/* Step 04: Pemesanan melalui WhatsApp */}
                {activeStep === 3 && (
                  <motion.div
                    key="stage-3"
                    initial={{ opacity: 0, y: 12, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -12, scale: 0.98 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-4"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-neutral-300">
                      <span className="inline-flex items-center gap-2">
                        <MessageCircle className="w-4 h-4 text-[#9EFF4D]" />
                        <span>Order langsung via WhatsApp</span>
                      </span>
                      <span className="font-mono text-[#9EFF4D] tabular-nums">
                        {WHATSAPP_ORDER_CONFIG.displayNumber}
                      </span>
                    </div>

                    <div className="rounded-xl bg-white/5 border border-white/10 p-4 space-y-2.5 text-xs">
                      <span className="block text-[11px] font-medium text-neutral-400">
                        Ringkasan Pesanan Otomatis untuk Chat WA
                      </span>
                      <div className="text-neutral-200 space-y-1 leading-relaxed">
                        <p>
                          Paket:{' '}
                          <strong className="text-white">
                            {activePackage.name}
                          </strong>{' '}
                          ({activePackagingInfo.label})
                        </p>
                        <p>
                          Durasi:{' '}
                          <strong className="text-white">
                            {activeTier.label}
                          </strong>{' '}
                          · Sesi:{' '}
                          <strong className="text-[#9EFF4D]">
                            {effectiveMealSession}
                          </strong>
                        </p>
                        <p>
                          Porsi:{' '}
                          <strong className="text-white">{portions} porsi</strong>{' '}
                          · Estimasi:{' '}
                          <strong className="text-[#9EFF4D] font-mono tabular-nums">
                            {formatRupiah(totalPrice)}
                          </strong>
                        </p>
                      </div>
                    </div>

                    <motion.a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.97 }}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#9EFF4D] hover:bg-[#AEFF6B] text-[#0D1917] text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Kirim Pesanan ke WhatsApp Sekarang</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </motion.a>
                  </motion.div>
                )}

                {/* Step 05: Jadwal Pengantaran Lunch 10.00-13.00 & Dinner 16.00-19.00 */}
                {activeStep === 4 && (
                  <motion.div
                    key="stage-4"
                    initial={{ opacity: 0, y: 12, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -12, scale: 0.98 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-4"
                  >
                    <div className="flex items-center gap-2 text-xs text-neutral-300">
                      <Truck className="w-4 h-4 text-[#9EFF4D]" />
                      <span>Jam Antar Resmi Daily Catering Jogja</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="rounded-xl border border-[#9EFF4D]/50 bg-[#9EFF4D]/10 p-3.5">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#9EFF4D]">
                          <Sun className="w-3.5 h-3.5" />
                          <span>Pengantaran Lunch</span>
                        </div>
                        <p className="font-mono text-base font-bold text-white mt-1.5 tabular-nums">
                          10.00 – 13.00 WIB
                        </p>
                      </div>

                      <div className="rounded-xl border border-white/15 bg-white/5 p-3.5">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#9EFF4D]">
                          <Moon className="w-3.5 h-3.5" />
                          <span>Pengantaran Dinner</span>
                        </div>
                        <p className="font-mono text-base font-bold text-white mt-1.5 tabular-nums">
                          16.00 – 19.00 WIB
                        </p>
                      </div>
                    </div>

                    {/* Interactive Animated Delivery Track */}
                    <div>
                      <div className="relative h-1.5 bg-white/10 rounded-full overflow-hidden mb-3">
                        <motion.div
                          initial={false}
                          animate={{
                            scaleX:
                              (deliveryStageIndex + 1) / DELIVERY_STAGES.length,
                          }}
                          transition={{
                            type: 'spring',
                            stiffness: 260,
                            damping: 26,
                          }}
                          style={{ transformOrigin: 'left center' }}
                          className="w-full h-full bg-[#9EFF4D]"
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        {DELIVERY_STAGES.map((stage, idx) => {
                          const isCurrent = idx === deliveryStageIndex;
                          return (
                            <button
                              key={stage.label}
                              type="button"
                              onClick={() => setDeliveryStageIndex(idx)}
                              className={`rounded-xl border p-2.5 text-left cursor-pointer transition-colors ${
                                isCurrent
                                  ? 'bg-[#9EFF4D] border-[#9EFF4D] text-[#0D1917]'
                                  : 'bg-white/5 border-white/10 text-neutral-300'
                              }`}
                            >
                              <span className="block text-[11px] font-semibold">
                                {stage.label}
                              </span>
                              <span
                                className={`block text-[10px] mt-0.5 leading-snug ${
                                  isCurrent
                                    ? 'text-[#0D1917]/80'
                                    : 'text-neutral-400'
                                }`}
                              >
                                {stage.detail}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Stage Footer CTA */}
            <motion.div
              {...elementInProps(0.3, 10)}
              className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3"
            >
              <span className="text-xs text-neutral-400">
                Lunch 10.00–13.00 · Dinner 16.00–19.00 WIB
              </span>
              <motion.button
                type="button"
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onNavigateToSection(currentStepData.targetSection)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#9EFF4D] hover:bg-[#AEFF6B] text-[#0D1917] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{currentStepData.actionLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </motion.button>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
