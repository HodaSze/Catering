import { useEffect } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  MessageCircle,
  X,
} from 'lucide-react';
import {
  OrderMealSession,
  WHATSAPP_ORDER_CONFIG,
  formatRupiah,
} from '../data/cateringData';

interface WhatsAppOrderModalProps {
  packageName: string;
  packagingLabel: string;
  tierLabel: string;
  mealSession: OrderMealSession;
  portions: number;
  totalOrderPrice: number;
  customerName: string;
  onChangeCustomerName: (val: string) => void;
  customerPhone: string;
  onChangeCustomerPhone: (val: string) => void;
  deliveryAddress: string;
  onChangeDeliveryAddress: (val: string) => void;
  houseLandmark: string;
  onChangeHouseLandmark: (val: string) => void;
  dropOffSpot: string;
  onChangeDropOffSpot: (val: string) => void;
  mapsLink: string;
  onChangeMapsLink: (val: string) => void;
  allergies: string;
  onChangeAllergies: (val: string) => void;
  orderNotes: string;
  onChangeOrderNotes: (val: string) => void;
  whatsappMessage: string;
  whatsappOrderUrl: string;
  copiedWa: boolean;
  onCopyWaMessage: () => void;
  onClose: () => void;
}

export default function WhatsAppOrderModal({
  packageName,
  packagingLabel,
  tierLabel,
  mealSession,
  portions,
  totalOrderPrice,
  customerName,
  onChangeCustomerName,
  customerPhone,
  onChangeCustomerPhone,
  deliveryAddress,
  onChangeDeliveryAddress,
  houseLandmark,
  onChangeHouseLandmark,
  dropOffSpot,
  onChangeDropOffSpot,
  mapsLink,
  onChangeMapsLink,
  allergies,
  onChangeAllergies,
  orderNotes,
  onChangeOrderNotes,
  whatsappMessage,
  whatsappOrderUrl,
  copiedWa,
  onCopyWaMessage,
  onClose,
}: WhatsAppOrderModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Form Pemesanan WhatsApp Daily Catering Jogja"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 sm:p-6"
    >
      <motion.div
        initial={{ opacity: 0, y: 26, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.96 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[88vh] overflow-y-auto rounded-2xl border border-[#0D1917] bg-white text-[#0D1917] shadow-2xl"
      >
        {/* Top Modal Header */}
        <div className="sticky top-0 z-10 bg-[#0D1917] text-white px-4 sm:px-7 py-3.5 sm:py-4 flex items-center justify-between gap-4 border-b border-white/10">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#9EFF4D]">
              <MessageCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{WHATSAPP_ORDER_CONFIG.accountName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{WHATSAPP_ORDER_CONFIG.displayNumber}</span>
            </div>
            <h3 className="text-base sm:text-lg font-semibold truncate mt-0.5">
              Form Pemesanan · {packageName} ({tierLabel} · {packagingLabel})
            </h3>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="hidden sm:inline-block font-mono text-xs font-bold bg-[#9EFF4D] text-[#0D1917] px-2.5 py-1 rounded-lg tabular-nums">
              {formatRupiah(totalOrderPrice)}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup form pemesanan WhatsApp"
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Two-Column Modal Body: Left = Form Inputs, Right = Live WhatsApp Message Preview */}
        <div className="p-4 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
          {/* Left Column: Customer & Delivery Data Fields */}
          <div className="lg:col-span-7 space-y-3.5">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-neutral-100">
              <span className="text-xs font-semibold text-[#0D1917]">
                Lengkapi Data Pengiriman
              </span>
              <span className="text-[11px] text-neutral-500">
                {mealSession} · {portions} porsi
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="modal-wa-name"
                  className="block text-[11px] font-medium text-neutral-600 mb-1"
                >
                  Nama
                </label>
                <input
                  id="modal-wa-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => onChangeCustomerName(e.target.value)}
                  placeholder="Nama penerima"
                  className="w-full px-3 py-2 rounded-lg border border-neutral-200 bg-[#F7F9F8] focus:bg-white text-base sm:text-xs text-[#0D1917] placeholder:text-neutral-400 focus:outline-none focus:border-[#0D1917] transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="modal-wa-phone"
                  className="block text-[11px] font-medium text-neutral-600 mb-1"
                >
                  No Hp / WA
                </label>
                <input
                  id="modal-wa-phone"
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => onChangeCustomerPhone(e.target.value)}
                  placeholder="Contoh: 0812xxxxxxxx"
                  className="w-full px-3 py-2 rounded-lg border border-neutral-200 bg-[#F7F9F8] focus:bg-white text-base sm:text-xs text-[#0D1917] placeholder:text-neutral-400 focus:outline-none focus:border-[#0D1917] transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="modal-wa-address"
                className="block text-[11px] font-medium text-neutral-600 mb-1"
              >
                Alamat Pengiriman
              </label>
              <textarea
                id="modal-wa-address"
                rows={2}
                value={deliveryAddress}
                onChange={(e) => onChangeDeliveryAddress(e.target.value)}
                placeholder="Jalan, nomor rumah/kos, kelurahan, kecamatan"
                className="w-full px-3 py-2 rounded-lg border border-neutral-200 bg-[#F7F9F8] focus:bg-white text-base sm:text-xs text-[#0D1917] placeholder:text-neutral-400 focus:outline-none focus:border-[#0D1917] transition-colors resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="modal-wa-landmark"
                  className="block text-[11px] font-medium text-neutral-600 mb-1"
                >
                  Ciri-ciri Kos / Rumah
                </label>
                <input
                  id="modal-wa-landmark"
                  type="text"
                  value={houseLandmark}
                  onChange={(e) => onChangeHouseLandmark(e.target.value)}
                  placeholder="Misal: Pagar hitam, dekat warung..."
                  className="w-full px-3 py-2 rounded-lg border border-neutral-200 bg-[#F7F9F8] focus:bg-white text-base sm:text-xs text-[#0D1917] placeholder:text-neutral-400 focus:outline-none focus:border-[#0D1917] transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="modal-wa-dropoff"
                  className="block text-[11px] font-medium text-neutral-600 mb-1"
                >
                  Tempat Peletakkan Catering
                </label>
                <input
                  id="modal-wa-dropoff"
                  type="text"
                  value={dropOffSpot}
                  onChange={(e) => onChangeDropOffSpot(e.target.value)}
                  placeholder="Misal: Meja teras, pos satpam..."
                  className="w-full px-3 py-2 rounded-lg border border-neutral-200 bg-[#F7F9F8] focus:bg-white text-base sm:text-xs text-[#0D1917] placeholder:text-neutral-400 focus:outline-none focus:border-[#0D1917] transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="modal-wa-maps"
                  className="block text-[11px] font-medium text-neutral-600 mb-1"
                >
                  Link Maps
                </label>
                <input
                  id="modal-wa-maps"
                  type="url"
                  value={mapsLink}
                  onChange={(e) => onChangeMapsLink(e.target.value)}
                  placeholder="https://maps.app.goo.gl/..."
                  className="w-full px-3 py-2 rounded-lg border border-neutral-200 bg-[#F7F9F8] focus:bg-white text-base sm:text-xs text-[#0D1917] placeholder:text-neutral-400 focus:outline-none focus:border-[#0D1917] transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="modal-wa-allergies"
                  className="block text-[11px] font-medium text-neutral-600 mb-1"
                >
                  Alergi
                </label>
                <input
                  id="modal-wa-allergies"
                  type="text"
                  value={allergies}
                  onChange={(e) => onChangeAllergies(e.target.value)}
                  placeholder="Misal: Tidak ada / alergi udang"
                  className="w-full px-3 py-2 rounded-lg border border-neutral-200 bg-[#F7F9F8] focus:bg-white text-base sm:text-xs text-[#0D1917] placeholder:text-neutral-400 focus:outline-none focus:border-[#0D1917] transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="modal-wa-notes"
                className="block text-[11px] font-medium text-neutral-600 mb-1"
              >
                Notes
              </label>
              <textarea
                id="modal-wa-notes"
                rows={2}
                value={orderNotes}
                onChange={(e) => onChangeOrderNotes(e.target.value)}
                placeholder="Contoh: Pilih nasi merah, mulai Senin, tanpa sambal..."
                className="w-full px-3 py-2 rounded-lg border border-neutral-200 bg-[#F7F9F8] focus:bg-white text-base sm:text-xs text-[#0D1917] placeholder:text-neutral-400 focus:outline-none focus:border-[#0D1917] transition-colors resize-none"
              />
            </div>
          </div>

          {/* Right Column: Live Message Preview & Action Buttons */}
          <div className="lg:col-span-5 rounded-xl border border-neutral-200 bg-[#F7F9F8] p-4 flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#0D1917]">
                  Preview Pesan Otomatis WA
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-neutral-500">
                  <Clock className="w-3 h-3 text-[#035E2A]" />
                  Siap Kirim
                </span>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-[11px] sm:text-xs text-neutral-700 leading-relaxed bg-white border border-neutral-200/80 rounded-lg p-3.5 max-h-[290px] overflow-y-auto">
                {whatsappMessage}
              </pre>
            </div>

            <div className="space-y-2">
              <motion.a
                href={whatsappOrderUrl}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#0D1917] hover:bg-[#162825] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 text-[#9EFF4D]" />
                <span>Kirim ke WhatsApp Sekarang</span>
                <ArrowUpRight className="w-4 h-4 text-[#9EFF4D]" />
              </motion.a>

              <button
                type="button"
                onClick={onCopyWaMessage}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-neutral-200 bg-white hover:border-neutral-300 text-xs font-semibold text-[#0D1917] transition-colors cursor-pointer"
              >
                {copiedWa ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#035E2A]" />
                    <span className="text-[#035E2A]">Format Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Salin Format Pesan</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
