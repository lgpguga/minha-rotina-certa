const API = "https://api.mercadopago.com";

export function mpConfigured(): boolean {
  return Boolean(process.env.MERCADO_PAGO_ACCESS_TOKEN);
}
export function priceCents(): number { return parseInt(process.env.PRICE_CENTS || "990", 10); }
export function bumpCents(): number { return parseInt(process.env.BUMP_PRICE_CENTS || "990", 10); }
export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}

async function mpFetch(path: string, init?: RequestInit) {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${process.env.MERCADO_PAGO_ACCESS_TOKEN}`,
      "Content-Type": "application/json", ...(init?.headers || {}) },
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

export async function createPreference(opts: {
  orderId: string; token: string; name: string; email: string; bump: boolean;
}) {
  const items = [{ id: "minha-rotina-certa", title: "Minha Rotina Certa — PDF personalizado de skincare",
    quantity: 1, currency_id: "BRL", unit_price: priceCents() / 100 }];
  if (opts.bump) items.push({ id: "guia-nao-misturar", title: "Guia completo do que não misturar + controle de compras",
    quantity: 1, currency_id: "BRL", unit_price: bumpCents() / 100 });
  const base = siteUrl();
  return mpFetch("/checkout/preferences", { method: "POST", body: JSON.stringify({
    items,
    payer: { name: opts.name, email: opts.email },
    external_reference: opts.orderId,
    back_urls: {
      success: `${base}/retorno?estado=sucesso&token=${encodeURIComponent(opts.token)}`,
      pending: `${base}/retorno?estado=pendente&token=${encodeURIComponent(opts.token)}`,
      failure: `${base}/retorno?estado=falha&token=${encodeURIComponent(opts.token)}`,
    },
    auto_return: "approved",
    notification_url: `${base}/api/webhook/mercadopago`,
    statement_descriptor: "MINHA ROTINA CERTA",
    metadata: { order_id: opts.orderId, bump: opts.bump ? "sim" : "nao" },
  }) });
}

export interface PaymentInfo { id: number; status: string; external_reference?: string; transaction_amount?: number }

export async function getPayment(id: string): Promise<PaymentInfo | null> {
  const { ok, data } = await mpFetch(`/v1/payments/${encodeURIComponent(id)}`);
  return ok ? (data as PaymentInfo) : null;
}

export async function findPaymentsByOrder(
  orderId: string,
): Promise<{ payments: PaymentInfo[]; queryError: boolean }> {
  try {
    const { ok, data } = await mpFetch(
      `/v1/payments/search?external_reference=${encodeURIComponent(orderId)}&sort=date_created&criteria=desc`);
    if (!ok || !Array.isArray(data?.results)) return { payments: [], queryError: true };
    return { payments: data.results as PaymentInfo[], queryError: false };
  } catch {
    return { payments: [], queryError: true };
  }
}

export async function findPaymentByOrder(orderId: string): Promise<PaymentInfo | null> {
  const { payments } = await findPaymentsByOrder(orderId);
  return payments[0] || null;
}
