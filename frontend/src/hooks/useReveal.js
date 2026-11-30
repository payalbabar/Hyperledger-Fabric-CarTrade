import { useEffect, useRef, useState } from 'react';

/**
 * useReveal Hook
 * Lightweight IntersectionObserver hook for triggering performant entry animations.
 * Automatically checks prefers-reduced-motion to display content immediately.
 */
export function useReveal(options = {}) {
  const { threshold = 0.18, rootMargin = '0px 0px -40px 0px', once = true } = options;
  const ref = useRef(null);
  const [isRevealed, setIsRevealed] = useState(false);

  useEffect(() => {
    // Immediate reveal if user prefers reduced motion
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setIsRevealed(true);
      return;
    }

    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsRevealed(true);
          if (once) observer.unobserve(element);
        } else if (!once) {
          setIsRevealed(false);
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold, rootMargin, once]);

  return [ref, isRevealed];
}

export default useReveal;

