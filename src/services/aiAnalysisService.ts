/**
 * aiAnalysisService.ts
 *
 * APIs reales conectadas:
 *   1. Google Safe Browsing v4  → análisis de URLs maliciosas (gratis, 10k req/día)
 *   2. Twilio Lookup v2         → clasificación de números telefónicos (spam score)
 *   3. Heurística local mejorada → fallback sin internet + deepfake score
 *
 * Variables de entorno necesarias en .env:
 *   EXPO_PUBLIC_GOOGLE_SAFE_BROWSING_KEY=AIza...
 *   EXPO_PUBLIC_TWILIO_ACCOUNT_SID=ACxx...
 *   EXPO_PUBLIC_TWILIO_AUTH_TOKEN=xxx...
 */

import axios from "axios";

// ─── Config ───────────────────────────────────────────────────────────────────

const GOOGLE_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_SAFE_BROWSING_KEY ?? "";
const TWILIO_SID = process.env.EXPO_PUBLIC_TWILIO_ACCOUNT_SID ?? "";
const TWILIO_TOKEN = process.env.EXPO_PUBLIC_TWILIO_AUTH_TOKEN ?? "";

const SAFE_BROWSING_URL =
  "https://safebrowsing.googleapis.com/v4/threatMatches:find";

const TWILIO_LOOKUP_URL = (phone: string) =>
  `https://lookups.twilio.com/v2/PhoneNumbers/${encodeURIComponent(phone)}?Fields=line_type_intelligence,call_forwarding,sim_swap`;

// ─── Tipos exportados ─────────────────────────────────────────────────────────

export type ThreatLevel = "seguro" | "sospechoso" | "peligroso";

export interface UrlAnalysisResult {
  url: string;
  domain: string;
  ssl: boolean;
  status: "safe" | "warning" | "danger";
  threatLevel: string;
  phishingRisk: string;
  malware: boolean;
  reports: number;
  aiScore: number;               // 0–10, mayor = más peligroso
  threats: string[];             // lista de amenazas detectadas
  source: "google" | "local";   // de dónde vino el veredicto
}

export interface PhoneAnalysisResult {
  phoneNumber: string;
  spamScore: number;             // 0–100
  category: "Seguro" | "Spam" | "Sospechoso" | "Bloqueado";
  lineType: string;              // "mobile", "landline", "voip", etc.
  carrier: string;
  callerName: string | null;
  isCallForwarding: boolean;
  reasons: string[];
  source: "twilio" | "local";
}

// ─── 1. ANÁLISIS DE URLs — Google Safe Browsing ───────────────────────────────

/**
 * Analiza una URL contra la base de datos de Google Safe Browsing.
 * Si no hay API key o falla la red, usa heurística local como fallback.
 */
export async function analyzeUrl(rawUrl: string): Promise<UrlAnalysisResult> {
  const url = rawUrl.trim();
  let domain = "";
  let ssl = false;

  // Extraer dominio y protocolo
  try {
    const parsed = new URL(url.startsWith("http") ? url : `https://${url}`);
    domain = parsed.hostname.replace(/^www\./, "");
    ssl = parsed.protocol === "https:";
  } catch {
    const match = url.match(/(?:https?:\/\/)?(?:www\.)?([a-zA-Z0-9-]+\.[a-zA-Z]{2,})/);
    domain = match?.[1] ?? url.slice(0, 30);
    ssl = url.startsWith("https");
  }

  // Intentar Google Safe Browsing primero
  if (GOOGLE_API_KEY) {
    try {
      const response = await axios.post(
        `${SAFE_BROWSING_URL}?key=${GOOGLE_API_KEY}`,
        {
          client: { clientId: "giborsec", clientVersion: "1.0.0" },
          threatInfo: {
            threatTypes: [
              "MALWARE",
              "SOCIAL_ENGINEERING",
              "UNWANTED_SOFTWARE",
              "POTENTIALLY_HARMFUL_APPLICATION",
            ],
            platformTypes: ["ANY_PLATFORM"],
            threatEntryTypes: ["URL"],
            threatEntries: [{ url }],
          },
        },
        { timeout: 5000 }
      );

      const matches: any[] = response.data?.matches ?? [];

      if (matches.length > 0) {
        const threatTypes = matches.map((m: any) => m.threatType as string);
        const hasMalware = threatTypes.includes("MALWARE");
        const hasPhishing = threatTypes.includes("SOCIAL_ENGINEERING");

        return {
          url,
          domain,
          ssl,
          status: "danger",
          threatLevel: "Crítico",
          phishingRisk: hasPhishing ? "Muy Alto" : "Alto",
          malware: hasMalware,
          reports: matches.length * 12,
          aiScore: hasMalware ? 9.5 : 8.2,
          threats: threatTypes.map(formatThreatType),
          source: "google",
        };
      }

      // Google dice que es segura → complementar con heurística
      const heuristic = localUrlHeuristic(url, domain, ssl);
      return { ...heuristic, source: "google" };

    } catch (err) {
      console.warn("[aiAnalysis] Safe Browsing falló, usando heurística:", err);
    }
  }

  // Fallback: heurística local
  return localUrlHeuristic(url, domain, ssl);
}

