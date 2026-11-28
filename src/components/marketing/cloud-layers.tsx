"use client";

import React from "react";

export function CloudLayers() {
  return (
    <div
      aria-hidden="true"
      className="absolute bottom-0 left-0 right-0 w-full pointer-events-none overflow-hidden select-none z-10"
    >
      {/* Upper subtle soft cloud haze */}
      <div className="w-full h-32 sm:h-44 bg-gradient-to-t from-white/80 via-white/40 to-transparent" />

      {/* SVG Multi-Layer Soft Billowing Clouds */}
      <div className="relative w-full -mt-20 sm:-mt-28">
        <svg
          viewBox="0 0 1440 280"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-auto min-h-[140px] object-cover"
          preserveAspectRatio="none"
        >
          {/* Back Cloud Layer (semi-transparent soft white) */}
          <path
            d="M0,280 L0,150 C120,120 220,160 360,130 C500,100 620,150 780,120 C940,90 1060,140 1200,110 C1320,80 1380,130 1440,120 L1440,280 Z"
            fill="rgba(255, 255, 255, 0.45)"
            filter="blur(10px)"
          />

          {/* Middle Cloud Layer (crisper billows) */}
          <path
            d="M0,280 L0,180 C80,150 160,140 240,160 C320,130 420,110 520,140 C620,170 720,130 840,150 C960,170 1060,120 1180,140 C1280,160 1360,130 1440,150 L1440,280 Z"
            fill="rgba(255, 255, 255, 0.75)"
            filter="blur(6px)"
          />

          {/* Front Cloud Layer (solid crisp white meeting the page canvas) */}
          <path
            d="M0,280 L0,210 C100,180 180,195 280,185 C380,175 480,205 580,185 C680,165 780,190 900,180 C1020,170 1120,200 1240,185 C1340,170 1400,190 1440,185 L1440,280 Z"
            fill="#FFFFFF"
          />
        </svg>
      </div>
    </div>
  );
}

