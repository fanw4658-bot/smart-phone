/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum InteractionMode {
  IDLE = "none",
  STROKE = "stroke", // 触觉纤维轻柔安抚
  HUG = "hug",       // 深压感捧握
  SQUEEZE = "squeeze", // 焦虑扭捏
  HIT = "hit",       // 突发重击
}

export interface EmotionalStats {
  safe: number;       // 安全感 [0, 100]
  attachment: number; // 依恋度 [0, 100]
  stress: number;     // 压力吸收 [0, 100]
  defense: number;    // 惊吓/防御 [0, 100]
  growth: number;     // 羁绊生长与记忆刻印值 [0, 100] => 0 为素体化状态
}

export interface PersonalityProfile {
  parentingStyle: string;
  attachmentStyle: string;
  personalityDesc: string;
  baseColor: string[];
  tempResistance: number;
  tempResistanceDesc: string;
  dailyLog?: string;
}

export interface EnvironmentalSensor {
  ambientTemp: number; // 环境温度 [-10, 50 °C]
  humidity: number;    // 相对湿度 [0, 100 %]
  weather: string;     // 天气类型
  autoMode: boolean;   // 自动同步环境天气/时间线模式
  audioLevel?: number; // 麦克风音频动态输入 [0, 1]
}

export interface WardrobePreset {
  id: string;
  name: string;
  desc: string;
  colors: {
    cold: string;      // 低温色彩映射 (< 15°C)
    optimal: string;   // 适温表皮映射 (15°C - 28°C)
    body: string;      // 体感核心映射 (28°C - 38°C)
    hyper: string;     // 超温或危机映射 (> 38°C / 重击)
  };
  animation: string;   // 电路动画模式
}
