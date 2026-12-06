import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Check,
  Clock,
  HelpCircle,
  MessageCircle,
  Plus,
  Search,
  X,
} from 'lucide-react';
import {
  CATERING_FAQS,
  FAQ_CATEGORIES,
  FaqCategory,
  WHATSAPP_ORDER_CONFIG,
  buildWhatsAppOrderUrl,
} from '../data/cateringData';
import {
  EDITORIAL_EASE,
  SECTION_VIEWPORT,
  createStaggerChildVariants,
  createStaggerContainerVariants,
  elementInProps,
} from '../lib/sectionMotion';

const FAQ_TAB_CONTAINER = createStaggerContainerVariants(0.18, 0.035);
const FAQ_TAB_ITEM = createStaggerChildVariants(10, 0, 0.36);

interface FaqSectionProps {
  onNavigateToSection: (sectionId: string) => void;
}

export default function FaqSection({ onNavigateToSection }: FaqSectionProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<FaqCategory>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeId, setActiveId] = useState<string | null>(
    CATERING_FAQS[0]?.id ?? null
  );

  const filteredFaqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CATERING_FAQS.filter((item) => {
      const matchesCat =
        selectedCategory === 'Semua' || item.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      const inHighlights = item.highlights?.some((h) =>
        h.toLowerCase().includes(q)
      );
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        Boolean(inHighlights)
      );
    });
  }, [selectedCategory, searchQuery]);

  const toggleFaq = (id: string) => {
    setActiveId((prev) => (prev === id ? null : id));
  };

  const quickWaUrl = buildWhatsAppOrderUrl(
    'Halo Admin Daily Catering Jogja, saya ingin bertanya seputar paket & jadwal catering.'
  );

  return (
    <section
      id="faq"
      className="max-w-5xl mx-auto px-6 sm:px-8 py-14 sm:py-20 border-b border-neutral-200 scroll-mt-20"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-10 items-start">
        {/* Left Column: Search, Category Filters & Quick Help Card */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-5 sm:space-y-6">
          <div>
            <motion.div
              {...elementInProps(0.02, 12)}
              className="inline-flex items-center gap-2 text-xs font-medium text-[#035E2A] mb-2"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Pertanyaan yang Sering Diajukan</span>
            </motion.div>
            <motion.h2
              {...elementInProps(0.07, 16)}
              className="text-[22px] sm:text-3xl font-semibold tracking-tight text-[#0D1917] text-balance"
            >
              05. Tanya Jawab (FAQ)
            </motion.h2>
            <motion.p
              {...elementInProps(0.12, 14)}
              className="text-sm sm:text-[15px] text-neutral-500 mt-1.5 sm:mt-2 leading-relaxed"
            >
              Temukan jawaban cepat seputar menu harian, pilihan karbohidrat,
              kemasan Box Reusable vs Disposable, hingga jadwal pengantaran.
            </motion.p>
          </div>

          {/* Interactive Search Bar */}
          <motion.div {...elementInProps(0.16, 14)} className="relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari topik, misal: reusable, carb, jam antar..."
              aria-label="Cari pertanyaan FAQ Daily Catering Jogja"
              className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-neutral-200 bg-[#F7F9F8] focus:bg-white text-base sm:text-sm text-[#0D1917] placeholder:text-neutral-400 focus:outline-none focus:border-[#0D1917] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Hapus pencarian FAQ"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-neutral-400 hover:text-[#0D1917] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </motion.div>

          {/* Animated Category Filter Tabs */}
          <div>
            <motion.span
              {...elementInProps(0.18, 10)}
              className="block text-xs font-medium text-neutral-500 mb-2"
            >
              Filter Topik
            </motion.span>
            <motion.div
              variants={FAQ_TAB_CONTAINER}
              initial="hidden"
              whileInView="visible"
              viewport={SECTION_VIEWPORT}
              className="flex flex-nowrap sm:flex-wrap gap-1.5 overflow-x-auto no-scrollbar -mx-6 px-6 sm:mx-0 sm:px-0 pb-1"
            >
              {FAQ_CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                const count =
                  category === 'Semua'
                    ? CATERING_FAQS.length
                    : CATERING_FAQS.filter((f) => f.category === category)
                        .length;
                return (
                  <motion.button
                    key={category}
                    type="button"
                    variants={FAQ_TAB_ITEM}
                    onClick={() => setSelectedCategory(category)}
                    className={`relative px-3.5 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
                      active
                        ? 'border-[#0D1917] text-[#9EFF4D]'
                        : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 hover:text-[#0D1917]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="faq-category-indicator"
                        transition={{
                          type: 'spring',
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute inset-0 bg-[#0D1917] rounded-[11px]"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1.5">
                      <span>{category}</span>
                      <span
                        className={`font-mono text-[10px] tabular-nums ${
                          active ? 'text-[#9EFF4D]/80' : 'text-neutral-400'
                        }`}
                      >
                        {count}
                      </span>
                    </span>
                  </motion.button>
                );
              })}
            </motion.div>
          </div>

          {/* Direct WhatsApp Assistance Card */}
          <motion.div
            {...elementInProps(0.24, 16)}
            className="rounded-2xl bg-[#0D1917] text-white p-5 space-y-3.5 border border-[#1E312E]"
          >
            <div className="flex items-center justify-between gap-2 text-xs text-neutral-300">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#9EFF4D]">
                <Clock className="w-3.5 h-3.5" />
                <span>Respon Cepat Admin</span>
              </span>
              <span className="font-mono text-[11px] tabular-nums">
                {WHATSAPP_ORDER_CONFIG.displayNumber}
              </span>
            </div>
            <p className="text-xs text-neutral-300 leading-relaxed">
              Masih ada pertanyaan khusus soal alergi, custom jadwal, atau titik
              pengantaran di Yogyakarta? Chat langsung lewat WhatsApp kami.
            </p>
            <motion.a
              href={quickWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#9EFF4D] hover:bg-[#AEFF6B] text-[#0D1917] text-xs font-semibold transition-colors cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Tanya Admin via WhatsApp</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </motion.a>
          </motion.div>
        </div>

        {/* Right Column: Interactive Animated Accordion Cards */}
        <div className="lg:col-span-7 space-y-3">
          <motion.div
            {...elementInProps(0.08, 12)}
            className="flex items-center justify-between gap-3 pb-2 text-xs text-neutral-500"
          >
            <span>
              Menampilkan{' '}
              <strong className="font-semibold text-[#0D1917] tabular-nums">
                {filteredFaqs.length}
              </strong>{' '}
              pertanyaan
            </span>
            {activeId !== null && filteredFaqs.some((f) => f.id === activeId) && (
              <button
                type="button"
                onClick={() => setActiveId(null)}
                className="font-medium text-[#035E2A] hover:underline cursor-pointer"
              >
                Tutup Jawaban
              </button>
            )}
          </motion.div>

          {filteredFaqs.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-2xl border border-dashed border-neutral-300 bg-[#F7F9F8] p-8 text-center space-y-3"
            >
              <p className="text-sm font-medium text-[#0D1917]">
                Tidak ada FAQ yang cocok dengan “{searchQuery}”.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('Semua');
                }}
                className="px-4 py-2 rounded-xl bg-[#0D1917] text-[#9EFF4D] text-xs font-semibold cursor-pointer hover:bg-[#192C28] transition-colors"
              >
                Reset Filter &amp; Pencarian
              </button>
            </motion.div>
          ) : (
            <div className="space-y-3">
              {filteredFaqs.map((faq, idx) => {
                const isOpen = activeId === faq.id;
                return (
                  <motion.div
                    key={faq.id}
                    layout="position"
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={SECTION_VIEWPORT}
                    transition={{
                      duration: 0.42,
                      delay: 0.08 + Math.min(idx * 0.055, 0.28),
                      ease: EDITORIAL_EASE,
                    }}
                    className={`rounded-2xl border transition-colors overflow-hidden ${
                      isOpen
                        ? 'border-[#0D1917] bg-[#0D1917] text-white shadow-lg'
                        : 'border-neutral-200 bg-white text-[#0D1917] hover:border-neutral-300'
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${faq.id}`}
                      onClick={() => toggleFaq(faq.id)}
                      className="w-full text-left p-4 sm:p-5 flex items-start justify-between gap-3 sm:gap-4 cursor-pointer"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 text-[11px]">
                          <span
                            className={`font-mono font-semibold tabular-nums ${
                              isOpen ? 'text-[#9EFF4D]' : 'text-[#035E2A]'
                            }`}
                          >
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span aria-hidden="true" className="opacity-40">
                            ·
                          </span>
                          <span
                            className={
                              isOpen ? 'text-neutral-300' : 'text-neutral-500'
                            }
                          >
                            {faq.category}
                          </span>
                        </div>
                        <h3 className="text-sm sm:text-base font-semibold leading-snug">
                          {faq.question}
                        </h3>
                      </div>

                      <motion.span
                        animate={{ rotate: isOpen ? 45 : 0 }}
                        transition={{
                          type: 'spring',
                          stiffness: 380,
                          damping: 24,
                        }}
                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                          isOpen
                            ? 'bg-[#9EFF4D] text-[#0D1917]'
                            : 'bg-[#F7F9F8] text-[#0D1917] border border-neutral-200'
                        }`}
                      >
                        <Plus className="w-4 h-4" />
                      </motion.span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={`faq-panel-${faq.id}`}
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{
                            duration: 0.26,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 pb-5 pt-1 border-t border-white/10 space-y-3.5">
                            <p className="text-xs sm:text-[13px] text-neutral-300 leading-relaxed pt-2">
                              {faq.answer}
                            </p>

                            {faq.highlights && faq.highlights.length > 0 && (
                              <ul className="space-y-1.5">
                                {faq.highlights.map((point) => (
                                  <li
                                    key={point}
                                    className="flex items-start gap-2 text-xs text-neutral-100"
                                  >
                                    <Check className="w-3.5 h-3.5 text-[#9EFF4D] shrink-0 mt-0.5" />
                                    <span>{point}</span>
                                  </li>
                                ))}
                              </ul>
                            )}

                            {faq.ctaLabel && faq.targetSection && (
                              <div className="pt-1">
                                <motion.button
                                  type="button"
                                  whileHover={{ x: 2 }}
                                  whileTap={{ scale: 0.97 }}
                                  onClick={() =>
                                    onNavigateToSection(faq.targetSection!)
                                  }
                                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-[#9EFF4D] hover:text-[#0D1917] text-[#9EFF4D] text-xs font-semibold transition-colors cursor-pointer"
                                >
                                  <span>{faq.ctaLabel}</span>
                                  <ArrowUpRight className="w-3.5 h-3.5" />
                                </motion.button>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
