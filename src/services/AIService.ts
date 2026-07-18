import axios from "axios";
import { analyzePhoneNumber} from "./aiAnalysisService";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || null;


export type CallCategory = "Spam" | "Seguro" | "Sospechoso" | "Bloqueado";

export interface InterceptedCall {
  id: string;
  phoneNumber: string;
  category: CallCategory;
  date: Date;
  durationSeconds: number;
  aiScore: number;
  isPremiumFeature: boolean;
}

export interface ActivityReport {
  totalCalls: number;
  spamBlocked: number;
  safeAllowed: number;
  suspiciousCalls: number;
  aiAccuracy: number;
  last7DaysActivity: { date: string; blocked: number; allowed: number }[];
}

const generateMockCalls = (count: number, isPremium: boolean): InterceptedCall[] => {
  const categories: CallCategory[] = ["Spam", "Seguro", "Sospechoso", "Bloqueado"];

  const calls = Array.from({ length: count }).map((_, i) => {
    const category = categories[Math.floor(Math.random() * categories.length)];
    const aiScore = Math.floor(Math.random() * 100);
    const isPremiumFeature = aiScore > 85 && isPremium;

    return {
      id: `call-${Date.now()}-${i}`,
      phoneNumber: `+52 55 ${Math.floor(10000000 + Math.random() * 90000000)}`,
      category,
      date: new Date(Date.now() - Math.random() * 30 * 86400000),
      durationSeconds: category === "Seguro" ? Math.floor(Math.random() * 240) : 0,
      aiScore,
      isPremiumFeature,
    };
  });

  return calls.sort((a, b) => b.date.getTime() - a.date.getTime());
};

export const getInterceptedCalls = async (
  userId: string,
  isPremium: boolean
): Promise<InterceptedCall[]> => {
  console.log(`[AIService] Consultando llamadas. user=${userId}, premium=${isPremium}`);

  await new Promise((res) => setTimeout(res, 400));

  if (API_BASE_URL) {
    try {
      const res = await axios.get(`${API_BASE_URL}/calls`, {
        params: { userId, premium: isPremium },
      });
      return res.data;
    } catch (err) {
      console.warn("[AIService] Falla API real. Se usa mock.");
    }
  }

  return generateMockCalls(isPremium ? 40 : 18, isPremium);
};

export const generateActivityReport = async (
  calls: InterceptedCall[]
): Promise<ActivityReport> => {
  await new Promise((res) => setTimeout(res, 300));

  const report: ActivityReport = {
    totalCalls: calls.length,
    spamBlocked: calls.filter((c) => c.category === "Bloqueado").length,
    safeAllowed: calls.filter((c) => c.category === "Seguro").length,
    suspiciousCalls: calls.filter((c) => c.category === "Sospechoso").length,
    aiAccuracy: 92 + Math.floor(Math.random() * 4),
    last7DaysActivity: [],
  };

  for (let i = 0; i < 7; i++) {
    const d = new Date(Date.now() - i * 86400000)
      .toISOString()
      .split("T")[0];

    report.last7DaysActivity.unshift({
      date: d,
      blocked: Math.floor(Math.random() * 8),
      allowed: Math.floor(Math.random() * 14) + 3,
    });
  }

  return report;
};

export const updateAIConfiguration = async (config: {
  sensitivity: number;
  blockUnknown: boolean;
}) => {
  console.log("[AIService] Nueva configuración IA:", config);

  if (API_BASE_URL) {
    try {
      const res = await axios.post(`${API_BASE_URL}/config`, config);
      return res.data;
    } catch (err) {
      console.warn("[AIService] No se pudo actualizar en API real. Usando mock.");
    }
  }

  await new Promise((r) => setTimeout(r, 800));
  return {
    success: true,
    message: "Configuración aplicada (simulada).",
  };
};


export const analyzeCallPattern = async (
  phoneNumber: string
): Promise<{ quickCategory: CallCategory; reason: string }> => {
  console.log(`[AIService] Analizando patrón para: ${phoneNumber}`);

  try {
    const result = await analyzePhoneNumber(phoneNumber);
    return {
      quickCategory: result.category,
      reason: result.reasons[0] ?? `Línea ${result.lineType}`,
    };
  } catch (err) {
    console.warn("[AIService] Falla en analyzeCallPattern:", err);
    return { quickCategory: "Sospechoso", reason: "Número no catalogado" };
  }
};

export const analyzeVoiceStream = async (
  audioStreamData: string,
  isPremium: boolean
): Promise<{ aiScore: number; finalCategory: CallCategory }> => {
  if (!isPremium) {
    return { aiScore: 50, finalCategory: "Sospechoso" };
  }

  console.log(`[AIService] Enviando stream para análisis avanzado: ${audioStreamData}`);

  if (API_BASE_URL) {
    try {
      const res = await axios.post(`${API_BASE_URL}/analyze/voice`, { audio: audioStreamData });
      const score = res.data.score;
      const category: CallCategory = score > 90 ? "Bloqueado" : score > 70 ? "Sospechoso" : "Seguro";
      return { aiScore: score, finalCategory: category };
    } catch (err) {
      console.error("[AIService] Falla la comunicación con el modelo de voz IA.");
      return { aiScore: 50, finalCategory: "Sospechoso" };
    }
  }

  await new Promise((res) => setTimeout(res, 1500));
  const score = Math.floor(Math.random() * 100);
  const category: CallCategory = score > 90 ? "Bloqueado" : score > 70 ? "Sospechoso" : "Seguro";

  return { aiScore: score, finalCategory: category };
};

export const reportSpam = async (phoneNumber: string, reason: string) => {
  console.log(`[AIService] Enviando reporte: ${phoneNumber} - ${reason}`);

  if (API_BASE_URL) {
    try {
      await axios.post(`${API_BASE_URL}/report`, { phoneNumber, reason });
      return { success: true };
    } catch (err) {
      console.warn("[AIService] Falla en el envío del reporte.");
      return { success: false };
    }
  }

  await new Promise((r) => setTimeout(r, 500));
  return { success: true };
};