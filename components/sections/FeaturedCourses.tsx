"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import RevealText from "@/components/animations/RevealText";
import { Card } from "@/components/ui/Card";
import { formatCAD, getWhatsAppUrl } from "@/lib/utils";
import type { Course } from "@/types/database";
import {
  Clock,
  ArrowRight,
  Sparkles,
  X,
  CheckCircle2,
  MessageCircle,
  BookOpen,
} from "lucide-react";

interface FeaturedCoursesProps {
  courses: Course[];
  whatsappNumber?: string;
}

export default function FeaturedCourses({
  courses,
  whatsappNumber = "16475019569",
}: FeaturedCoursesProps) {
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedCourse(null);
    };
    if (selectedCourse) {
      window.addEventListener("keydown", onKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [selectedCourse]);

  if (!courses || courses.length === 0) return null;

  return (
    <section
      id="courses"
      className="py-20 sm:py-28 bg-[#14171A] text-[#F4EFE6] relative scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 sm:mb-16 border-b border-[#C9A24A]/20 pb-8">
          <div>
            <div className="inline-flex items-center space-x-2 text-[#E8C77A] mb-2">
              <Sparkles className="w-4 h-4" />
              <span className="text-xs uppercase tracking-[0.25em] font-medium">
                Curriculum &amp; Programs
              </span>
            </div>
            <RevealText
              tag="h2"
              className="font-serif text-3xl sm:text-5xl font-light text-[#F4EFE6] tracking-tight"
            >
              Our Courses
            </RevealText>
            <p className="mt-2 text-xs sm:text-sm text-[#B8B2A7] max-w-xl font-light">
              Explore our tailoring masterclasses and full-length programs. Click any course to view the full syllabus details.
            </p>
          </div>

          <div className="mt-4 md:mt-0">
            <Link
              href="/courses"
              className="inline-flex items-center text-xs uppercase tracking-[0.2em] text-[#E8C77A] hover:text-[#C9A24A] transition-colors group"
            >
              <span>View All Courses</span>
              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>

        {/* Courses Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {courses.map((course) => (
            <Card
              key={course.id}
              className="bg-[#1A1D22] border-[#C9A24A]/25 hover:border-[#C9A24A]/70 flex flex-col h-full group transition-all duration-300"
            >
              {/* Cover Image (links directly to course page) */}
              <Link
                href={`/courses/${course.slug}`}
                className="relative aspect-[16/10] overflow-hidden bg-[#22262D] block"
              >
                {course.cover_image_url ? (
                  <Image
                    src={course.cover_image_url}
                    alt={course.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#C9A24A]/40 font-serif text-lg">
                    Krish Fashion Academy
                  </div>
                )}
                {/* Duration Badge */}
                <div className="absolute top-3.5 left-3.5 bg-[#14171A]/90 backdrop-blur-sm border border-[#C9A24A]/40 text-[#E8C77A] text-[10px] uppercase tracking-widest px-3 py-1 rounded-sm flex items-center space-x-1.5">
                  <Clock className="w-3 h-3" />
                  <span>{course.duration}</span>
                </div>
              </Link>

              {/* Course Info */}
              <div className="p-6 sm:p-7 flex flex-col flex-grow justify-between">
                <div>
                  <h3 className="font-serif text-xl sm:text-2xl font-normal text-[#F4EFE6] group-hover:text-[#E8C77A] transition-colors leading-snug">
                    <Link href={`/courses/${course.slug}`}>{course.title}</Link>
                  </h3>
                  <p className="mt-3 text-xs sm:text-sm text-[#B8B2A7] font-normal line-clamp-3 leading-relaxed">
                    {course.short_description}
                  </p>
                </div>

                <div className="mt-6 pt-5 border-t border-[#C9A24A]/15 flex items-center justify-between gap-2">
                  <div>
                    <span className="block text-[10px] uppercase tracking-widest text-[#B8B2A7]">
                      Tuition Fee
                    </span>
                    <span className="font-serif text-lg sm:text-xl text-[#E8C77A] font-medium">
                      {formatCAD(course.fee_cad)}
                    </span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={() => setSelectedCourse(course)}
                      className="text-[11px] uppercase tracking-wider text-[#E8C77A] border border-[#C9A24A]/40 hover:border-[#C9A24A] px-2.5 py-2 rounded-sm transition-colors"
                    >
                      Quick View
                    </button>
                    <Link
                      href={`/courses/${course.slug}`}
                      className="inline-flex items-center space-x-1.5 text-xs uppercase tracking-widest text-[#14171A] bg-[#C9A24A] hover:bg-[#E8C77A] px-3.5 py-2 rounded-sm font-semibold transition-colors"
                    >
                      <span>View Course</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Course Details Popup Modal */}
      {selectedCourse && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14171A]/85 backdrop-blur-sm p-4 overflow-y-auto"
          onClick={() => setSelectedCourse(null)}
        >
          <div
            className="bg-[#1A1D22] border border-[#C9A24A]/40 rounded-sm max-w-2xl w-full shadow-2xl overflow-hidden my-8 text-[#F4EFE6] animate-in fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Cover Image */}
            <div className="relative aspect-[16/8] w-full bg-[#22262D]">
              {selectedCourse.cover_image_url ? (
                <Image
                  src={selectedCourse.cover_image_url}
                  alt={selectedCourse.title}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[#C9A24A]/40 font-serif text-xl">
                  Krish Fashion Academy
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#1A1D22] via-[#1A1D22]/30 to-transparent" />
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setSelectedCourse(null)}
                className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-[#14171A]/85 border border-[#C9A24A]/40 text-[#F4EFE6] hover:text-[#E8C77A] flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-4 left-6 right-6 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center space-x-1.5 bg-[#14171A]/90 border border-[#C9A24A]/40 text-[#E8C77A] text-[10px] uppercase tracking-widest px-3 py-1 rounded-sm">
                  <Clock className="w-3 h-3" />
                  <span>{selectedCourse.duration}</span>
                </span>
                <span className="font-serif text-2xl text-[#E8C77A] font-medium bg-[#14171A]/90 px-3 py-0.5 rounded-sm border border-[#C9A24A]/30">
                  {formatCAD(selectedCourse.fee_cad)}
                </span>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 sm:p-8 space-y-5 max-h-[60vh] overflow-y-auto">
              <div>
                <span className="text-[10px] uppercase tracking-[0.25em] text-[#E8C77A] block mb-1">
                  Course Syllabus &amp; Details
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl font-light text-[#F4EFE6]">
                  {selectedCourse.title}
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-[#B8B2A7] leading-relaxed">
                  {selectedCourse.short_description}
                </p>
              </div>

              <div className="border-t border-[#C9A24A]/20 pt-4 space-y-2">
                <h4 className="text-xs uppercase tracking-widest text-[#E8C77A] font-medium flex items-center space-x-1.5">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>What You Will Learn</span>
                </h4>
                <p className="text-xs sm:text-sm text-[#F4EFE6]/85 leading-relaxed whitespace-pre-line">
                  {selectedCourse.description}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 text-xs text-[#F4EFE6]/85">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-[#C9A24A] shrink-0" />
                  <span>Step-by-step pattern drafting</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-[#C9A24A] shrink-0" />
                  <span>Hands-on cutting &amp; stitching</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-[#C9A24A] shrink-0" />
                  <span>Small batch personal guidance</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-[#C9A24A] shrink-0" />
                  <span>In-person (Scarborough) &amp; Online</span>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="pt-4 border-t border-[#C9A24A]/20 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <a
                  href={getWhatsAppUrl(
                    whatsappNumber,
                    `Hi Krish Fashion Academy! I'd like to enquire about the "${selectedCourse.title}" course (${formatCAD(selectedCourse.fee_cad)}).`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white py-3 px-5 rounded-sm text-xs uppercase tracking-widest font-semibold transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Enquire on WhatsApp</span>
                </a>
                <Link
                  href={`/courses/${selectedCourse.slug}`}
                  className="inline-flex items-center justify-center space-x-1.5 border border-[#C9A24A]/60 text-[#E8C77A] hover:bg-[#C9A24A] hover:text-[#14171A] py-3 px-5 rounded-sm text-xs uppercase tracking-widest font-medium transition-colors"
                >
                  <span>Full Course Page</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
