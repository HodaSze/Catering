import {
  ChangeEvent,
  DragEvent,
  FormEvent,
  useEffect,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Minus,
  Package,
  PencilLine,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  CateringPackageId,
  CateringPackageInfo,
  PACKAGING_OPTIONS,
  PRICELIST_TIERS,
  PackagingType,
  PricelistTierId,
  TierPriceMap,
  formatRupiah,
} from '../data/cateringData';
import PackageRealpictSlot from './PackageRealpictSlot';
import {
  MAX_REALPICT_IMAGE_LENGTH,
  compressImageFileToDataUrl,
  extractGoogleDriveFileId,
  normalizeRealpictUrl,
} from '../lib/imageUtils';

interface PackagePricelistPanelProps {
  activePackage: CateringPackageInfo;
  selectedPackaging: PackagingType;
  onChangePackaging: (packaging: PackagingType) => void;
  selectedTierId: PricelistTierId;
  onChangeTierId: (tierId: PricelistTierId) => void;
  portions: number;
  onChangePortions: (next: number) => void;
  totalOrderPrice: number;
  isAdmin: boolean;
  adminEmail: string | null;
  onSavePackagePricelist: (pkg: CateringPackageInfo) => Promise<void>;
  onResetPackagePricelist: (packageId: CateringPackageId) => Promise<void>;
  onProceedToOrder: () => void;
  onClose?: () => void;
}

type ViewMode = 'compare' | 'reusable' | 'disposable';

