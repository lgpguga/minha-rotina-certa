import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { createPreference, mpConfigured } from "@/lib/mercadopago";
import { hasSecret, signOrder } from "@/lib/token";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body?.name || !body?.email || !body?.answers || body?.consent !== true) {
    return NextResponse.json({ error: "Preencha nome, e-mail e aceite o consentimento para continuar." }, { status: 400 });
  }
  if (!mpConfigured() || !hasSecret()) {
    return NextResponse.json({ configured: false,
      error: "Pagamento aguardando configuração: faltam as chaves do Mercado Pago nas variáveis de ambiente da Vercel." }, { status: 503 });
  }
  const orderId = `mrc-${crypto.randomUUID()}`;
  const token = signOrder({ orderId, name: String(body.name).slice(0, 80),
    email: String(body.email).slice(0, 120), bump: body.bump === true,
    answers: body.answers, createdAt: Date.now() });
  const pref = await createPreference({ orderId, token, name: body.name, email: body.email, bump: body.bump === true });
  if (!pref.ok || !pref.data?.init_point) {
    return NextResponse.json({ error: "Não foi possível abrir o pagamento agora. Tente novamente em instantes." }, { status: 502 });
  }
  return NextResponse.json({ checkoutUrl: pref.data.init_point, orderId, token });
}
