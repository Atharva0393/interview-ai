"use client";

import React, { useRef, useCallback } from "react";
import {
  FileText,
  Brain,
  Video,
  BarChart3,
  History,
  Sparkles,
} from "lucide-react";
import { motion, useReducedMotion, type Variants } from "framer-motion";

// ─── Shared Animation Constants ──────────────────────────────────
const STAGGER_DELAY = 0.12;
const ENTRANCE_DURATION = 0.7;
const EASING = [0.22, 1, 0.36, 1] as const;

// ─── Motion Variants ─────────────────────────────────────────────
const cardVariants: Variants = {
  hidden: { opacity: 0, y: 24, scale: 0.98 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      delay: i * STAGGER_DELAY,
      duration: ENTRANCE_DURATION,
      ease: EASING,
    },
  }),
  hover: {
    y: -6,
    scale: 1.01,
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

// ─── Cursor-Relative Spotlight Hook ──────────────────────────────
function useSpotlight(enabled: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = React.useState({ x: 50, y: 50, active: false });

  const onMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      // Ignore touch devices to avoid sticky hover states
      if (!enabled || e.pointerType === "touch") return;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      setPos({
        x: ((e.clientX - rect.left) / rect.width) * 100,
        y: ((e.clientY - rect.top) / rect.height) * 100,
        active: true,
      });
    },
    [enabled],
  );

  const onLeave = useCallback(() => {
    setPos((p) => ({ ...p, active: false }));
  }, []);

  return { ref, pos, onMove, onLeave };
}

// ─── Reusable FeatureCard Wrapper ────────────────────────────────
interface FeatureCardProps {
  index: number;
  className: string;
  spotlightGradient: string;
  reducedMotion: boolean | null;
  children: React.ReactNode;
}

function FeatureCard({
  index,
  className,
  spotlightGradient,
  reducedMotion,
  children,
}: FeatureCardProps) {
  const motionDisabled = !!reducedMotion;
  const { ref, pos, onMove, onLeave } = useSpotlight(!motionDisabled);

  return (
    <motion.div
      ref={ref}
      custom={index}
      variants={cardVariants}
      initial={motionDisabled ? "visible" : "hidden"}
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      whileHover={motionDisabled ? undefined : "hover"}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`group relative overflow-hidden ${className}`}
      style={{ willChange: "transform" }}
    >
      {/* Interactive Cursor Spotlight */}
      {!motionDisabled && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-300"
          style={{
            opacity: pos.active ? 1 : 0,
            background: spotlightGradient.replace(
              "{X}",
              `${pos.x}%`,
            ).replace("{Y}", `${pos.y}%`),
          }}
        />
      )}

      {/* Card Content */}
      <div className="relative z-10 flex flex-col justify-between h-full">
        {children}
      </div>
    </motion.div>
  );
}

// ─── Animated Icon Container ─────────────────────────────────────
interface AnimatedIconProps {
  bgClass: string;
  colorClass: string;
  children: React.ReactNode;
  glowClass?: string;
  reducedMotion: boolean | null;
}

