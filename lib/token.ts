import crypto from "crypto";

export interface OrderPayload {
  orderId: string; name: string; email: string; bump: boolean;
  answers: Record<string, string>; createdAt: number;
}

function secret(): string {
  return process.env.APP_SECRET || process.env.MERCADO_PAGO_WEBHOOK_SECRET || "";
}
export function hasSecret(): boolean { return secret().length >= 16; }

export function signOrder(payload: OrderPayload): string {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", secret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function verifyOrder(token: string): OrderPayload | null {
  if (!hasSecret() || !token.includes(".")) return null;
  const [body, sig] = token.split(".");
  const expected = crypto.createHmac("sha256", secret()).update(body).digest("base64url");
  const a = Buffer.from(sig); const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as OrderPayload;
    if (Date.now() - payload.createdAt > 1000 * 60 * 60 * 24 * 90) return null;
    return payload;
  } catch { return null; }
}

// Lê o payload sem conferir assinatura. Só pode ser usado quando um
// pagamento APROVADO do Mercado Pago confirma o orderId e o valor:
// a prova é o pagamento, não a assinatura. Isso recupera quem pagou
// se o APP_SECRET mudou entre o checkout e o retorno.
export function parseOrderPayload(token: string): OrderPayload | null {
  if (!token.includes(".")) return null;
  try {
    const payload = JSON.parse(
      Buffer.from(token.split(".")[0], "base64url").toString("utf8"),
    ) as OrderPayload;
    if (!payload.orderId || !payload.answers) return null;
    if (Date.now() - payload.createdAt > 1000 * 60 * 60 * 24 * 90) return null;
    return payload;
  } catch { return null; }
}