export default function PackagePricelistPanel({
  activePackage,
  selectedPackaging,
  onChangePackaging,
  selectedTierId,
  onChangeTierId,
  portions,
  onChangePortions,
  totalOrderPrice,
  isAdmin,
  adminEmail,
  onSavePackagePricelist,
  onResetPackagePricelist,
  onProceedToOrder,
  onClose,
}: PackagePricelistPanelProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('compare');
  const [isEditMode, setIsEditMode] = useState(false);
  const tierRowRef = useRef<HTMLDivElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  // Admin manual pricelist draft state
  const [taglineDraft, setTaglineDraft] = useState(activePackage.tagline);
  const [summaryDraft, setSummaryDraft] = useState(activePackage.summary);
  const [imageDraft, setImageDraft] = useState(activePackage.image ?? '');
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [reusableDraft, setReusableDraft] = useState<TierPriceMap>(
    activePackage.reusable
  );
  const [disposableDraft, setDisposableDraft] = useState<TierPriceMap>(
    activePackage.disposable
  );
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (!isAdmin) {
      setIsEditMode(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    setTaglineDraft(activePackage.tagline);
    setSummaryDraft(activePackage.summary);
    setImageDraft(activePackage.image ?? '');
    setReusableDraft({ ...activePackage.reusable });
    setDisposableDraft({ ...activePackage.disposable });
    setIsDraggingPhoto(false);
    setPhotoError(null);
    setSaveError(null);
  }, [activePackage, isEditMode]);

  const activeTier =
    PRICELIST_TIERS.find((t) => t.id === selectedTierId) ?? PRICELIST_TIERS[0];
  const activePackagingInfo =
    PACKAGING_OPTIONS.find((p) => p.id === selectedPackaging) ??
    PACKAGING_OPTIONS[0];

  const handleSelectCell = (pkgType: PackagingType, tierId: PricelistTierId) => {
    const tierMeta = PRICELIST_TIERS.find((t) => t.id === tierId);
    const safePackaging =
      pkgType === 'reusable' && tierMeta && !tierMeta.supportsReusable
        ? 'disposable'
        : pkgType;
    onChangePackaging(safePackaging);
    onChangeTierId(tierId);
  };

  const handleViewModeChange = (mode: ViewMode) => {
    setViewMode(mode);
    if (mode === 'reusable') {
      if (!activeTier.supportsReusable) {
        onChangeTierId('makan5');
      }
      onChangePackaging('reusable');
    } else if (mode === 'disposable') {
      onChangePackaging('disposable');
    }
  };

  const handleDraftPriceChange = (
    packaging: PackagingType,
    tierId: PricelistTierId,
    rawValue: string
  ) => {
    const digitsOnly = rawValue.replace(/\D/g, '');
    const numeric = digitsOnly ? Math.min(100000000, Number(digitsOnly)) : 0;
    if (packaging === 'reusable') {
      setReusableDraft((prev) => ({ ...prev, [tierId]: numeric }));
    } else {
      setDisposableDraft((prev) => ({ ...prev, [tierId]: numeric }));
    }
  };

  const handleProcessPhotoFile = async (file: File) => {
    setPhotoError(null);
    setIsProcessingPhoto(true);
    try {
      const compressedDataUrl = await compressImageFileToDataUrl(file);
      setImageDraft(compressedDataUrl);
    } catch (err) {
      setPhotoError(
        err instanceof Error
          ? err.message
          : 'Gagal memproses foto. Coba pilih file gambar lain.'
      );
    } finally {
      setIsProcessingPhoto(false);
    }
  };

  const handlePhotoDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isDraggingPhoto) {
      setIsDraggingPhoto(true);
    }
  };

  const handlePhotoDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDraggingPhoto(false);
  };

  const handlePhotoDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDraggingPhoto(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      void handleProcessPhotoFile(file);
    }
  };

  const handlePhotoInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) {
      void handleProcessPhotoFile(file);
    }
  };

  const handleSaveSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!isAdmin) return;

    const cleanTagline = taglineDraft.trim().slice(0, 80);
    const cleanSummary = summaryDraft.trim().slice(0, 300);
    const cleanImage = normalizeRealpictUrl(imageDraft.trim()).slice(
      0,
      MAX_REALPICT_IMAGE_LENGTH
    );

    if (!cleanTagline || !cleanSummary) {
      setSaveError('Tagline dan keterangan paket tidak boleh kosong.');
      return;
    }

    setIsSaving(true);
    setSaveError(null);
    try {
      await onSavePackagePricelist({
        ...activePackage,
        tagline: cleanTagline,
        summary: cleanSummary,
        image: cleanImage || undefined,
        pricePerMeal: disposableDraft.harian1,
        reusable: { ...reusableDraft, harian1: 0, harian2: 0 },
        disposable: disposableDraft,
      });
      setIsEditMode(false);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } catch (err) {
      let friendly = 'Gagal menyimpan pricelist ke database.';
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
      setSaveError(friendly);
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = async () => {
    if (!isAdmin) return;
    setIsSaving(true);
    setSaveError(null);
    try {
      await onResetPackagePricelist(activePackage.id);
      setIsEditMode(false);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } catch (err) {
      setSaveError(
        err instanceof Error
          ? err.message
          : 'Gagal mereset pricelist paket.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className={
        onClose
          ? 'rounded-2xl border border-neutral-200 bg-white overflow-hidden shadow-2xl'
          : 'mt-8 rounded-2xl border border-neutral-200 bg-white overflow-hidden'
      }
    >
      {/* Top Spotlight Header: Package Realpict + Name + Description + Close + Packaging Switch */}
      <div className="p-5 sm:p-7 border-b border-neutral-200 bg-[#F7F9F8] space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 min-w-0">
            <div className="w-full sm:w-36 shrink-0">
              <PackageRealpictSlot pkg={activePackage} isActive={false} />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                <span className="font-medium text-[#035E2A]">
                  Pricelist Lengkap
                </span>
                <span aria-hidden="true">·</span>
                <span>{activePackage.tagline}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-semibold text-[#0D1917] mt-1">
                {activePackage.name}
              </h3>
              <p className="text-sm text-neutral-600 mt-1 max-w-xl leading-relaxed">
                {activePackage.summary}
              </p>
            </div>
          </div>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup jendela pricelist"
              className="w-9 h-9 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-100 text-neutral-500 hover:text-[#0D1917] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="pt-4 border-t border-neutral-200/70 flex flex-wrap items-center justify-between gap-3">
          {/* Packaging View Segmented Control */}
          <div className="inline-flex items-center gap-1 p-1 bg-white border border-neutral-200 rounded-xl">
            {(
              [
                { id: 'compare', label: 'Bandingkan' },
                { id: 'reusable', label: 'Box Reusable' },
                { id: 'disposable', label: 'Disposable' },
              ] as const
            ).map((opt) => {
              const active = viewMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleViewModeChange(opt.id)}
                  className={`relative px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-[#9EFF4D]'
                      : 'text-neutral-600 hover:text-[#0D1917]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="pricelist-view-pill"
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-0 bg-[#0D1917] rounded-lg"
                    />
                  )}
                  <span className="relative z-10">{opt.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            {!isAdmin && (
              <span className="text-xs text-neutral-500">
                Pilih kemasan &amp; durasi makan di bawah
              </span>
            )}
            {isAdmin && (
              <button
                type="button"
                onClick={() => setIsEditMode((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isEditMode
                    ? 'bg-[#0D1917] border-[#0D1917] text-[#9EFF4D]'
                    : 'bg-white border-neutral-200 text-[#0D1917] hover:border-neutral-300'
                }`}
              >
                <PencilLine className="w-3.5 h-3.5" />
                <span>
                  {isEditMode ? 'Tutup Editor' : 'Edit Pricelist Manual'}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Inline Manual Pricelist Editor (Admin Only) */}
      <AnimatePresence>
        {isAdmin && isEditMode && (
          <motion.form
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            onSubmit={handleSaveSubmit}
            className="p-5 sm:p-7 border-b border-neutral-200 bg-[#F7F9F8] space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="text-sm font-semibold text-[#0D1917]">
                    Input Pricelist Manual · {activePackage.name}
                  </h4>
                  {adminEmail && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#035E2A]">
                      <ShieldCheck className="w-3 h-3" />
                      {adminEmail}
                    </span>
                  )}
                </div>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Isi keterangan, path/URL foto realpict, serta harga resmi Box
                  Reusable dan Disposable untuk ke-6 pilihan paket makan.
                </p>
              </div>
              <button
                type="button"
                disabled={isSaving}
                onClick={() => void handleReset()}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 hover:text-[#0D1917] disabled:opacity-50 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Paket Ini</span>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">
                  Tagline Paket
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={taglineDraft}
                  onChange={(e) => setTaglineDraft(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-neutral-200 bg-white text-base sm:text-xs text-[#0D1917] focus:outline-none focus:border-[#0D1917]"
                />
              </div>

              {/* Drag & Drop Photo Realpict + URL / Google Drive */}
              <div className="rounded-xl border border-neutral-200 bg-white p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="block text-xs font-semibold text-[#0D1917]">
                      Foto Realpict Paket (Opsional)
                    </span>
                    <span className="block text-[11px] text-neutral-500">
                      Tarik &amp; lepas file foto langsung ke kotak di bawah,
                      atau tempel link foto / Google Drive.
                    </span>
                  </div>
                  {imageDraft && (
                    <button
                      type="button"
                      onClick={() => {
                        setImageDraft('');
                        setPhotoError(null);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-red-600 hover:underline cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Hapus Foto</span>
                    </button>
                  )}
                </div>

                <div
                  onDragOver={handlePhotoDragOver}
                  onDragEnter={handlePhotoDragOver}
                  onDragLeave={handlePhotoDragLeave}
                  onDrop={handlePhotoDrop}
                  onClick={() => photoInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      photoInputRef.current?.click();
                    }
                  }}
                  className={`rounded-xl border-2 border-dashed p-3.5 transition-colors cursor-pointer flex flex-col sm:flex-row items-center gap-3.5 ${
                    isDraggingPhoto
                      ? 'border-[#0D1917] bg-[#F4F7F3]'
                      : 'border-neutral-200 bg-[#F7F9F8] hover:border-neutral-300'
                  }`}
                >
                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/*"
                    onChange={handlePhotoInputChange}
                    className="hidden"
                  />

                  <div className="w-28 shrink-0">
                    <PackageRealpictSlot
                      pkg={{
                        ...activePackage,
                        image: imageDraft.trim() || undefined,
                      }}
                      isActive={false}
                      enableZoom={false}
                    />
                  </div>

                  <div className="flex-1 text-center sm:text-left">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D1917]">
                      <UploadCloud className="w-4 h-4 text-[#035E2A]" />
                      <span>
                        {isProcessingPhoto
                          ? 'Mengompresi foto...'
                          : isDraggingPhoto
                            ? 'Lepas foto di sini'
                            : 'Drag & drop foto ke sini, atau klik untuk pilih file'}
                      </span>
                    </div>
                    <p className="text-[11px] text-neutral-500 mt-0.5">
                      Rekomendasi rasio 4:3 (misal 1200 × 900 px, JPG/PNG/WebP)
                      — foto tampil utuh tanpa zoom/terpotong.
                    </p>
                  </div>
                </div>

                {photoError && (
                  <p role="alert" className="text-xs font-medium text-red-600">
                    {photoError}
                  </p>
                )}

                <div>
                  <label className="block text-[11px] font-medium text-neutral-600 mb-1">
                    Atau gunakan Path / URL Foto / Link Google Drive
                  </label>
                  {imageDraft.startsWith('data:image/') ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#035E2A]/20 bg-[#F4F7F3] px-3 py-2 text-xs text-[#035E2A]">
                      <span className="font-medium">
                        Foto hasil upload siap disimpan (otomatis terkompresi).
                      </span>
                      <button
                        type="button"
                        onClick={() => setImageDraft('')}
                        className="text-[11px] font-semibold underline cursor-pointer"
                      >
                        Ganti dengan URL
                      </button>
                    </div>
                  ) : (
                    <>
                      <input
                        type="text"
                        maxLength={500}
                        value={imageDraft}
                        onChange={(e) => {
                          setImageDraft(e.target.value);
                          setPhotoError(null);
                        }}
                        placeholder="https://drive.google.com/file/d/.../view atau https://..."
                        className="w-full px-3 py-2 rounded-lg border border-neutral-200 bg-white text-base sm:text-xs text-[#0D1917] placeholder:text-neutral-400 focus:outline-none focus:border-[#0D1917]"
                      />
                      {extractGoogleDriveFileId(imageDraft) && (
                        <p className="text-[11px] text-[#035E2A] mt-1">
                          Link Google Drive terdeteksi (otomatis dikonversi agar
                          bisa tampil). Pastikan akses file Drive diset ke
                          &ldquo;Siapa saja yang memiliki link&rdquo;.
                        </p>
                      )}
                    </>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">
                  Keterangan Paket
                </label>
                <textarea
                  rows={2}
                  maxLength={300}
                  value={summaryDraft}
                  onChange={(e) => setSummaryDraft(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-neutral-200 bg-white text-base sm:text-xs text-[#0D1917] focus:outline-none focus:border-[#0D1917] resize-none"
                />
              </div>
            </div>

            {/* 6 Tiers × 2 Kemasan Price Inputs */}
            <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-neutral-200 text-neutral-500">
                  <tr>
                    <th className="py-2.5 px-4 font-medium">Pilihan Durasi</th>
                    <th className="py-2.5 px-4 font-medium">
                      Box Reusable (Rp)
                    </th>
                    <th className="py-2.5 px-4 font-medium">Disposable (Rp)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {PRICELIST_TIERS.map((tier) => (
                    <tr key={tier.id}>
                      <td className="py-2.5 px-4 font-medium text-[#0D1917] whitespace-nowrap">
                        {tier.label}{' '}
                        <span className="text-neutral-400 font-normal">
                          ({tier.sublabel})
                        </span>
                      </td>
                      <td className="py-2 px-4">
                        {tier.supportsReusable ? (
                          <input
                            type="text"
                            inputMode="numeric"
                            value={reusableDraft[tier.id]}
                            onChange={(e) =>
                              handleDraftPriceChange(
                                'reusable',
                                tier.id,
                                e.target.value
                              )
                            }
                            className="w-36 px-3 py-1.5 rounded-lg border border-neutral-200 font-mono text-base sm:text-xs text-[#0D1917] tabular-nums focus:outline-none focus:border-[#0D1917]"
                          />
                        ) : (
                          <span className="inline-block text-[11px] text-neutral-400">
                            Tidak tersedia (Disposable saja)
                          </span>
                        )}
                      </td>
                      <td className="py-2 px-4">
                        <input
                          type="text"
                          inputMode="numeric"
                          value={disposableDraft[tier.id]}
                          onChange={(e) =>
                            handleDraftPriceChange(
                              'disposable',
                              tier.id,
                              e.target.value
                            )
                          }
                          className="w-36 px-3 py-1.5 rounded-lg border border-neutral-200 font-mono text-base sm:text-xs text-[#0D1917] tabular-nums focus:outline-none focus:border-[#0D1917]"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {saveError && (
              <p role="alert" className="text-xs font-medium text-red-600">
                {saveError}
              </p>
            )}

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={isSaving}
                onClick={() => setIsEditMode(false)}
                className="px-4 py-2 rounded-lg text-xs font-medium text-neutral-600 hover:text-[#0D1917] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isSaving || isProcessingPhoto}
                className="px-4 py-2 rounded-lg bg-[#0D1917] text-[#9EFF4D] text-xs font-semibold hover:bg-[#192C28] disabled:opacity-60 cursor-pointer"
              >
                {isSaving
                  ? 'Menyimpan...'
                  : `Simpan Pricelist ${activePackage.name}`}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Main Pricelist Matrix / Cards */}
      <div className="p-5 sm:p-7 space-y-6">
        {/* Packaging Explanation Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {PACKAGING_OPTIONS.map((pack) => {
            const isPackSelected = selectedPackaging === pack.id;
            return (
              <button
                key={pack.id}
                type="button"
                onClick={() => {
                  if (pack.id === 'reusable' && !activeTier.supportsReusable) {
                    onChangeTierId('makan5');
                  }
                  onChangePackaging(pack.id);
                }}
                className={`text-left rounded-xl border px-4 py-3 transition-colors cursor-pointer flex items-start gap-3 ${
                  isPackSelected
                    ? 'border-[#0D1917] bg-[#F7F9F8]'
                    : 'border-neutral-200 bg-white hover:border-neutral-300'
                }`}
              >
                <Package
                  className={`w-4 h-4 mt-0.5 shrink-0 ${
                    isPackSelected ? 'text-[#035E2A]' : 'text-neutral-400'
                  }`}
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[#0D1917]">
                      {pack.label}
                    </span>
                    {isPackSelected && (
                      <span className="text-[11px] font-medium text-[#035E2A]">
                        · Dipilih
                      </span>
                    )}
                  </div>
                  <p className="text-neutral-500 mt-0.5 leading-relaxed">
                    {pack.note}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {savedNotice && (
          <p className="text-xs font-medium text-[#035E2A]">
            Pricelist {activePackage.name} berhasil disimpan.
          </p>
        )}

        {/* Interactive Pricelist Grid */}
        <AnimatePresence mode="wait">
          {viewMode === 'compare' ? (
            <motion.div
              key={`compare-${activePackage.id}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-x-auto"
            >
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-neutral-200 text-xs text-neutral-500">
                    <th className="py-3 pr-4 font-medium">
                      Pilihan Paket Durasi
                    </th>
                    <th className="py-3 px-3 font-medium">Box Reusable</th>
                    <th className="py-3 px-3 font-medium">Disposable</th>
                    <th className="py-3 pl-3 font-medium text-right hidden sm:table-cell">
                      Selisih Kemasan
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {PRICELIST_TIERS.map((tier) => {
                    const reusablePrice = activePackage.reusable[tier.id];
                    const disposablePrice = activePackage.disposable[tier.id];
                    const reusableSelected =
                      selectedPackaging === 'reusable' &&
                      selectedTierId === tier.id;
                    const disposableSelected =
                      selectedPackaging === 'disposable' &&
                      selectedTierId === tier.id;
                    const diff = disposablePrice - reusablePrice;

                    return (
                      <tr key={tier.id} className="group">
                        <td className="py-3.5 pr-4 align-middle">
                          <span className="block text-sm font-semibold text-[#0D1917]">
                            {tier.label}
                          </span>
                          <span className="block text-xs text-neutral-500">
                            {tier.sublabel}
                          </span>
                        </td>

                        <td className="py-2.5 px-2 align-middle">
                          {tier.supportsReusable ? (
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.97 }}
                              onClick={() =>
                                handleSelectCell('reusable', tier.id)
                              }
                              className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition-colors cursor-pointer ${
                                reusableSelected
                                  ? 'bg-[#0D1917] border-[#0D1917] text-white'
                                  : 'bg-white border-neutral-200 text-[#0D1917] hover:border-neutral-300 hover:bg-[#F7F9F8]'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono text-sm font-bold tabular-nums">
                                  {formatRupiah(reusablePrice)}
                                </span>
                                {reusableSelected && (
                                  <Check className="w-3.5 h-3.5 text-[#9EFF4D] shrink-0" />
                                )}
                              </div>
                              <span
                                className={`block text-[11px] font-mono tabular-nums mt-0.5 ${
                                  reusableSelected
                                    ? 'text-neutral-300'
                                    : 'text-neutral-500'
                                }`}
                              >
                                {formatRupiah(
                                  Math.round(reusablePrice / tier.mealCount)
                                )}{' '}
                                / sesi
                              </span>
                            </motion.button>
                          ) : (
                            <div className="w-full px-3.5 py-2.5 rounded-xl border border-dashed border-neutral-200 bg-neutral-50/70 text-neutral-400">
                              <span className="block text-xs font-medium">
                                Tidak tersedia
                              </span>
                              <span className="block text-[11px] mt-0.5">
                                Khusus kemasan Disposable
                              </span>
                            </div>
                          )}
                        </td>

                        <td className="py-2.5 px-2 align-middle">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.97 }}
                            onClick={() =>
                              handleSelectCell('disposable', tier.id)
                            }
                            className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition-colors cursor-pointer ${
                              disposableSelected
                                ? 'bg-[#0D1917] border-[#0D1917] text-white'
                                : 'bg-white border-neutral-200 text-[#0D1917] hover:border-neutral-300 hover:bg-[#F7F9F8]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-sm font-bold tabular-nums">
                                {formatRupiah(disposablePrice)}
                              </span>
                              {disposableSelected && (
                                <Check className="w-3.5 h-3.5 text-[#9EFF4D] shrink-0" />
                              )}
                            </div>
                            <span
                              className={`block text-[11px] font-mono tabular-nums mt-0.5 ${
                                disposableSelected
                                  ? 'text-neutral-300'
                                  : 'text-neutral-500'
                              }`}
                            >
                              {formatRupiah(
                                Math.round(disposablePrice / tier.mealCount)
                              )}{' '}
                              / sesi
                            </span>
                          </motion.button>
                        </td>

                        <td className="py-3.5 pl-3 text-right align-middle hidden sm:table-cell">
                          {tier.supportsReusable ? (
                            <span className="font-mono text-xs text-neutral-500 tabular-nums">
                              {diff >= 0
                                ? `+${formatRupiah(diff)}`
                                : formatRupiah(diff)}
                            </span>
                          ) : (
                            <span className="text-xs text-neutral-400">
                              Hanya Disposable
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </motion.div>
          ) : (
            <motion.div
              key={`${viewMode}-${activePackage.id}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-neutral-500">
                  Geser ke samping untuk memilih durasi{' '}
                  <span className="font-medium text-[#0D1917]">
                    {viewMode === 'reusable' ? 'Box Reusable' : 'Disposable'}
                  </span>
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    onClick={() =>
                      tierRowRef.current?.scrollBy({
                        left: -240,
                        behavior: 'smooth',
                      })
                    }
                    aria-label="Geser durasi ke kiri"
                    className="w-8 h-8 rounded-lg border border-neutral-200 bg-white hover:border-[#0D1917] text-[#0D1917] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    onClick={() =>
                      tierRowRef.current?.scrollBy({
                        left: 240,
                        behavior: 'smooth',
                      })
                    }
                    aria-label="Geser durasi ke kanan"
                    className="w-8 h-8 rounded-lg border border-neutral-200 bg-white hover:border-[#0D1917] text-[#0D1917] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </motion.button>
                </div>
              </div>

              <div
                ref={tierRowRef}
                className="flex flex-nowrap items-stretch gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory py-1 px-0.5"
              >
                {PRICELIST_TIERS.filter((tier) =>
                  viewMode === 'reusable' ? tier.supportsReusable : true
                ).map((tier, idx) => {
                  const price =
                    viewMode === 'reusable'
                      ? activePackage.reusable[tier.id]
                      : activePackage.disposable[tier.id];
                  const isSelected =
                    selectedPackaging === viewMode &&
                    selectedTierId === tier.id;
                  return (
                    <motion.button
                      key={tier.id}
                      type="button"
                      initial={{ opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.24,
                        delay: idx * 0.03,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      whileHover={{ y: -3 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => handleSelectCell(viewMode, tier.id)}
                      className={`shrink-0 w-[210px] sm:w-[228px] snap-start text-left rounded-xl border p-4 transition-colors cursor-pointer flex flex-col justify-between gap-3 ${
                        isSelected
                          ? 'bg-[#0D1917] border-[#0D1917] text-white shadow-md'
                          : 'bg-white border-neutral-200 text-[#0D1917] hover:border-neutral-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="block text-sm font-semibold">
                            {tier.label}
                          </span>
                          <span
                            className={`block text-xs mt-0.5 ${
                              isSelected ? 'text-neutral-300' : 'text-neutral-500'
                            }`}
                          >
                            {tier.sublabel} ·{' '}
                            {viewMode === 'reusable'
                              ? 'Box Reusable'
                              : 'Disposable'}
                          </span>
                        </div>
                        {isSelected && (
                          <Check className="w-4 h-4 text-[#9EFF4D] shrink-0" />
                        )}
                      </div>

                      <div className="pt-2.5 border-t border-current/10 flex items-baseline justify-between gap-2">
                        <span className="font-mono text-lg font-bold tabular-nums">
                          {formatRupiah(price)}
                        </span>
                        <span
                          className={`font-mono text-[11px] tabular-nums ${
                            isSelected ? 'text-[#9EFF4D]' : 'text-neutral-500'
                          }`}
                        >
                          {formatRupiah(Math.round(price / tier.mealCount))}/sesi
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              {viewMode === 'reusable' && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-neutral-200 bg-[#F7F9F8] px-4 py-3 text-xs text-neutral-600">
                  <span>
                    Paket Harian 1 (1x antar) &amp; Harian 2 (2x antar) hanya
                    tersedia dalam kemasan Disposable.
                  </span>
                  <button
                    type="button"
                    onClick={() => handleViewModeChange('disposable')}
                    className="font-semibold text-[#0D1917] underline underline-offset-4 hover:text-[#035E2A] cursor-pointer"
                  >
                    Lihat Harga Disposable
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom Estimator & CTA Strip */}
        <div className="rounded-xl border border-neutral-200 bg-[#F7F9F8] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex flex-wrap items-center gap-5">
            <div>
              <span className="block text-xs text-neutral-500">
                Paket &amp; Kemasan Terpilih
              </span>
              <p className="text-sm font-semibold text-[#0D1917] mt-0.5">
                {activePackage.name} · {activePackagingInfo.label} ·{' '}
                {activeTier.label} ({activeTier.sublabel})
              </p>
            </div>

            <div>
              <span className="block text-xs text-neutral-500 mb-1">
                Jumlah Porsi / Paket
              </span>
              <div className="inline-flex items-center gap-3 bg-white border border-neutral-200 rounded-xl px-2 py-1">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  onClick={() => onChangePortions(Math.max(1, portions - 1))}
                  aria-label="Kurangi jumlah porsi"
                  className="w-8 h-8 rounded-lg hover:bg-neutral-100 flex items-center justify-center cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </motion.button>
                <span className="font-mono text-sm font-semibold w-8 text-center tabular-nums">
                  {portions}
                </span>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  onClick={() => onChangePortions(Math.min(20, portions + 1))}
                  aria-label="Tambah jumlah porsi"
                  className="w-8 h-8 rounded-lg hover:bg-neutral-100 flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </motion.button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-4">
            <div className="lg:text-right">
              <span className="block text-xs text-neutral-500">
                Estimasi Total ({portions}x)
              </span>
              <AnimatePresence mode="wait">
                <motion.p
                  key={totalOrderPrice}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                  className="text-2xl font-bold text-[#0D1917] tabular-nums"
                >
                  {formatRupiah(totalOrderPrice)}
                </motion.p>
              </AnimatePresence>
            </div>

            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={onProceedToOrder}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0D1917] hover:bg-[#192C28] text-[#9EFF4D] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Lanjut Pesan via WA</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}
