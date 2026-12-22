import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getPayment } from "@/lib/mercadopago";

// Webhook do Mercado Pago: valida assinatura (x-signature) quando
// MERCADO_PAGO_WEBHOOK_SECRET está configurado e registra o estado do
// pagamento. A liberação do PDF é sempre reconfirmada no servidor
// consultando a API do Mercado Pago (rotas /api/status e /api/pdf),
// nunca confiando só no retorno do navegador.
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const dataId = String(body?.data?.id || req.nextUrl.searchParams.get("data.id") || "");
  const secret = process.env.MERCADO_PAGO_WEBHOOK_SECRET;
  if (secret) {
    const signature = req.headers.get("x-signature") || "";
    const requestId = req.headers.get("x-request-id") || "";
    const parts = Object.fromEntries(signature.split(",").map((kv) => kv.split("=").map((s) => s.trim())));
    const manifest = `id:${dataId};request-id:${requestId};ts:${parts.ts};`;
    const expected = crypto.createHmac("sha256", secret).update(manifest).digest("hex");
    if (!parts.v1 || parts.v1 !== expected) {
      return NextResponse.json({ error: "assinatura inválida" }, { status: 401 });
    }
  }
  if (dataId) {
    const payment = await getPayment(dataId).catch(() => null);
    console.log("[mercadopago webhook]", JSON.stringify({
      paymentId: dataId, status: payment?.status, order: payment?.external_reference }));
  }
  return NextResponse.json({ received: true });
}