function AnimatedIcon({
  bgClass,
  colorClass,
  children,
  glowClass = "",
  reducedMotion,
}: AnimatedIconProps) {
  const motionDisabled = !!reducedMotion;

  return (
    <motion.div
      variants={motionDisabled ? undefined : iconVariants}
      className={`relative w-12 h-12 rounded-2xl ${bgClass} ${colorClass} flex items-center justify-center transition-all duration-300 ${glowClass}`}
    >
      {/* Subtle floating micro-motion */}
      <motion.div
        animate={
          motionDisabled
            ? undefined
            : {
                y: [0, -2, 0],
              }
        }
        transition={{
          duration: 5,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="flex items-center justify-center"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

// ─── Main Component ──────────────────────────────────────────────
export function BentoFeatures() {
  const reducedMotion = useReducedMotion();

  return (
    <section id="features" className="w-full py-16 sm:py-24 bg-[#F8FAFC]">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        {/* Section Header */}
        <motion.div
          className="text-center max-w-3xl mx-auto mb-14 sm:mb-18 space-y-4"
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.6, ease: EASING }}
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-100 text-[#0879C9] text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Product Architecture</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
            Engineered For Every Stage <br className="hidden sm:inline" />
            Of Your Interview Prep
          </h2>
          <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
            Move beyond generic mock interview scripts with role-aware AI
            evaluation, genuine audio telemetry, and deep technical scoring.
          </p>
        </motion.div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-12 gap-6">
          {/* ─── Card 1: Resume Intelligence (Span 7 - White) ─── */}
          <FeatureCard
            index={0}
            className="lg:col-span-7 bg-white rounded-3xl p-8 border border-slate-200/90 shadow-xs hover:shadow-xl hover:border-slate-300 transition-all duration-300"
            spotlightGradient="radial-gradient(circle 280px at {X} {Y}, rgba(8, 121, 201, 0.08), transparent 70%)"
            reducedMotion={reducedMotion}
          >
            <div className="space-y-4">
              <AnimatedIcon
                bgClass="bg-sky-50 group-hover:bg-sky-100/80"
                colorClass="text-[#0879C9]"
                glowClass="group-hover:shadow-md group-hover:shadow-sky-500/10"
                reducedMotion={reducedMotion}
              >
                <FileText className="w-6 h-6" />
              </AnimatedIcon>
              <div className="inline-block px-3 py-1 rounded-full bg-sky-100 text-[#0879C9] text-[11px] font-bold uppercase tracking-wide">
                Document Parsing &amp; OCR
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Resume Intelligence &amp; Skill Extraction
              </h3>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Upload your resume in PDF, DOCX, TXT, or Markdown. Our dual
                pipeline handles both digital text extraction and automated OCR
                fallback for scanned resumes to calibrate your exact candidate
                profile.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                {
                  label: "Formats",
                  value: "PDF, DOCX, TXT, MD",
                  cls: "text-slate-900",
                },
                {
                  label: "Fallback",
                  value: "OCR Engine Enabled",
                  cls: "text-[#0879C9]",
                },
                {
                  label: "Grounding",
                  value: "Zero False Analysis",
                  cls: "text-emerald-700",
                  extraCls: "col-span-2 sm:col-span-1",
                },
              ].map((tile) => (
                <div
                  key={tile.label}
                  className={`p-3 rounded-xl bg-slate-50 border border-slate-100 transition-all duration-200 hover:bg-sky-50/70 hover:border-sky-200 hover:-translate-y-0.5 hover:shadow-2xs ${tile.extraCls ?? ""}`}
                >
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">
                    {tile.label}
                  </span>
                  <span className={`text-xs font-extrabold ${tile.cls}`}>
                    {tile.value}
                  </span>
                </div>
              ))}
            </div>
          </FeatureCard>

          {/* ─── Card 2: Personalized Questions (Span 5 - Deep Navy) ─── */}
          <FeatureCard
            index={1}
            className="lg:col-span-5 bg-[#092C4C] text-white rounded-3xl p-8 border border-sky-900/40 shadow-xs hover:shadow-2xl hover:border-sky-700/50 transition-all duration-300"
            spotlightGradient="radial-gradient(circle 280px at {X} {Y}, rgba(199, 255, 77, 0.12), rgba(8, 121, 201, 0.08) 50%, transparent 75%)"
            reducedMotion={reducedMotion}
          >
            <div className="space-y-4">
              <AnimatedIcon
                bgClass="bg-white/10 group-hover:bg-white/15"
                colorClass="text-[#C7FF4D]"
                glowClass="group-hover:shadow-[0_0_24px_rgba(199,255,77,0.3)]"
                reducedMotion={reducedMotion}
              >
                <Brain className="w-6 h-6" />
              </AnimatedIcon>
              <div className="inline-block px-3 py-1 rounded-full bg-[#C7FF4D]/20 text-[#C7FF4D] text-[11px] font-bold uppercase tracking-wide">
                Role-Calibrated AI
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Personalized Questions
              </h3>
              <p className="text-sky-100/80 text-sm leading-relaxed">
                Choose from Frontend, Backend, DevOps, Data Analyst, Machine
                Learning, or System Design. Questions are dynamically generated
                to challenge your exact level of seniority.
              </p>
            </div>

            <div className="mt-8 p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2 group-hover:bg-white/[0.07] group-hover:border-white/15 transition-all duration-300">
              {[
                {
                  label: "Role Calibration",
                  value: "100% Role-Specific",
                  cls: "text-[#C7FF4D]",
                },
                {
                  label: "Difficulty Levels",
                  value: "Junior → Staff",
                  cls: "text-white",
                },
                {
                  label: "Model Verification",
                  value: "Gemini 2.5 + Grounded Fallback",
                  cls: "text-white",
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between text-xs"
                >
                  <span className="text-sky-200">{row.label}</span>
                  <span className={`${row.cls} font-bold`}>{row.value}</span>
                </div>
              ))}
            </div>
          </FeatureCard>

          {/* ─── Card 3: Live Mock Interviews (Span 4 - Sky Blue) ─── */}
          <FeatureCard
            index={2}
            className="lg:col-span-4 bg-gradient-to-br from-[#0879C9] to-[#0B8FD8] text-white rounded-3xl p-8 border border-sky-400/30 shadow-xs hover:shadow-2xl hover:border-sky-300/60 transition-all duration-300"
            spotlightGradient="radial-gradient(circle 280px at {X} {Y}, rgba(255, 255, 255, 0.16), transparent 70%)"
            reducedMotion={reducedMotion}
          >
            <div className="space-y-4">
              <AnimatedIcon
                bgClass="bg-white group-hover:bg-sky-50"
                colorClass="text-[#0879C9]"
                glowClass="group-hover:shadow-lg group-hover:shadow-black/15"
                reducedMotion={reducedMotion}
              >
                <Video className="w-6 h-6" />
              </AnimatedIcon>
              <div className="inline-block px-3 py-1 rounded-full bg-white/20 text-white text-[11px] font-bold uppercase tracking-wide">
                Interactive Room
              </div>
              <h3 className="text-2xl font-extrabold text-white tracking-tight">
                Live Voice &amp; Video Room
              </h3>
              <p className="text-sky-100 text-sm leading-relaxed">
                Practice answering aloud with browser speech transcription, vocal
                pacing waveforms, and MediaPipe computer vision gaze tracking.
              </p>
            </div>

            <div className="mt-8 pt-4 border-t border-white/20 flex items-center justify-between text-xs font-semibold">
              <span className="text-white/90">Speech-to-Text Transcripts</span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-[#C7FF4D] font-bold group-hover:bg-white/25 transition-colors">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C7FF4D] animate-pulse" />
                Real-Time
              </span>
            </div>
          </FeatureCard>

          {/* ─── Card 4: Performance Intelligence (Span 4 - Lime) ─── */}
          <FeatureCard
            index={3}
            className="lg:col-span-4 bg-[#C7FF4D] text-[#092C4C] rounded-3xl p-8 border border-black/10 shadow-xs hover:shadow-2xl hover:border-black/20 transition-all duration-300"
            spotlightGradient="radial-gradient(circle 280px at {X} {Y}, rgba(9, 44, 76, 0.08), transparent 70%)"
            reducedMotion={reducedMotion}
          >
            <div className="space-y-4">
              <AnimatedIcon
                bgClass="bg-[#092C4C] group-hover:bg-[#07243e]"
                colorClass="text-[#C7FF4D]"
                glowClass="group-hover:shadow-md group-hover:shadow-black/20"
                reducedMotion={reducedMotion}
              >
                <BarChart3 className="w-6 h-6" />
              </AnimatedIcon>
              <div className="inline-block px-3 py-1 rounded-full bg-[#092C4C]/10 text-[#092C4C] text-[11px] font-black uppercase tracking-wide">
                Deep Analytics
              </div>
              <h3 className="text-2xl font-black text-[#092C4C] tracking-tight">
                Performance Intelligence
              </h3>
              <p className="text-[#092C4C]/80 text-sm font-medium leading-relaxed">
                Receive comprehensive scores across technical accuracy,
                communication clarity, speaking pace (WPM), and STAR response
                structuring.
              </p>
            </div>

            <div className="mt-8 bg-[#092C4C] text-white rounded-2xl p-4 space-y-1.5 group-hover:shadow-md group-hover:-translate-y-0.5 transition-all duration-300">
              <div className="text-[10px] font-bold uppercase text-[#C7FF4D] tracking-wider">
                Key Output
              </div>
              <div className="text-xs font-bold leading-tight">
                STAR Framework Actionable Breakdown
              </div>
            </div>
          </FeatureCard>

          {/* ─── Card 5: Interview History (Span 4 - White) ─── */}
          <FeatureCard
            index={4}
            className="lg:col-span-4 bg-white rounded-3xl p-8 border border-slate-200/90 shadow-xs hover:shadow-xl hover:border-slate-300 transition-all duration-300"
            spotlightGradient="radial-gradient(circle 280px at {X} {Y}, rgba(8, 121, 201, 0.07), transparent 70%)"
            reducedMotion={reducedMotion}
          >
            <div className="space-y-4">
              <AnimatedIcon
                bgClass="bg-stone-100 group-hover:bg-sky-50"
                colorClass="text-slate-800 group-hover:text-[#0879C9]"
                glowClass="group-hover:shadow-md group-hover:shadow-sky-500/10"
                reducedMotion={reducedMotion}
              >
                <History className="w-6 h-6" />
              </AnimatedIcon>
              <div className="inline-block px-3 py-1 rounded-full bg-stone-100 text-slate-700 text-[11px] font-bold uppercase tracking-wide">
                Longitudinal Growth
              </div>
              <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                Interview History &amp; Trends
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Track your historical session scores, identify recurring
                knowledge gaps, and monitor your confidence curve before real
                company interviews.
              </p>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-700 font-semibold">
              <span>Historical Session Logs</span>
              <span className="text-[#0879C9] font-bold group-hover:underline">
                Durable Storage
              </span>
            </div>
          </FeatureCard>
        </div>
      </div>
    </section>
  );
}
