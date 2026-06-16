/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Cloud, Sun, CloudRain, Snowflake, Thermometer, Droplets, Compass, Mic, Volume2 } from "lucide-react";

interface WeatherSensorProps {
  ambientTemp: number;
  humidity: number;
  weather: string;
  autoMode: boolean;
  audioLevel: number;
  onSensorChange: (temp: number, hum: number, weather: string, auto: boolean, audio: number) => void;
}

const BIO_PRESETS = [
  { city: "极境之冬 (Winter)", temp: -5, hum: 82, weather: "Heavy Snow", icon: Snowflake, desc: "气温低于 0℃。织物将努力触发极光或高烈度暖色抗拒严寒。" },
  { city: "静夜细雨 (Rain)", temp: 12, hum: 92, weather: "Rainy", icon: CloudRain, desc: "阴郁蓝调：雨声与高湿度使其映射出深邃、平静的忧郁蓝色系。" },
  { city: "阳光和煦 (Sunny)", temp: 24, hum: 55, weather: "Clear Sunny", icon: Sun, desc: "最适共鸣带：色彩转暖，呼吸平缓，完全响应你的手指。" },
];

export default function WeatherSensor({
  ambientTemp,
  humidity,
  weather,
  autoMode,
  audioLevel,
  onSensorChange
}: WeatherSensorProps) {
  const [selectedPreset, setSelectedPreset] = useState<number>(2); 
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  // Audio simulation state
  const [micEnabled, setMicEnabled] = useState<boolean>(false);

  // Auto loop for Temp/Hum/Audio noise
  useEffect(() => {
    let audioPulseInterval: any;
    
    if (autoMode) {
      const interval = setInterval(() => {
        const tNoise = Math.max(-15, Math.min(50, ambientTemp + (Math.random() - 0.5) * 0.15));
        const hNoise = Math.max(10, Math.min(100, humidity + (Math.random() - 0.5) * 1.0));
        onSensorChange(tNoise, hNoise, weather, true, audioLevel);
      }, 2000);

      // Fast audio beat generator if mic is enabled
      if (micEnabled) {
        audioPulseInterval = setInterval(() => {
          // Fake a beat/rhythm
          const isBeat = Math.random() > 0.6;
          const newVol = isBeat ? 0.6 + Math.random() * 0.4 : 0.1 + Math.random() * 0.2;
          onSensorChange(ambientTemp, humidity, weather, true, newVol);
        }, 400); // 150 BPM ~ 400ms
      } else if (audioLevel > 0) {
        // fade out if disabled
        onSensorChange(ambientTemp, humidity, weather, true, 0);
      }

      return () => {
        clearInterval(interval);
        if (audioPulseInterval) clearInterval(audioPulseInterval);
      };
    }
  }, [autoMode, ambientTemp, humidity, weather, audioLevel, micEnabled, onSensorChange]);

  const applyPreset = (index: number) => {
    setSelectedPreset(index);
    const preset = BIO_PRESETS[index];
    onSensorChange(preset.temp, preset.hum, preset.weather, false, audioLevel);
  };

  const handleGPSLocation = () => {
    setGeoLoading(true);
    setGeoError(null);
    if (!navigator.geolocation) {
      setGeoError("定位系统未授权或不可用。");
      setGeoLoading(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&relative_humidity_2m=true`);
          const data = await res.json();
          if (data && data.current_weather) {
            onSensorChange(data.current_weather.temperature, data.relative_humidity_2m || 60, "Connected", false, audioLevel);
          }
        } catch (e) {
          onSensorChange(22, 58, "Fallback", false, audioLevel);
        } finally {
          setGeoLoading(false);
        }
      },
      (err) => { setGeoLoading(false); },
      { timeout: 7000 }
    );
  };

  return (
    <div className="bg-slate-900/60 rounded-xl p-5 border border-slate-800/80 space-y-4">
      {/* Title */}
      <div className="flex justify-between items-center border-b border-slate-800 pb-3">
        <h3 className="font-semibold text-sm text-slate-100 flex items-center gap-2">
          <Compass className="w-4 h-4 text-sky-400" />
          <span>环境感知矩阵 (Sensory Matrix)</span>
        </h3>
        <span className="text-[10px] bg-slate-950 text-slate-400 border border-slate-900 px-2 py-0.5 rounded font-mono">
          BUS: I2C & PDM
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Audio Sensor Toggle */}
        <div className="bg-slate-950/60 rounded-xl p-3 border border-slate-900 flex flex-col justify-between group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
              <Mic className={`w-3 h-3 ${micEnabled ? "text-violet-400" : "text-slate-500"}`} /> 听觉捕获系统
            </span>
            <button 
              onClick={() => setMicEnabled(!micEnabled)}
              className={`w-8 h-4 rounded-full flex items-center transition-colors px-0.5 ${micEnabled ? "bg-violet-500" : "bg-slate-800"}`}
            >
              <div className={`w-3 h-3 rounded-full bg-white transition-transform ${micEnabled ? "translate-x-4" : "translate-x-0"}`} />
            </button>
          </div>
          <div className="flex items-end gap-1 h-6">
            {/* Audio visualizer bars (simulated) */}
            {[1,2,3,4,5,6,7,8].map(i => {
              const h = micEnabled ? Math.max(10, Math.random() * (audioLevel * 100)) : 10;
              return (
                <div key={i} className="flex-1 bg-violet-900/40 rounded-t-sm transition-all duration-75 overflow-hidden flex items-end">
                   <div className="w-full bg-violet-400" style={{ height: `${h}%` }} />
                </div>
              );
            })}
          </div>
        </div>

        {/* Presets */}
        <div className="bg-slate-950/60 rounded-xl p-3 border border-slate-900 flex flex-col justify-between">
          <div className="text-[10px] text-slate-400 font-mono mb-2">气象覆写 (Pre-sets)</div>
          <div className="flex gap-1.5 flex-1 max-h-8">
            {BIO_PRESETS.map((p, i) => {
              const Icon = p.icon;
              const active = selectedPreset === i && !autoMode;
              return (
                <button key={i} onClick={() => applyPreset(i)} title={p.desc} className={`flex-1 flex items-center justify-center rounded-lg border transition-all ${active ? "bg-sky-900/30 border-sky-500 text-sky-400" : "border-slate-800 text-slate-500 hover:text-slate-300"}`}>
                  <Icon className="w-4 h-4" />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="pt-1 flex gap-2">
        <button
          onClick={handleGPSLocation} disabled={geoLoading}
          className="flex-1 text-[11px] font-semibold text-sky-300 bg-sky-950/40 border border-sky-900/60 hover:bg-sky-900/60 py-2 rounded-lg cursor-pointer transition-colors flex items-center justify-center gap-1.5"
        >
          {geoLoading ? "扫描大气层..." : "📡 连线真实大气坐标"}
        </button>
        <button
          onClick={() => onSensorChange(ambientTemp, humidity, weather, !autoMode, audioLevel)}
          className={`px-3 py-2 rounded-lg text-[11px] font-semibold border transition-all ${autoMode ? "bg-emerald-950/40 border-emerald-900/60 text-emerald-400" : "bg-slate-950 border-slate-800 text-slate-400"}`}
        >
          {autoMode ? "自然涨落中" : "冻结环境"}
        </button>
      </div>

      {/* Manual Sliders */}
      <div className="grid grid-cols-2 gap-4 bg-slate-950/40 p-3 rounded-lg border border-slate-900">
        <div className="space-y-1.5">
          <div className="flex justify-between items-center text-[10px] text-slate-400">
            <span>Air Temp</span><span className="text-red-300">{ambientTemp.toFixed(1)}°C</span>
          </div>
          <input type="range" min="-15" max="45" step="0.5" value={ambientTemp} onChange={(e) => onSensorChange(parseFloat(e.target.value), humidity, weather, false, audioLevel)} className="w-full accent-rose-500 cursor-pointer" />
        </div>
        <div className="space-y-1.5">
          <div className="flex justify-between items-center text-[10px] text-slate-400">
            <span>Humidity</span><span className="text-blue-300">{Math.round(humidity)}%</span>
          </div>
          <input type="range" min="10" max="100" value={humidity} onChange={(e) => onSensorChange(ambientTemp, parseInt(e.target.value), weather, false, audioLevel)} className="w-full accent-blue-500 cursor-pointer" />
        </div>
      </div>
    </div>
  );
}
