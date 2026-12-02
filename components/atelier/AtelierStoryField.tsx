"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Hero from "@/components/sections/Hero";
import StorySections from "@/components/atelier/StorySections";
import { useScrollProgress } from "@/components/atelier/useScrollProgress";

const AtelierSceneDynamic = dynamic(
  () => import("@/components/atelier/AtelierScene"),
  { ssr: false }
);

interface AtelierStoryFieldProps {
  whatsappNumber?: string;
}

export default function AtelierStoryField({
  whatsappNumber = "16475019569",
}: AtelierStoryFieldProps) {
  const storyZoneRef = useRef<HTMLDivElement>(null);
  const { progress, isStoryInView, canvasOpacity } =
    useScrollProgress(storyZoneRef);
  const [sceneReady, setSceneReady] = useState(false);

  // Mount Three.js canvas AFTER the hero headline has painted so LCP is unaffected
  useEffect(() => {
    let timerId: ReturnType<typeof setTimeout> | null = null;
    const rafId = requestAnimationFrame(() => {
      timerId = setTimeout(() => {
        setSceneReady(true);
      }, 120);
    });
    return () => {
      cancelAnimationFrame(rafId);
      if (timerId) clearTimeout(timerId);
    };
  }, []);

  return (
    <div ref={storyZoneRef} className="relative bg-[#1A1D22] overflow-x-clip">
      {/* Fixed 3D Atelier Field Canvas behind Hero + 3 Story Sections */}
      {sceneReady && (
        <AtelierSceneDynamic
          progress={progress}
          isActive={isStoryInView}
          opacity={canvasOpacity}
        />
      )}

      {/* Section 1: Existing Hero (stitched headline, badge, buttons, trust row) */}
      <div className="relative z-10">
        <Hero whatsappNumber={whatsappNumber} transparentForAtelier />
      </div>

      {/* Sections 2, 3, 4: Scroll Story */}
      <div className="relative z-10">
        <StorySections
          whatsappNumber={whatsappNumber}
          scrollTargetId="upcoming-class"
        />
      </div>
    </div>
  );
}
