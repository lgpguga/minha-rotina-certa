import {
  bumpCents, findPaymentsByOrder, getPayment, mpConfigured, priceCents,
  type PaymentInfo,
} from "./mercadopago";
import { decideState, type OrderState } from "./payment-status";
import { parseOrderPayload, verifyOrder, type OrderPayload } from "./token";

export interface Resolved {
  order: OrderPayload | null;
  state: OrderState | "link_invalido" | "aguardando_configuracao";
  payment?: PaymentInfo;
  signatureOk: boolean;
}

// Resolve o estado real do pedido consultando TODOS os pagamentos do
// external_reference no Mercado Pago. O payment_id da URL de retorno é
// só uma pista: se ele for de uma tentativa recusada e outra tentativa
// (ex.: Pix) foi aprovada, quem manda é a aprovada.
export async function resolveOrderPayment(
  token: string,
  paymentId: string,
): Promise<Resolved> {
  const signed = verifyOrder(token);
  const order = signed || parseOrderPayload(token);
  if (!order) return { order: null, state: "link_invalido", signatureOk: false };
  if (!mpConfigured()) {
    return { order, state: "aguardando_configuracao", signatureOk: Boolean(signed) };
  }
  const expected = (priceCents() + (order.bump ? bumpCents() : 0)) / 100;

  const { payments, queryError } = await findPaymentsByOrder(order.orderId);
  let all = payments.filter((p) => p.external_reference === order.orderId);

  // Pista da URL: inclui o pagamento citado se ele for deste pedido e
  // ainda não estiver na busca (a busca pode atrasar alguns segundos).
  if (paymentId && !all.some((p) => String(p.id) === paymentId)) {
    const cited = await getPayment(paymentId).catch(() => null);
    if (cited && cited.external_reference === order.orderId) all = [cited, ...all];
  }

  if (queryError && all.length === 0) {
    console.log("[status] erro de consulta ao Mercado Pago", order.orderId);
    return { order, state: "confirmando", signatureOk: Boolean(signed) };
  }
  const { state, payment } = decideState(all, expected);
  // Sem assinatura válida, só libera com pagamento aprovado confirmado
  // pelo Mercado Pago para este orderId e valor. Qualquer outro estado
  // vira "confirmando" (nunca "não concluído", nunca libera PDF).
  if (!signed && state !== "approved") {
    console.log("[status] token sem assinatura válida", order.orderId, state);
    return { order, state: "confirmando", payment, signatureOk: false };
  }
  console.log("[status]", order.orderId, state, "pagamentos:", all.length);
  return { order, state, payment, signatureOk: Boolean(signed) };
}
