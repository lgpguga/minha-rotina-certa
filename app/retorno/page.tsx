"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { trackPurchaseOnce } from "@/lib/pixel";

function RetornoInner() {
  const params = useSearchParams();
  const token = params.get("token") || "";
  const paymentId = params.get("payment_id") || params.get("collection_id") || "";
  const [status, setStatus] = useState("verificando");

  useEffect(() => {
    let alive = true; let tries = 0; let timer: ReturnType<typeof setTimeout>;
    async function check() {
      tries += 1;
      try {
        const res = await fetch(`/api/status?token=${encodeURIComponent(token)}&payment_id=${encodeURIComponent(paymentId)}`);
        const data = await res.json().catch(() => ({}));
        if (alive) setStatus(data.status || "confirmando");
        if (data.status === "approved") trackPurchaseOnce(String(data.paymentId || paymentId), Number(data.amount) || 0);
        if (data.status === "approved") return;
      } catch { if (alive) setStatus("confirmando"); }
      // 5s no começo (Pix aprova em segundos), depois espaça; nunca desiste.
      if (alive) timer = setTimeout(check, tries < 24 ? 5000 : 30000);
    }
    check();
    return () => { alive = false; clearTimeout(timer); };
  }, [token, paymentId]);

  const pdfUrl = `/api/pdf?token=${encodeURIComponent(token)}&payment_id=${encodeURIComponent(paymentId)}`;
  return (
    <main>
      <span className="badge">Minha Rotina Certa</span>
      {status === "approved" && (<>
        <h1>Pagamento confirmado!</h1>
        <p className="lead">Sua rotina personalizada está pronta. Baixe o PDF e guarde este link:
          ele continua válido para baixar de novo.</p>
        <a className="btn" href={pdfUrl}>Baixar meu PDF personalizado</a>
      </>)}
      {(status === "pending" || status === "in_process" || status === "verificando" || status === "confirmando") && (<>
        <h1>Estamos confirmando seu pagamento</h1>
        <p className="lead">Se você já pagou, <strong>não pague de novo</strong>: estamos consultando o Mercado Pago
          e esta página atualiza sozinha. O botão de download aparece assim que a aprovação for confirmada.
          No Pix, costuma levar segundos.</p>
      </>)}
      {status === "sem_pagamento" && (<>
        <h1>Ainda não encontramos seu pagamento</h1>
        <p className="lead">Se você acabou de pagar, <strong>não pague de novo</strong> — aguarde alguns instantes,
          esta página continua verificando sozinha. Se desistiu no meio, é só voltar e concluir quando quiser.</p>
      </>)}
      {status === "rejected" && (<>
        <h1>Pagamento não aprovado</h1>
        <p className="lead">O Mercado Pago recusou a tentativa de pagamento deste pedido e nenhum valor foi
          cobrado por ela. Se você pagou por outro meio (por exemplo, Pix) e mesmo assim vê esta tela,
          aguarde: esta página continua verificando e libera o PDF assim que a aprovação aparecer.</p>
        <a className="btn" href="/">Voltar e tentar de novo</a>
      </>)}
      {status === "link_invalido" && (<>
        <h1>Link de download inválido ou expirado</h1>
        <p className="lead">Se você já pagou, <strong>não pague de novo</strong>. Abra o link de retorno no mesmo
          navegador em que fez a compra ou use a recuperação abaixo.</p>
        <a className="btn" href="/recuperar">Recuperar meu PDF já pago</a>
      </>)}
      <div className="alert" role="note">
        <strong>⚠ Antes de usar: isto não é um guia médico.</strong>
        <p>Seu PDF é uma <strong>sugestão educativa montada a partir das suas respostas no quiz</strong>,
          com cosméticos de venda livre. Não é diagnóstico, prescrição ou tratamento e não substitui
          médico ou dermatologista. Faça teste de contato de qualquer produto novo e, em caso de alergia,
          irritação, ferida, dor, coceira persistente, mancha que muda, acne inflamada ou qualquer problema,
          <strong> interrompa o uso e consulte um médico</strong>.</p>
      </div>
    </main>
  );
}

export default function Retorno() {
  return <Suspense fallback={<main><p>Verificando pagamento…</p></main>}><RetornoInner /></Suspense>;
}
