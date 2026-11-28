"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles, Mail, Lock, User, ArrowRight, ShieldCheck } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { getSupabaseClient, upsertProfileToSupabase } from "@/lib/supabase";

export default function SignupPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) {
      showToast("Missing Information", "Please fill in all registration fields.", "error");
      return;
    }

    setIsLoading(true);
    const supabase = getSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: name.trim(),
          },
        },
      });
      if (error) {
        setIsLoading(false);
        showToast("Registration Failed", error.message, "error");
        return;
      }

      if (data.user?.id) {
        await upsertProfileToSupabase({
          id: data.user.id,
          email: email.trim(),
          fullName: name.trim(),
        });
      }

      setIsLoading(false);
      if (!data.session) {
        showToast(
          "Confirm Your Email",
          "Account created! Please verify your email address before signing in.",
          "info"
        );
        router.push("/login");
        return;
      }

      showToast("Account Initialized!", "Welcome to InterviewAI. Redirecting to workspace...", "success");
      router.push("/dashboard");
      return;
    }

    setTimeout(() => {
      setIsLoading(false);
      showToast("Local Mode Active", "Supabase is not configured. Entering local workspace...", "info");
      router.push("/dashboard");
    }, 300);
  };

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] flex flex-col lg:flex-row font-sans selection:bg-[#0879C9] selection:text-white">
      {/* Visual Sky Blue Side Panel */}
      <div className="lg:w-1/2 sky-hero-gradient text-white p-8 sm:p-12 lg:p-16 flex flex-col justify-between relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/20 via-transparent to-black/10 pointer-events-none" />

        <div className="relative z-10 flex items-center gap-2.5">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-2xl bg-white text-[#0879C9] flex items-center justify-center shadow-lg transition-transform group-hover:scale-105">
              <Sparkles className="w-5 h-5 fill-current" />
            </div>
            <span className="font-extrabold text-xl tracking-tight text-white">
              InterviewAI
            </span>
          </Link>
        </div>

        <div className="relative z-10 my-12 space-y-6 max-w-lg">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-white text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5 text-[#C7FF4D]" />
            <span>AI Practice Platform</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            Start Preparing For Top Tech Roles Today.
          </h1>
          <p className="text-white/85 text-sm sm:text-base leading-relaxed">
            Create an account to track your technical interview readiness, extract skills from your resume, and practice adaptive questions.
          </p>

          <div className="bg-white/95 backdrop-blur-md text-slate-900 rounded-2xl p-4 shadow-xl border border-white/40 max-w-sm">
            <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-slate-100">
              <span className="text-[10px] font-bold text-slate-500 uppercase">Preparation Score</span>
              <span className="px-2 py-0.5 rounded-full bg-[#C7FF4D] text-[#092C4C] text-[10px] font-black">
                Top 10%
              </span>
            </div>
            <p className="text-xs font-bold text-slate-800">
              Calibrated technical challenges tailored to your engineering level.
            </p>
          </div>
        </div>

        <div className="relative z-10 text-xs text-white/70">
          © {new Date().getFullYear()} InterviewAI Inc. All rights reserved.
        </div>
      </div>

      {/* Form Panel */}
      <div className="lg:w-1/2 flex items-center justify-center p-6 sm:p-12 lg:p-16">
        <div className="w-full max-w-md bg-white rounded-3xl p-8 sm:p-10 border border-slate-200/90 shadow-xl space-y-6">
          <div className="space-y-1">
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Create an Account</h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Get started with free AI engineering interview simulation.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  required
                  className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0879C9] focus:bg-white transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  required
                  className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0879C9] focus:bg-white transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  required
                  minLength={8}
                  className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0879C9] focus:bg-white transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-3 rounded-full bg-[#C7FF4D] hover:bg-[#D6FF73] text-[#092C4C] font-extrabold text-xs sm:text-sm transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <span>{isLoading ? "Creating Account..." : "Create Account"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100 text-center text-xs text-slate-600">
            Already have an account?{" "}
            <Link href="/login" className="font-extrabold text-[#0879C9] hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

