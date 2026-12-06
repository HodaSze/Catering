import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import { ArrowUpRight, Lock, MapPin, ShieldCheck } from 'lucide-react';

interface HeaderProps {
  selectedMenuCount: number;
  activeZoneName: string;
  isAdmin?: boolean;
  onNavigate: (sectionId: string) => void;
  onOpenAdminModal?: () => void;
}

const NAV_ITEMS = [
  { id: 'hero', index: '01', label: 'Beranda' },
  { id: 'menu', index: '02', label: 'Menu Minggu Ini' },
  { id: 'paket', index: '03', label: 'Paket & Harga' },
  { id: 'cara-pesan', index: '04', label: 'Cara Pesan' },
  { id: 'galeri', index: '05', label: 'Galeri Video' },
  { id: 'faq', index: '06', label: 'Tanya Jawab (FAQ)' },
  { id: 'pesan', index: '07', label: 'Pesan via WA' },
];

export default function Header({
  selectedMenuCount,
  activeZoneName,
  isAdmin = false,
  onNavigate,
  onOpenAdminModal,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isLogoHovered, setIsLogoHovered] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [menuOpen]);

  const handleLinkClick = (sectionId: string) => {
    setMenuOpen(false);
    onNavigate(sectionId);
  };

  return (
    <header className="fixed top-3 sm:top-5 inset-x-0 z-50 flex justify-center px-5 sm:px-6 pointer-events-none">
      <div
        ref={containerRef}
        className="w-full max-w-[360px] sm:max-w-[390px] flex flex-col items-center pointer-events-auto"
      >
        <motion.div
          initial={{ y: -24, opacity: 0, scale: 0.96 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className={`relative w-full overflow-hidden rounded-full bg-[#0D1917] p-1 border transition-shadow duration-200 ${
            isScrolled || menuOpen
              ? 'border-[#253B37] shadow-[0_18px_40px_-12px_rgba(13,25,23,0.42)]'
              : 'border-[#1B2D29] shadow-[0_10px_28px_-10px_rgba(13,25,23,0.28)]'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            {/* Brand Emblem Button */}
            <motion.button
              type="button"
              onClick={() => handleLinkClick('hero')}
              onHoverStart={() => setIsLogoHovered(true)}
              onHoverEnd={() => setIsLogoHovered(false)}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              aria-label="Kembali ke atas — Daily Catering Jogja"
              className="w-9 h-9 rounded-full bg-white flex items-center justify-center shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9EFF4D]"
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 100 100"
                fill="none"
                aria-hidden="true"
                className="overflow-visible text-[#035E2A]"
              >
                {/* Rectangular base */}
                <motion.path
                  d="M34.5 62V85H65.5V62"
                  stroke="currentColor"
                  strokeWidth="5.4"
                  strokeLinecap="square"
                  strokeLinejoin="miter"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                />

                {/* Center V-fold lines */}
                <motion.path
                  d="M34.5 62L50 46L65.5 62"
                  stroke="currentColor"
                  strokeWidth="5.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{
                    pathLength: 1,
                    opacity: 1,
                    y: isLogoHovered ? -1 : 0,
                  }}
                  transition={{
                    pathLength: { duration: 0.45, delay: 0.1, ease: [0.16, 1, 0.3, 1] },
                    y: { type: 'spring', stiffness: 360, damping: 18 },
                  }}
                />

                {/* Left puff circle */}
                <motion.circle
                  cx="34.5"
                  cy="46"
                  r="16"
                  stroke="currentColor"
                  strokeWidth="5.4"
                  initial={{ scale: 0.65, opacity: 0 }}
                  animate={
                    isLogoHovered
                      ? { scale: 1.04, opacity: 1, x: -2.5, y: -1.5 }
                      : { scale: 1, opacity: 1, x: 0, y: [0, -1, 0] }
                  }
                  transition={
                    isLogoHovered
                      ? { type: 'spring', stiffness: 360, damping: 16 }
                      : {
                          scale: { type: 'spring', stiffness: 300, damping: 20, delay: 0.12 },
                          opacity: { duration: 0.25, delay: 0.12 },
                          y: { duration: 3.2, repeat: Infinity, ease: 'easeInOut', delay: 0.4 },
                        }
                  }
                  style={{ transformOrigin: '34.5px 46px' }}
                />

                {/* Right puff circle */}
                <motion.circle
                  cx="65.5"
                  cy="46"
                  r="16"
                  stroke="currentColor"
                  strokeWidth="5.4"
                  initial={{ scale: 0.65, opacity: 0 }}
                  animate={
                    isLogoHovered
                      ? { scale: 1.04, opacity: 1, x: 2.5, y: -1.5 }
                      : { scale: 1, opacity: 1, x: 0, y: [0, -1, 0] }
                  }
                  transition={
                    isLogoHovered
                      ? { type: 'spring', stiffness: 360, damping: 16 }
                      : {
                          scale: { type: 'spring', stiffness: 300, damping: 20, delay: 0.18 },
                          opacity: { duration: 0.25, delay: 0.18 },
                          y: { duration: 3.2, repeat: Infinity, ease: 'easeInOut', delay: 0.8 },
                        }
                  }
                  style={{ transformOrigin: '65.5px 46px' }}
                />

                {/* Top puff circle */}
                <motion.circle
                  cx="50"
                  cy="30"
                  r="16"
                  stroke="currentColor"
                  strokeWidth="5.4"
                  initial={{ scale: 0.65, opacity: 0 }}
                  animate={
                    isLogoHovered
                      ? { scale: 1.05, opacity: 1, y: -3.5 }
                      : { scale: 1, opacity: 1, y: [0, -1.6, 0] }
                  }
                  transition={
                    isLogoHovered
                      ? { type: 'spring', stiffness: 360, damping: 16 }
                      : {
                          scale: { type: 'spring', stiffness: 300, damping: 20, delay: 0.24 },
                          opacity: { duration: 0.25, delay: 0.24 },
                          y: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' },
                        }
                  }
                  style={{ transformOrigin: '50px 30px' }}
                />
              </svg>
            </motion.button>

            {/* Centered Brand Wordmark */}
            <button
              type="button"
              onClick={() => handleLinkClick('hero')}
              className="text-xs sm:text-[14px] font-semibold tracking-[-0.015em] text-white whitespace-nowrap shrink-0 cursor-pointer hover:text-[#9EFF4D] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9EFF4D] rounded-full px-1"
            >
              DAILY CATERING JOGJA
            </button>

            {/* Animated Hamburger Menu Button */}
            <motion.button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.94 }}
              aria-expanded={menuOpen}
              aria-controls="floating-nav-drawer"
              aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              className="relative w-9 h-9 rounded-full bg-[#1C2A27] hover:bg-[#263834] text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9EFF4D]"
            >
              <div className="w-3.5 h-3 flex flex-col justify-between items-center">
                <motion.span
                  animate={
                    menuOpen
                      ? { rotate: 45, y: 5.2 }
                      : { rotate: 0, y: 0 }
                  }
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="block w-3.5 h-[1.5px] bg-white rounded-full origin-center"
                />
                <motion.span
                  animate={
                    menuOpen ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }
                  }
                  transition={{ duration: 0.15 }}
                  className="block w-3.5 h-[1.5px] bg-white rounded-full"
                />
                <motion.span
                  animate={
                    menuOpen
                      ? { rotate: -45, y: -5.2 }
                      : { rotate: 0, y: 0 }
                  }
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="block w-3.5 h-[1.5px] bg-white rounded-full origin-center"
                />
              </div>
            </motion.button>
          </div>

          {/* Scroll Progress Hairline */}
          <motion.div
            style={{ scaleX: smoothProgress }}
            className="absolute bottom-0 left-5 right-5 h-[2px] bg-[#9EFF4D] origin-left opacity-85 rounded-full"
          />
        </motion.div>

        {/* Interactive Floating Drawer */}
        <AnimatePresence>
          {menuOpen && (
            <motion.nav
              id="floating-nav-drawer"
              aria-label="Navigasi utama"
              initial={{ opacity: 0, y: -10, scale: 0.97 }}
              animate={{ opacity: 1, y: 8, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="w-full rounded-[18px] bg-[#0D1917] border border-[#243935] shadow-[0_24px_48px_-12px_rgba(13,25,23,0.45)] p-3.5 text-white"
            >
              <ul className="space-y-1">
                {NAV_ITEMS.map((item, idx) => (
                  <motion.li
                    key={item.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.18,
                      delay: idx * 0.035,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => handleLinkClick(item.id)}
                      className="group w-full min-h-[44px] flex items-center justify-between px-3 py-2.5 rounded-xl text-left hover:bg-[#192B28] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#9EFF4D]"
                    >
                      <span className="flex items-center gap-3">
                        <span className="font-mono text-xs text-[#9EFF4D]/80 tabular-nums">
                          {item.index}.
                        </span>
                        <span className="text-sm font-medium text-white group-hover:text-[#9EFF4D] transition-colors whitespace-nowrap">
                          {item.label}
                        </span>
                      </span>
                      <ArrowUpRight className="w-4 h-4 text-neutral-400 group-hover:text-[#9EFF4D] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-150" />
                    </button>
                  </motion.li>
                ))}
              </ul>

              <div className="mt-3 pt-3 border-t border-[#1E312E] flex items-center justify-between gap-3 px-1">
                <div className="flex items-center gap-2 text-xs text-neutral-300 min-w-0">
                  <MapPin className="w-3.5 h-3.5 text-[#9EFF4D] shrink-0" />
                  <span className="truncate">{activeZoneName}</span>
                  {onOpenAdminModal && (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onOpenAdminModal();
                      }}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer shrink-0 ${
                        isAdmin
                          ? 'bg-[#192B28] text-[#9EFF4D]'
                          : 'text-neutral-400 hover:text-white hover:bg-[#192B28]'
                      }`}
                    >
                      {isAdmin ? (
                        <ShieldCheck className="w-3 h-3" />
                      ) : (
                        <Lock className="w-3 h-3" />
                      )}
                      <span>{isAdmin ? 'Admin' : 'Admin'}</span>
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleLinkClick('pesan')}
                  className="px-3.5 py-2 rounded-lg bg-[#9EFF4D] hover:bg-[#AEFF6B] text-[#0D1917] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-white"
                >
                  {selectedMenuCount > 0
                    ? `Pesan via WA (${selectedMenuCount})`
                    : 'Pesan via WA'}
                </button>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
