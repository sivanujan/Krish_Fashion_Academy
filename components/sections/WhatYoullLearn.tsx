"use client";

import { useEffect, useRef, useState } from "react";
import ImageWithFallback from "@/components/ui/ImageWithFallback";
import RevealText from "@/components/animations/RevealText";
import { Sparkles, Scissors } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface StepItem {
  number: number;
  title: string;
  subtitle: string;
  description: string;
  image: string;
}

const STEPS: StepItem[] = [
  {
    number: 1,
    title: "Body Measurements",
    subtitle: "Precision Fit",
    description:
      "Learn taking precise anatomical body measurements for a zero-gap, custom contour fit.",
    image: "/images/home/learn-measure.webp",
  },
  {
    number: 2,
    title: "Calculations",
    subtitle: "Atelier Math",
    description:
      "Master exact mathematical ease formulas and apex calculations for blouses of any size.",
    image: "/images/home/learn-calculations.webp",
  },
  {
    number: 3,
    title: "Paper Pattern",
    subtitle: "3-Dart Sloper",
    description:
      "Draft your complete 3-dart master paper sloper with neckline and armhole contouring.",
    image: "/images/home/learn-pattern.webp",
  },
  {
    number: 4,
    title: "Cutting",
    subtitle: "Grain & Allowance",
    description:
      "Align fabric grainline, place paper patterns, and cut panels with proper seam allowances.",
    image: "/images/home/learn-cutting.webp",
  },
  {
    number: 5,
    title: "Stitching",
    subtitle: "Machine Mastery",
    description:
      "Practise hands-on on sewing machines in class and finish stitching your own blouse in 2 days.",
    image: "/images/home/learn-stitching.webp",
  },
];

