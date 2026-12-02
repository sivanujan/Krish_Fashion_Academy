"use client";

import { useEffect, useState } from "react";
import {
  X,
  Calendar,
  Clock,
  MapPin,
  MessageCircle,
  Sparkles,
  Users,
  ArrowDown,
} from "lucide-react";
import { formatBatchDates, formatCAD, formatTime, getWhatsAppUrl } from "@/lib/utils";
import type { PublicSession } from "@/types/database";

interface NewClassAnnouncementPopupProps {
  session: PublicSession | null;
  whatsappNumber?: string;
}

export default function NewClassAnnouncementPopup({
  session,
  whatsappNumber = "16475019569",
}: NewClassAnnouncementPopupProps) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!session) return;

    const storageKey = `kfa_announcement_dismissed_${session.id}`;
    try {
      if (sessionStorage.getItem(storageKey) === "1") {
        return;
      }
    } catch {
      // ignore storage errors
    }

    // Show smoothly after hero headline paints
    const timer = setTimeout(() => {
      setIsOpen(true);
    }, 1200);

    return () => clearTimeout(timer);
  }, [session]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, session?.id]);

  if (!session || !isOpen) return null;

  const handleClose = () => {
    setIsOpen(false);
    try {
      sessionStorage.setItem(`kfa_announcement_dismissed_${session.id}`, "1");
    } catch {
      // ignore
    }
  };

  const handleScrollToClass = () => {
    handleClose();
    const target = document.getElementById("upcoming-class");
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  const formattedDates = formatBatchDates(
    session.class_dates,
    session.start_date,
    session.second_date
  );
  const timeRange = `${formatTime(session.start_time)} – ${formatTime(session.end_time)}`;

  const hasPrice = session.price_cad !== null && session.price_cad !== undefined;
  const originalPrice = hasPrice ? Number(session.price_cad) : 0;
  const discountPercent = session.discount_percent || 0;
  const discountedPrice =
    discountPercent > 0
      ? Math.round(originalPrice * (1 - discountPercent / 100))
      : originalPrice;

  const whatsappUrl = getWhatsAppUrl(
    whatsappNumber,
    `Hi Krish Fashion Academy! I saw your announcement for "${session.title}" (${formattedDates}) and would like to register.`
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="kfa-announcement-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#14171A]/80 backdrop-blur-sm p-4 overflow-y-auto animate-in fade-in duration-300"
      onClick={handleClose}
    >
      <div
        className="relative w-full max-w-lg bg-[#1A1D22] border border-[#C9A24A]/50 rounded-sm p-2 shadow-[0_24px_64px_rgba(0,0,0,0.65)] text-[#F4EFE6]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Inner Stitched Atelier Frame */}
        <div className="relative border border-dashed border-[#C9A24A]/35 rounded-sm p-6 sm:p-8 space-y-5">
          {/* Close Button */}
          <button
            type="button"
            aria-label="Close announcement"
            onClick={handleClose}
            className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-[#14171A] border border-[#C9A24A]/40 text-[#B8B2A7] hover:text-[#E8C77A] flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Top Badges */}
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <span className="inline-flex items-center space-x-1.5 bg-[#C9A24A] text-[#14171A] text-[10px] uppercase tracking-[0.2em] font-bold px-3 py-1 rounded-sm">
              <Sparkles className="w-3 h-3" />
              <span>New Class Open</span>
            </span>

            {session.seats_left > 0 && (
              <span className="inline-flex items-center space-x-1 bg-[#14171A] border border-[#C9A24A]/40 text-[#E8C77A] text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-sm">
                <Users className="w-3 h-3" />
                <span>Only {session.seats_left} seats left</span>
              </span>
            )}

            {discountPercent > 0 && (
              <span className="bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 text-[10px] uppercase tracking-wider font-semibold px-2.5 py-1 rounded-sm">
                {session.discount_label || `${discountPercent}% OFF`}
              </span>
            )}
          </div>

          {/* Title */}
          <div>
            {session.course_title && (
              <span className="text-[11px] uppercase tracking-[0.22em] text-[#E8C77A] block mb-1">
                {session.course_title}
              </span>
            )}
            <h2
              id="kfa-announcement-title"
              className="font-serif text-2xl sm:text-3xl font-medium text-[#F4EFE6] leading-snug"
            >
              {session.title}
            </h2>
          </div>

          {/* Key Schedule Details */}
          <div className="bg-[#14171A]/85 border border-[#C9A24A]/20 rounded-sm p-4 space-y-2.5 text-xs text-[#F4EFE6]/90">
            <div className="flex items-center space-x-2.5">
              <Calendar className="w-4 h-4 text-[#C9A24A] shrink-0" />
              <span className="font-medium">{formattedDates}</span>
            </div>
            <div className="flex items-center space-x-2.5">
              <Clock className="w-4 h-4 text-[#C9A24A] shrink-0" />
              <span>{timeRange}</span>
            </div>
            <div className="flex items-center space-x-2.5">
              <MapPin className="w-4 h-4 text-[#C9A24A] shrink-0" />
              <span>{session.location} (In-Person &amp; Live Online)</span>
            </div>
          </div>

          {/* Tuition Strip */}
          {hasPrice && (
            <div className="flex items-baseline justify-between border-y border-[#C9A24A]/20 py-3">
              <span className="text-[11px] uppercase tracking-widest text-[#B8B2A7]">
                Batch Tuition
              </span>
              <div className="flex items-baseline space-x-2.5">
                <span className="font-serif text-2xl sm:text-3xl text-[#E8C77A] font-medium">
                  {formatCAD(discountedPrice)}
                </span>
                {discountPercent > 0 && (
                  <span className="text-xs text-[#B8B2A7] line-through">
                    {formatCAD(originalPrice)}
                  </span>
                )}
                <span className="text-[11px] text-[#B8B2A7]">CAD</span>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 h-11 inline-flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white px-5 rounded-sm text-xs uppercase tracking-[0.18em] font-semibold shadow-lg transition-all"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>Register on WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={handleScrollToClass}
              className="h-11 inline-flex items-center justify-center space-x-1.5 border border-[#C9A24A]/60 text-[#E8C77A] hover:bg-[#C9A24A] hover:text-[#14171A] px-5 rounded-sm text-xs uppercase tracking-[0.18em] font-semibold transition-all"
            >
              <span>View Details</span>
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
