import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ChevronDown,
  GraduationCap,
  MapPin,
} from 'lucide-react';
import {
  COVERED_AREAS,
  HERO_HIGHLIGHT_DETAILS,
  HERO_HIGHLIGHT_ITEMS,
} from '../data/cateringData';

interface HeroSectionProps {
  onPrimaryCtaClick: () => void;
  onConsultLocationClick: () => void;
}

const HERO_ROTATING_WORDS = ['Enak.', 'Praktis.', 'Sehat.'] as const;

export default function HeroSection({
  onPrimaryCtaClick,
  onConsultLocationClick,
}: HeroSectionProps) {
  const [rotatingWordIndex, setRotatingWordIndex] = useState(0);
  const [activeHighlight, setActiveHighlight] = useState<string | null>(null);
  const [selectedCoveredArea, setSelectedCoveredArea] = useState<string | null>(
    null
  );

  useEffect(() => {
    const interval = window.setInterval(() => {
      setRotatingWordIndex((prev) => (prev + 1) % HERO_ROTATING_WORDS.length);
    }, 3400);
    return () => window.clearInterval(interval);
  }, []);

  const currentRotatingWord = HERO_ROTATING_WORDS[rotatingWordIndex];

  return (
    <section
      id="hero"
      className="relative min-h-[82vh] sm:min-h-[90vh] w-full bg-white bg-editorial-grid pt-24 pb-12 sm:pt-28 sm:pb-14 lg:pt-32 lg:pb-14 flex flex-col items-center justify-center overflow-hidden border-b border-neutral-200/80 scroll-mt-20"
    >
      {/* Center Hero Stage */}
      <div className="relative z-10 w-full max-w-3xl mx-auto px-6 sm:px-8 text-center flex flex-col items-center">
        {/* Two-Line Tightly-Tracked Hero Headline with Eye-Level Mobile Proportions */}
        <h1 className="text-[clamp(2rem,5vw,4.25rem)] font-semibold tracking-[-0.03em] leading-[1.08] text-[#0D1917] text-balance">
          <span className="block">
            <span className="inline-block overflow-hidden align-bottom pb-2 -mb-1 mr-[0.22em]">
              <motion.span
                initial={{ y: '108%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{
                  duration: 0.58,
                  delay: 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                whileHover={{
                  y: -3,
                  color: '#035E2A',
                  transition: { duration: 0.16, ease: [0.16, 1, 0.3, 1] },
                }}
                className="inline-block cursor-default"
              >
                Makan
              </motion.span>
            </span>
            <span className="inline-block overflow-hidden align-bottom pb-2 -mb-1 pr-1.5">
              <AnimatePresence mode="wait">
                <motion.span
                  key={currentRotatingWord}
                  initial={{ y: '75%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  exit={{ y: '-75%', opacity: 0 }}
                  transition={{
                    duration: 0.72,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="inline-block font-serif italic font-semibold tracking-[-0.01em] text-[#035E2A] pr-[0.06em] cursor-default"
                >
                  {currentRotatingWord}
                </motion.span>
              </AnimatePresence>
            </span>
          </span>
          <span className="block">
            {['Tanpa', 'Ribet', 'Masak.'].map((word, idx) => (
              <span
                key={word}
                className="inline-block overflow-hidden align-bottom pb-1 mr-[0.22em] last:mr-0"
              >
                <motion.span
                  initial={{ y: '108%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{
                    duration: 0.58,
                    delay: 0.22 + idx * 0.08,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  whileHover={{
                    y: -3,
                    color: '#035E2A',
                    transition: { duration: 0.16, ease: [0.16, 1, 0.3, 1] },
                  }}
                  className="inline-block cursor-default"
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </span>
        </h1>

        {/* Signature Electric Lime Highlight Strip */}
        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ duration: 0.55, delay: 0.38, ease: [0.16, 1, 0.3, 1] }}
          style={{ transformOrigin: 'left center' }}
          className="mt-4 sm:mt-5 max-w-full"
        >
          <div className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 bg-[#9EFF4D] text-[#0D1917] px-3 py-1.5 text-xs sm:text-[15px] font-medium tracking-[-0.01em] rounded-sm">
            {HERO_HIGHLIGHT_ITEMS.map((item, idx) => (
              <motion.span
                key={item}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.35,
                  delay: 0.48 + idx * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="inline-flex items-center gap-2"
              >
                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() =>
                    setActiveHighlight((prev) => (prev === item ? null : item))
                  }
                  onMouseEnter={() => setActiveHighlight(item)}
                  onMouseLeave={() => setActiveHighlight(null)}
                  className={`cursor-pointer transition-opacity duration-150 focus-visible:outline-2 focus-visible:outline-[#0D1917] rounded-xs ${
                    idx === 0 ? "font-['Plus_Jakarta_Sans'] " : ''
                  }${
                    activeHighlight && activeHighlight !== item
                      ? 'opacity-65'
                      : 'opacity-100 underline decoration-[#0D1917]/30 underline-offset-4 hover:decoration-[#0D1917]'
                  }`}
                >
                  {item}
                </motion.button>
                {idx < HERO_HIGHLIGHT_ITEMS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="inline-block w-1.5 h-1.5 bg-[#0D1917] shrink-0"
                  />
                )}
              </motion.span>
            ))}
          </div>

          {/* Micro-Detail Reveal on Hover/Click */}
          <div className="min-h-[20px] mt-1.5">
            <AnimatePresence mode="wait">
              {activeHighlight && (
                <motion.p
                  key={activeHighlight}
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                  className="text-xs font-medium text-[#0D1917]/80"
                >
                  {HERO_HIGHLIGHT_DETAILS[activeHighlight]}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Supporting Prose */}
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.26, ease: [0.16, 1, 0.3, 1] }}
          className="mt-2.5 sm:mt-3 max-w-md sm:max-w-xl text-sm sm:text-[17px] leading-relaxed text-neutral-500"
        >
          Catering harian rasa rumahan based on Yogyakarta dengan aneka pilihan
          paket yang dapat disesuaikan untuk kebutuhan.
        </motion.p>

        {/* Dominant Primary CTA Button */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.34, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 sm:mt-8"
        >
          <motion.button
            type="button"
            onClick={onPrimaryCtaClick}
            whileHover={{ y: -2, scale: 1.015 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="group inline-flex items-center gap-2.5 px-5 py-3 sm:px-6 sm:py-3.5 rounded-[12px] bg-[#0D1917] hover:bg-[#162825] text-white text-[13px] sm:text-sm font-medium shadow-[0_10px_24px_-6px_rgba(13,25,23,0.35)] border border-[#243935] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D1917]"
          >
            <span>Pesan Paket Harian</span>
            <ArrowRight className="w-4 h-4 text-[#9EFF4D] group-hover:translate-x-1 transition-transform duration-150" />
          </motion.button>
        </motion.div>
      </div>

      {/* Area Tercover Marquee Section */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.42, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-5xl mx-auto px-6 sm:px-8 mt-10 sm:mt-14 lg:mt-16 text-center"
      >
        <p className="text-xs sm:text-[13px] font-medium text-neutral-500 mb-3">
          Area Tercover
        </p>

        <div className="group relative w-full overflow-hidden rounded-2xl bg-neutral-100/80 py-2.5 sm:py-3.5">
          {/* Smooth Left & Right Edge Fade Masks */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-28 bg-gradient-to-r from-white via-white/85 to-transparent z-10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-28 bg-gradient-to-l from-white via-white/85 to-transparent z-10"
          />

          <div className="animate-area-marquee">
            {[0, 1].map((copyIndex) => (
              <div
                key={copyIndex}
                aria-hidden={copyIndex === 1 ? true : undefined}
                className="flex items-center gap-2.5 sm:gap-3 pr-2.5 sm:pr-3 shrink-0"
              >
                {COVERED_AREAS.map((area) => {
                  const isSelected = selectedCoveredArea === area.name;
                  return (
                    <button
                      key={`${copyIndex}-${area.name}`}
                      type="button"
                      tabIndex={copyIndex === 1 ? -1 : 0}
                      onClick={() =>
                        setSelectedCoveredArea((prev) =>
                          prev === area.name ? null : area.name
                        )
                      }
                      className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl border text-xs sm:text-[13px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#0D1917] ${
                        isSelected
                          ? 'bg-[#9EFF4D] border-[#0D1917] text-[#0D1917] shadow-xs'
                          : 'bg-white border-neutral-200/80 text-[#0D1917] shadow-[0_2px_10px_-3px_rgba(13,25,23,0.07)] hover:border-neutral-300 hover:bg-neutral-50'
                      }`}
                    >
                      {area.kind === 'campus' ? (
                        <GraduationCap
                          className="w-3.5 h-3.5 text-[#035E2A] shrink-0"
                          aria-hidden="true"
                        />
                      ) : (
                        <MapPin
                          className="w-3.5 h-3.5 text-[#035E2A] shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <span>{area.name}</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Delivery Location Note & Selected Area Feedback */}
        <div className="mt-3 flex flex-col items-center gap-1.5 text-center px-2">
          <AnimatePresence mode="wait">
            {selectedCoveredArea && (
              <motion.p
                key={selectedCoveredArea}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="text-xs text-neutral-600"
              >
                <strong className="font-semibold text-[#0D1917]">
                  {selectedCoveredArea}
                </strong>{' '}
                tercover pengantaran gratis ongkir.
              </motion.p>
            )}
          </AnimatePresence>

          <p className="text-xs text-neutral-500 leading-relaxed">
            Lokasi Kamu di luar daftar atau berbeda?{' '}
            <button
              type="button"
              onClick={onConsultLocationClick}
              className="font-medium text-[#0D1917] underline underline-offset-4 hover:text-neutral-600 cursor-pointer"
            >
              Konsultasi lokasi pengantaran
            </button>{' '}
            terlebih dahulu dengan tim kami.
          </p>
        </div>

        {/* Smooth Scroll Cue to Next Section */}
        <motion.button
          type="button"
          onClick={() =>
            document
              .getElementById('menu')
              ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.4 }}
          className="mt-5 sm:mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-neutral-400 hover:text-[#0D1917] transition-colors cursor-pointer"
        >
          <span>Lihat menu minggu ini</span>
          <motion.span
            animate={{ y: [0, 3, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            aria-hidden="true"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </motion.span>
        </motion.button>
      </motion.div>
    </section>
  );
}