export default function WhatYoullLearn() {
  const containerRef = useRef<HTMLElement>(null);
  const pathRef = useRef<SVGLineElement>(null);
  const needleDotRef = useRef<HTMLDivElement>(null);
  const circlesRef = useRef<(HTMLDivElement | null)[]>([]);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);
  const [activeStep, setActiveStep] = useState<number>(0);

  useEffect(() => {
    const container = containerRef.current;
    const path = pathRef.current;
    if (!container || !path) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    const length = path.getTotalLength ? path.getTotalLength() : 1000;
    gsap.set(path, {
      strokeDasharray: length,
      strokeDashoffset: length,
    });

    const ctx = gsap.context(() => {
      // 1. Scrubbed gold stitch line + travelling needle marker + active step sync
      gsap.to(path, {
        strokeDashoffset: 0,
        ease: "none",
        scrollTrigger: {
          trigger: container,
          start: "top 72%",
          end: "bottom 82%",
          scrub: 0.8,
          onUpdate: (self) => {
            const progress = self.progress;
            if (needleDotRef.current) {
              needleDotRef.current.style.left = `${Math.min(100, Math.max(0, progress * 100))}%`;
              needleDotRef.current.style.opacity = progress > 0.02 && progress < 0.99 ? "1" : "0";
            }

            let highestReached = 0;
            circlesRef.current.forEach((circle, idx) => {
              if (!circle) return;
              const threshold = idx / (STEPS.length - 1);
              if (progress >= threshold - 0.04) {
                highestReached = idx;
                circle.classList.add(
                  "bg-[#C9A24A]",
                  "text-[#14171A]",
                  "border-[#E8C77A]",
                  "scale-110",
                  "shadow-[0_0_18px_rgba(201,162,74,0.45)]"
                );
                circle.classList.remove("bg-[#14171A]", "text-[#E8C77A]");
              } else {
                circle.classList.remove(
                  "bg-[#C9A24A]",
                  "text-[#14171A]",
                  "border-[#E8C77A]",
                  "scale-110",
                  "shadow-[0_0_18px_rgba(201,162,74,0.45)]"
                );
                circle.classList.add("bg-[#14171A]", "text-[#E8C77A]");
              }
            });
            setActiveStep(highestReached);
          },
        },
      });

      // 2. Staggered editorial card entrance (smooth y + scale + blur settle)
      const validCards = cardsRef.current.filter(Boolean);
      if (validCards.length > 0) {
        gsap.fromTo(
          validCards,
          { opacity: 0, y: 36, scale: 0.96 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.85,
            stagger: 0.11,
            ease: "power3.out",
            scrollTrigger: {
              trigger: validCards[0],
              start: "top 86%",
              toggleActions: "play none none none",
            },
          }
        );
      }
    }, container);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      id="what-youll-learn"
      className="py-20 sm:py-28 text-[#F4EFE6] relative overflow-hidden scroll-mt-24"
      style={{
        background:
          "radial-gradient(circle at 50% 15%, #242830 0%, #1A1D22 55%, #14171A 100%)",
      }}
    >
      {/* Subtle Ambient Gold Spotlight */}
      <div
        aria-hidden="true"
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[680px] h-[280px] bg-[#C9A24A]/10 blur-3xl rounded-full pointer-events-none"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14 sm:mb-16">
          <div className="inline-flex items-center space-x-2 text-[#E8C77A] mb-3 bg-[#14171A]/70 border border-[#C9A24A]/30 px-4 py-1.5 rounded-full">
            <Sparkles className="w-3.5 h-3.5 text-[#C9A24A]" />
            <span className="text-[11px] uppercase tracking-[0.25em] font-medium">
              Syllabus &amp; Methodology
            </span>
          </div>
          <RevealText
            tag="h2"
            className="font-serif text-[clamp(2.25rem,4.2vw,3.5rem)] font-medium text-[#F4EFE6] tracking-tight leading-tight"
          >
            From Measurement to Finished Blouse
          </RevealText>
          <p className="mt-4 text-sm sm:text-base text-[#B8B2A7] font-normal max-w-[62ch] mx-auto text-pretty leading-relaxed">
            Our structured 5-step curriculum takes complete beginners through the full garment-making lifecycle. You practise in class and finish stitching your own blouse in 2 days.
          </p>
        </div>

        {/* Desktop Continuous Dashed Stitch Line + Travelling Needle Glow */}
        <div className="hidden lg:block relative mb-8 px-12">
          <div className="absolute top-1/2 left-12 right-12 -translate-y-1/2 h-4 z-0 pointer-events-none">
            <svg
              className="w-full h-4 overflow-visible"
              viewBox="0 0 1000 16"
              fill="none"
              preserveAspectRatio="none"
            >
              <line
                x1="0"
                y1="8"
                x2="1000"
                y2="8"
                stroke="#C9A24A"
                strokeWidth="2"
                strokeOpacity="0.22"
                strokeDasharray="10 6"
              />
              <line
                ref={pathRef}
                x1="0"
                y1="8"
                x2="1000"
                y2="8"
                stroke="#E8C77A"
                strokeWidth="2.5"
                strokeDasharray="10 6"
                strokeLinecap="round"
              />
            </svg>
            {/* Travelling gold stitch point */}
            <div
              ref={needleDotRef}
              style={{ opacity: 0, left: "0%" }}
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[#E8C77A] shadow-[0_0_16px_rgba(232,199,122,0.95)] transition-opacity duration-300"
            />
          </div>

          {/* 5 Numbered Interactive Circles */}
          <div className="relative z-10 flex justify-between items-center">
            {STEPS.map((step, idx) => (
              <button
                key={step.number}
                type="button"
                onMouseEnter={() => setActiveStep(idx)}
                onClick={() => setActiveStep(idx)}
                aria-label={`Highlight step ${step.number}: ${step.title}`}
                className="focus:outline-none"
              >
                <div
                  ref={(el) => {
                    circlesRef.current[idx] = el;
                  }}
                  className="w-11 h-11 rounded-full bg-[#14171A] border-2 border-[#C9A24A] flex items-center justify-center text-[#E8C77A] font-mono font-bold text-sm shadow-md transition-all duration-300 tabular-nums lining-nums"
                >
                  0{step.number}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* 5-Step Timeline Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5 relative items-stretch">
          {STEPS.map((step, idx) => {
            const isHighlighted = activeStep === idx;
            return (
              <div
                key={step.number}
                ref={(el) => {
                  cardsRef.current[idx] = el;
                }}
                onMouseEnter={() => setActiveStep(idx)}
                className={`rounded-sm border p-5 flex flex-col justify-between group transition-all duration-500 shadow-lg relative overflow-hidden h-full cursor-default ${
                  isHighlighted
                    ? "bg-[#22262D] border-[#C9A24A]/80 -translate-y-1.5 shadow-[0_14px_34px_rgba(201,162,74,0.16)]"
                    : "bg-[#1A1D22] border-[#C9A24A]/20 hover:border-[#C9A24A]/70 hover:-translate-y-1"
                }`}
              >
                {/* Top subtle gold shimmer bar when active */}
                <div
                  className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#E8C77A] to-transparent transition-opacity duration-500 ${
                    isHighlighted ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                  }`}
                />

                <div>
                  {/* Mobile / Tablet Step Badge */}
                  <div className="flex lg:hidden items-center justify-between mb-4">
                    <div className="w-8 h-8 rounded-full bg-[#14171A] border border-[#C9A24A] flex items-center justify-center text-[#E8C77A] font-mono font-bold text-xs tabular-nums lining-nums">
                      0{step.number}
                    </div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#E8C77A]">
                      {step.subtitle}
                    </span>
                  </div>

                  {/* Step Atelier Photograph */}
                  <div className="aspect-[4/3] rounded-sm overflow-hidden bg-[#14171A] border border-[#C9A24A]/25 mb-4 relative flex items-center justify-center">
                    <ImageWithFallback
                      src={step.image}
                      alt={step.title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 20vw"
                      className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#14171A]/75 via-transparent to-transparent" />
                    <span className="hidden lg:inline-flex items-center space-x-1 absolute bottom-2 left-2.5 text-[9px] uppercase tracking-[0.2em] text-[#E8C77A] bg-[#14171A]/85 px-2 py-0.5 rounded-sm border border-[#C9A24A]/30">
                      <Scissors className="w-2.5 h-2.5" />
                      <span>{step.subtitle}</span>
                    </span>
                  </div>

                  {/* Step Title */}
                  <h3 className="font-serif text-xl font-medium text-[#F4EFE6] group-hover:text-[#E8C77A] transition-colors leading-snug">
                    {step.title}
                  </h3>

                  {/* Description */}
                  <p className="mt-2.5 text-xs text-[#B8B2A7] font-normal leading-relaxed">
                    {step.description}
                  </p>
                </div>

                {/* Bottom step indicator */}
                <div className="mt-5 pt-3 border-t border-[#C9A24A]/15 flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-[#B8B2A7]">
                  <span>Phase 0{step.number}</span>
                  <span
                    className={`transition-colors ${
                      isHighlighted ? "text-[#E8C77A]" : "text-[#C9A24A]/50"
                    }`}
                  >
                    ●
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
