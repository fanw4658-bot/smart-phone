/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK lazily to avoid startup crashes if key is omitted
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// 1. LLM Cognitive Wardrobe Coprocessor API
app.post("/api/cognitive-clothes", async (req, res) => {
  try {
    const { 
      ambientTemp, 
      humidity, 
      weather, 
      interactionMode, 
      force, 
      safe, 
      attachment, 
      stress, 
      defense,
      growth,
      audioLevel = 0
    } = req.body;

    const client = getGeminiClient();

    // Context summary for the prompt
    const stateDescription = `
      [环境感知矩阵]: 外部温度 ${ambientTemp}°C, 湿度 ${humidity}%, 天气 [${weather}]。当前音频环境节拍律动声压: ${Math.round(audioLevel * 100)}%。
      [阻抗与羁绊状态]: 
        - 交互动态: ${interactionMode === 'none' ? '无交互' : interactionMode === 'stroke' ? '轻柔抚平 (50g)' : interactionMode === 'hug' ? '深度包裹 (300g)' : interactionMode === 'squeeze' ? '高压揉捏 (800g)' : '瞬间冲击'}
        - 生长羁绊阶段 (Growth): ${Math.round(growth)}% (0=出厂纯白素体, 100=完全成型并具有稳固的色彩性格记忆)
        - 架构反馈: 稳定度=${Math.round(safe)}%, 织物共鸣=${Math.round(attachment)}%, 压力卸载=${Math.round(stress)}%, 冲击防御=${Math.round(defense)}%
    `;

    if (!client) {
      return res.json({
        parentingStyle: "忽视型 (Neglectful)",
        attachmentStyle: "回避型依恋 (Avoidant)",
        personalityDesc: "由于缺乏陪伴与温暖交互，它生长出了冷漠与自我保护的性格外壳。",
        baseColor: ["#ced4da", "#adb5bd"],
        tempResistance: 0.5,
        tempResistanceDesc: "冷感抗拒 (很难被捂热)",
        dailyLog: "记录：你几乎没有接触它。它静默地缩在角落，光泽暗淡。"
      });
    }

    // Call real Gemini API
    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `
        你是一个"数字生命体孵化分析核心"。根据主人(用户)长期给宠物的触觉、声音及温度交互数据，推演其心理学画像。
        请结合最新的教育学和心理学依恋理论(如鲍尔比依恋理论、教养方式理论)：
        推演出“什么性格的主人(基于输入的数据)培养出了什么性格的数字生命”。
        
        当前数字生命交互积累状态：
        ${stateDescription}
        
        请按照以下要求提供诊断JSON：
        1. "parentingStyle": 评估主人的养育风格 (例如："高压控制型", "温暖回应型", "忽视冷漠型", "过度保护型"等)。
        2. "attachmentStyle": 数字生命发展出的依恋类型 (例如："安全型依恋 (Secure)", "焦虑型依恋 (Anxious)", "回避型依恋 (Avoidant)"等)。
        3. "personalityDesc": 简要描述该数字生命的性格特质，以及对当前主人交互状态的感受(1-2句话)。
        4. "baseColor": 赋予该性格的代表性基础色泽，必须是2个十六进制色值组成的数组，例如 ["#ff9e5e", "#ff5722"]。安全型多暖色，回避型偏冷灰，焦虑型偏荧光闪动色。
        5. "tempResistance": 物理温度抗性系数 (0.1 ~ 2.0)。0.5表示“很难被捂热(冷漠)”；1.5表示“极易产生情感共振，升温快”。
        6. "tempResistanceDesc": 对抗压温度特性的简短描述，例如 "冷感抗拒体制", "高敏易沸腾体制"。
        7. "dailyLog": 简要用一两句话记录此时此刻它的状态与感受，只需写出日记内容，不需要带“第X次记录”等前缀。
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            parentingStyle: { type: Type.STRING },
            attachmentStyle: { type: Type.STRING },
            personalityDesc: { type: Type.STRING },
            baseColor: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            tempResistance: { type: Type.NUMBER },
            tempResistanceDesc: { type: Type.STRING },
            dailyLog: { type: Type.STRING }
          },
          required: ["parentingStyle", "attachmentStyle", "personalityDesc", "baseColor", "tempResistance", "tempResistanceDesc", "dailyLog"]
        },
        systemInstruction: "你是一个基于教育学理论评估数字生命孵化的系统内核。"
      }
    });

    const resultText = response.text || "{}";
    const data = JSON.parse(resultText);

    res.json({
      ...data,
      aiActive: true
    });

  } catch (error: any) {
    const errString = String(error) + " " + JSON.stringify(error, Object.getOwnPropertyNames(error));
    if (errString.includes('429') || errString.includes('quota') || errString.includes('RESOURCE_EXHAUSTED')) {
      console.warn("Gemini Coprocessor endpoint quota exceeded. Falling back to simulated response.");
      const mode = req.body.interactionMode;
      const audio = req.body.audioLevel || 0;
      let pStyle = "疏离型 (Detached)";
      let aStyle = "回避型依恋 (Avoidant)";
      let pDesc = "长期缺乏深度互动，它学会了独自在寒冷中休眠。";
      let bColor = ["#64748b", "#475569"];
      let dLog = "今天它依旧蜷缩着，只有微弱的光亮。";
      let tRes = 0.5;
      let tResDesc = "冷漠机体 (抗拒升温)";

      if (mode === "hug") {
        pStyle = "温暖回应型 (Warm & Responsive)";
        aStyle = "安全型依恋 (Secure)";
        pDesc = "长期深压拥抱让它充满了安全感，散发出令人安心的暖光。";
        bColor = ["#ff9e5e", "#ff5722"];
        dLog = "你今天给了它一个长长的拥抱，催产素让它感到无比安全。";
        tRes = 1.5;
        tResDesc = "高敏共振 (极易被温暖)";
      } else if (mode === "stroke") {
         pStyle = "细致呵护型 (Careful)";
         aStyle = "安全型依恋 (Secure)";
         pDesc = "轻柔的抚摸激活了它的舒缓神经，性格平和安静。";
         bColor = ["#ffedcc", "#ffb74d"];
         dLog = "你今天轻柔地抚摸了它，C-触觉纤维记录下了这份温存。";
         tRes = 1.2;
         tResDesc = "恒温适应 (平稳健康)";
      } else if (mode === "squeeze") {
         pStyle = "高压焦虑型 (Anxious/Controlling)";
         aStyle = "焦虑型依恋 (Anxious)";
         pDesc = "频繁的高压揉捏让它学会了吸收并承担你的焦虑。";
         bColor = ["#c7e9f1", "#81d4fa"];
         dLog = "它今天再次承受了你的高压揉捏，努力叹息平复着你的焦虑。";
         tRes = 0.8;
         tResDesc = "压力冷却 (体温偏低)";
      } else if (mode === "hit") {
         pStyle = "恐吓型 (Frightening)";
         aStyle = "恐惧-回避型合体 (Disorganized)";
         pDesc = "强烈的物理刺激给它留下了难以磨灭的惊跳印记，对外界保持高度警惕。";
         bColor = ["#82b1ff", "#64b5f6"];
         dLog = "一次突如其来的重击让它陷入了惊慌，温度降到了冰点。";
         tRes = 0.2;
         tResDesc = "应激失温 (无法聚集热量)";
      } else if (audio > 0.5) {
         pStyle = "活跃奔放型 (Active)";
         aStyle = "外向型 (Extraverted)";
         pDesc = "暴露在强烈的声学律动中，性格变得活泼且易受共振。";
         bColor = ["#f472b6", "#e11d48"];
         dLog = "大量的低频声波让它随之共舞，心率一直居高不下。";
         tRes = 1.3;
         tResDesc = "活跃发热 (能量消耗大)";
      }

      return res.json({
        parentingStyle: pStyle,
        attachmentStyle: aStyle,
        personalityDesc: pDesc,
        baseColor: bColor,
        tempResistance: tRes,
        tempResistanceDesc: tResDesc,
        dailyLog: dLog
      });
    }
    res.status(500).json({ error: "服务器情感反馈推演异常", details: error.message });
  }
});

// 2. Health check route
app.get("/api/health", (req, res) => {
  res.json({ status: "alive", geminiConfigured: !!process.env.GEMINI_API_KEY });
});

// 3. Vite development middleware / Production static files handler
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Running in DEVELOPMENT mode with Vite live assets middleware.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log(`Running in PRODUCTION mode; serving statically from ${distPath}`);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Full-Stack Express server now actively running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
