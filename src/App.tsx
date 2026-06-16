import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Send, 
  Cpu, 
  Waves, 
  Sliders, 
  BookOpen,
  Activity,
  Layers,
  Thermometer,
  Sparkles
} from "lucide-react";
import { 
  InteractionMode, 
  EmotionalStats, 
  WardrobePreset,
  PersonalityProfile
} from "./types";
import OrganicFabric from "./components/OrganicFabric";
import WeatherSensor from "./components/WeatherSensor";
import SensorChart from "./components/SensorChart";

// Helper to interpolate between two Hex colors
function interpolateColor(color1: string, color2: string, factor: number): string {
  if (!color1 || !color2) return "#ffffff";
  const r1 = parseInt(color1.substring(1, 3), 16) || 255;
  const g1 = parseInt(color1.substring(3, 5), 16) || 255;
  const b1 = parseInt(color1.substring(5, 7), 16) || 255;

  const r2 = parseInt(color2.substring(1, 3), 16) || 255;
  const g2 = parseInt(color2.substring(3, 5), 16) || 255;
  const b2 = parseInt(color2.substring(5, 7), 16) || 255;

  const r = Math.round(r1 + factor * (r2 - r1));
  const g = Math.round(g1 + factor * (g2 - g1));
  const b = Math.round(b1 + factor * (b2 - b1));

  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<"fabric" | "telemetry" | "cognitive" | "theory">("fabric");
  
  // Ambient matrix
  const [ambientTemp, setAmbientTemp] = useState<number>(20.0); 
  const [humidity, setHumidity] = useState<number>(55.0);
  const [weather, setWeather] = useState<string>("Breeze/Cloudy");
  const [audioLevel, setAudioLevel] = useState<number>(0.0); 
  const [autoMode, setAutoMode] = useState<boolean>(true); 

  // Tactile & Identity States
  const [interactionMode, setInteractionMode] = useState<InteractionMode>(InteractionMode.IDLE);
  const [force, setForce] = useState<number>(150); 
  const [integral, setIntegral] = useState<number>(0.0);

  // Digital Life Growth Stats
  const [stats, setStats] = useState<EmotionalStats>({
    safe: 15.0,
    attachment: 0.0,
    stress: 0.0,
    defense: 0.0,
    growth: 0.0 // Start as a blank slate (0%)
  });

  const [coreTemp, setCoreTemp] = useState<number>(25.0);

  // Personality & AI Data
  const [personality, setPersonality] = useState<PersonalityProfile | null>(null);
  const [aiOverrideColors, setAiOverrideColors] = useState<string[] | null>(null);
  const [aiBreathingRate, setAiBreathingRate] = useState<number | null>(null);

  const [cognitiveLogs, setCognitiveLogs] = useState<Array<{ day: number; log: string }>>([]);
  const [subconsciousLogs, setSubconsciousLogs] = useState<Array<{ time: string; log: string }>>([]);
  const [isCallingAI, setIsCallingAI] = useState<boolean>(false);

  const logsEndRef = useRef<HTMLDivElement>(null);
  const subLogsEndRef = useRef<HTMLDivElement>(null);

  const handlePointerDown = (e: React.PointerEvent) => setInteractionMode(InteractionMode.HUG);
  const handlePointerUp = () => setInteractionMode(InteractionMode.IDLE);
  const handlePointerMove = (e: React.PointerEvent) => {
    if (e.buttons > 0 && interactionMode !== InteractionMode.HUG) setInteractionMode(InteractionMode.STROKE);
  };

  const addLog = useCallback((text: string) => {
    setCognitiveLogs(prev => {
      const pDay = prev.length > 0 ? prev[prev.length - 1].day + 1 : 1;
      return [...prev.slice(-49), { day: pDay, log: text }];
    });
  }, []);

  useEffect(() => {
    if (interactionMode !== InteractionMode.IDLE) {
       const msgs: Record<string, string> = {
         [InteractionMode.HUG]: "深压接触确认",
         [InteractionMode.STROKE]: "C-触觉纤维激活",
         [InteractionMode.SQUEEZE]: "高压痛觉预警",
         [InteractionMode.HIT]: "猛烈物理冲撞",
       };
       const logMsg = msgs[interactionMode];
       if (logMsg) {
         setSubconsciousLogs(prev => [...prev.slice(-29), { 
           time: new Date().toLocaleTimeString([], {hour12: false}), 
           log: logMsg 
         }]);
       }
    }
  }, [interactionMode]);

  const stateRef = useRef({ ambientTemp, humidity, weather, interactionMode, force, stats, audioLevel });
  useEffect(() => {
    stateRef.current = { ambientTemp, humidity, weather, interactionMode, force, stats, audioLevel };
  });

  const isCallingAIRef = useRef(false);

  const triggerAICopilot = useCallback(async () => {
    if (isCallingAIRef.current) return;
    isCallingAIRef.current = true;
    setIsCallingAI(true);
    try {
      const current = stateRef.current;
      const response = await fetch("/api/cognitive-clothes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ambientTemp: parseFloat(current.ambientTemp.toFixed(1)),
          humidity: Math.round(current.humidity),
          weather: current.weather,
          interactionMode: current.interactionMode,
          force: current.force,
          safe: current.stats.safe,
          attachment: current.stats.attachment,
          stress: current.stats.stress,
          defense: current.stats.defense,
          growth: current.stats.growth,
          audioLevel: current.audioLevel
        })
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      
      setPersonality(data);
      if (data.baseColor?.length > 0) setAiOverrideColors(data.baseColor);
      if (data.dailyLog) addLog(data.dailyLog);
    } catch (e: any) {
      console.error(e);
    } finally {
      setIsCallingAI(false);
      isCallingAIRef.current = false;
    }
  }, [addLog]);

  // Bonding memory and physics loop
  useEffect(() => {
    let lastTime = performance.now();
    let frameId: number;

    const gameTick = (now: number) => {
      // Calculate integration factor (touches build up integral)
      setIntegral(prev => {
        if (interactionMode !== InteractionMode.IDLE) {
          let acc = 0.4;
          if (interactionMode === InteractionMode.HUG) acc = 0.8;
          if (interactionMode === InteractionMode.SQUEEZE) acc = 0.3;
          if (interactionMode === InteractionMode.HIT) return 0;
          return Math.min(100, prev + acc);
        }
        return Math.max(0, prev - 0.2); 
      });

      // Growth strictly goes up based on interaction time and audio exposure
      setStats(prev => {
        let newGrowth = prev.growth;
        if (interactionMode !== InteractionMode.IDLE) newGrowth += 0.02;     // Touching builds bond
        if (audioLevel > 0.4) newGrowth += 0.01;                               // Music builds bond
        
        let sSafe = prev.safe;
        let sAtt = prev.attachment;
        let sStr = prev.stress;
        let sDef = prev.defense;

        if (interactionMode === InteractionMode.HUG) { sSafe += 0.4; sAtt += 0.5; }
        if (interactionMode === InteractionMode.STROKE) { sSafe += 0.2; sAtt += 0.1; }
        if (interactionMode === InteractionMode.SQUEEZE) { sStr += 0.8; sSafe -= 0.2; }
        if (interactionMode === InteractionMode.HIT) { sDef += 1.5; sSafe -= 0.8; }
        if (interactionMode === InteractionMode.IDLE) {
          sSafe -= 0.1; sAtt -= 0.05; sStr -= 0.2; sDef -= 0.2;
        }
        
        return { 
          growth: Math.min(100, Math.max(0, newGrowth)),
          safe: Math.min(100, Math.max(0, sSafe)),
          attachment: Math.min(100, Math.max(0, sAtt)),
          stress: Math.min(100, Math.max(0, sStr)),
          defense: Math.min(100, Math.max(0, sDef))
        };
      });

      setCoreTemp(prev => {
        let tT = 25.0; // target
        if (ambientTemp < 10) tT = 20.0;
        else if (ambientTemp > 35) tT = 39.0;
        else tT = 26.5;

        if (interactionMode === InteractionMode.HUG) tT = 37.5;
        if (interactionMode === InteractionMode.HIT) tT = 19.5;
        if (interactionMode === InteractionMode.STROKE) tT = 34.0;
        if (interactionMode === InteractionMode.SQUEEZE) tT = 35.0;
        
        // Personality resistance slows down or speeds up warming
        const resMultiplier = personality ? personality.tempResistance : 1.0;
        return prev + ((tT - prev) * 0.02 * resMultiplier);
      });

      frameId = requestAnimationFrame(gameTick);
    };

    frameId = requestAnimationFrame(gameTick);
    return () => cancelAnimationFrame(frameId);
  }, [interactionMode, ambientTemp, audioLevel, personality]);

  // Debounced AI calls to update personality
  useEffect(() => {
    // Only call AI if we've accumulated some growth or had a major interaction
    const timer = setInterval(() => {
      triggerAICopilot();
    }, 60000); // 1 minute = 1 day logic
    return () => clearInterval(timer);
  }, [triggerAICopilot]);

  useEffect(() => {
    // Also trigger immediately on mount and on hits
    if (interactionMode === InteractionMode.HIT) {
      triggerAICopilot();
    }
  }, [interactionMode, triggerAICopilot]);

  // Scroll logs to bottom
  useEffect(() => {
    if (logsEndRef.current) logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
  }, [cognitiveLogs]);

  useEffect(() => {
    if (subLogsEndRef.current) subLogsEndRef.current.scrollIntoView({ behavior: 'smooth' });
  }, [subconsciousLogs]);

  // === TAB 1: PURE TACTILE GESTURES ===
  const getTactileColors = () => {
    switch (interactionMode) {
      case InteractionMode.HUG: return ["#ff9e5e", "#ff5722"];
      case InteractionMode.SQUEEZE: return ["#c7e9f1", "#81d4fa"];
      case InteractionMode.HIT: return ["#82b1ff", "#64b5f6"];
      case InteractionMode.STROKE: return ["#ffedcc", "#ffb74d"];
      default: return ["#e6edf2", "#ced4da"]; // idle neutral
    }
  };

  const getTactileBreatheRate = () => {
    switch (interactionMode) {
      case InteractionMode.STROKE: return 2.5; // C-Tactile optimal rhythm 1-10cm/s (McGlone 2014)
      case InteractionMode.HUG: return 10.0;   // Parasympathetic deep wave (6 breaths/min = 10s)
      case InteractionMode.SQUEEZE: return 1.5; // Stress hyperventilation
      case InteractionMode.HIT: return 0.2;    // Startle reflex sudden spikes
      default: return 8.0;
    }
  };

  // === TAB 2: INCUBATOR (Personality logic) ===
  const getIncubatorColors = () => {
    let memoryColor1 = "#ffedcc"; 
    let memoryColor2 = "#ffb74d";
    if (aiOverrideColors && aiOverrideColors.length >= 2) {
      memoryColor1 = aiOverrideColors[0];
      memoryColor2 = aiOverrideColors[1];
    }
    const blankColor = "#e6edf2";
    const ratio = Math.min(1, stats.growth / 60);
    return [
      interpolateColor(blankColor, memoryColor1, ratio),
      interpolateColor(blankColor, memoryColor2, ratio)
    ];
  };

  // === TAB 3: ENVIRONMENT MAPPING ===
  const getEnvironmentColors = () => {
    // Miniso style gradient: light pastels to warm pinks/oranges
    if (ambientTemp < 10) return ["#E0F2FE", "#BAE6FD"]; // Cold: very soft pastel blue
    if (ambientTemp >= 10 && ambientTemp < 15) return ["#FCE7F3", "#FBCFE8"]; // Cool: very soft pink
    if (ambientTemp >= 15 && ambientTemp < 20) return ["#FEE2E2", "#FECACA"]; // Mild: soft warm red/pink
    if (ambientTemp >= 20 && ambientTemp < 25) return ["#FFEDD5", "#FDBA74"]; // Warm: soft peach/orange
    if (ambientTemp >= 25 && ambientTemp < 30) return ["#FFDED5", "#FFB29A"]; // Hotter: coral
    return ["#FECDD3", "#FDA4AF"]; // Hot: rose
  };

  const getEnvironmentBreatheRate = () => {
    if (ambientTemp >= 30) return 3.0; // Fast breathing (heat dissipation)
    if (ambientTemp >= 25) return 4.5;
    if (ambientTemp >= 20) return 6.0;
    if (ambientTemp >= 15) return 8.0;
    if (ambientTemp >= 10) return 10.0;
    return 12.0; // Slow breathing (energy conservation)
  };

  const tactileColors = getTactileColors();
  const incubatorColors = getIncubatorColors();
  const envColors = getEnvironmentColors();

  return (
    <main className="min-h-screen bg-[#020205] text-slate-100 flex flex-col font-sans selection:bg-white/20 overflow-x-hidden">
      
      {/* Absolute floating nav for immersive feel */}
      <nav className="fixed top-4 md:top-6 left-1/2 -translate-x-1/2 z-50 flex items-center p-1 md:p-1.5 bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl w-max max-w-[95vw] overflow-x-auto no-scrollbar">
         <button onClick={() => setActiveTab("fabric")} className={`whitespace-nowrap px-3 md:px-5 py-2 md:py-2.5 text-[10px] md:text-xs rounded-xl font-medium transition-all ${activeTab === "fabric" ? "bg-white/10 text-white shadow" : "text-white/40 hover:text-white"}`}>
           <Waves className="w-3 md:w-3.5 h-3 md:h-3.5 inline-block mr-1 md:mr-2" />织物视界
         </button>
         <button onClick={() => setActiveTab("cognitive")} className={`whitespace-nowrap px-3 md:px-5 py-2 md:py-2.5 text-[10px] md:text-xs rounded-xl font-medium transition-all ${activeTab === "cognitive" ? "bg-white/10 text-white shadow" : "text-white/40 hover:text-white"}`}>
           <Sparkles className="w-3 md:w-3.5 h-3 md:h-3.5 inline-block mr-1 md:mr-2" />数字生命孵化
         </button>
         <button onClick={() => setActiveTab("telemetry")} className={`whitespace-nowrap px-3 md:px-5 py-2 md:py-2.5 text-[10px] md:text-xs rounded-xl font-medium transition-all ${activeTab === "telemetry" ? "bg-white/10 text-white shadow" : "text-white/40 hover:text-white"}`}>
           <Activity className="w-3 md:w-3.5 h-3 md:h-3.5 inline-block mr-1 md:mr-2" />矩阵环境
         </button>
      </nav>

      {/* Main Container */}
      <section className="flex-1 w-full h-full relative pt-24 px-4 pb-4 md:px-8 md:pb-8 flex flex-col justify-center max-w-[1600px] mx-auto">
        <AnimatePresence mode="wait">
          
          {/* TAB 1: IMMERSIVE FABRIC (Massive Hero Canvas) */}
          {activeTab === "fabric" && (
            <motion.div key="fabric" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="relative flex-1 w-full h-full flex flex-col items-center justify-center">
              
              <div className="w-full flex-1 relative flex flex-col items-center justify-center h-full">
                {/* Desktop: Absolute positioning for immersive feel. Mobile: Normal Flex Flow */}
                
                {/* Floating Quote text */}
                <div className="w-full pt-4 px-4 md:px-0 md:absolute md:top-6 md:left-6 md:max-w-[320px] pointer-events-auto z-50 shrink-0">
                   <div className="bg-transparent md:bg-black/60 md:backdrop-blur-2xl md:border md:border-white/10 md:p-5 md:rounded-3xl shadow-2xl">
                     <p className="text-xs md:text-sm font-medium text-white/90 leading-relaxed italic">
                       {interactionMode === InteractionMode.HUG ? "\"深压释放催产素...这是让人安心的重量。\"" : 
                        interactionMode === InteractionMode.STROKE ? "\"轻柔触碰通过C-触觉纤维(CT-Afferents)向岛叶皮层传递了舒适信号...\"" :
                        interactionMode === InteractionMode.SQUEEZE ? "\"你在释放压力对吗？通过深压反馈(Deep Pressure)我感应到了你的高强度焦虑。\"" :
                        interactionMode === InteractionMode.HIT ? "\"受到强负面机械刺激...触发交感神经爆发。\"" :
                        "\"单纯的触觉演示模型，等待你的交互指引...\""}
                     </p>
                     <div className="mt-2 md:mt-4 pt-2 md:pt-4 border-t border-white/10 flex items-center gap-6 text-[10px] uppercase tracking-widest font-mono text-white/40">
                        <div>Gestalt: <span className="text-white/90" style={{ color: tactileColors[0] }}>TACTILE ENGINE</span></div>
                     </div>
                   </div>
                </div>

                {/* Central Interactive Body */}
                <div className="w-full flex-1 md:absolute md:inset-0 max-w-4xl mx-auto flex items-center justify-center shrink-0 z-0 pointer-events-none md:pointer-events-auto py-8 md:py-0">
                  <div className="w-full h-[350px] md:h-full flex items-center justify-center pointer-events-auto">
                    <OrganicFabric 
                      glowColors={tactileColors}
                      breathingRate={getTactileBreatheRate()}
                      interactionMode={interactionMode}
                      coreTemp={coreTemp}
                      audioLevel={audioLevel}
                      growth={100} // Pure demo, keep growth full to avoid fade
                      isSeamless={true}
                    />
                  </div>
                </div>

                {/* Interactive Controls & Stats */}
                <div className="w-full px-4 pb-8 md:px-0 md:pb-0 flex flex-col md:block gap-8 shrink-0 relative md:absolute md:inset-0 pointer-events-none z-50">
                  
                  {/* Stats on desktop bottom-left, mobile above buttons */}
                  <div className="w-full md:absolute md:bottom-10 md:left-10 md:w-[240px] pointer-events-auto">
                    <div className="bg-transparent font-mono">
                      <div className="flex justify-between items-center mb-2 md:mb-4">
                        <span className="text-white/80 text-[10px] font-bold tracking-widest uppercase">Drive Engine</span>
                        <span className="text-emerald-400/80 text-[9px] uppercase tracking-widest font-bold">{integral.toFixed(1)} Int</span>
                      </div>
                      
                      <div className="space-y-2 md:space-y-3">
                        {[
                          { label: "安全感 (SAFE)", val: stats.safe, c: "bg-[#FDBA74]" },
                          { label: "依恋度 (ATTACH)", val: stats.attachment, c: "bg-[#FCA5A5]" },
                          { label: "压力值 (STRESS)", val: stats.stress, c: "bg-[#BAE6FD]" },
                          { label: "防御值 (DEFENSE)", val: stats.defense, c: "bg-[#C4B5FD]" },
                        ].map(s => (
                          <div key={s.label}>
                            <div className="flex justify-between text-[8px] md:text-[9px] mb-1 uppercase tracking-wider">
                              <span className="text-white/50">{s.label}</span>
                              <span className="text-white/90">{Math.round(s.val)}%</span>
                            </div>
                            <div className="h-[2px] md:h-[3px] bg-white/10 rounded-full overflow-hidden">
                              <div className={`${s.c}`} style={{width: `${Math.max(0, Math.min(100, s.val))}%`, height: '100%'}} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Buttons on desktop top-right, mobile bottom */}
                  <div className="w-full md:absolute md:top-6 md:right-6 md:w-[260px] pointer-events-auto z-50">
                    <div className="bg-transparent md:bg-black/60 md:backdrop-blur-2xl md:border md:border-white/10 md:p-5 md:rounded-[1.5rem] shadow-none md:shadow-2xl">
                      <div className="text-[9px] md:text-[10px] text-white/50 uppercase tracking-[0.2em] mb-2 md:mb-4 text-left">Tactile / Gestures</div>
                      <div className="grid grid-cols-2 md:grid-cols-1 gap-2">
                         {[{ mode: InteractionMode.STROKE, label: "柔滑轻抚" }, { mode: InteractionMode.HUG, label: "深压捧握" }, { mode: InteractionMode.SQUEEZE, label: "高压揉捏" }, { mode: InteractionMode.HIT, label: "神经敲击" }].map(item => (
                            <button
                              key={item.mode} onMouseDown={() => setInteractionMode(item.mode)} onMouseUp={() => setInteractionMode(InteractionMode.IDLE)} onMouseLeave={() => setInteractionMode(InteractionMode.IDLE)}
                              onTouchStart={(e) => { e.preventDefault(); setInteractionMode(item.mode); }} onTouchEnd={() => setInteractionMode(InteractionMode.IDLE)}
                              className={`w-full py-2.5 md:py-3.5 px-3 md:px-4 rounded-xl text-center md:text-left transition-all backdrop-blur-md text-xs font-semibold tracking-wide border ${interactionMode === item.mode ? 'bg-white text-black border-transparent scale-95' : 'bg-white/5 border-white/10 text-white hover:bg-white/10'}`}
                            >
                              {item.label}
                            </button>
                         ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

            </motion.div>
          )}

          {/* TAB 2: DIGITAL LIFE INCUBATOR (Personality Dashboard) */}
          {activeTab === "cognitive" && (
            <motion.div key="cognitive" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex-1 w-full flex items-center justify-center">
              <div className="max-w-4xl mx-auto w-full space-y-6">
                
                <div className="text-center py-8 space-y-3">
                   <h1 className="text-3xl font-light tracking-tight text-white">数字生命体孵化计划</h1>
                   <p className="text-white/50 text-sm">初生形态无色无性。每一次声振(Audio)、每一次抚摸(Touch)都将深刻影响它的依恋性格与光晕色泽。</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                   <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-xl relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full filter blur-3xl" style={{ backgroundColor: incubatorColors[0] + '33' }} />
                      <div className="text-xs uppercase tracking-[0.2em] text-white/40 mb-4 flex justify-between">
                        <span>Bonding Sync</span>
                        {isCallingAI && <span className="text-sky-300 animate-pulse">Syncing...</span>}
                      </div>
                      <div className="text-6xl font-light font-mono text-white mb-2">{stats.growth.toFixed(1)}<span className="text-2xl text-white/30">%</span></div>
                      <div className="h-1 bg-white/10 rounded-full mt-6 overflow-hidden"><div className="h-full transition-all duration-1000" style={{width:`${stats.growth}%`, backgroundColor: incubatorColors[0]}}/></div>
                      <p className="text-xs text-white/40 mt-4 leading-relaxed">随着陪伴时间、交互频率增加，系统将固化出由你教育出的特定依恋性格(Attachment Style)。</p>

                      <div className="mt-8 grid grid-cols-2 gap-4">
                        {[
                          { label: "安全依恋 (Safe)", val: stats.safe, c: "bg-emerald-400" },
                          { label: "共振羁绊 (Attachment)", val: stats.attachment, c: "bg-amber-400" },
                          { label: "焦虑负荷 (Stress)", val: stats.stress, c: "bg-sky-400" },
                          { label: "系统惊跳 (Defense)", val: stats.defense, c: "bg-rose-400" },
                        ].map(s => (
                          <div key={s.label} className="bg-black/30 w-full p-3 rounded-xl border border-white/5">
                            <div className="flex justify-between items-center text-[10px] mb-2 uppercase tracking-wide text-white/60">
                              <span>{s.label}</span>
                              <span className="font-mono text-white/90">{Math.round(s.val)}%</span>
                            </div>
                            <div className="h-1 bg-white/10 rounded-full overflow-hidden mt-1">
                              <div className={`${s.c}`} style={{width: `${Math.max(0, Math.min(100, s.val))}%`, height: '100%'}} />
                            </div>
                          </div>
                        ))}
                      </div>
                   </div>
                   
                   <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-xl flex flex-col gap-4">
                      <div className="text-xs uppercase tracking-[0.2em] text-white/40 mb-2">Psychological Profile / 心理画像</div>
                      {personality ? (
                        <div className="space-y-4">
                          <div>
                            <div className="text-[10px] text-white/30 uppercase">养育风格评估 (Parenting Style)</div>
                            <div className="text-sm font-semibold text-white/90">{personality.parentingStyle}</div>
                          </div>
                          <div>
                            <div className="text-[10px] text-white/30 uppercase">宠物依恋类别 (Attachment Theory)</div>
                            <div className="text-sm font-semibold" style={{ color: incubatorColors[0] }}>{personality.attachmentStyle}</div>
                          </div>
                          <div>
                            <div className="text-[10px] text-white/30 uppercase">体温抗性机能</div>
                            <div className="text-sm text-white/70">{personality.tempResistanceDesc} (Res: {personality.tempResistance.toFixed(1)})</div>
                          </div>
                        </div>
                      ) : (
                        <div className="flex-1 flex items-center justify-center text-sm text-white/30 text-center italic px-8">
                          因交互样本依然单薄（羁绊&lt;5%），神经中枢尚无法勾勒出稳定的行为画像模式。
                        </div>
                      )}

                      <div className="mt-auto flex flex-col gap-3 pt-4 border-t border-white/10">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="bg-black/50 rounded-xl flex flex-col h-[130px] font-mono text-white/60 relative overflow-hidden">
                             <div className="absolute top-0 left-0 w-full bg-[#111116] border-b border-white/5 z-20 px-3 py-1.5">
                               <span className="text-[9px] text-white/40 uppercase tracking-widest">总体性格演化</span>
                             </div>
                             <div className="overflow-y-auto px-3 pb-3 pt-8 space-y-2 flex-1 relative z-10">
                               {cognitiveLogs.length === 0 && <div className="text-center text-white/20 mt-2 text-xs">Waiting for accumulation...</div>}
                               {cognitiveLogs.map((log, i) => (
                                 <div key={i} className="border-l-2 border-white/10 pl-2 py-0.5">
                                   <div className="text-white/30 font-bold text-[9px] mb-0.5">第 {log.day} 次记录</div>
                                   <div className="text-white/70 italic text-[10px] leading-relaxed">"{log.log}"</div>
                                 </div>
                               ))}
                               <div ref={logsEndRef} />
                             </div>
                          </div>

                          <div className="bg-black/50 rounded-xl flex flex-col h-[130px] font-mono text-white/60 relative overflow-hidden">
                             <div className="absolute top-0 left-0 w-full bg-[#111116] border-b border-white/5 z-20 px-3 py-1.5">
                               <span className="text-[9px] text-white/40 uppercase tracking-widest">潜意识记忆刻痕</span>
                             </div>
                             <div className="overflow-y-auto px-3 pb-3 pt-8 space-y-2 flex-1 relative z-10">
                               {subconsciousLogs.length === 0 && <div className="text-center text-white/20 mt-2 text-xs">No tactile logs...</div>}
                               {subconsciousLogs.map((l, idx) => (
                                 <div key={idx} className="flex gap-2 text-[10px] items-start border-b border-white/5 pb-1">
                                   <span className="text-indigo-400/60 shrink-0 font-bold">[{l.time}]</span>
                                   <span className="text-white/80">{l.log}</span>
                                 </div>
                               ))}
                               <div ref={subLogsEndRef} />
                             </div>
                          </div>
                        </div>
                      </div>
                   </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 3: MATRIX TELEMETRY (Sensors & Academic Models) */}
          {activeTab === "telemetry" && (
            <motion.div key="telemetry" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex-1 max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
               
               <div className="lg:col-span-4 space-y-6">
                 <h2 className="text-2xl font-light text-white mb-6">矩阵环境与色温关联<br/><span className="text-white/40 text-sm tracking-widest uppercase">Environment to Hue-Heat Mapping</span></h2>
                 
                 <WeatherSensor
                   ambientTemp={ambientTemp} humidity={humidity} weather={weather} autoMode={autoMode} audioLevel={audioLevel}
                   onSensorChange={(t, h, w, a, aud) => { setAmbientTemp(t); setHumidity(h); setWeather(w); setAutoMode(a); setAudioLevel(aud); }}
                 />
                 
                 <div className="bg-white/5 border border-white/10 p-6 rounded-2xl space-y-4">
                    <h3 className="text-sm font-semibold text-white/80 border-b border-white/10 pb-2">理论支撑对照 (Academic Mapping)</h3>
                    
                    <div className="space-y-3">
                      <div>
                        <div className="text-xs font-bold text-rose-300 mb-1">色温假说 (Hue-Heat Hypothesis)</div>
                        <p className="text-[10px] text-white/50 leading-relaxed">
                          Zhai (2020) 发现视觉冷暖色直接改变主观热觉感受。基于此，环境气温与天气直观地影响着织物颜色。
                          <br/><span className="text-rose-400">高温(≥30℃)</span> 会触发红色系预警并加速呼吸(3s)以模拟散热。
                          <br/><span className="text-blue-300">寒冷(&lt;15℃)</span> 则锁定为柔软的淡粉蓝配色与缓速呼吸(12s)来模拟能量守恒与收着。
                        </p>
                      </div>
                      <div>
                        <div className="text-xs font-bold text-orange-300 mb-1">C-触觉与深压觉关联 (CT-Afferents)</div>
                        <p className="text-[10px] text-white/50 leading-relaxed">
                          结合 McGlone (2014) 实证研究，将触觉转化为星云粒子的振荡频率：<br/>
                          - <span className="text-white/80">轻抚 (Stroke)</span>：模拟 1-10cm/s 最佳抚摸速度，设定为 2.5s 柔和周期。<br/>
                          - <span className="text-white/80">拥抱 (Hug)</span>：激活副交感神经，设定为 6次/分钟的深呼吸节律 (10s)。<br/>
                          - <span className="text-white/80">高压/敲击</span>：引发交感惊跳反射 (0.2s 极速闪烁) 或焦虑过度换气 (1.5s)。
                        </p>
                      </div>
                    </div>
                 </div>
               </div>
               
               <div className="lg:col-span-8 flex flex-col gap-6 pt-12 lg:pt-0 lg:h-full">
                  <div 
                     className="w-full flex flex-col h-[500px] lg:flex-row lg:h-auto lg:flex-1 lg:min-h-[600px] bg-black/40 border border-white/10 rounded-3xl relative overflow-hidden shadow-2xl shrink-0"
                     onPointerDown={handlePointerDown}
                     onPointerMove={handlePointerMove}
                     onPointerUp={handlePointerUp}
                     onPointerLeave={handlePointerUp}
                     onPointerCancel={handlePointerUp}
                  >
                    {/* Header Info - separated from interactive body */}
                    <div className="p-6 lg:absolute lg:top-8 lg:left-8 z-20 shrink-0 pointer-events-none">
                       <h2 className="text-5xl md:text-6xl font-light text-white tracking-tighter mb-2">
                         {ambientTemp.toFixed(1)}<span className="text-3xl text-white/40 font-mono">°C</span>
                       </h2>
                       <div>
                         <h3 className="text-sm font-medium text-white/80 mb-1">
                           {ambientTemp >= 30 ? "散热律动状态 (Heat Dissipation)" : ambientTemp < 15 ? "能量守恒状态 (Energy Conservation)" : "舒适稳态 (Comfort Zone)"}
                         </h3>
                         <div className="text-[10px] text-white/40 font-mono flex gap-3 uppercase tracking-widest">
                           <span>{envColors[0]} &rarr;</span>
                           <span>{getEnvironmentBreatheRate().toFixed(1)}s</span>
                         </div>
                       </div>
                    </div>
                    
                    {/* Interactive Body - pushed below header on mobile */}
                    <div className="flex-1 w-full relative flex items-center justify-center lg:absolute lg:inset-0 pointer-events-none z-10 shrink-0 min-h-[300px]">
                      <OrganicFabric 
                        glowColors={envColors}
                        breathingRate={getEnvironmentBreatheRate()}
                        interactionMode={interactionMode}
                        coreTemp={ambientTemp}
                        audioLevel={audioLevel}
                        growth={100}
                        isSeamless={true}
                      />
                    </div>
                    
                    {/* Bottom Info - visible on desktop */}
                    <div className="hidden lg:block absolute bottom-8 left-8 right-8 z-20 pointer-events-none">
                      <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl flex flex-col md:flex-row items-center justify-between text-left gap-4">
                        <div>
                          <h4 className="text-white/80 font-semibold mb-1">跨通道感知联动 (Crossmodal Correspondence)</h4>
                          <p className="text-white/50 text-xs w-full max-w-xl leading-relaxed">
                            当系统暴露在外部音乐或噪音环境 (Audio Level &gt; 0.4) 下，低音鼓点与振动将被矩阵捕捉并与光晕产生轻微的能量共振（声光同步律动），辅以温度湿度的相互纠缠。
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                           <div className="text-[10px] text-white/30 uppercase tracking-widest mb-1">Current Modality</div>
                           <div className="text-xl font-mono text-rose-300">{weather.toUpperCase()}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="lg:hidden w-full z-10 shrink-0">
                    <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-5 rounded-[1.5rem] flex flex-col items-start gap-4">
                      <div>
                        <h4 className="text-white/80 font-semibold mb-2">跨通道感知联动 (Crossmodal Correspondence)</h4>
                        <p className="text-white/50 text-xs leading-relaxed">
                          当系统暴露在外部音乐或噪音环境 (Audio Level &gt; 0.4) 下，低音鼓点与振动将被矩阵捕捉并与光晕产生轻微的能量共振（声光同步律动），辅以温度湿度的相互纠缠。
                        </p>
                      </div>
                      <div className="w-full pt-4 border-t border-white/10">
                         <div className="text-[10px] text-white/30 uppercase tracking-widest mb-1">Current Modality</div>
                         <div className="text-xl font-mono text-rose-300">{weather.toUpperCase()}</div>
                      </div>
                    </div>
                  </div>
               </div>
            </motion.div>
          )}

        </AnimatePresence>
      </section>
    </main>
  );
}