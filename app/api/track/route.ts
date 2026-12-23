import { NextRequest, NextResponse } from "next/server";

// Registro leve do funil do quiz nos logs da Vercel (sem banco, sem PII).
// Leitura: procurar "[mrc-track]" nos logs e contar por event/step/question_id.
const ALLOWED = new Set([
  "landing_view", "quiz_start", "quiz_step_view", "quiz_answer", "quiz_back",
  "risk_alert_view", "risk_alert_continue", "capture_view", "result_view",
  "bump_toggle", "checkout_click", "checkout_error",
]);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const event = String(body?.event || "");
    if (!ALLOWED.has(event)) return NextResponse.json({ ok: false }, { status: 400 });
    const clean: Record<string, string | number | boolean> = { event };
    for (const key of ["sid", "step", "total", "question_id", "value", "bump"]) {
      const v = body?.[key];
      if (typeof v === "string") clean[key] = v.slice(0, 40);
      else if (typeof v === "number" || typeof v === "boolean") clean[key] = v;
    }
    console.log("[mrc-track]", JSON.stringify(clean));
  } catch {}
  return NextResponse.json({ ok: true });
}
