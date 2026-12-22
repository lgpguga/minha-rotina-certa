import { NextRequest, NextResponse } from "next/server";
import { resolveOrderPayment } from "@/lib/order-payment";
import { generatePdf } from "@/lib/pdf";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token") || "";
  const paymentId =
    req.nextUrl.searchParams.get("payment_id") ||
    req.nextUrl.searchParams.get("collection_id") || "";
  const { order, state } = await resolveOrderPayment(token, paymentId);
  if (!order || state !== "approved") {
    return NextResponse.json(
      { error: "PDF liberado somente após pagamento aprovado.", status: state },
      { status: 403 },
    );
  }
  const pdf = await generatePdf(order.name, order.answers, order.bump);
  return new NextResponse(Buffer.from(pdf), { headers: {
    "Content-Type": "application/pdf",
    "Content-Disposition": 'attachment; filename="minha-rotina-certa.pdf"' } });
}
