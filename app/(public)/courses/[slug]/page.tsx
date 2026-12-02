import { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatCAD, getWhatsAppUrl } from "@/lib/utils";
import ContactEnquiryForm from "@/components/forms/ContactEnquiryForm";
import type { Course } from "@/types/database";
import { Clock, CheckCircle2, MessageCircle, Calendar, Award, ArrowLeft } from "lucide-react";

interface CoursePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: CoursePageProps): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: course } = await supabase
    .from("courses")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (!course) {
    return {
      title: "Course Not Found",
    };
  }

  return {
    title: course.title,
    description: course.short_description,
  };
}

export default async function CourseDetailPage({ params }: CoursePageProps) {
  const { slug } = await params;
  const supabase = await createClient();

  const [courseRes, settingsRes] = await Promise.all([
    supabase
      .from("courses")
      .select("*")
      .eq("slug", slug)
      .eq("is_published", true)
      .single(),
    supabase.from("site_settings").select("*").single(),
  ]);

  const course: Course | null = courseRes.data;
  const settings = settingsRes.data;

  if (!course) {
    notFound();
  }

  let whatsappNumber = settings?.whatsapp_number || "16475019569";
  if (whatsappNumber.startsWith("94") || whatsappNumber.includes("771234567")) {
    whatsappNumber = "16475019569";
  }
  const whatsappUrl = getWhatsAppUrl(
    whatsappNumber,
    `Hello Krish Fashion Academy, I would like to enquire about joining the "${course.title}" course.`
  );

  return (
    <div className="pt-28 sm:pt-32 pb-24 bg-[#F7F3EC] min-h-screen text-[#1F2329]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb Back */}
        <Link
          href="/courses"
          className="inline-flex items-center text-xs uppercase tracking-widest text-[#5B5850] hover:text-[#8A6A1F] mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          <span>Back to All Courses</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Main Course Content */}
          <div className="lg:col-span-8 space-y-8 sm:space-y-10">
            {/* Header */}
            <div>
              <div className="inline-flex items-center space-x-2 text-[#8A6A1F] text-xs uppercase tracking-[0.25em] font-medium mb-3">
                <span>Accredited Masterclass</span>
                <span>✦</span>
                <span>Scarborough &amp; Online</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-5xl font-medium text-[#14171A] leading-tight">
                {course.title}
              </h1>
              <p className="mt-4 text-base sm:text-lg text-[#4A4740] font-normal leading-relaxed max-w-2xl">
                {course.short_description}
              </p>

              {/* Quick Highlight Pills */}
              <div className="mt-5 flex flex-wrap items-center gap-2.5 text-xs">
                <span className="inline-flex items-center space-x-1.5 bg-white border border-[#E7DFD0] px-3 py-1.5 rounded-sm text-[#1F2329]">
                  <Clock className="w-3.5 h-3.5 text-[#8A6A1F]" />
                  <span>{course.duration}</span>
                </span>
                <span className="inline-flex items-center space-x-1.5 bg-white border border-[#E7DFD0] px-3 py-1.5 rounded-sm text-[#1F2329]">
                  <Calendar className="w-3.5 h-3.5 text-[#8A6A1F]" />
                  <span>Weekend &amp; Weekday Batches</span>
                </span>
                <span className="inline-flex items-center space-x-1.5 bg-white border border-[#E7DFD0] px-3 py-1.5 rounded-sm text-[#1F2329]">
                  <Award className="w-3.5 h-3.5 text-[#8A6A1F]" />
                  <span>Certificate Included</span>
                </span>
              </div>
            </div>

            {/* Cover Image */}
            {course.cover_image_url && (
              <div className="relative aspect-[16/9] rounded-sm overflow-hidden border border-[#C9A24A]/35 shadow-xl bg-[#1A1D22]">
                <Image
                  src={course.cover_image_url}
                  alt={course.title}
                  fill
                  priority
                  className="object-cover"
                />
              </div>
            )}

            {/* Course Description */}
            <div className="bg-white p-7 sm:p-10 rounded-sm border border-[#E7DFD0] shadow-sm space-y-6">
              <div className="flex items-center justify-between border-b border-[#E7DFD0] pb-4">
                <h2 className="font-serif text-2xl sm:text-3xl text-[#14171A]">
                  Curriculum Overview
                </h2>
                <span className="text-[10px] uppercase tracking-[0.22em] text-[#8A6A1F] font-medium">
                  Hands-On Training
                </span>
              </div>
              <div className="text-[#5B5850] leading-relaxed text-sm sm:text-base space-y-4">
                <p className="whitespace-pre-line">{course.description}</p>
              </div>

              {/* What You Will Master */}
              <div className="pt-8 border-t border-[#E7DFD0]">
                <h3 className="font-serif text-xl sm:text-2xl text-[#14171A] mb-4">
                  What You Will Master
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs sm:text-sm text-[#1F2329]">
                  <div className="flex items-start space-x-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#C9A24A] shrink-0 mt-0.5" />
                    <span>Precise anatomical measurement &amp; zero-gap fitting</span>
                  </div>
                  <div className="flex items-start space-x-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#C9A24A] shrink-0 mt-0.5" />
                    <span>Industrial sewing machine operation &amp; needle tensioning</span>
                  </div>
                  <div className="flex items-start space-x-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#C9A24A] shrink-0 mt-0.5" />
                    <span>Dart manipulation &amp; French curve pattern drafting</span>
                  </div>
                  <div className="flex items-start space-x-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#C9A24A] shrink-0 mt-0.5" />
                    <span>Heirloom luxury lining and seam concealment</span>
                  </div>
                  <div className="flex items-start space-x-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#C9A24A] shrink-0 mt-0.5" />
                    <span>Direct one-on-one master tailor guidance</span>
                  </div>
                  <div className="flex items-start space-x-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#C9A24A] shrink-0 mt-0.5" />
                    <span>Academy certificate of completion</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Fast Enquiry Form Embedded */}
            <div id="course-enquiry" className="bg-white p-7 sm:p-10 rounded-sm border border-[#E7DFD0] shadow-sm">
              <h3 className="font-serif text-2xl sm:text-3xl text-[#14171A] mb-2">
                Enquire About This Course
              </h3>
              <p className="text-xs sm:text-sm text-[#5B5850] mb-6">
                Receive the complete syllabus brochure and next batch intake dates.
              </p>
              <ContactEnquiryForm initialCourse={course.title} />
            </div>
          </div>

          {/* Sticky Enrollment Card Sidebar */}
          <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-6">
            <div className="bg-[#1A1D22] text-[#F4EFE6] p-7 sm:p-8 rounded-sm border border-[#C9A24A]/40 shadow-xl space-y-6">
              <div>
                <span className="text-[10px] uppercase tracking-[0.25em] text-[#E8C77A] block">
                  Tuition Investment
                </span>
                <p className="font-serif text-4xl text-[#C9A24A] font-normal mt-1">
                  {formatCAD(course.fee_cad)}
                </p>
                <span className="text-[11px] text-[#B8B2A7] block mt-1">
                  Includes drafting papers, practice muslin &amp; toolkit
                </span>
              </div>

              <div className="space-y-4 border-y border-[#C9A24A]/20 py-6 text-xs tracking-wider">
                <div className="flex items-center space-x-3 text-[#F4EFE6]/90">
                  <Clock className="w-4 h-4 text-[#C9A24A] shrink-0" />
                  <span>
                    <strong>Duration:</strong> {course.duration}
                  </span>
                </div>
                <div className="flex items-center space-x-3 text-[#F4EFE6]/90">
                  <Calendar className="w-4 h-4 text-[#C9A24A] shrink-0" />
                  <span>
                    <strong>Schedules:</strong> Weekday &amp; Weekend Batches
                  </span>
                </div>
                <div className="flex items-center space-x-3 text-[#F4EFE6]/90">
                  <Award className="w-4 h-4 text-[#C9A24A] shrink-0" />
                  <span>
                    <strong>Credential:</strong> KFA Professional Certificate
                  </span>
                </div>
              </div>

              {/* Direct WhatsApp CTA Button */}
              <div className="space-y-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white py-3.5 px-4 rounded-sm uppercase tracking-widest text-xs font-semibold shadow-lg transition-all"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Enquire / Join via WhatsApp</span>
                </a>

                <a
                  href="#course-enquiry"
                  className="w-full flex items-center justify-center border border-[#C9A24A]/60 text-[#E8C77A] hover:bg-[#C9A24A] hover:text-[#1A1D22] py-3 px-4 rounded-sm uppercase tracking-widest text-xs font-medium transition-all"
                >
                  <span>Request Syllabus Form</span>
                </a>
              </div>

              <p className="text-center text-[11px] text-[#B8B2A7] tracking-wider">
                Instant reply from our Admissions Team
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
