import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import PublicFeedbackForm from "@/components/feedback/PublicFeedbackForm";
import { formatBatchDates, getWhatsAppUrl } from "@/lib/utils";
import { Lock, MessageCircle, ArrowRight, Sparkles, Scissors } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Submit Master Class Feedback | Krish Fashion Academy",
  robots: {
    index: false,
    follow: false,
  },
};

interface PublicFeedbackPageProps {
  params: Promise<{ token: string }>;
}

export default async function PublicFeedbackPage({ params }: PublicFeedbackPageProps) {
  const { token } = await params;

  let batch: {
    id: string;
    title: string;
    batch_code: string;
    start_date: string;
    second_date: string | null;
    class_dates: string[];
    feedback_open: boolean;
  } | null = null;

  try {
    const hasServiceKey =
      Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY) &&
      !process.env.SUPABASE_SERVICE_ROLE_KEY?.includes("placeholder");
    const client = hasServiceKey ? createAdminClient() : await createClient();

    const { data } = await client
      .from("class_sessions")
      .select("id, title, batch_code, start_date, second_date, class_dates, feedback_open")
      .eq("feedback_token", token)
      .maybeSingle();

    batch = data;
  } catch (err) {
    console.error("Feedback token lookup error:", err);
  }

  const formattedDates = batch
    ? formatBatchDates(batch.class_dates, batch.start_date, batch.second_date)
    : "";

  const whatsappUrl = getWhatsAppUrl(
    "16475019569",
    "Hi Krish! I attended the Saree Blouse Master Class and would like to share my feedback."
  );

  return (
    <div
      className="min-h-screen text-[#F4EFE6] py-10 sm:py-14 px-4 sm:px-6 lg:px-8 flex flex-col justify-between relative overflow-hidden"
      style={{
        background:
          "radial-gradient(circle at 50% 20%, #2B1A24 0%, #1A1D22 52%, #14171A 100%)",
      }}
    >
      {/* Subtle Decorative Gold Ambient Glow */}
      <div
        aria-hidden="true"
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[540px] h-[260px] bg-[#C9A24A]/10 blur-3xl rounded-full pointer-events-none"
      />

      {/* Brand Top Header */}
      <header className="relative z-10 max-w-2xl mx-auto w-full text-center mb-8 sm:mb-10">
        <Link href="/" className="inline-block group">
          <div className="relative w-56 h-14 mx-auto">
            <Image
              src="/brand/KFA_logo_horizontal_transparent.png"
              alt="Krish Fashion Academy"
              width={224}
              height={56}
              priority
              className="object-contain group-hover:brightness-110 transition-all"
            />
          </div>
        </Link>
        <div className="mt-2 inline-flex items-center space-x-2 text-[10px] uppercase tracking-[0.28em] text-[#E8C77A] font-medium">
          <Scissors className="w-3 h-3 text-[#C9A24A]" />
          <span>Scarborough Atelier &middot; Participant Voice</span>
        </div>
      </header>

      {/* Main Feedback Form or Luxury Closed State */}
      <main className="relative z-10 max-w-2xl mx-auto w-full flex-1 flex items-center justify-center">
        {!batch || !batch.feedback_open ? (
          <div className="w-full bg-[#1A1D22]/90 backdrop-blur-md rounded-sm border border-[#C9A24A]/40 p-2 shadow-2xl">
            {/* Inner Stitched Atelier Frame */}
            <div className="border border-dashed border-[#C9A24A]/30 rounded-sm p-8 sm:p-12 text-center space-y-6">
              {/* Emblem */}
              <div className="relative w-16 h-16 mx-auto">
                <div className="absolute inset-0 rounded-full bg-[#C9A24A]/15 animate-pulse" />
                <div className="relative w-16 h-16 rounded-full bg-[#14171A] border border-[#C9A24A]/50 flex items-center justify-center text-[#E8C77A] shadow-inner">
                  <Lock className="w-6 h-6" />
                </div>
              </div>

              {/* Pill Label */}
              <div className="inline-flex items-center space-x-1.5 bg-[#14171A] border border-[#C9A24A]/30 px-3.5 py-1 rounded-full text-[10px] uppercase tracking-[0.25em] text-[#E8C77A]">
                <Sparkles className="w-3 h-3 text-[#C9A24A]" />
                <span>Cohort Window Concluded</span>
              </div>

              {/* Heading & Message */}
              <div className="space-y-3">
                <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#F4EFE6] leading-tight">
                  Feedback for this batch is closed
                </h1>
                <p className="text-xs sm:text-sm text-[#B8B2A7] max-w-md mx-auto leading-relaxed">
                  Thank you for being part of Krish Fashion Academy. The submission window for this cohort has concluded, but we would still love to hear from you directly.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3.5 max-w-md mx-auto">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:flex-1 h-12 inline-flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white px-6 rounded-sm text-xs uppercase tracking-[0.18em] font-semibold shadow-lg transition-all"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>Message Krish</span>
                </a>

                <Link
                  href="/#courses"
                  className="w-full sm:flex-1 h-12 inline-flex items-center justify-center space-x-2 border border-[#C9A24A]/60 text-[#E8C77A] hover:bg-[#C9A24A] hover:text-[#14171A] px-6 rounded-sm text-xs uppercase tracking-[0.18em] font-semibold transition-all"
                >
                  <span>Explore Courses</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Secondary Home Link */}
              <div className="pt-2 border-t border-[#C9A24A]/15">
                <Link
                  href="/"
                  className="inline-flex items-center text-[11px] uppercase tracking-[0.22em] text-[#B8B2A7] hover:text-[#E8C77A] transition-colors"
                >
                  &larr; Return to Academy Home
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="w-full text-[#1F2329]">
            <PublicFeedbackForm
              token={token}
              batchTitle={batch.title}
              batchDates={formattedDates}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="relative z-10 max-w-2xl mx-auto w-full text-center mt-10 text-[11px] text-[#B8B2A7]/80 tracking-wider">
        <p>&copy; {new Date().getFullYear()} Krish Fashion Academy &middot; Scarborough, Toronto, ON</p>
      </footer>
    </div>
  );
}
