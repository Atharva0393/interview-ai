"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Video,
  FileText,
  BarChart3,
  History,
  Settings,
  Sparkles,
  Zap,
  ChevronRight,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { MOCK_USER_PROFILE } from "@/lib/mock-data";
import { useToast } from "@/components/ui/toast";

export interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

const NAV_ITEMS: NavItem[] = [
  { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { name: "Start Interview", href: "/interview/setup", icon: Video, badge: "New" },
  { name: "Resume & Profile", href: "/resume", icon: FileText },
  { name: "Performance", href: "/results", icon: BarChart3 },
  { name: "Interview History", href: "/history", icon: History },
  { name: "Settings", href: "/settings", icon: Settings },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { showToast } = useToast();

  const handleSignOut = () => {
    showToast("Signed Out", "You have been signed out of your workspace.", "info");
  };

  return (
    <aside className="hidden lg:flex flex-col w-64 h-screen sticky top-0 bg-[#092C4C] text-sky-100 z-40 select-none border-r border-sky-900/60 p-4 flex-shrink-0">
      {/* Brand Logo Header */}
      <div className="pb-5 pt-2 px-2 flex items-center justify-between border-b border-white/10">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-xl bg-white text-[#0879C9] flex items-center justify-center font-bold shadow-md transition-transform group-hover:scale-105">
            <Sparkles className="w-4 h-4 fill-current" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-base tracking-tight text-white group-hover:text-sky-200 transition-colors">
                InterviewAI
              </span>
              <span className="px-1.5 py-0.2 text-[9px] font-black bg-[#C7FF4D] text-[#092C4C] rounded">
                PRO
              </span>
            </div>
          </div>
        </Link>
      </div>

      {/* Navigation List */}
      <div className="flex-1 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-extrabold uppercase tracking-wider text-sky-300/60">
          Workspace
        </div>
        {NAV_ITEMS.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/" && pathname.startsWith(item.href) && item.href !== "/dashboard");
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-xs transition-all duration-150 group relative",
                isActive
                  ? "bg-[#0879C9] text-white shadow-md font-bold"
                  : "text-sky-100/70 hover:text-white hover:bg-white/10"
              )}
            >
              {isActive && (
                <span className="absolute left-1 top-2.5 bottom-2.5 w-1 bg-[#C7FF4D] rounded-full" />
              )}
              <div className="flex items-center gap-3 pl-1">
                <Icon
                  className={cn(
                    "w-4 h-4 transition-colors",
                    isActive ? "text-white" : "text-sky-300 group-hover:text-white"
                  )}
                />
                <span>{item.name}</span>
              </div>
              {item.badge ? (
                <span className="px-2 py-0.5 text-[9px] font-black bg-[#C7FF4D] text-[#092C4C] rounded-full">
                  {item.badge}
                </span>
              ) : (
                <ChevronRight
                  className={cn(
                    "w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-sky-300",
                    isActive && "opacity-100 text-white"
                  )}
                />
              )}
            </Link>
          );
        })}
      </div>

      {/* AI Assistant Quick Status Banner */}
      <div className="py-2">
        <div className="p-3.5 rounded-2xl bg-white/10 border border-sky-400/20 space-y-2">
          <div className="flex items-center gap-2">
            <Zap className="w-3.5 h-3.5 text-[#C7FF4D]" />
            <span className="text-xs font-bold text-white">AI Engine Online</span>
          </div>
          <p className="text-[10px] text-sky-200/80 leading-relaxed font-normal">
            Gemini 2.5 & Web Audio telemetry calibrated.
          </p>
          <div className="flex items-center gap-1.5 pt-0.5">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
            </span>
            <span className="text-[10px] font-bold text-emerald-400">Ready for session</span>
          </div>
        </div>
      </div>

      {/* User Profile Footer */}
      <div className="pt-3 border-t border-white/10">
        <div className="flex items-center justify-between p-2 rounded-xl hover:bg-white/5 transition-colors">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#0879C9] text-white flex items-center justify-center font-bold text-xs border border-white/20">
              {MOCK_USER_PROFILE.name.charAt(0)}
            </div>
            <div>
              <div className="text-xs font-bold text-white leading-none mb-1">
                {MOCK_USER_PROFILE.name}
              </div>
              <div className="text-[10px] text-sky-300 leading-none font-normal">
                {MOCK_USER_PROFILE.role}
              </div>
            </div>
          </div>
          <button
            onClick={handleSignOut}
            aria-label="Sign Out"
            className="text-sky-300 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
