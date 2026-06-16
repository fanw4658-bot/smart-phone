/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { InteractionMode } from "../types";

interface MumuAvatarProps {
  glowColors: string[]; // Active colors for glowing fibers
  breathingRate: number; // Seconds per cycle
  heartRate: number;     // Simulated heart rate
  medallionMode: "steady" | "warning" | "breathe" | "aurora";
  interactionMode: InteractionMode;
  force: number;
  coreTemp: number;
  ambientTemp: number;
}

export default function MumuAvatar({
  glowColors,
  breathingRate,
  heartRate,
  medallionMode,
  interactionMode,
  force,
  coreTemp,
  ambientTemp,
}: MumuAvatarProps) {
  const [activeProbe, setActiveProbe] = useState<string | null>(null);

  // Derive gradient IDs dynamically
  const gradientId = "mumu-fiber-grad";

  // Generate a primary glow color
  const primaryGlow = glowColors[0] || "#3a3a48";
  const secondaryGlow = glowColors[1] || glowColors[0] || "#4fc3f7";

  // Probe technical details dictionary
  const probeDetails: Record<string, { title: string; tech: string; symbol: string }> = {
    hat: {
      title: "帽顶柔性热敏阻抗器 (Hat Thermistor)",
      symbol: "🌡️",
      tech: "基于高敏感柔性NTC热敏物质（Pt厚膜工艺），可感知摄氏-15°C到60°C环境微气候。检测网络通过电压分压比输出电阻偏置值，用于纠正LED底温毛线光强，实现衣服颜色与空间气温的无频闪同步。"
    },
    shoulder: {
      title: "肩部生物压觉极板 (Shoulder Force Gauge)",
      symbol: "⚡",
      tech: "采用高抗疲劳性压阻式(Piezo-resistive)柔性传感器，通过测量极板受压形变导致的横向电阻变化。Stroke(50-150g)高敏感激活C型非髓鞘触觉神经元(CT-fibres)映射；Hug(200-500g)级触发催产素依恋共振律动。"
    },
    medallion: {
      title: "胸前古银神圣护身图腾 (Medallion SoC)",
      symbol: "🛡️",
      tech: "采用一体切割工艺雕琢，外壳为防氧化古银铜合金。内部集成微控制器（内置12-bit精准ADC、低功耗蓝牙及自适应温控PID调光驱动）。发光核心位于古挪威奥丁三角形护盾中心，通过半导体冷光面阵传递情绪波浪。"
    },
    fibers: {
      title: "羊毛混纺导光纤维束 (Optical Glow Fibers)",
      symbol: "💡",
      tech: "将侧面发光聚合物光导纤维(POF)与极细美利奴羊毛、高弹涤纶多重股合编织。纤细度18微米，允许500-650nm冷温光无阻传导，支持双极性渐变和高频颤抖，可在衣服编织空隙中散发柔和而饱满的雾状辉光。"
    }
  };

  return (
    <div className="relative w-full aspect-square max-w-[440px] mx-auto bg-slate-950/40 rounded-2xl p-6 border border-slate-800/80 shadow-2xl flex flex-col justify-between overflow-hidden">
      
      {/* Background Ambience Aura */}
      <div 
        className="absolute inset-0 opacity-15 blur-3xl transition-all duration-1000 -z-10"
        style={{
          background: `radial-gradient(circle, ${primaryGlow} 0%, ${secondaryGlow} 100%)`
        }}
      />

      {/* Tech Telemetry Overlay */}
      <div className="flex justify-between items-center z-10">
        <div className="font-mono text-[10px] text-slate-400 space-y-0.5">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            <span>MUMU_RENDER_ENGINE: v4.12</span>
          </div>
          <div>FPS: 60.0 (SYNCHRONIZED)</div>
          <div>GRID: ACTIVE_MATRIX_ARRAY</div>
        </div>

        <div className="font-mono text-[10px] text-right text-sky-400 space-y-0.5">
          <div>HR: {heartRate} BPM</div>
          <div>BREATHE: {breathingRate.toFixed(1)}s</div>
          <div>FORCE: {force}g</div>
        </div>
      </div>

      {/* Interactive SVG Stage */}
      <div className="relative flex-1 flex items-center justify-center py-4">
        
        {/* Dynamic Glowing Aura behind Bear */}
        <motion.div
          animate={{
            scale: [0.95, 1.05, 0.95],
            opacity: [0.35, 0.6, 0.35],
          }}
          transition={{
            duration: breathingRate,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute w-[240px] h-[240px] rounded-full blur-[40px] -z-10"
          style={{
            background: `radial-gradient(circle, ${primaryGlow}ee 0%, ${secondaryGlow}33 70%, transparent 100%)`
          }}
        />

        <svg
          viewBox="0 0 320 320"
          className="w-full h-full max-h-[280px]"
          id="mumu-svg-canvas"
        >
          <defs>
            {/* Thread Glow Gradient Definition */}
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={primaryGlow} />
              <stop offset="50%" stopColor={secondaryGlow} />
              <stop offset="100%" stopColor={primaryGlow} />
            </linearGradient>

            <radialGradient id="medallion-g" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={primaryGlow} />
              <stop offset="70%" stopColor={secondaryGlow} stopOpacity="0.8" />
              <stop offset="100%" stopColor="#12121e" stopOpacity="0" />
            </radialGradient>

            {/* DropShadow for the lights */}
            <filter id="glow-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            
            <filter id="intense-glow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="15" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* 1. MUMU BEAR BODY */}
          {/* Bear Left Ear */}
          <circle cx="95" cy="115" r="22" fill="#5c2d91" stroke="#3d1d63" strokeWidth="2" />
          <circle cx="95" cy="115" r="12" fill="#e1bee7" />

          {/* Bear Right Ear */}
          <circle cx="225" cy="115" r="22" fill="#5c2d91" stroke="#3d1d63" strokeWidth="2" />
          <circle cx="225" cy="115" r="12" fill="#e1bee7" />

          {/* Bear Head Base fur */}
          <ellipse cx="160" cy="155" r="68" fill="#6a1b9a" stroke="#4a148c" strokeWidth="3" />

          {/* Muzzle (Snout) */}
          <ellipse cx="160" cy="175" r="26" rx="28" ry="20" fill="#f3e5f5" />
          {/* Nose */}
          <path d="M 148,168 Q 160,160 172,168 Q 160,182 148,168 Z" fill="#2d1345" />
          {/* Mouth lines */}
          <path d="M 160,172 L 160,183 Q 152,188 146,183 M 160,183 Q 168,188 174,183" stroke="#2d1345" strokeWidth="2" fill="none" />
          
          {/* Cheeks blush */}
          <circle cx="118" cy="172" r="8" fill="#ff80ab" opacity="0.4" />
          <circle cx="202" cy="172" r="8" fill="#ff80ab" opacity="0.4" />

          {/* Eyes (Curious & Loving) */}
          <circle cx="122" cy="148" r="8" fill="#1d0a2b" />
          <circle cx="120" cy="146" r="3" fill="#ffffff" />
          <circle cx="198" cy="148" r="8" fill="#1d0a2b" />
          <circle cx="196" cy="146" r="3" fill="#ffffff" />

          {/* 2. CHROME KNITTED HOOD & HATS (File 2 Concept) */}
          {/* Viking Hood knitted wrap */}
          <path d="M 85,120 Q 160,80 235,120 Q 255,170 235,210 Q 160,240 85,210 Q 65,170 85,120 Z" fill="#888aa0" stroke="#5a5e6f" strokeWidth="3" opacity="0.92" />
          
          {/* Left Viking Horn (Dynamic Horn structure) */}
          <path d="M 96,105 Q 60,95 40,65 Q 65,75 88,96 Z" fill="#f5f5f0" stroke="#7a7065" strokeWidth="2.5" />
          <path d="M 40,65 Q 48,72 56,76" stroke="#bcaaa4" strokeWidth="1.5" />
          <path d="M 52,76 Q 60,82 68,86" stroke="#d7ccc8" strokeWidth="1.5" />
          
          {/* Right Viking Horn */}
          <path d="M 224,105 Q 260,95 280,65 Q 255,75 232,96 Z" fill="#f5f5f0" stroke="#7a7065" strokeWidth="2.5" />
          <path d="M 280,65 Q 272,72 264,76" stroke="#bcaaa4" strokeWidth="1.5" />
          <path d="M 268,76 Q 260,82 252,86" stroke="#d7ccc8" strokeWidth="1.5" />

          {/* Knitted stitch textures (Cap detailed vertical columns) */}
          <path d="M 120,95 Q 160,85 200,95" stroke="#acb0c5" strokeWidth="2.5" fill="none" strokeDasharray="3 3" />
          <path d="M 110,115 Q 160,105 210,115" stroke="#6f738a" strokeWidth="2" fill="none" strokeDasharray="4 3" />
          <path d="M 100,140 Q 160,125 220,140" stroke="#6f738a" strokeWidth="2.5" fill="none" strokeDasharray="4 4" />
          <path d="M 105,165 Q 160,150 215,165" stroke="#acb0c5" strokeWidth="1.5" fill="none" strokeDasharray="3 3" />

          {/* Hat Pom-poms/Beads crest */}
          <circle cx="160" cy="74" r="8" fill="#e0e0e0" stroke="#9e9e9e" />
          <circle cx="140" cy="78" r="6" fill="#e0e0e0" stroke="#9e9e9e" />
          <circle cx="180" cy="78" r="6" fill="#e0e0e0" stroke="#9e9e9e" />

          {/* 3. COZY KNITTED SWEATER & CAPE (Forest Green Base with Nordic Patterns) */}
          {/* Main Sweater Body */}
          <path d="M 75,220 C 65,260 70,300 90,320 L 230,320 C 250,300 255,260 245,220 C 210,240 110,240 75,220 Z" fill="#426b52" stroke="#2c4c37" strokeWidth="4" />
          
          {/* Knitted white geometric arrow/zigzag pattern (File 2) */}
          <path d="M 85,250 L 105,230 L 125,250 L 145,230 L 165,250 L 185,230 L 205,250 L 225,230 L 235,245" fill="none" stroke="#e0f2f1" strokeWidth="3" opacity="0.85" />
          <path d="M 82,280 L 102,260 L 122,280 L 142,260 L 162,280 L 182,260 L 202,280 L 222,260 L 238,276" fill="none" stroke="#e0f2f1" strokeWidth="2" opacity="0.6" />

          {/* Fur Collar Hem */}
          <path d="M 80,225 Q 160,205 240,225 L 230,215 Q 160,200 90,215 Z" fill="#eeeeee" stroke="#b0bec5" strokeWidth="1" />

          {/* Leather necklace strings / Tassel beads */}
          <path d="M 120,216 Q 160,245 200,216" stroke="#4e342e" strokeWidth="2" fill="none" />
          <circle cx="145" cy="235" r="3" fill="#ffb74d" />
          <circle cx="152" cy="240" r="3" fill="#81c784" />
          <circle cx="168" cy="240" r="3.5" fill="#a1a1a1" />
          <circle cx="175" cy="235" r="3" fill="#ffb74d" />

          {/* 4. DYNAMIC INTEGRATED OPTICAL GLOW FIBERS */}
          {/* Curving glow pathways integrated inside wool seams */}
          <path
            d="M 100,105 Q 160,95 220,105"
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth="3.5"
            filter="url(#glow-glow)"
            className="transition-all duration-1000"
            style={{
              strokeDasharray: "10 5",
              animation: `${interactionMode === "hit" ? "var(--anim-panic)" : "breathe"} ${breathingRate}s infinite linear`
            }}
          />
          <path
            d="M 90,135 Q 160,120 230,135"
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth={interactionMode === InteractionMode.HUG ? "5" : "3"}
            filter="url(#glow-glow)"
            className="transition-all duration-1000"
            style={{
              strokeDasharray: "8 4",
              animation: `breathe ${breathingRate * 1.2}s infinite ease-in-out`
            }}
          />
          {/* Chevron stitches dynamic fiber path on Sweater */}
          <path
            d="M 90,245 L 110,225 L 130,245 L 150,225 L 170,245 L 190,225 L 210,245 L 230,225"
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth="5"
            filter="url(#glow-glow)"
            className="transition-all duration-1000"
            style={{
              strokeDasharray: "15 5",
              animation: `pulse-glow ${breathingRate}s infinite alternate`
            }}
          />
          
          {/* Hem glowing seam */}
          <path
            d="M 85,310 Q 160,295 235,310"
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth="4"
            filter="url(#glow-glow)"
            style={{
              strokeDasharray: "6 3",
              animation: `breathe ${breathingRate * 0.8}s infinite ease-in-out`
            }}
          />

          {/* 5. ANCIENT SILVER RUNIC EMBOSSED MEDALLION (File 2) */}
          <g transform="translate(160, 255)">
            {/* Medallion casing */}
            <circle cx="0" cy="0" r="22" fill="#585966" stroke="#25262c" strokeWidth="3" />
            <circle cx="0" cy="0" r="18" fill="#3a3a46" stroke="#acabc0" strokeWidth="1" />
            
            {/* Runic markings on ring rim */}
            <path d="M -15,0 A 15,15 0 0,1 15,0" fill="none" stroke="#a5d6a7" strokeWidth="1" strokeDasharray="2 3" opacity="0.7" />
            <path d="M -15,0 A 15,15 0 0,0 15,0" fill="none" stroke="#a5d6a7" strokeWidth="1" strokeDasharray="2 3" opacity="0.7" />

            {/* Glowing core (Aura & emblem) */}
            <circle
              cx="0"
              cy="0"
              r="12"
              fill="url(#medallion-g)"
              filter="url(#intense-glow)"
              className="transition-all duration-500"
              style={{
                opacity: medallionMode === "warning" ? 1.0 : 0.85,
                transform: `scale(${medallionMode === "warning" ? 1.2 : 1})`
              }}
            />

            {/* Runic Triquetra (Celtic knot/shield amulet emblem) */}
            <path
              d="M -6,4 L 0,-8 L 6,4 Z M -6,4 Q 0,10 6,4 M 0,-8 Q -6,0 -6,4 M 0,-8 Q 6,0 6,4"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.2"
              filter="url(#glow-glow)"
              className="origin-center"
              style={{
                opacity: 0.95,
                animation: medallionMode === "warning" 
                  ? "rapid-flash 0.3s infinite" 
                  : medallionMode === "steady"
                  ? "none"
                  : `breathe ${breathingRate}s infinite ease-in-out`
              }}
            />
          </g>

          {/* ================= SENSOR TAP INDICATORS (PROBES) ================= */}
          
          {/* Hat Thermistor Node */}
          <g 
            className="cursor-pointer group select-none" 
            onClick={(e) => { e.stopPropagation(); setActiveProbe(activeProbe === "hat" ? null : "hat"); }}
          >
            <circle cx="160" cy="55" r="11" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.5" className="hover:scale-110 active:scale-95 transition-transform" />
            <circle cx="160" cy="55" r="5" fill="#38bdf8" className="animate-pulse" />
            <text x="160" y="58" fontSize="8" fill="#ffffff" fontWeight="bold" textAnchor="middle" fontFamily="monospace">T</text>
          </g>

          {/* Shoulder Force Gauge Node */}
          <g 
            className="cursor-pointer group select-none" 
            onClick={(e) => { e.stopPropagation(); setActiveProbe(activeProbe === "shoulder" ? null : "shoulder"); }}
          >
            <circle cx="70" cy="200" r="11" fill="#1e293b" stroke="#f43f5e" strokeWidth="1.5" className="hover:scale-110 active:scale-95 transition-transform" />
            <circle cx="70" cy="200" r="5" fill="#f43f5e" className="animate-pulse" />
            <text x="70" y="203" fontSize="8" fill="#ffffff" fontWeight="bold" textAnchor="middle" fontFamily="monospace">P</text>
          </g>

          {/* Medallion Chip Node */}
          <g 
            className="cursor-pointer group select-none" 
            onClick={(e) => { e.stopPropagation(); setActiveProbe(activeProbe === "medallion" ? null : "medallion"); }}
          >
            <circle cx="196" cy="280" r="11" fill="#1e293b" stroke="#a855f7" strokeWidth="1.5" className="hover:scale-110 active:scale-95 transition-transform" />
            <circle cx="196" cy="280" r="5" fill="#a855f7" className="animate-pulse" />
            <text x="196" y="283" fontSize="8" fill="#ffffff" fontWeight="bold" textAnchor="middle" fontFamily="monospace">S</text>
          </g>

          {/* POF Weaver Line indicator */}
          <g 
            className="cursor-pointer group select-none" 
            onClick={(e) => { e.stopPropagation(); setActiveProbe(activeProbe === "fibers" ? null : "fibers"); }}
          >
            <circle cx="215" cy="155" r="11" fill="#1e293b" stroke="#10b981" strokeWidth="1.5" className="hover:scale-110 active:scale-95 transition-transform" />
            <circle cx="215" cy="155" r="5" fill="#10b981" className="animate-pulse" />
            <text x="215" y="158" fontSize="8" fill="#ffffff" fontWeight="bold" textAnchor="middle" fontFamily="monospace">F</text>
          </g>

        </svg>
      </div>

      {/* Dynamic Pop-up / Overlay for active probes */}
      <AnimatePresence>
        {activeProbe && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute bottom-4 left-4 right-4 bg-slate-900/95 border border-slate-700/80 p-4 rounded-xl shadow-2xl z-40 text-slate-200 text-xs backdrop-blur-md"
          >
            <div className="flex justify-between items-center mb-1.5 border-b border-slate-800 pb-1.5">
              <span className="font-semibold text-sky-400 flex items-center gap-1.5">
                <span>{probeDetails[activeProbe].symbol}</span>
                <span>{probeDetails[activeProbe].title}</span>
              </span>
              <button 
                onClick={() => setActiveProbe(null)}
                className="text-slate-400 hover:text-white px-1.5 py-0.5 bg-slate-800 rounded font-bold"
              >
                ✕
              </button>
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed font-sans">{probeDetails[activeProbe].tech}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Embedded Styles for SVG animations */}
      <style>{`
        @keyframes breathe {
          0% { opacity: 0.3; stroke-dashoffset: 0; }
          50% { opacity: 1.0; }
          100% { opacity: 0.3; stroke-dashoffset: 60; }
        }
        @keyframes pulse-glow {
          0% { opacity: 0.4; filter: drop-shadow(0 0 2px ${primaryGlow}); }
          100% { opacity: 1.0; filter: drop-shadow(0 0 10px ${secondaryGlow}); }
        }
        @keyframes rapid-flash {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 1.0; }
        }
      `}</style>

      {/* Interactive Bottom Label */}
      <div className="text-center font-semibold text-sm border-t border-slate-800/80 pt-3 flex items-center justify-center gap-2 text-slate-200">
        <span>🤖 虚拟穿戴终端:</span>
        <span className="text-sky-400">MUMU 憨憨熊</span>
        <span className="text-xs bg-slate-800/80 text-violet-300 px-2.5 py-0.5 rounded-full border border-slate-700 font-mono">
          {coreTemp.toFixed(1)}°C
        </span>
      </div>

    </div>
  );
}
