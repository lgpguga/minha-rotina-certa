import { NextRequest, NextResponse } from "next/server";
import { resolveOrderPayment } from "@/lib/order-payment";

// Sempre devolve { status } — inclusive em erro de consulta
// ("confirmando"), para a página de retorno nunca mostrar
// "pagamento não concluído" por falha nossa de verificação.
export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token") || "";
  const paymentId =
    req.nextUrl.searchParams.get("payment_id") ||
    req.nextUrl.searchParams.get("collection_id") || "";
  try {
    const { state, payment } = await resolveOrderPayment(token, paymentId);
    return NextResponse.json({ status: state, paymentId: payment?.id });
  } catch (err) {
    console.log("[status] exceção", String(err).slice(0, 200));
    return NextResponse.json({ status: "confirmando" });
  }
}
