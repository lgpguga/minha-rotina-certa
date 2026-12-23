// Tracking do funil do quiz: pixel Meta (eventos customizados) +
// registro leve no servidor (logs da Vercel, sem banco e sem dados pessoais).
// Serve para ver em qual pergunta as pessoas param.
import { trackCustomPixel } from "@/lib/pixel";

let sessionId = "";
function sid(): string {
  if (!sessionId) {
    try {
      sessionId = sessionStorage.getItem("mrc-sid") || "";
      if (!sessionId) {
        sessionId = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
        sessionStorage.setItem("mrc-sid", sessionId);
      }
    } catch { sessionId = "sem-sessao"; }
  }
  return sessionId;
}

export type TrackEvent =
  | "landing_view" | "quiz_start" | "quiz_step_view" | "quiz_answer"
  | "quiz_back" | "risk_alert_view" | "risk_alert_continue"
  | "capture_view" | "result_view" | "bump_toggle" | "checkout_click" | "checkout_error";

const PIXEL_EVENT: Partial<Record<TrackEvent, string>> = {
  quiz_start: "QuizStart",
  quiz_step_view: "QuizStep",
  risk_alert_view: "QuizRiskAlert",
  capture_view: "QuizCapture",
  result_view: "QuizResult",
};

export function track(event: TrackEvent, params: Record<string, string | number | boolean> = {}) {
  const payload = { event, sid: sid(), ...params };
  const pixelEvent = PIXEL_EVENT[event];
  if (pixelEvent) trackCustomPixel(pixelEvent, params);
  try {
    const body = JSON.stringify(payload);
    if (navigator.sendBeacon) {
      navigator.sendBeacon("/api/track", new Blob([body], { type: "application/json" }));
    } else {
      fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
    }
  } catch {}
}