/** Heurística local para cuando no hay API key o falla la red */
function localUrlHeuristic(
  url: string,
  domain: string,
  ssl: boolean
): UrlAnalysisResult {
  const lower = url.toLowerCase();

  // Dominios de confianza conocidos
  const trustedDomains = [
    "google.com", "youtube.com", "amazon.com", "apple.com",
    "microsoft.com", "facebook.com", "instagram.com", "twitter.com",
    "x.com", "linkedin.com", "github.com", "wikipedia.org",
    "netflix.com", "spotify.com", "whatsapp.com", "telegram.org",
  ];
  const isTrusted = trustedDomains.some((t) => domain.endsWith(t));

  // Palabras clave de phishing
  const phishingKw = [
    "segur0", "gratis", "premio", "urgent", "click-aqui",
    "gana", "verificar", "suspendido", "banco", "token",
    "contraseña", "bloqueado", "account-verify", "login-secure",
    "paypal-security", "update-account",
  ];
  const suspiciousKw = [
    "free", "win", "offer", "discount", "promo",
    "limited", "exclusive", "congratulations",
  ];

  const hasPhishingKw = phishingKw.some((k) => lower.includes(k));
  const hasSuspiciousKw = suspiciousKw.some((k) => lower.includes(k));
  const hasSuspiciousChars = /[0-9]{3,}|[_-]{2,}/.test(domain);
  const tooLong = domain.length > 35;
  const hasMultipleDots = (domain.match(/\./g) ?? []).length > 3;
  const noSslSuspicious = !ssl && !isTrusted;

  let score = 0;
  const threats: string[] = [];

  if (hasPhishingKw) { score += 4; threats.push("Palabras clave de phishing"); }
  if (hasSuspiciousKw) { score += 1.5; threats.push("Contenido engañoso"); }
  if (hasSuspiciousChars) { score += 2; threats.push("Dominio sospechoso"); }
  if (tooLong) { score += 1; threats.push("URL inusualmente larga"); }
  if (hasMultipleDots) { score += 1.5; threats.push("Estructura de subdominio anómala"); }
  if (noSslSuspicious) { score += 2; threats.push("Sin cifrado HTTPS"); }
  if (isTrusted) score = Math.max(0, score - 3);

  const aiScore = Math.min(10, Math.round(score * 10) / 10);

  if (aiScore >= 5 || hasPhishingKw) {
    return {
      url, domain, ssl,
      status: "danger",
      threatLevel: "Alto",
      phishingRisk: hasPhishingKw ? "Muy Alto" : "Medio",
      malware: false,
      reports: Math.floor(score * 3),
      aiScore,
      threats,
      source: "local",
    };
  }

  if (aiScore >= 2.5 || hasSuspiciousKw) {
    return {
      url, domain, ssl,
      status: "warning",
      threatLevel: "Medio",
      phishingRisk: "Bajo",
      malware: false,
      reports: 0,
      aiScore,
      threats,
      source: "local",
    };
  }

  return {
    url, domain, ssl,
    status: "safe",
    threatLevel: "Ninguno",
    phishingRisk: "Muy Bajo",
    malware: false,
    reports: 0,
    aiScore,
    threats: [],
    source: "local",
  };
}

function formatThreatType(type: string): string {
  const map: Record<string, string> = {
    MALWARE: "Malware detectado",
    SOCIAL_ENGINEERING: "Phishing / Ingeniería social",
    UNWANTED_SOFTWARE: "Software no deseado",
    POTENTIALLY_HARMFUL_APPLICATION: "Aplicación potencialmente dañina",
  };
  return map[type] ?? type;
}

// ─── 2. ANÁLISIS DE TELÉFONOS — Twilio Lookup ────────────────────────────────

/**
 * Analiza un número de teléfono usando Twilio Lookup v2.
 * Devuelve tipo de línea, operador, y señales de fraude.
 */
