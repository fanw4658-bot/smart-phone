/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { motion } from "motion/react";
import { InteractionMode } from "../types";

interface OrganicFabricProps {
  glowColors: string[];
  breathingRate: number;
  interactionMode: InteractionMode;
  coreTemp: number;
  audioLevel: number; // 0.0 to 1.0 driving scale/intensity
  growth: number; // 0 to 100
  isSeamless?: boolean;
}

export default function OrganicFabric({
  glowColors,
  breathingRate,
  interactionMode,
  coreTemp,
  audioLevel,
  growth,
  isSeamless = false
}: OrganicFabricProps) {
  const primaryGlow = glowColors[0] || "#ffffff";
  const secondaryGlow = glowColors[1] || glowColors[0] || "#aaaaaa";
  const tertiaryGlow = glowColors.length > 2 ? glowColors[2] : primaryGlow;

  // Render a raw unbonded state if growth is extremely low
  const isBlankState = growth < 5;

  // Determine border radius shifting class based on interaction
  const getRadiusAnim = () => {
    switch(interactionMode) {
      case InteractionMode.HIT:
        return "20% 80% 30% 70% / 70% 30% 80% 20%"; // erratic
      case InteractionMode.SQUEEZE:
        return "20% 80% 20% 80% / 80% 20% 80% 20%"; // squeezed sharp
      case InteractionMode.HUG:
        return "50% 50% 50% 50% / 50% 50% 50% 50%"; // smooth round
      case InteractionMode.STROKE:
        return "35% 65% 55% 45% / 45% 55% 35% 65%"; // flowing
      default:
        return "45% 55% 40% 60% / 55% 45% 50% 50%"; // idle gentle
    }
  };
  const audioSpike = audioLevel * 1.5; // Audio drives size up to +150%
  const audioFastBeat = audioLevel > 0.4 ? 0.3 : breathingRate;

  // Map scale from coreTemp: cold -> smaller, hot -> larger
  const tempScale = Math.max(0.6, Math.min(1.5, 0.6 + (coreTemp - 10) / 25 * 0.9));

  return (
    <div className={`relative w-full ${isSeamless ? 'h-full bg-transparent' : 'h-[500px] sm:h-[600px] bg-[#0a0a0c] rounded-[2rem] border border-slate-800/60 shadow-2xl overflow-hidden'} flex items-center justify-center`}>
      
      {/* --- SVG Fabric Noise Texture --- */}
      <svg className="absolute inset-0 w-full h-full opacity-30 pointer-events-none z-10 mix-blend-overlay">
        <filter id="fabricNoise" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="matrix" values="1 0 0 0 0, 0 1 0 0 0, 0 0 1 0 0, 0 0 0 0.1 0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#fabricNoise)" />
      </svg>
      <div className="absolute inset-0 z-10 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:4px_4px] pointer-events-none mix-blend-overlay opacity-50" />

      {/* --- State Overlays --- */}
      {!isSeamless && (
        <div className="absolute top-6 left-6 z-30 font-mono text-[10px] space-y-2 text-slate-400 mix-blend-screen">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-ping" />
            CORE_TEMP: <span className="text-rose-400 font-bold">{coreTemp.toFixed(1)}°C</span>
          </div>
          <div>
            BONDING_MEM: <span className="text-teal-400">{growth.toFixed(1)}%</span> {isBlankState && "(BLANK_STATE)"}
          </div>
          <div>
            ACOUSTIC_IN: <span className="text-sky-400">{(audioLevel * 100).toFixed(0)}%</span>
          </div>
        </div>
      )}

      {/* --- Deep Blurry Glowing Entities (Subsurface Scattering effect) --- */}
      <div className="absolute inset-0 flex items-center justify-center filter blur-[60px] z-10 transition-transform duration-[1000ms]" style={{ transform: `scale(${(1 + audioSpike * 0.1) * tempScale * 0.5})` }}>
        
        {/* Core Radiance */}
        <motion.div
           className="absolute rounded-full"
           style={{ width: 250, height: 250, backgroundColor: primaryGlow }}
           animate={{
              scale: [1, 1.2 + audioSpike, 1],
              opacity: interactionMode === InteractionMode.HIT ? [0.2, 1, 0.2] : [0.6, 0.9 + audioLevel, 0.6]
           }}
           transition={{
              duration: audioFastBeat,
              repeat: Infinity,
              ease: "easeInOut"
           }}
        />

        {/* Secondary shifting aura */}
        <motion.div
           className="absolute"
           style={{ width: 400, height: 300, backgroundColor: secondaryGlow, opacity: 0.6, mixBlendMode: "screen" }}
           animate={{
              rotate: [0, 180, 360],
              scale: interactionMode === InteractionMode.SQUEEZE ? [0.8, 0.9, 0.8] : [1.1, 0.9, 1.1],
              borderRadius: [
                 "40% 60% 70% 30% / 40% 50% 60% 50%",
                 getRadiusAnim(),
                 "40% 60% 70% 30% / 40% 50% 60% 50%"
              ]
           }}
           transition={{
              rotate: { duration: breathingRate * 3, repeat: Infinity, ease: "linear" },
              scale: { duration: breathingRate * 1.5, repeat: Infinity, ease: "easeInOut" },
              borderRadius: { duration: breathingRate, repeat: Infinity, ease: "easeInOut"}
           }}
        />

        {/* Tertiary pulse element depending on touch */}
        {interactionMode !== InteractionMode.IDLE && (
           <motion.div
             className="absolute rounded-full"
             style={{ width: 150, height: 150, backgroundColor: tertiaryGlow, mixBlendMode: "screen" }}
             initial={{ scale: 0, opacity: 0}}
             animate={{ scale: 2.5, opacity: 0 }}
             transition={{ duration: breathingRate / 2, repeat: Infinity }}
           />
        )}
      </div>

      {/* Surface Lens reflection to add premium glass feel */}
      {!isSeamless && (
        <>
          <div className="absolute inset-0 z-30 rounded-[2rem] shadow-[inset_0_0_100px_rgba(0,0,0,0.8)] pointer-events-none" />
          <div className="absolute -top-[50%] -left-[50%] w-[200%] h-[200%] bg-gradient-to-br from-white/5 to-transparent rotate-12 pointer-events-none mix-blend-overlay z-30" />
        </>
      )}

      {isBlankState && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-40 px-4 py-1.5 rounded-full border border-white/20 bg-black/40 backdrop-blur-md text-xs text-white/70 font-mono tracking-widest text-center">
          未唤醒素体 (UNACTIVATED)
        </div>
      )}
    </div>
  );
}
