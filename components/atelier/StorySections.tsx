"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, MessageCircle, Mouse } from "lucide-react";
import { getWhatsAppUrl } from "@/lib/utils";

interface StoryRevealProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Story reveal animation matching KFA editorial typography & cubic-bezier(0.16, 1, 0.3, 1):
 * opacity 0 -> 1, y 42px -> 0, blur 8px -> 0 over 1.2s.
 */
function StoryReveal({ children, className = "" }: StoryRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(true);
      return;
    }

    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: shown ? 1 : 0,
        transform: shown ? "translateY(0px)" : "translateY(42px)",
        filter: shown ? "blur(0px)" : "blur(8px)",
        transition:
          "opacity 1.2s cubic-bezier(0.16, 1, 0.3, 1), transform 1.2s cubic-bezier(0.16, 1, 0.3, 1), filter 1.2s cubic-bezier(0.16, 1, 0.3, 1)",
      }}
    >
      {children}
    </div>
  );
}

interface StorySectionsProps {
  whatsappNumber?: string;
  scrollTargetId?: string;
}

export default function StorySections({
  whatsappNumber = "16475019569",
  scrollTargetId = "upcoming-class",
}: StorySectionsProps) {
  const whatsappUrl = getWhatsAppUrl(
    whatsappNumber,
    "Hi! I'd like to register for the Saree Blouse Master Class."
  );

  const handleScrollToClass = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const target =
      document.getElementById(scrollTargetId) ||
      document.getElementById("courses");
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      {/* STORY 02 — The Basics (Drop / Gravity Mode) */}
      <section className="relative min-h-[100svh] overflow-hidden flex flex-col justify-end md:justify-center items-center px-4 sm:px-6 lg:px-8 pb-16 pt-24 md:py-24 pointer-events-none select-none">
        <StoryReveal className="pointer-events-auto relative max-w-xl w-full text-center">
          {/* Subtle dark radial scrim for readability */}
          <div
            aria-hidden="true"
            className="absolute -inset-8 sm:-inset-12 -z-10 rounded-full blur-2xl"
            style={{
              background:
                "radial-gradient(circle, rgba(20, 23, 26, 0.82) 0%, rgba(20, 23, 26, 0.45) 55%, rgba(20, 23, 26, 0) 80%)",
            }}
          />
          <span className="inline-block text-[11px] uppercase tracking-[0.28em] text-[#E8C77A] font-medium mb-3">
            [ 02 &mdash; The Basics ]
          </span>
          <h2 className="font-serif text-[clamp(2.1rem,4.5vw,3.6rem)] font-light text-[#F4EFE6] leading-[1.12]">
            Start with the basics.
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#F4EFE6]/90 font-light leading-[1.7] max-w-[46ch] mx-auto">
            Thread, needle, buttons, measuring tape &ndash; simple tools. In class you learn how to use each one, step by step.
          </p>
        </StoryReveal>
      </section>

      {/* STORY 03 — Form (Saree Blouse Silhouette Mode) */}
      <section className="relative min-h-[100svh] overflow-hidden flex flex-col justify-end md:justify-between items-center px-4 sm:px-6 lg:px-8 pb-14 pt-24 md:py-20 pointer-events-none select-none">
        <div className="hidden md:block" />
        <StoryReveal className="pointer-events-auto relative max-w-xl w-full text-center md:mt-auto">
          <div
            aria-hidden="true"
            className="absolute -inset-8 sm:-inset-12 -z-10 rounded-full blur-2xl"
            style={{
              background:
                "radial-gradient(circle, rgba(20, 23, 26, 0.85) 0%, rgba(20, 23, 26, 0.50) 58%, rgba(20, 23, 26, 0) 82%)",
            }}
          />
          <span className="inline-block text-[11px] uppercase tracking-[0.28em] text-[#E8C77A] font-medium mb-3">
            [ 03 &mdash; Form ]
          </span>
          <h2 className="font-serif text-[clamp(2.1rem,4.5vw,3.6rem)] font-light text-[#F4EFE6] leading-[1.12]">
            Pieces become a blouse.
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#F4EFE6]/90 font-light leading-[1.7] max-w-[48ch] mx-auto">
            Measurements, paper pattern, cutting and stitching. In 2 days it all comes together into your own 3-dart saree blouse.
          </p>

          <div className="mt-5 inline-flex items-center space-x-2 border border-[#C9A24A]/40 bg-[#1A1D22]/85 backdrop-blur-md px-3.5 py-1.5 rounded-full text-[11px] uppercase tracking-[0.2em] text-[#E8C77A]">
            <Mouse className="w-3.5 h-3.5 text-gold" />
            <span>Move through it</span>
          </div>
        </StoryReveal>
      </section>

      {/* STORY 04 — Confidence (Fly-Into-Lens Transition + CTAs) */}
      <section className="relative min-h-[100svh] overflow-hidden flex flex-col justify-end md:justify-center items-center px-4 sm:px-6 lg:px-8 pb-16 pt-24 md:py-24 pointer-events-none">
        <StoryReveal className="pointer-events-auto relative max-w-2xl w-full text-center">
          <div
            aria-hidden="true"
            className="absolute -inset-8 sm:-inset-14 -z-10 rounded-full blur-2xl"
            style={{
              background:
                "radial-gradient(circle, rgba(20, 23, 26, 0.92) 0%, rgba(20, 23, 26, 0.72) 55%, rgba(20, 23, 26, 0) 82%)",
            }}
          />
          <span className="inline-block text-[11px] uppercase tracking-[0.28em] text-[#E8C77A] font-medium mb-3">
            [ 04 &mdash; Confidence ]
          </span>
          <h2 className="font-serif text-[clamp(2.2rem,4.8vw,3.85rem)] font-light text-[#F4EFE6] leading-[1.12]">
            Your blouse. Your confidence.
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#F4EFE6]/90 font-light leading-[1.7] max-w-[46ch] mx-auto">
            After the master class you&apos;ll be confident to cut and stitch blouses of any size.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href={`#${scrollTargetId}`}
              onClick={handleScrollToClass}
              className="w-full sm:w-auto h-12 inline-flex items-center justify-center bg-gold text-bg-dark px-8 rounded-sm font-semibold tracking-[0.2em] uppercase text-xs hover:bg-gold-light transition-all shadow-[0_4px_24px_rgba(201,162,74,0.35)] hover:-translate-y-0.5 active:translate-y-0"
            >
              <span>See upcoming class</span>
              <ArrowDown className="w-4 h-4 ml-2" />
            </a>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto h-12 inline-flex items-center justify-center border border-gold/70 text-gold-light hover:bg-gold hover:text-bg-dark px-8 rounded-sm font-medium tracking-[0.2em] uppercase text-xs transition-all duration-300 bg-[#1A1D22]/60 backdrop-blur-sm"
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              <span>Register on WhatsApp</span>
            </a>
          </div>
        </StoryReveal>
      </section>
    </>
  );
}
