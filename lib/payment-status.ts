import type { PaymentInfo } from "./mercadopago";

export type OrderState =
  | "approved"      // existe pagamento aprovado com valor suficiente
  | "pending"       // existe pagamento pendente/em processo (Pix aguardando)
  | "sem_pagamento" // nenhum pagamento encontrado ainda
  | "rejected"      // só há pagamentos rejeitados/cancelados
  | "confirmando";  // erro de consulta: nunca mandar pagar de novo

const PENDING = ["pending", "in_process", "in_mediation", "authorized"];
const DEAD = ["rejected", "cancelled", "refunded", "charged_back"];

// Um mesmo pedido pode ter várias tentativas (cartão recusado, depois Pix
// aprovado). A decisão olha TODOS os pagamentos do pedido, nunca só o
// payment_id que veio na URL de retorno.
export function decideState(
  payments: PaymentInfo[],
  expectedReais: number,
): { state: OrderState; payment?: PaymentInfo } {
  const approved = payments.find(
    (p) => p.status === "approved" && (p.transaction_amount || 0) >= expectedReais - 0.01,
  );
  if (approved) return { state: "approved", payment: approved };
  const pending = payments.find((p) => PENDING.includes(p.status));
  if (pending) return { state: "pending", payment: pending };
  if (payments.length === 0) return { state: "sem_pagamento" };
  if (payments.every((p) => DEAD.includes(p.status))) {
    return { state: "rejected", payment: payments[0] };
  }
  // Status desconhecido do Mercado Pago: tratar como confirmação em curso,
  // jamais como "não concluído".
  return { state: "confirmando", payment: payments[0] };
}
