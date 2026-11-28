"use client";

import React from "react";
import Link from "next/link";
import {
  Sparkles,
  ArrowRight,
  CheckCircle,
  Video,
  FileCheck2,
  Brain,
  BarChart3,
  ChevronRight,
} from "lucide-react";
import { CloudLayers } from "@/components/marketing/cloud-layers";
import { TiltedGridHero } from "@/components/ui/tilted-grid-hero";
import { HERO_CYLINDER_CARDS } from "@/components/marketing/hero-card-images";
import { CapabilityStrip } from "@/components/marketing/capability-strip";
import { BentoFeatures } from "@/components/marketing/bento-features";
import { HowItWorksSection } from "@/components/marketing/how-it-works-section";

export default function LandingPage() {
  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] text-slate-900 selection:bg-[#0879C9] selection:text-white font-sans">
      {/* Outer wrapper giving generous margins to the hero container */}
      <div className="p-3 sm:p-4 lg:p-6">
        {/* Rounded Sky Hero Container */}
        <section className="relative w-full rounded-[2rem] sm:rounded-[2.5rem] lg:rounded-[3rem] overflow-hidden sky-hero-gradient text-white pt-5 pb-16 sm:pb-24 shadow-2xl">
          
          {/* Subtle atmospheric ambient glow */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/20 via-transparent to-black/10 pointer-events-none" />

          {/* Navigation Bar inside the Hero */}
          <header className="relative z-30 max-w-7xl mx-auto px-6 sm:px-10 flex items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-2xl bg-white text-[#0879C9] flex items-center justify-center shadow-lg transition-transform group-hover:scale-105">
                <Sparkles className="w-5 h-5 fill-current" />
              </div>
              <span className="font-extrabold text-xl tracking-tight text-white drop-shadow-xs">
                InterviewAI
              </span>
            </Link>

            {/* Centered Navigation Links */}
            <nav className="hidden md:flex items-center gap-1 bg-white/15 backdrop-blur-md px-5 py-2 rounded-full border border-white/25 shadow-sm text-xs font-semibold text-white">
              <Link
                href="#hero"
                className="px-3.5 py-1.5 rounded-full hover:bg-white/20 transition-colors"
              >
                Home
              </Link>
              <Link
                href="#features"
                className="px-3.5 py-1.5 rounded-full hover:bg-white/20 transition-colors"
              >
                Features
              </Link>
              <Link
                href="#how-it-works"
                className="px-3.5 py-1.5 rounded-full hover:bg-white/20 transition-colors"
              >
                How It Works
              </Link>
              <Link
                href="#about"
                className="px-3.5 py-1.5 rounded-full hover:bg-white/20 transition-colors"
              >
                About
              </Link>
            </nav>

            {/* Right Action Buttons */}
            <div className="flex items-center gap-3">
              <Link
                href="/dashboard"
                className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-full text-xs font-bold text-white hover:text-white/80 transition-colors"
              >
                Dashboard
              </Link>
              <Link
                href="/interview/setup"
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-[#C7FF4D] hover:bg-[#D6FF73] text-[#092C4C] text-xs font-extrabold tracking-tight transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] shadow-md shadow-black/10 cursor-pointer"
              >
                <span>Get Started</span>
              </Link>
            </div>
          </header>

          {/* Hero Content */}
          <div id="hero" className="relative z-20 max-w-4xl mx-auto px-6 pt-16 sm:pt-20 text-center space-y-6">
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.08] drop-shadow-sm">
              Walk Into Every Interview <br />
              <span className="text-[#C7FF4D] drop-shadow-sm">With Confidence.</span>
            </h1>

            <p className="text-white/90 text-base sm:text-lg lg:text-xl max-w-2xl mx-auto font-normal leading-relaxed drop-shadow-xs">
              Practice smarter with AI-powered technical interviews, personalized questions, real-time feedback, and intelligent performance analysis.
            </p>

            {/* CTA Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/interview/setup"
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 rounded-full bg-[#C7FF4D] hover:bg-[#D6FF73] text-[#092C4C] text-sm font-extrabold transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-black/15 cursor-pointer"
              >
                Start Practicing
              </Link>
              <Link
                href="#features"
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md text-white border border-white/30 text-sm font-bold transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              >
                Explore Features
              </Link>
            </div>
          </div>

          {/* 3D Cylindrical Curved Cards Stream (TiltedGridHero) */}
          <div className="relative z-20 mt-6 sm:mt-10 pb-8 w-full overflow-hidden">
            <TiltedGridHero
              images={HERO_CYLINDER_CARDS}
              speed={4.5}
              tileHeight={40}
              aspectRatio={16 / 9}
              gap={28}
              axis={50}
              curve={42}
              className="w-full h-[360px] sm:h-[430px] lg:h-[480px]"
            />
          </div>

          {/* Realistic Cloud Layers at base of hero */}
          <CloudLayers />
        </section>
      </div>

      {/* Brand & Capability Trust Strip */}
      <CapabilityStrip />

      {/* About / Product Positioning Section */}
      <section id="about" className="w-full py-20 sm:py-28 px-6 sm:px-8 max-w-5xl mx-auto text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold tracking-widest uppercase">
          <span className="w-1.5 h-1.5 rounded-full bg-[#0879C9]" />
          <span>About InterviewAI</span>
        </div>

        <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-tight">
          An intelligent interview partner built to make you a{" "}
          <span className="text-[#0879C9] underline decoration-[#C7FF4D] decoration-4 underline-offset-4">
            better engineer.
          </span>
        </h2>

        <p className="text-slate-600 text-base sm:text-xl max-w-3xl mx-auto leading-relaxed font-normal">
          InterviewAI bridges the gap between technical knowledge and live delivery. By synthesizing resume context with dynamic vocal pacing, STAR structuring, and observational telemetry, candidates uncover blind spots before their real career interviews.
        </p>

        <div className="pt-4 flex flex-wrap items-center justify-center gap-3 text-xs font-bold text-slate-700">
          <span className="px-3 py-1.5 rounded-full bg-white border border-slate-200 shadow-2xs">
            ✓ Genuine Text & OCR Document Parsing
          </span>
          <span className="px-3 py-1.5 rounded-full bg-white border border-slate-200 shadow-2xs">
            ✓ Role-Specific Dynamic Questions
          </span>
          <span className="px-3 py-1.5 rounded-full bg-white border border-slate-200 shadow-2xs">
            ✓ Real-Time Web Speech Telemetry
          </span>
        </div>
      </section>

      {/* Bento Grid Section */}
      <BentoFeatures />

      {/* How It Works Section */}
      <HowItWorksSection />

      {/* Final High-Impact CTA Section */}
      <section className="w-full py-16 sm:py-24 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto rounded-[2.5rem] bg-gradient-to-br from-[#092C4C] via-[#073B68] to-[#0879C9] text-white p-8 sm:p-14 lg:p-20 relative overflow-hidden shadow-2xl">
          {/* Subtle decorative circles */}
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-white/10 blur-2xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-[#C7FF4D]/15 blur-2xl pointer-events-none" />

          <div className="relative z-10 max-w-3xl space-y-6 text-left">
            <span className="inline-block px-3 py-1 rounded-full bg-[#C7FF4D] text-[#092C4C] text-xs font-black uppercase tracking-wider">
              Ready To Practice?
            </span>
            <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
              Your next interview can be your best one.
            </h2>
            <p className="text-sky-100/90 text-base sm:text-lg max-w-xl leading-relaxed">
              Start practicing in minutes with personalized role calibration, audio feedback, and structured STAR evaluation.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-start gap-4">
              <Link
                href="/interview/setup"
                className="inline-flex items-center justify-center px-8 py-4 rounded-full bg-[#C7FF4D] hover:bg-[#D6FF73] text-[#092C4C] font-extrabold text-sm transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-black/20"
              >
                Start Your First Interview
              </Link>
              <Link
                href="/resume"
                className="inline-flex items-center justify-center px-8 py-4 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold text-sm transition-all duration-200"
              >
                Upload Resume First
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full bg-white border-t border-slate-200/80 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-10 border-b border-slate-200/80">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#0879C9] text-white flex items-center justify-center font-bold">
                <Sparkles className="w-4 h-4 fill-current" />
              </div>
              <span className="font-extrabold text-lg tracking-tight text-slate-900">
                InterviewAI
              </span>
            </div>

            <nav className="flex flex-wrap items-center gap-6 sm:gap-8 text-xs font-semibold text-slate-600">
              <Link href="/dashboard" className="hover:text-slate-900 transition-colors">
                Overview
              </Link>
              <Link href="/interview/setup" className="hover:text-slate-900 transition-colors">
                Start Interview
              </Link>
              <Link href="/resume" className="hover:text-slate-900 transition-colors">
                Resume & Profile
              </Link>
              <Link href="/results" className="hover:text-slate-900 transition-colors">
                Performance
              </Link>
              <Link href="/history" className="hover:text-slate-900 transition-colors">
                History
              </Link>
              <Link href="/settings" className="hover:text-slate-900 transition-colors">
                Settings
              </Link>
            </nav>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <p>© {new Date().getFullYear()} InterviewAI. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <span className="hover:text-slate-600 cursor-pointer">Privacy Policy</span>
              <span className="hover:text-slate-600 cursor-pointer">Terms of Service</span>
              <span className="hover:text-slate-600 cursor-pointer">Security</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