export async function analyzePhoneNumber(
  phoneNumber: string
): Promise<PhoneAnalysisResult> {
  const cleaned = phoneNumber.replace(/\s/g, "");

  if (TWILIO_SID && TWILIO_TOKEN) {
    try {
      const credentials = btoa(`${TWILIO_SID}:${TWILIO_TOKEN}`);
      const response = await axios.get(TWILIO_LOOKUP_URL(cleaned), {
        headers: { Authorization: `Basic ${credentials}` },
        timeout: 6000,
      });

      const data = response.data;
      const lineIntel = data.line_type_intelligence ?? {};
      const lineType: string = lineIntel.type ?? "unknown";
      const carrier: string = lineIntel.carrier_name ?? "Desconocido";
      const errorCode: number | null = lineIntel.error_code ?? null;

      const isVoip = lineType === "voip";
      const isPrepaid = lineType === "prepaid";
      const isCallForwarding = data.call_forwarding?.call_forwarding_status === "true";

      // Construir score de spam
      const reasons: string[] = [];
      let spamScore = 0;

      if (isVoip) { spamScore += 30; reasons.push("Número VoIP"); }
      if (isPrepaid) { spamScore += 15; reasons.push("Línea prepago"); }
      if (isCallForwarding) { spamScore += 25; reasons.push("Reenvío de llamadas activo"); }
      if (errorCode) { spamScore += 20; reasons.push("Número inválido o inactivo"); }

      const category = spamScoreToCategory(spamScore);

      return {
        phoneNumber: cleaned,
        spamScore: Math.min(100, spamScore),
        category,
        lineType: formatLineType(lineType),
        carrier,
        callerName: data.caller_name?.caller_name ?? null,
        isCallForwarding,
        reasons,
        source: "twilio",
      };

    } catch (err) {
      console.warn("[aiAnalysis] Twilio Lookup falló, usando heurística:", err);
    }
  }

  // Fallback: heurística local para teléfonos
  return localPhoneHeuristic(cleaned);
}

/** Heurística local para números de teléfono */
function localPhoneHeuristic(phoneNumber: string): PhoneAnalysisResult {
  const reasons: string[] = [];
  let spamScore = 0;

  // Prefijos internacionales sospechosos comunes en spam
  const suspiciousPrefixes = ["+1900", "+809", "+876", "+473", "+284"];
  const hasSuspiciousPrefix = suspiciousPrefixes.some((p) =>
    phoneNumber.startsWith(p)
  );

  // Patrones de números de spam conocidos
  const isRepeating = /(\d)\1{5,}/.test(phoneNumber);
  const isSequential = /0123|1234|2345|3456|4567|5678|6789/.test(phoneNumber);
  const isTooShort = phoneNumber.replace(/\D/g, "").length < 7;

  if (hasSuspiciousPrefix) { spamScore += 40; reasons.push("Prefijo internacional de riesgo"); }
  if (isRepeating) { spamScore += 30; reasons.push("Número con dígitos repetidos"); }
  if (isSequential) { spamScore += 20; reasons.push("Secuencia numérica sospechosa"); }
  if (isTooShort) { spamScore += 25; reasons.push("Número incompleto"); }

  return {
    phoneNumber,
    spamScore: Math.min(100, spamScore),
    category: spamScoreToCategory(spamScore),
    lineType: "Desconocido",
    carrier: "No disponible",
    callerName: null,
    isCallForwarding: false,
    reasons,
    source: "local",
  };
}

function spamScoreToCategory(
  score: number
): PhoneAnalysisResult["category"] {
  if (score >= 70) return "Bloqueado";
  if (score >= 40) return "Spam";
  if (score >= 20) return "Sospechoso";
  return "Seguro";
}

function formatLineType(type: string): string {
  const map: Record<string, string> = {
    mobile: "Móvil",
    landline: "Fijo",
    voip: "VoIP",
    prepaid: "Prepago",
    toll_free: "Línea 800",
    premium_rate: "Tarifa premium",
    unknown: "Desconocido",
  };
  return map[type] ?? type;
}

// ─── 3. SCORE DE DEEPFAKE (heurístico local) ──────────────────────────────────
//
// Nota: La detección real de voz sintética requiere analizar el audio en tiempo
// real, lo cual necesita un backend con modelo ML (ej: Resemble Detect).
// Este score es un placeholder calculable en el cliente hasta tener el backend.

export interface DeepfakeScore {
  score: number;          // 0–1, mayor = más probable que sea sintética
  label: "real" | "sospechoso" | "sintético";
  confidence: number;     // 0–100%
}

/**
 * Genera un score de deepfake basado en metadatos de la llamada.
 * Para integración real, reemplaza el cuerpo con una llamada a tu backend.
 */
export async function estimateDeepfakeScore(meta: {
  duration: number;
  isVoip: boolean;
  isInternational: boolean;
  callAtHour: number;
}): Promise<DeepfakeScore> {
  // Lógica heurística basada en patrones estadísticos de fraude
  let score = 0.05; // base: 5% de probabilidad

  if (meta.isVoip) score += 0.2;
  if (meta.isInternational) score += 0.15;
  if (meta.duration < 5) score += 0.1;  // llamadas muy cortas = robocall
  if (meta.callAtHour < 8 || meta.callAtHour > 21) score += 0.1; // horario inusual

  score = Math.min(0.95, score);

  const label: DeepfakeScore["label"] =
    score > 0.7 ? "sintético" : score > 0.4 ? "sospechoso" : "real";

  return {
    score,
    label,
    confidence: Math.round((1 - Math.abs(score - 0.5) * 0.4) * 100),
  };
}