// Eventos do pixel Meta. Sem NEXT_PUBLIC_META_PIXEL_ID, fbq não existe
// e tudo aqui vira no-op — seguro em qualquer ambiente.
declare global {
  interface Window { fbq?: (...args: unknown[]) => void }
}

export function trackPixel(event: string, params?: Record<string, unknown>) {
  try { window.fbq?.("track", event, params); } catch {}
}

export function trackCustomPixel(event: string, params?: Record<string, unknown>) {
  try { window.fbq?.("trackCustom", event, params); } catch {}
}

// Purchase uma única vez por pagamento, mesmo se a página de retorno
// for recarregada ou reaberta pelo link de recuperação.
export function trackPurchaseOnce(paymentId: string, value: number) {
  if (!paymentId || !(value > 0)) return;
  const key = `mrc-purchase-${paymentId}`;
  try {
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, "1");
  } catch {}
  trackPixel("Purchase", { value, currency: "BRL", content_name: "Minha Rotina Certa" });
}
