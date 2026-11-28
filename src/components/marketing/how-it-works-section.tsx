"use client";

import React from "react";
import {
  FileText,
  Sliders,
  Video,
  Award,
  Sparkles,
  CheckCircle2,
  Mic,
  Camera,
  Cpu,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { motion, useReducedMotion, type Variants } from "framer-motion";

// ─── Animation Constants ──────────────────────────────────────────
const EASING = [0.22, 1, 0.36, 1] as const;
const STAGGER_DELAY = 0.12;

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 24, scale: 0.98 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      delay: i * STAGGER_DELAY,
      duration: 0.65,
      ease: EASING,
    },
  }),
  hover: {
    y: -7,
    scale: 1.012,
    transition: { duration: 0.35, ease: EASING },
  },
};

const iconVariants: Variants = {
  initial: { y: 0, scale: 1, rotate: 0 },
  hover: {
    y: -3,
    scale: 1.06,
    rotate: 2,
    transition: { duration: 0.3, ease: EASING },
  },
};

// ─── Miniature UI Previews for Each Step ──────────────────────────

/** Step 1: Resume & Skills Miniature Interface */
function ResumeIntelligencePreview({
  reducedMotion,
}: {
  reducedMotion: boolean | null;
}) {
  const skills = ["TypeScript", "React", "Go", "PostgreSQL"];

  return (
    <div className="relative w-full h-44 sm:h-48 rounded-2xl bg-gradient-to-b from-[#E7F4FF]/70 to-white/90 p-3.5 border border-[#0879C9]/15 flex flex-col justify-between overflow-hidden shadow-2xs group-hover:border-[#0879C9]/35 transition-colors">
      {/* Background document folded corner decoration */}
      <div className="absolute top-0 right-0 w-8 h-8 bg-sky-200/50 border-b border-l border-[#0879C9]/20 rounded-bl-xl pointer-events-none" />

      {/* Miniature Document Header */}
      <div className="flex items-center justify-between pb-2 border-b border-sky-100">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-[#0879C9] text-white flex items-center justify-center shadow-2xs">
            <FileText className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="text-[11px] font-extrabold text-slate-900 leading-none">
              candidate_resume.pdf
            </div>
            <div className="text-[9px] text-[#0879C9] font-semibold mt-0.5">
              OCR Engine Verified
            </div>
          </div>
        </div>
        <span className="flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70">
          <CheckCircle2 className="w-2.5 h-2.5" />
          Parsed
        </span>
      </div>

      {/* Extracted Profile Snippet */}
      <div className="bg-white rounded-xl p-2.5 border border-slate-100 shadow-2xs space-y-1.5 transition-transform duration-300 group-hover:-translate-y-0.5">
        <div className="flex items-center justify-between">
          <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
            Detected Candidate Profile
          </span>
          <span className="text-[9px] font-extrabold text-[#0879C9]">94% Match</span>
        </div>
        <div className="text-xs font-black text-slate-900 leading-none">
          Staff Backend &amp; Distributed Systems
        </div>

        {/* Skill Tags */}
        <div className="flex flex-wrap gap-1 pt-1">
          {skills.map((skill, idx) => (
            <motion.span
              key={skill}
              initial={reducedMotion ? undefined : { opacity: 0, scale: 0.8 }}
              whileInView={reducedMotion ? undefined : { opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 + idx * 0.08, duration: 0.3 }}
              className="px-2 py-0.5 rounded-md bg-sky-50 text-[10px] font-bold text-[#0879C9] border border-sky-100/80 transition-colors group-hover:bg-[#0879C9] group-hover:text-white"
            >
              {skill}
            </motion.span>
          ))}
        </div>
      </div>

      {/* Dual Pipeline Status Bar */}
      <div className="flex items-center justify-between text-[10px] font-semibold text-slate-500 pt-1">
        <span>Dual Pipeline: Text + OCR</span>
        <span className="text-emerald-700 font-extrabold">Zero False Analysis</span>
      </div>
    </div>
  );
}

/** Step 2: Personalized Interview Configuration Miniature Interface */
function InterviewConfigPreview({
  reducedMotion,
}: {
  reducedMotion: boolean | null;
}) {
  return (
    <div className="relative w-full h-44 sm:h-48 rounded-2xl bg-[#062038] p-3.5 border border-sky-800/40 flex flex-col justify-between overflow-hidden shadow-2xs group-hover:border-sky-600/50 transition-colors">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-2 border-b border-sky-900/60">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#C7FF4D] animate-pulse" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-sky-200">
            Target Role Calibrated
          </span>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-[#C7FF4D]/20 text-[#C7FF4D] text-[9px] font-extrabold border border-[#C7FF4D]/30">
          Gemini 2.5
        </span>
      </div>

      {/* Configuration Chips & Panels */}
      <div className="space-y-2">
        {/* Selected Role Chip */}
        <div className="flex items-center justify-between p-2 rounded-xl bg-white/5 border border-white/10 group-hover:bg-white/10 transition-colors">
          <div className="flex items-center gap-2">
            <Cpu className="w-3.5 h-3.5 text-[#C7FF4D]" />
            <span className="text-xs font-bold text-white">Frontend Developer</span>
          </div>
          <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-[#C7FF4D] text-[#092C4C]">
            Selected
          </span>
        </div>

        {/* Level & Duration Chips */}
        <div className="grid grid-cols-2 gap-1.5">
          <div className="p-1.5 rounded-lg bg-white/5 border border-white/10 text-center">
            <span className="text-[9px] text-sky-300 block">Seniority</span>
            <span className="text-[11px] font-extrabold text-white">Senior → Staff</span>
          </div>
          <div className="p-1.5 rounded-lg bg-white/5 border border-white/10 text-center">
            <span className="text-[9px] text-sky-300 block">Session Length</span>
            <span className="text-[11px] font-extrabold text-[#C7FF4D]">30 Mins (5 Qs)</span>
          </div>
        </div>
      </div>

      {/* Technical Focus Tags */}
      <div className="flex items-center gap-1.5 text-[9px] font-semibold text-sky-200/90 pt-1">
        <span className="text-sky-400">Focus:</span>
        <span className="px-1.5 py-0.5 rounded bg-sky-950 text-sky-200 border border-sky-800">
          Architecture
        </span>
        <span className="px-1.5 py-0.5 rounded bg-sky-950 text-sky-200 border border-sky-800">
          Concurrency
        </span>
        <span className="px-1.5 py-0.5 rounded bg-sky-950 text-sky-200 border border-sky-800">
          STAR
        </span>
      </div>
    </div>
  );
}

/** Step 3: Live Interview Room Miniature Interface */
function LiveRoomPreview({
  reducedMotion,
}: {
  reducedMotion: boolean | null;
}) {
  const bars = [30, 60, 90, 45, 80, 100, 65, 40, 75, 95, 50, 70, 85, 40, 60];

  return (
    <div className="relative w-full h-44 sm:h-48 rounded-2xl bg-[#0766AB] p-3.5 border border-white/25 flex flex-col justify-between overflow-hidden shadow-2xs group-hover:border-white/45 transition-colors">
      {/* Top Bar with Live Tag */}
      <div className="flex items-center justify-between pb-2 border-b border-white/20">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-md bg-white text-[#0879C9] flex items-center justify-center">
            <Camera className="w-3 h-3" />
          </div>
          <span className="text-[10px] font-bold text-white tracking-wide">
            Webcam &amp; Vocal Telemetry
          </span>
        </div>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/20 text-[#C7FF4D] text-[9px] font-black border border-white/30">
          <span className="w-1.5 h-1.5 rounded-full bg-[#C7FF4D] animate-ping" />
          LIVE
        </span>
      </div>

      {/* Question Snippet */}
      <div className="p-2 rounded-xl bg-black/20 backdrop-blur-xs border border-white/15 space-y-1">
        <div className="text-[9px] font-extrabold uppercase text-[#C7FF4D] tracking-wider">
          Adaptive Question 02 of 05
        </div>
        <div className="text-[11px] font-bold text-white leading-tight line-clamp-1">
          &quot;How do you optimize high-throughput DB writes?&quot;
        </div>
      </div>

      {/* Simulated Live Audio Waveform */}
      <div className="p-2 rounded-xl bg-black/25 border border-white/10 flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-[9px] text-sky-100 font-semibold">
          <span className="flex items-center gap-1">
            <Mic className="w-2.5 h-2.5 text-[#C7FF4D]" />
            Speech Pacing: 138 WPM
          </span>
          <span className="text-[#C7FF4D] font-mono">00:04:12</span>
        </div>

        {/* Waveform bars */}
        <div className="flex items-center justify-between h-5 px-1">
          {bars.map((h, i) => (
            <motion.div
              key={i}
              className={`w-1 rounded-full ${i % 3 === 0 ? "bg-[#C7FF4D]" : "bg-white"}`}
              animate={
                reducedMotion
                  ? undefined
                  : {
                      height: [`${h * 0.3}%`, `${h}%`, `${h * 0.4}%`],
                    }
              }
              transition={{
                duration: 1.2,
                repeat: Infinity,
                delay: i * 0.08,
                ease: "easeInOut",
              }}
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
      </div>

      {/* Gaze tracking footer */}
      <div className="flex items-center justify-between text-[9px] font-bold text-sky-100">
        <span>MediaPipe Gaze: Center</span>
        <span className="text-[#C7FF4D]">0 Filler Words</span>
      </div>
    </div>
  );
}

/** Step 4: Performance Intelligence Miniature Interface */
function PerformanceReportPreview({
  reducedMotion,
}: {
  reducedMotion: boolean | null;
}) {
  return (
    <div className="relative w-full h-44 sm:h-48 rounded-2xl bg-[#092C4C] p-3.5 border border-black/20 flex flex-col justify-between overflow-hidden shadow-md group-hover:border-[#092C4C] transition-colors">
      {/* Top Header with Circular Ring */}
      <div className="flex items-center justify-between pb-2 border-b border-white/10">
        <div className="flex items-center gap-2">
          {/* Circular Score Ring */}
          <div className="relative w-8 h-8 flex items-center justify-center">
            <svg className="w-8 h-8 -rotate-90" viewBox="0 0 36 36">
              <circle
                cx="18"
                cy="18"
                r="14"
                fill="none"
                stroke="rgba(255,255,255,0.15)"
                strokeWidth="3.5"
              />
              <motion.circle
                cx="18"
                cy="18"
                r="14"
                fill="none"
                stroke="#C7FF4D"
                strokeWidth="3.5"
                strokeDasharray="88, 100"
                strokeLinecap="round"
                initial={reducedMotion ? undefined : { strokeDasharray: "0, 100" }}
                whileInView={reducedMotion ? undefined : { strokeDasharray: "88, 100" }}
                viewport={{ once: true }}
                transition={{ duration: 1.2, ease: EASING }}
              />
            </svg>
            <span className="absolute text-[10px] font-black text-[#C7FF4D]">88</span>
          </div>
          <div>
            <div className="text-[11px] font-black text-white leading-none">
              Senior Readiness
            </div>
            <div className="text-[9px] text-[#C7FF4D] font-bold mt-0.5">
              Score: 88 / 100
            </div>
          </div>
        </div>
        <span className="text-[9px] font-extrabold px-2 py-0.5 rounded-full bg-[#C7FF4D] text-[#092C4C]">
          STAR Verified
        </span>
      </div>

      {/* Breakdown Progress Bars */}
      <div className="space-y-1.5 my-1">
        <div>
          <div className="flex justify-between text-[9px] font-bold text-sky-200 mb-0.5">
            <span>Technical Depth</span>
            <span className="text-[#C7FF4D]">92%</span>
          </div>
          <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
            <motion.div
              className="bg-[#C7FF4D] h-full rounded-full"
              initial={reducedMotion ? undefined : { width: "0%" }}
              whileInView={reducedMotion ? undefined : { width: "92%" }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, delay: 0.2, ease: EASING }}
              style={{ width: "92%" }}
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between text-[9px] font-bold text-sky-200 mb-0.5">
            <span>Communication Clarity</span>
            <span className="text-white">86%</span>
          </div>
          <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
            <motion.div
              className="bg-[#0879C9] h-full rounded-full"
              initial={reducedMotion ? undefined : { width: "0%" }}
              whileInView={reducedMotion ? undefined : { width: "86%" }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, delay: 0.35, ease: EASING }}
              style={{ width: "86%" }}
            />
          </div>
        </div>
      </div>

      {/* STAR Framework Pills */}
      <div className="flex items-center justify-between pt-1 border-t border-white/10 text-[9px] font-bold text-white">
        <span className="text-sky-300">STAR Breakdown:</span>
        <div className="flex gap-1">
          <span className="px-1.5 py-0.2 rounded bg-[#C7FF4D] text-[#092C4C]">S</span>
          <span className="px-1.5 py-0.2 rounded bg-[#C7FF4D] text-[#092C4C]">T</span>
          <span className="px-1.5 py-0.2 rounded bg-[#C7FF4D] text-[#092C4C]">A</span>
          <span className="px-1.5 py-0.2 rounded bg-[#C7FF4D] text-[#092C4C]">R</span>
        </div>
      </div>
    </div>
  );
}

// ─── Step Metadata Definition ─────────────────────────────────────
const STEPS = [
  {
    step: "01",
    tag: "Resume & Skills",
    title: "Build Your Profile",
    description:
      "Upload your resume in PDF, Word, or Markdown. Our document processor extracts technical skills, projects, and target role criteria.",
    icon: FileText,
    theme: {
      cardBg: "bg-white",
      cardBorder: "border-[#E5ECF3] hover:border-[#0879C9]/50",
      stepColor: "text-[#0879C9]/30 group-hover:text-[#0879C9]",
      tagBg: "bg-[#E7F4FF] text-[#0879C9] border-[#0879C9]/20",
      iconBg: "bg-[#E7F4FF] text-[#0879C9] border-[#0879C9]/20",
      titleColor: "text-[#092C4C]",
      descColor: "text-[#526581]",
      footerBorder: "border-slate-100",
      stepIndicator: "text-[#0879C9]",
      dotColor: "bg-[#0879C9]",
      shadow: "shadow-xs hover:shadow-xl",
    },
    Preview: ResumeIntelligencePreview,
  },
  {
    step: "02",
    tag: "Role & Difficulty",
    title: "Configure Your Interview",
    description:
      "Select your role (Frontend, Backend, ML, DevOps, etc.), target seniority level, duration, and specific technical focus areas.",
    icon: Sliders,
    theme: {
      cardBg: "bg-[#092C4C]",
      cardBorder: "border-sky-900/40 hover:border-sky-700/60",
      stepColor: "text-white/20 group-hover:text-[#C7FF4D]",
      tagBg: "bg-[#C7FF4D]/20 text-[#C7FF4D] border-[#C7FF4D]/30",
      iconBg: "bg-white/10 text-[#C7FF4D] border-white/15",
      titleColor: "text-white",
      descColor: "text-sky-100/80",
      footerBorder: "border-white/10",
      stepIndicator: "text-[#C7FF4D]",
      dotColor: "bg-[#C7FF4D]",
      shadow: "shadow-xs hover:shadow-2xl",
    },
    Preview: InterviewConfigPreview,
  },
  {
    step: "03",
    tag: "Interactive Session",
    title: "Enter the Practice Room",
    description:
      "Engage in an adaptive mock interview with voice playback, speech transcription, vocal pacing telemetry, and webcam presence analytics.",
    icon: Video,
    theme: {
      cardBg: "bg-gradient-to-br from-[#0879C9] to-[#0B8FD8]",
      cardBorder: "border-sky-400/30 hover:border-sky-200/60",
      stepColor: "text-white/30 group-hover:text-white",
      tagBg: "bg-white/20 text-white border-white/30",
      iconBg: "bg-white text-[#0879C9] border-white/40",
      titleColor: "text-white",
      descColor: "text-sky-100",
      footerBorder: "border-white/20",
      stepIndicator: "text-white",
      dotColor: "bg-[#C7FF4D]",
      shadow: "shadow-xs hover:shadow-2xl",
    },
    Preview: LiveRoomPreview,
  },
  {
    step: "04",
    tag: "Comprehensive Report",
    title: "Review Performance",
    description:
      "Receive deep actionable feedback structured around the STAR method, technical depth, communication clarity, and improvement recommendations.",
    icon: Award,
    theme: {
      cardBg: "bg-[#C7FF4D]",
      cardBorder: "border-black/10 hover:border-black/25",
      stepColor: "text-[#092C4C]/25 group-hover:text-[#092C4C]",
      tagBg: "bg-[#092C4C]/10 text-[#092C4C] border-[#092C4C]/15 font-black",
      iconBg: "bg-[#092C4C] text-[#C7FF4D] border-black/10",
      titleColor: "text-[#092C4C]",
      descColor: "text-[#092C4C]/85",
      footerBorder: "border-black/10",
      stepIndicator: "text-[#092C4C]",
      dotColor: "bg-[#092C4C]",
      shadow: "shadow-xs hover:shadow-xl",
    },
    Preview: PerformanceReportPreview,
  },
];

// ─── Main Component ──────────────────────────────────────────────
export function HowItWorksSection() {
  const reducedMotion = useReducedMotion();

  return (
    <section
      id="how-it-works"
      className="w-full py-20 sm:py-28 bg-[#F8FAFC] border-t border-[#E5ECF3] relative overflow-hidden"
    >
      {/* Subtle background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[500px] bg-sky-100/30 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        {/* Section Header */}
        <motion.div
          className="text-center max-w-3xl mx-auto mb-16 sm:mb-20 space-y-4"
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.6, ease: EASING }}
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E5ECF3] text-[#092C4C] text-xs font-bold uppercase tracking-wider shadow-2xs">
            <Sparkles className="w-3.5 h-3.5 text-[#0879C9]" />
            <span>Structured Process</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold text-[#101828] tracking-tight leading-tight">
            How InterviewAI Works
          </h2>

          <p className="text-[#526581] text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
            From resume upload to final evaluation in four straightforward,
            AI-calibrated steps.
          </p>

          {/* Sequential Process Breadcrumb on Desktop */}
          <div className="hidden sm:inline-flex items-center gap-2 pt-2 text-xs font-bold text-slate-500">
            <span>Profile</span>
            <ArrowRight className="w-3 h-3 text-[#0879C9]" />
            <span>Configure</span>
            <ArrowRight className="w-3 h-3 text-[#0879C9]" />
            <span>Practice</span>
            <ArrowRight className="w-3 h-3 text-[#0879C9]" />
            <span className="text-[#0879C9]">Review</span>
          </div>
        </motion.div>

        {/* Four Cards Grid with Connecting Pipeline */}
        <div className="relative">
          {/* Subtle Desktop Connector Line */}
          <div
            aria-hidden
            className="hidden lg:block absolute top-[52px] left-12 right-12 h-0.5 border-t-2 border-dashed border-slate-200/80 -z-0 pointer-events-none"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              const { theme, Preview } = step;

              return (
                <motion.div
                  key={step.step}
                  custom={idx}
                  variants={cardVariants}
                  initial={reducedMotion ? "visible" : "hidden"}
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.2 }}
                  whileHover={reducedMotion ? undefined : "hover"}
                  className={`group relative rounded-[2rem] p-6 sm:p-7 border flex flex-col justify-between transition-[box-shadow,border-color] duration-300 ${theme.cardBg} ${theme.cardBorder} ${theme.shadow}`}
                  style={{ willChange: "transform" }}
                >
                  {/* Card Header: Step Number, Category & Icon */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      {/* Big Modern Step Number */}
                      <span
                        className={`text-3xl font-black font-mono tracking-tighter transition-colors ${theme.stepColor}`}
                      >
                        {step.step}
                      </span>

                      {/* Animated Icon Container */}
                      <motion.div
                        variants={reducedMotion ? undefined : iconVariants}
                        className={`w-11 h-11 rounded-2xl border shadow-xs flex items-center justify-center transition-all ${theme.iconBg}`}
                      >
                        <Icon className="w-5 h-5" />
                      </motion.div>
                    </div>

                    {/* Category Label */}
                    <div className="mb-3">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${theme.tagBg}`}
                      >
                        {step.tag}
                      </span>
                    </div>

                    {/* Miniature Interactive UI Preview */}
                    <div className="my-4">
                      <Preview reducedMotion={reducedMotion} />
                    </div>

                    {/* Headline */}
                    <h3
                      className={`text-xl font-extrabold tracking-tight mb-2 ${theme.titleColor}`}
                    >
                      {step.title}
                    </h3>

                    {/* Supporting Description */}
                    <p
                      className={`text-xs sm:text-sm leading-relaxed ${theme.descColor}`}
                    >
                      {step.description}
                    </p>
                  </div>

                  {/* Card Footer: Step Progress Bar */}
                  <div
                    className={`mt-6 pt-4 border-t flex items-center justify-between text-xs font-bold ${theme.footerBorder}`}
                  >
                    <span className={theme.stepIndicator}>
                      Step {idx + 1} of 4
                    </span>
                    <div className="flex items-center gap-1.5">
                      {[0, 1, 2, 3].map((dot) => (
                        <span
                          key={dot}
                          className={`w-1.5 h-1.5 rounded-full transition-all ${
                            dot <= idx ? theme.dotColor : "bg-black/10"
                          } ${dot === idx ? "scale-125" : ""}`}
                        />
                      ))}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
