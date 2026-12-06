export const EDITORIAL_EASE = [0.16, 1, 0.3, 1] as const;

export const SECTION_VIEWPORT = {
  once: true,
  amount: 'some' as const,
};

export function elementInProps(delay = 0, y = 16, duration = 0.48) {
  return {
    initial: { opacity: 0, y },
    whileInView: { opacity: 1, y: 0 },
    viewport: SECTION_VIEWPORT,
    transition: {
      duration,
      delay,
      ease: EDITORIAL_EASE,
    },
  } as const;
}

export function staggeredItemProps(
  index: number,
  baseDelay = 0.08,
  step = 0.045,
  y = 14
) {
  return {
    initial: { opacity: 0, y },
    whileInView: { opacity: 1, y: 0 },
    viewport: SECTION_VIEWPORT,
    transition: {
      duration: 0.42,
      delay: baseDelay + Math.min(index, 8) * step,
      ease: EDITORIAL_EASE,
    },
  } as const;
}

export function createStaggerContainerVariants(
  delayChildren = 0.1,
  staggerChildren = 0.04
) {
  return {
    hidden: {},
    visible: {
      transition: {
        delayChildren,
        staggerChildren,
      },
    },
  };
}

export function createStaggerChildVariants(
  y = 12,
  x = 0,
  duration = 0.4
) {
  return {
    hidden: { opacity: 0, y, x },
    visible: {
      opacity: 1,
      y: 0,
      x: 0,
      transition: {
        duration,
        ease: EDITORIAL_EASE,
      },
    },
  };
}
