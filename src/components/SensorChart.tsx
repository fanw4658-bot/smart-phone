/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, useRef } from "react";
import { Activity } from "lucide-react";
import { EmotionalStats } from "../types";

interface SensorChartProps {
  currentTemp: number;
  ambientTemp: number;
  stats: EmotionalStats;
  integral: number;
}

interface DataPoint {
  temp: number;
  amb: number;
  safe: number;
  attach: number;
  stress: number;
}

export default function SensorChart({ currentTemp, ambientTemp, stats, integral }: SensorChartProps) {
  const [history, setHistory] = useState<DataPoint[]>([]);
  const maxPoints = 40;

  // Track the values over time in a circular array
  useEffect(() => {
    const interval = setInterval(() => {
      setHistory(prev => {
        const next = [
          ...prev,
          {
            temp: currentTemp,
            amb: ambientTemp,
            safe: stats.safe,
            attach: stats.attachment,
            stress: stats.stress
          }
        ];
        if (next.length > maxPoints) {
          next.shift();
        }
        return next;
      });
    }, 1500);

    return () => clearInterval(interval);
  }, [currentTemp, ambientTemp, stats]);

  // Height and Width of the plotting viewbox
  const width = 500;
  const height = 140;
  const padding = 10;
  const plotWidth = width - padding * 2;
  const plotHeight = height - padding * 2;

  // Scale ranges
  // Temp range: [-15 to 45] -> mapping to plotHeight
  const getTempY = (t: number) => {
    const minT = -15;
    const maxT = 45;
    const pct = (t - minT) / (maxT - minT);
    return plotHeight + padding - pct * plotHeight;
  };

  // Stats range: [0 to 100] -> mapping to plotHeight
  const getStatY = (s: number) => {
    const pct = s / 100;
    return plotHeight + padding - pct * plotHeight;
  };

  const getX = (index: number) => {
    if (history.length <= 1) return padding;
    return padding + (index / (maxPoints - 1)) * plotWidth;
  };

  // Generate SVG Path Strings
  const generatePath = (historyField: keyof DataPoint, isTemp = false) => {
    if (history.length < 2) return "";
    return history
      .map((pt, i) => {
        const x = getX(i);
        const y = isTemp ? getTempY(pt[historyField]) : getStatY(pt[historyField] as number);
        return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(" ");
  };

  return (
    <div className="bg-slate-900/60 rounded-xl p-5 border border-slate-800/80 space-y-3">
      {/* Legend & Header */}
      <div className="flex justify-between items-center border-b border-slate-800 pb-2.5">
        <h4 className="font-semibold text-xs text-slate-200 flex items-center gap-1.5 font-sans">
          <Activity className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
          <span>双温情感时相示波器 (Biotic Signal Graph)</span>
        </h4>
        <div className="flex items-center gap-2 text-[9px] font-mono text-slate-400">
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 bg-rose-500 rounded-full" />
            <span>核心温 ({currentTemp.toFixed(1)}°C)</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 bg-teal-400 rounded-full" />
            <span>安全 ({Math.round(stats.safe)}%)</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 bg-amber-400 rounded-full" />
            <span>依恋 ({Math.round(stats.attachment)}%)</span>
          </span>
        </div>
      </div>

      {/* SVG Oscilloscope Stage */}
      <div className="relative bg-slate-950/70 border border-slate-900 rounded-lg p-1.5 overflow-hidden">
        
        {/* Dynamic scanning line overlay */}
        <div className="absolute top-0 bottom-0 w-[1px] bg-slate-800/80 animate-scan pointer-events-none" />

        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto max-h-[110px]">
          {/* Depth Grid Lines */}
          {[0, 0.25, 0.5, 0.75, 1.0].map((ratio, index) => {
            const y = padding + ratio * plotHeight;
            return (
              <line
                key={index}
                x1={padding}
                y1={y}
                x2={width - padding}
                y2={y}
                stroke="#1e293b"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
            );
          })}

          <g className="opacity-90">
            {/* 1. Core Thermal Curve (Rose Red) */}
            <path
              d={generatePath("temp", true)}
              fill="none"
              stroke="#f43f5e"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transition-all duration-300"
            />
            {/* 2. Ambient Temp Curve (Slate Blue) */}
            <path
              d={generatePath("amb", true)}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="3 3"
              opacity="0.6"
            />
            {/* 3. Safety Index Curve (Teal Green) */}
            <path
              d={generatePath("safe", false)}
              fill="none"
              stroke="#2dd4bf"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* 4. Attachment Score Curve (Amber Gold) */}
            <path
              d={generatePath("attach", false)}
              fill="none"
              stroke="#fbbf24"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* 5. Stress Level Core (Light violet) */}
            <path
              d={generatePath("stress", false)}
              fill="none"
              stroke="#a78bfa"
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity="0.5"
            />
          </g>

          {/* Fallback label when history is blank */}
          {history.length < 2 && (
            <text x="250" y="70" fontSize="10" fill="#64748b" textAnchor="middle" fontFamily="monospace">
              -- 正在初始化遥感时序测点 --
            </text>
          )}
        </svg>
      </div>

      <div className="flex justify-between items-center text-[9px] text-slate-500 font-mono">
        <span>测算阻抗: NTC_721E</span>
        <span>采样率: 0.67Hz (DDR)</span>
        <span>隐式积分差模: {(integral).toFixed(2)}</span>
      </div>

      <style>{`
        @keyframes scan {
          0% { left: 0%; opacity: 0.1; }
          50% { opacity: 0.5; }
          100% { left: 100%; opacity: 0.1; }
        }
        .animate-scan {
          animation: scan 4s linear Infinity;
        }
      `}</style>
    </div>
  );
}
