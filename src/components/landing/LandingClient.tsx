"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  CalendarCheck,
  Check,
  ChevronDown,
  CreditCard,
  GraduationCap,
  HelpCircle,
  Mail,
  MapPin,
  Menu,
  MessageSquare,
  Phone,
  Plus,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { DemoLoginModal } from "./DemoLoginModal";
import { Button } from "@/components/ui/primitives";
import { useEduManage } from "@/lib/store";
import { formatCurrency } from "@/lib/utils";

const HERO_SLIDES = [
  "/images/campus-hero.jpg",
  "/images/1.jpg",
  "/images/2.jpg",
  "/images/3.jpg",
];

const MODULES = [
  {
    num: "01",
    title: "Student Management",
    description:
      "Centralized digital student profiles, guardian contacts, and enrollment records.",
    sub: "Directory & profiles",
    href: "/admin/students",
    icon: Users,
  },
  {
    num: "02",
    title: "Teacher Management",
    description:
      "Organize faculty directories, subject allocations, and assigned classrooms.",
    sub: "Faculty & workloads",
    href: "/admin/teachers",
    icon: BookOpen,
  },
  {
    num: "03",
    title: "Fee Management",
    description:
      "Automated fee structures, payment histories, and overdue balance tracking.",
    sub: "Billing & receipts",
    href: "/admin/fees",
    icon: CreditCard,
  },
  {
    num: "04",
    title: "Attendance Tracking",
    description:
      "Daily class and section attendance marking with instant percentage summaries.",
    sub: "Daily logs & rates",
    href: "/admin/attendance",
    icon: CalendarCheck,
  },
  {
    num: "05",
    title: "Examination & Results",
    description:
      "Streamlined marks entry, automatic grading, and term-by-term comparison.",
    sub: "Marks & report cards",
    href: "/teacher/marks",
    icon: Award,
  },
  {
    num: "06",
    title: "Parent-Teacher Communication",
    description:
      "Schedule PTMs, manage agendas, and exchange structured feedback.",
    sub: "PTMs & reviews",
    href: "/teacher/ptm",
    icon: MessageSquare,
  },
];

const PORTALS = [
  {
    num: "01",
    role: "Admin",
    title: "Admin Portal",
    subtitle: "Complete school administration and monitoring.",
    cardTitle: "Full school visibility.",
    cardSubtitle: "Within reach.",
    cardDesc:
      "Oversee enrollment trends, daily attendance, fee collections, and faculty operations from a single command center.",
    bullets: [
      "Enrollment, attendance & fee analytics",
      "Student & teacher directory management",
      "Fee structure & payment status tracking",
    ],
    href: "/admin/dashboard",
    account: "admin@edumanage.demo",
    cta: "Open Admin Dashboard",
    icon: ShieldCheck,
  },
  {
    num: "02",
    role: "Teacher",
    title: "Teacher Portal",
    subtitle:
      "Manage classrooms, attendance, academic performance, and parent communication.",
    cardTitle: "Classroom clarity.",
    cardSubtitle: "Built for faculty.",
    cardDesc:
      "Mark attendance in seconds, enter exam marks with automatic grade calculation, and coordinate parent-teacher meetings.",
    bullets: [
      "Section-wise daily attendance marking",
      "Auto-graded exam marks & results",
      "PTM scheduling & parent feedback replies",
    ],
    href: "/teacher/dashboard",
    account: "teacher@edumanage.demo",
    cta: "Open Teacher Dashboard",
    icon: BookOpen,
  },
  {
    num: "03",
    role: "Parent",
    title: "Parent Portal",
    subtitle:
      "Stay updated on your child's attendance, fees, marks, and school activities.",
    cardTitle: "Your child's progress.",
    cardSubtitle: "Always transparent.",
    cardDesc:
      "Follow attendance calendars, compare exam scores, download fee receipts, and request PTMs directly with teachers.",
    bullets: [
      "Monthly attendance calendar & history",
      "Subject-wise marks & term comparison",
      "Fee dues, receipts & PTM requests",
    ],
    href: "/parent/dashboard",
    account: "parent@edumanage.demo",
    cta: "Open Parent Dashboard",
    icon: Users,
  },
];

