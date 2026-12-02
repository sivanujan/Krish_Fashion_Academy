"use client";

import { useEffect, useRef, useState } from "react";

export interface ScrollProgressState {
  progress: number; // 0..3.5
  isStoryInView: boolean;
  canvasOpacity: number; // 1 inside story, fades to 0 after 4th section
}

/**
 * Tracks scroll progress across the 4-section Atelier Story (Hero + 3 Story sections):
 * progress = clamp((scrollY - heroTop) / viewportHeight, 0, 3.5)
 */
export function useScrollProgress(
  containerRef: React.RefObject<HTMLElement | null>,
  enabled: boolean = true
): ScrollProgressState {
  const [state, setState] = useState<ScrollProgressState>({
    progress: 0,
    isStoryInView: true,
    canvasOpacity: 1,
  });

  const progressRef = useRef(0);

  useEffect(() => {
    if (!enabled) return;
    const el = containerRef.current;
    if (!el) return;

    let inView = true;

    const update = () => {
      const rect = el.getBoundingClientRect();
      const heroTop = rect.top + window.scrollY;
      const vh = Math.max(1, window.innerHeight);
      const raw = (window.scrollY - heroTop) / vh;
      const clamped = Math.max(0, Math.min(3.5, raw));
      progressRef.current = clamped;

      // Fade out smoothly at the end of Story 04 (progress 3.15 -> 3.48)
      let opacity = 1;
      if (clamped > 3.15) {
        opacity = Math.max(0, 1 - (clamped - 3.15) / 0.33);
      }
      if (!inView && rect.bottom <= 0) {
        opacity = 0;
      }

      setState((prev) => {
        if (
          Math.abs(prev.progress - clamped) < 0.002 &&
          prev.isStoryInView === inView &&
          Math.abs(prev.canvasOpacity - opacity) < 0.01
        ) {
          return prev;
        }
        return {
          progress: clamped,
          isStoryInView: inView,
          canvasOpacity: opacity,
        };
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          inView = entry.isIntersecting;
          update();
        }
      },
      { rootMargin: "120px 0px 120px 0px", threshold: 0 }
    );

    observer.observe(el);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    update();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [containerRef, enabled]);

  return state;
}
