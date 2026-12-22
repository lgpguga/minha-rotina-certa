"use client";
import { useEffect, useState } from "react";

// Recuperação de quem já pagou: o link de retorno do pedido fica salvo
// neste navegador desde o checkout. Sem pagar de novo.
export default function Recuperar() {
  const [link, setLink] = useState<string | null>(null);
  useEffect(() => {
    try { setLink(localStorage.getItem("mrc-retorno")); } catch { setLink(null); }
  }, []);
  return (
    <main>
      <span className="badge">Minha Rotina Certa</span>
      <h1>Recuperar meu PDF já pago</h1>
      {link ? (<>
        <p className="lead">Encontramos um pedido neste navegador. Toque abaixo: conferimos o
          pagamento no Mercado Pago e liberamos o download, sem cobrar nada de novo.</p>
        <a className="btn" href={link}>Conferir pagamento e baixar meu PDF</a>
      </>) : (<>
        <p className="lead">Não encontramos um pedido salvo neste navegador. Abra o link da página
          de retorno da compra (ele fica no histórico do navegador em que você pagou) — ele
          continua válido e libera o PDF sem pagar de novo. Se pagou em outro aparelho,
          abra esse mesmo link lá.</p>
        <a className="btn" href="/">Voltar para a página inicial</a>
      </>)}
      <div className="alert" role="note">
        <strong>⚠ Antes de usar: isto não é um guia médico.</strong>
        <p>Seu PDF é uma <strong>sugestão educativa montada a partir das suas respostas no quiz</strong>,
          com cosméticos de venda livre, e não substitui médico ou dermatologista. Em caso de alergia,
          irritação ou qualquer problema, <strong>interrompa o uso e consulte um médico</strong>.</p>
      </div>
    </main>
  );
}