export function LandingClient() {
  const { students, teachers, fees } = useEduManage();

  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<"home" | "features" | "about" | "contact">("home");
  const [scrollCueOpacity, setScrollCueOpacity] = useState(1);
  const [loginOpen, setLoginOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [selectedPortalIdx, setSelectedPortalIdx] = useState(0);

  useEffect(() => {
    const sectionIds = ["home", "features", "about", "contact"] as const;
    let rafId = 0;

    const updateOnScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      const nextScrolled = y > 36;
      setScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled));

      const atBottom =
        window.innerHeight + y >= document.documentElement.scrollHeight - 40;

      if (atBottom) {
        setActiveSection((prev) => (prev === "contact" ? prev : "contact"));
      } else {
        let current: (typeof sectionIds)[number] = "home";
        for (const id of sectionIds) {
          const el = document.getElementById(id);
          if (!el) continue;
          if (el.getBoundingClientRect().top <= 160) {
            current = id;
          }
        }
        setActiveSection((prev) => (prev === current ? prev : current));
      }

      const footerEl = document.getElementById("contact");
      const footerVisible = footerEl
        ? footerEl.getBoundingClientRect().top <= window.innerHeight - 40
        : false;

      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const ratio = Math.min(1, Math.max(0, y / maxScroll));
      const nextOpacity = footerVisible
        ? 0
        : Number(
            Math.max(0, Math.min(1, 1 - Math.max(0, ratio - 0.12) / 0.78)).toFixed(2)
          );
      setScrollCueOpacity((prev) => (prev === nextOpacity ? prev : nextOpacity));
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateOnScroll);
    };

    updateOnScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const totalCollected = fees.reduce((acc, f) => acc + f.paidAmount, 0);
  const activePortal = PORTALS[selectedPortalIdx];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#111827] selection:bg-[#2563EB] selection:text-white overflow-x-hidden">
      {/* Single Sticky Navbar */}
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
          scrolled
            ? "bg-[#0F172A]/95 backdrop-blur-md border-b border-white/10 py-3 shadow-sm"
            : "bg-transparent py-5"
        }`}
      >
        <div className="w-full px-4 sm:px-8 md:px-12 lg:px-16 xl:px-20 2xl:px-28 flex items-center justify-between gap-4">
          {/* Left Wordmark */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-[9px] bg-[#2563EB] flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            <div className="leading-none">
              <span className="font-editorial text-lg tracking-wide text-white block">
                EDUMANAGE
              </span>
              <span className="text-[9px] tracking-[0.22em] uppercase text-slate-300">
                School ERP
              </span>
            </div>
          </Link>

          {/* Center Translucent Pill Nav with Active Scroll-Spy */}
          <nav
            aria-label="Primary"
            className={`hidden md:flex items-center gap-1 px-2 py-1.5 rounded-full backdrop-blur-md border transition-all duration-300 ${
              scrolled
                ? "bg-slate-800/80 border-slate-700/80 shadow-md"
                : "bg-white/10 border-white/15"
            }`}
          >
            {(
              [
                { id: "home", label: "Home" },
                { id: "features", label: "Features" },
                { id: "about", label: "About" },
                { id: "contact", label: "Contact" },
              ] as const
            ).map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={() => setActiveSection(item.id)}
                  className={`px-4 py-1.5 rounded-full text-[11px] font-medium uppercase tracking-wider transition-all duration-200 ${
                    isActive
                      ? scrolled
                        ? "bg-[#2563EB] text-white shadow-sm"
                        : "bg-white/25 text-white"
                      : "text-slate-200 hover:text-white hover:bg-white/10"
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Right Action (transitions smoothly on scroll) */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setLoginOpen(true)}
              className={`hidden sm:inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider transition-all duration-300 cursor-pointer ${
                scrolled
                  ? "px-4 py-2 rounded-[8px] bg-[#FBBF24] hover:bg-[#F59E0B] text-[#0F172A] shadow-sm"
                  : "pb-1 border-b border-[#FBBF24] text-white hover:text-[#FBBF24]"
              }`}
            >
              Login / Get Started{" "}
              <ArrowUpRight
                className={`w-3.5 h-3.5 ${
                  scrolled ? "text-[#0F172A]" : "text-[#FBBF24]"
                }`}
              />
            </button>
            <button
              onClick={() => setMobileNavOpen((v) => !v)}
              className="md:hidden p-2 rounded-lg bg-white/10 text-white hover:bg-white/20"
              aria-label="Toggle navigation"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileNavOpen && (
          <div className="md:hidden mx-4 mt-3 p-4 rounded-[12px] bg-[#0F172A]/95 border border-white/15 backdrop-blur-md space-y-1.5">
            {[
              { label: "Home", href: "#home" },
              { label: "Features", href: "#features" },
              { label: "About", href: "#about" },
              { label: "Contact", href: "#contact" },
            ].map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setMobileNavOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-200 hover:text-white hover:bg-white/10"
              >
                {item.label}
              </a>
            ))}
            <Button
              onClick={() => {
                setMobileNavOpen(false);
                setLoginOpen(true);
              }}
              className="w-full mt-2"
            >
              Login / Get Started
            </Button>
          </div>
        )}
      </header>

      {/* Top-Only Auto-Sliding Campus Hero */}
      <section
        id="home"
        className="relative min-h-[100svh] flex flex-col justify-center bg-[#0F172A] text-white overflow-hidden pt-24 pb-16 sm:pt-28 sm:pb-20"
      >
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
          {HERO_SLIDES.map((src, idx) => (
            <div
              key={src}
              className="absolute inset-0 transition-opacity duration-1000 ease-in-out"
              style={{ opacity: activeSlide === idx ? 1 : 0 }}
            >
              <Image
                src={src}
                alt="School campus"
                fill
                sizes="100vw"
                quality={90}
                priority={idx === 0}
                className="object-cover"
              />
            </div>
          ))}
          <div className="absolute inset-0 bg-gradient-to-b from-[#0F172A]/70 via-[#0F172A]/50 to-[#0F172A]/88" />
        </div>

        <div className="relative z-10 w-full px-4 sm:px-8 md:px-12 lg:px-16 xl:px-20 2xl:px-28 text-center">
          <p className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.22em] sm:tracking-[0.28em] text-slate-200/90 mb-4 sm:mb-5">
            Your School · Your Faculty · Your Families
          </p>

          <h1 className="font-editorial text-[clamp(2.25rem,6vw,4.75rem)] font-normal tracking-[-0.015em] text-white leading-[1.04] max-w-5xl mx-auto">
            SMARTER SCHOOL
            <span className="block mt-1">MANAGEMENT.</span>
          </h1>

          <p className="mt-5 sm:mt-6 text-sm sm:text-base md:text-lg text-slate-200/90 max-w-xl mx-auto leading-relaxed">
            Manage students, teachers, attendance, fees, academic performance,
            and parent communication from one unified platform.
          </p>

          <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="#about"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-[4px] bg-[#FBBF24] hover:bg-[#F59E0B] text-[#0F172A] text-xs font-semibold tracking-wide transition-colors"
            >
              Explore Dashboard <ArrowUpRight className="w-4 h-4" />
            </a>
            <button
              onClick={() => setLoginOpen(true)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 text-white hover:text-[#FBBF24] text-xs font-semibold border-b border-white/40 hover:border-[#FBBF24] transition-colors cursor-pointer"
            >
              Get Started <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Slide Indicators */}
        <div className="relative z-10 mt-14 flex justify-center">
          <div className="flex items-center gap-2" aria-label="Hero slide selector">
            {HERO_SLIDES.map((src, idx) => (
              <button
                key={src}
                type="button"
                onClick={() => setActiveSlide(idx)}
                aria-label={`Show slide ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  activeSlide === idx
                    ? "w-7 bg-[#FBBF24]"
                    : "w-2 bg-white/35 hover:bg-white/60"
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 01 / START WHERE YOU ARE (Matches Image 2) */}
      <section
        id="start"
        className="py-14 sm:py-20 lg:py-24 bg-white w-full px-4 sm:px-8 md:px-12 lg:px-16 xl:px-20 2xl:px-28"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-10 sm:mb-12">
          <span className="font-mono uppercase tracking-[0.2em] text-[#2563EB] font-medium">
            01 / Start Where You Are
          </span>
          <span className="font-editorial italic text-sm text-[#64748B]">
            Built for modern schools.
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div className="lg:col-span-6">
            <h2 className="font-editorial text-[clamp(1.9rem,4vw,3.35rem)] font-normal text-[#0F172A] leading-[1.08] tracking-tight">
              Big possibilities.
              <span className="block italic text-[#2563EB] mt-1">
                Right in your school.
              </span>
            </h2>
          </div>

          <div className="lg:col-span-6 space-y-4 max-w-xl">
            <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
              You don&apos;t have to juggle disconnected spreadsheets anymore. At
              EduManage,{" "}
              <strong className="text-[#111827] font-semibold">
                {students.length} students
              </strong>{" "}
              and{" "}
              <strong className="text-[#111827] font-semibold">
                {teachers.length} faculty members
              </strong>{" "}
              stay connected—every class, every attendance log, every milestone.
            </p>
            <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
              Track{" "}
              <strong className="text-[#111827] font-semibold">
                {formatCurrency(totalCollected)}
              </strong>{" "}
              in collected fees, publish exam results, and keep parents informed
              in real time.
            </p>
            <div className="pt-2">
              <button
                onClick={() => setLoginOpen(true)}
                className="inline-flex items-center gap-2 pb-1.5 border-b border-[#0F172A] text-xs font-semibold text-[#0F172A] hover:text-[#2563EB] hover:border-[#2563EB] transition-colors cursor-pointer"
              >
                A platform that fits your school <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            "Unified student & faculty records",
            "Daily attendance & automated grading",
            "Transparent fee & parent communication",
          ].map((item) => (
            <div key={item} className="flex items-center gap-2.5 text-xs font-medium text-[#111827]">
              <Plus className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 02 / FIND YOUR DIRECTION — 6 Core Modules (Matches Image 1) */}
      <section
        id="features"
        className="py-14 sm:py-20 lg:py-24 bg-[#F8FAFC] w-full px-4 sm:px-8 md:px-12 lg:px-16 xl:px-20 2xl:px-28"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-8 sm:mb-10">
          <span className="font-mono uppercase tracking-[0.2em] text-[#2563EB] font-medium">
            02 / Find Your Direction
          </span>
          <Link
            href="/admin/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#111827] hover:text-[#2563EB] transition-colors"
          >
            Module directory <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div>
            <h2 className="font-editorial text-[clamp(1.9rem,4vw,3.15rem)] font-normal text-[#0F172A] leading-[1.08]">
              What&apos;s your
              <span className="block italic text-[#2563EB] mt-1">
                next move?
              </span>
            </h2>
            <p className="mt-3 text-sm text-[#64748B]">
              Start with the workflow you need. Discover how each module connects.
            </p>
          </div>
          <Link
            href="/admin/dashboard"
            className="inline-flex items-center gap-3 px-6 py-3 rounded-[4px] border-2 border-[#0F172A] bg-white text-[#0F172A] hover:bg-[#0F172A] hover:text-white text-xs font-semibold transition-colors self-start md:self-auto"
          >
            Explore all modules <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.num}
                href={mod.href}
                className="group h-full bg-white/75 backdrop-blur-xl border-0 rounded-[12px] p-6 flex flex-col justify-between shadow-[0_6px_24px_-6px_rgba(37,99,235,0.10)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/95 hover:shadow-[0_12px_32px_-6px_rgba(37,99,235,0.18)]"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <Icon className="w-5 h-5 text-[#2563EB]" />
                    <span className="text-[11px] font-mono text-[#94A3B8]">
                      {mod.num}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#111827] group-hover:text-[#2563EB] transition-colors">
                    {mod.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#64748B] leading-relaxed">
                    {mod.description}
                  </p>
                </div>

                <div className="mt-8 flex items-center justify-between text-[11px] text-[#64748B]">
                  <span>{mod.sub}</span>
                  <ArrowUpRight className="w-4 h-4 text-[#2563EB] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 03 / A FRESH START — Role-Based Portals + Blue Feature Card (Matches Image 3) */}
      <section
        id="about"
        className="py-14 sm:py-20 lg:py-24 bg-white w-full px-4 sm:px-8 md:px-12 lg:px-16 xl:px-20 2xl:px-28"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-10 sm:mb-12">
          <span className="font-mono uppercase tracking-[0.2em] text-[#2563EB] font-medium">
            03 / Role-Based Access
          </span>
          <span className="font-editorial italic text-sm text-[#64748B]">
            Your next chapter starts with one click.
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: 01, 02, 03 Interactive Role Selector */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <h2 className="font-editorial text-[clamp(1.9rem,4vw,3.15rem)] font-normal text-[#0F172A] leading-[1.08]">
                Three dedicated portals.
                <span className="block italic text-[#2563EB] mt-1">
                  Let&apos;s make it happen.
                </span>
              </h2>
              <p className="mt-4 text-sm text-[#64748B] max-w-md leading-relaxed">
                Administering a campus? Teaching daily classes? Following your
                child&apos;s progress? Choose a role below to preview and launch.
              </p>
            </div>

            <div className="space-y-2 pt-2">
              {PORTALS.map((portal, idx) => {
                const isSelected = selectedPortalIdx === idx;
                return (
                  <button
                    key={portal.num}
                    type="button"
                    onClick={() => setSelectedPortalIdx(idx)}
                    className={`w-full text-left p-4 rounded-[12px] transition-all cursor-pointer flex items-start gap-4 ${
                      isSelected
                        ? "bg-[#EFF6FF]/80 shadow-[0_6px_20px_-6px_rgba(37,99,235,0.14)]"
                        : "hover:bg-[#F8FAFC]"
                    }`}
                  >
                    <span className="text-xs font-mono font-semibold text-[#2563EB] pt-0.5">
                      {portal.num}
                    </span>
                    <div className="flex-1">
                      <p className="text-sm font-bold text-[#111827]">
                        {portal.title}
                      </p>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        {portal.subtitle}
                      </p>
                    </div>
                    <ArrowUpRight
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        isSelected ? "text-[#2563EB]" : "text-[#94A3B8]"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="pt-2">
              <button
                onClick={() => setLoginOpen(true)}
                className="inline-flex items-center gap-2 pb-1.5 border-b border-[#0F172A] text-xs font-semibold text-[#0F172A] hover:text-[#2563EB] hover:border-[#2563EB] transition-colors cursor-pointer"
              >
                Sign in with demo credentials <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Right Column: Royal Blue Feature Card (Matches Image 3) */}
          <div className="lg:col-span-6">
            <div className="bg-[#1D4ED8] text-white p-6 sm:p-10 rounded-[6px] shadow-[6px_6px_0px_#E2E8F0] sm:shadow-[12px_12px_0px_#E2E8F0]">
              <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-blue-200">
                Live Interactive Portal · {activePortal.role}
              </p>

              <h3 className="mt-4 font-editorial text-3xl sm:text-4xl font-normal leading-[1.12]">
                {activePortal.cardTitle}
                <span className="block mt-0.5">{activePortal.cardSubtitle}</span>
              </h3>

              <p className="mt-4 text-sm text-blue-100 leading-relaxed max-w-md">
                {activePortal.cardDesc}
              </p>

              <ul className="mt-6 space-y-2.5">
                {activePortal.bullets.map((b) => (
                  <li key={b} className="flex items-center gap-2.5 text-xs text-white">
                    <Check className="w-4 h-4 text-[#FBBF24] shrink-0" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>

              <Link
                href={activePortal.href}
                className="mt-8 w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-[4px] bg-[#FBBF24] hover:bg-[#F59E0B] text-[#0F172A] text-xs font-semibold transition-colors"
              >
                {activePortal.cta} <ArrowRight className="w-4 h-4" />
              </Link>

              <p className="mt-3 text-center text-[11px] text-blue-200 font-mono">
                Demo login: {activePortal.account}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 04 / MORE THAN A CLASSROOM — Full-Bleed Campus Community Banner (Matches Image 6) */}
      <section className="relative min-h-[clamp(420px,62vh,620px)] flex flex-col justify-between bg-[#0F172A] text-white overflow-hidden w-full px-4 sm:px-8 md:px-12 lg:px-16 xl:px-20 2xl:px-28 py-12 sm:py-16">
        <Image
          src="/images/campus-community.jpg"
          alt="Students gathered on the campus lawn"
          fill
          sizes="100vw"
          quality={90}
          className="object-cover pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/85 via-[#0F172A]/45 to-[#0F172A]/60"
        />

        <div className="relative z-10 pt-4 sm:pt-8">
          <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-slate-200">
            04 / More Than A Classroom
          </p>
          <h2 className="mt-4 font-editorial text-[clamp(2.25rem,5.5vw,4.25rem)] font-normal leading-[1.02] tracking-tight">
            A PLACE TO
            <span className="block text-[#FBBF24] mt-1">BELONG.</span>
          </h2>
        </div>

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-6 pt-12">
          <div className="text-xs sm:text-sm text-slate-200 space-y-1 max-w-md leading-relaxed">
            <p>Connect students, teachers, and parents every day.</p>
            <p>Make attendance, grades, and communication effortless.</p>
            <p>This is your school community, unified.</p>
          </div>
          <Link
            href="/parent/dashboard"
            className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-[4px] bg-[#FBBF24] hover:bg-[#F59E0B] text-[#0F172A] text-xs font-semibold transition-colors self-start sm:self-auto"
          >
            Experience Parent Portal <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* 05 / IN YOUR CORNER — Quick Guidance List (Matches Image 4) */}
      <section className="py-14 sm:py-20 lg:py-24 bg-white w-full px-4 sm:px-8 md:px-12 lg:px-16 xl:px-20 2xl:px-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-5">
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#2563EB] font-medium">
              05 / In Your Corner
            </p>
            <h2 className="mt-4 font-editorial text-[clamp(1.9rem,4vw,3.15rem)] font-normal text-[#0F172A] leading-[1.08]">
              A little guidance.
              <span className="block italic text-[#2563EB] mt-1">
                A lot of possibility.
              </span>
            </h2>
            <p className="mt-4 text-sm text-[#64748B] leading-relaxed">
              You bring your school&apos;s vision.
              <br />
              We&apos;ll bring the digital infrastructure.
            </p>
          </div>

          <div className="lg:col-span-7 divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
            {[
              {
                title: "Admin Dashboard",
                desc: "School-wide analytics, student & teacher CRUD, and fee reports.",
                href: "/admin/dashboard",
                icon: ShieldCheck,
              },
              {
                title: "Teacher Workspace",
                desc: "Class rosters, daily attendance marking, exam grading, and PTMs.",
                href: "/teacher/dashboard",
                icon: BookOpen,
              },
              {
                title: "Parent Portal",
                desc: "Child attendance calendar, exam results, fee receipts, and reviews.",
                href: "/parent/dashboard",
                icon: Users,
              },
              {
                title: "Demo Login & Credentials",
                desc: "Sign in with admin, teacher, or parent demo credentials.",
                href: "#login",
                icon: HelpCircle,
              },
            ].map((row) => {
              const Icon = row.icon;
              if (row.href === "#login") {
                return (
                  <button
                    key={row.title}
                    type="button"
                    onClick={() => setLoginOpen(true)}
                    className="w-full py-5 px-2 flex items-center justify-between gap-4 text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-4">
                      <Icon className="w-5 h-5 text-[#2563EB] shrink-0" />
                      <div>
                        <p className="text-sm font-semibold text-[#111827] group-hover:text-[#2563EB] transition-colors">
                          {row.title}
                        </p>
                        <p className="text-xs text-[#64748B] mt-0.5">{row.desc}</p>
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[#2563EB] shrink-0" />
                  </button>
                );
              }
              return (
                <Link
                  key={row.title}
                  href={row.href}
                  className="py-5 px-2 flex items-center justify-between gap-4 hover:bg-[#F8FAFC] transition-colors group"
                >
                  <div className="flex items-center gap-4">
                    <Icon className="w-5 h-5 text-[#2563EB] shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-[#111827] group-hover:text-[#2563EB] transition-colors">
                        {row.title}
                      </p>
                      <p className="text-xs text-[#64748B] mt-0.5">{row.desc}</p>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[#2563EB] shrink-0" />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Blue CTA Banner (Matches Image 5 Top) */}
      <section className="bg-[#1D4ED8] text-white py-16 sm:py-24 text-center w-full px-4 sm:px-8 md:px-12 lg:px-16 xl:px-20 2xl:px-28">
        <p className="text-[10px] font-mono uppercase tracking-[0.26em] text-blue-200">
          Your Future School Is Closer Than You Think
        </p>
        <h2 className="mt-4 font-editorial text-[clamp(2rem,4.8vw,3.75rem)] font-normal leading-[1.06]">
          LET&apos;S WRITE
          <span className="block italic mt-1">WHAT&apos;S NEXT.</span>
        </h2>
        <div className="mt-8">
          <button
            onClick={() => setLoginOpen(true)}
            className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-[4px] bg-[#FBBF24] hover:bg-[#F59E0B] text-[#0F172A] text-xs font-semibold transition-colors cursor-pointer"
          >
            Launch Demo Dashboard <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
        <p className="mt-4 font-editorial italic text-xs text-blue-200">
          Interactive frontend demo · No setup required.
        </p>
      </section>

      {/* Deep Navy Editorial Footer (Matches Image 5 Bottom) */}
      <footer
        id="contact"
        className="bg-[#0F172A] text-slate-300 pt-14 pb-10 w-full px-4 sm:px-8 md:px-12 lg:px-16 xl:px-20 2xl:px-28"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-10 border-b border-slate-800">
          <div>
            <span className="font-editorial text-xl tracking-wide text-white block">
              EDUMANAGE
            </span>
            <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-slate-400">
              Modern School ERP
            </span>
          </div>

          <p className="font-editorial text-sm sm:text-base text-slate-200">
            Big possibilities. Right here in your school.
          </p>

          <button
            onClick={() => setLoginOpen(true)}
            className="inline-flex items-center gap-1.5 pb-1 border-b border-[#FBBF24] text-[#FBBF24] text-xs font-semibold self-start md:self-auto cursor-pointer"
          >
            Let&apos;s talk <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 py-10">
          <div>
            <h4 className="text-[10px] font-mono uppercase tracking-[0.2em] text-slate-400 mb-3">
              Portals
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/admin/dashboard" className="hover:text-white transition-colors">
                  Admin Dashboard
                </Link>
              </li>
              <li>
                <Link href="/teacher/dashboard" className="hover:text-white transition-colors">
                  Teacher Workspace
                </Link>
              </li>
              <li>
                <Link href="/parent/dashboard" className="hover:text-white transition-colors">
                  Parent Portal
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[10px] font-mono uppercase tracking-[0.2em] text-slate-400 mb-3">
              Core Modules
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/admin/students" className="hover:text-white transition-colors">
                  Student Management
                </Link>
              </li>
              <li>
                <Link href="/admin/teachers" className="hover:text-white transition-colors">
                  Teacher Directory
                </Link>
              </li>
              <li>
                <Link href="/admin/fees" className="hover:text-white transition-colors">
                  Fees &amp; Receipts
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[10px] font-mono uppercase tracking-[0.2em] text-slate-400 mb-3">
              Contact
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                <span>142 MG Road, Indiranagar, Bengaluru</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                <span>+91 80 4120 8800</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                <span>hello@edumanage.demo</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[10px] font-mono uppercase tracking-[0.2em] text-slate-400 mb-3">
              A Unified Platform
            </h4>
            <p className="font-editorial italic text-sm text-slate-300 leading-relaxed">
              Different roles.
              <br />
              Shared clarity.
              <br />
              Your school is here.
            </p>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
          <p>&copy; 2026 EduManage School ERP. All rights reserved.</p>
          <p>Frontend Demo Edition</p>
        </div>
      </footer>

      <DemoLoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />

      {/* Persistent Glassmorphic Mouse + Down Arrow (slowly disappears as page goes down) */}
      <div
        style={{ opacity: scrollCueOpacity }}
        className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-30 transition-all duration-700 ease-out ${
          scrollCueOpacity <= 0.04 ? "pointer-events-none translate-y-2" : "translate-y-0"
        }`}
      >
        <button
          type="button"
          onClick={() =>
            window.scrollBy({
              top: window.innerHeight * 0.85,
              behavior: "smooth",
            })
          }
          aria-label="Scroll down"
          className="group inline-flex flex-col items-center gap-1.5 cursor-pointer focus:outline-none"
        >
          <span className="w-6 h-10 rounded-full bg-[#0F172A]/40 backdrop-blur-xl border border-white/35 shadow-[0_8px_28px_rgba(37,99,235,0.22)] group-hover:border-[#FBBF24]/80 transition-colors flex items-start justify-center p-1.5">
            <span className="w-1 h-2 rounded-full bg-[#FBBF24] animate-bounce" />
          </span>
          <ChevronDown className="w-4 h-4 text-[#FBBF24] drop-shadow-[0_2px_6px_rgba(15,23,42,0.5)] animate-bounce" />
        </button>
      </div>
    </div>
  );
}
