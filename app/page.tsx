"use client";
import { useEffect, useMemo, useState } from "react";
import { Answers, classify, CONCERN_LABEL, QUESTIONS, SKIN_LABEL } from "@/lib/profile";
import { trackPixel } from "@/lib/pixel";
import { track } from "@/lib/track";
import { HERO_IMAGE } from "@/lib/hero-image";

type Stage = "inicio" | "quiz" | "captura" | "resultado";
const PRICE = "R$ 9,90";

function MedicalAlert({ children }: { children?: React.ReactNode }) {
  return (
    <div className="alert" role="note">
      <strong>⚠ Leia antes: isto não é um guia médico.</strong>
      <p>É material educativo: uma <strong>sugestão de rotina montada a partir das suas respostas no quiz</strong>,
        com cosméticos de venda livre. Não é diagnóstico, prescrição ou tratamento e <strong>não substitui
        médico ou dermatologista</strong>. Se você tiver alergia, irritação, ferida, dor, coceira persistente,
        mancha que muda, acne inflamada ou qualquer outro problema de pele, <strong>interrompa o uso e
        consulte um médico</strong>.</p>
      {children}
    </div>
  );
}

// Alertas específicos mostrados na hora em que a resposta indica risco.
const RISK_ALERTS: Record<string, { title: string; text: string }> = {
  gravidez: { title: "Gravidez, tentativa ou amamentação pede cuidado redobrado",
    text: "Seu plano será conservador: sem retinoides e sem iniciar ácidos por conta própria. Antes de usar qualquer ativo novo, confirme com seu médico ou obstetra. Em caso de alergia, irritação ou qualquer problema, interrompa o uso e procure atendimento." },
  medicamento: { title: "Você usa medicamento na pele",
    text: "Não altere o esquema receitado e não some ativo novo por conta própria. Seu plano será conservador, focado em base e barreira. Qualquer dúvida, alergia ou irritação: fale com o médico que prescreveu." },
  alergia: { title: "Você já teve alergia ou reação a cosmético",
    text: "Seu plano evita a categoria que já te fez mal. Mesmo assim, faça teste de contato de qualquer produto novo (pequena área por 2 a 3 dias) antes de usar no rosto todo. Se houver coceira, inchaço, vermelhidão crescente ou qualquer sinal de alergia, interrompa o uso e consulte um médico." },
  peleHoje: { title: "Sua pele está sensibilizada agora",
    text: "Ferida, queimadura de sol, descamação forte ou dermatite ativa pedem primeiro recuperar a barreira — nada de ativo forte. Seu plano será conservador. Se houver dor, secreção, bolhas, febre ou piora, procure um médico." },
  idade: { title: "Menor de 18 anos: rotina básica",
    text: "Seu plano fica no básico (limpeza suave, hidratação e protetor solar), sem ativo anti-idade. Qualquer problema de pele, alergia ou irritação deve ser avaliado por um médico, com um responsável junto." },
};

function riskAlertFor(questionId: string, value: string) {
  if (questionId === "gravidez" && value !== "nao") return RISK_ALERTS.gravidez;
  if (questionId === "medicamento" && value === "sim") return RISK_ALERTS.medicamento;
  if (questionId === "alergia" && !["nunca", "naoSei"].includes(value)) return RISK_ALERTS.alergia;
  if (questionId === "peleHoje" && value === "sim") return RISK_ALERTS.peleHoje;
  if (questionId === "idade" && value === "menor18") return RISK_ALERTS.idade;
  return null;
}

export default function Home() {
  const [stage, setStage] = useState<Stage>("inicio");
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [name, setName] = useState(""); const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false); const [bump, setBump] = useState(false);
  const [loading, setLoading] = useState(false); const [error, setError] = useState("");
  const [pendingAlert, setPendingAlert] = useState<{ title: string; text: string } | null>(null);
  const profile = useMemo(() => classify(answers), [answers]);
  useEffect(() => { track("landing_view"); }, []);
  useEffect(() => {
    if (stage === "quiz" && !pendingAlert) track("quiz_step_view", { step: step + 1, total: QUESTIONS.length, question_id: QUESTIONS[step].id });
    if (stage === "captura") track("capture_view");
    if (stage === "resultado") { track("result_view"); trackPixel("ViewContent", { value: 9.9, currency: "BRL", content_name: "Minha Rotina Certa" }); }
  }, [stage, step, pendingAlert]);
  const q = QUESTIONS[step];

  function advance(fromStep: number) {
    if (fromStep + 1 < QUESTIONS.length) setStep(fromStep + 1); else setStage("captura");
  }

  function answer(value: string) {
    track("quiz_answer", { step: step + 1, total: QUESTIONS.length, question_id: q.id });
    const next = { ...answers, [q.id]: value }; setAnswers(next);
    const alert = riskAlertFor(q.id, value);
    if (alert) { track("risk_alert_view", { step: step + 1, question_id: q.id }); setPendingAlert(alert); }
    else advance(step);
  }

  async function checkout() {
    track("checkout_click", { bump });
    setLoading(true); setError("");
    try {
      const res = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() || "Você", email, answers, bump, consent }) });
      const data = await res.json();
      if (!res.ok) { track("checkout_error"); setError(data.error || "Não foi possível abrir o pagamento."); return; }
      try { localStorage.setItem("mrc-retorno", `/retorno?token=${encodeURIComponent(data.token)}`); } catch {}
      trackPixel("InitiateCheckout", { value: bump ? 19.8 : 9.9, currency: "BRL", content_name: "Minha Rotina Certa" });
      window.location.href = data.checkoutUrl;
    } catch { setError("Falha de conexão. Tente novamente."); }
    finally { setLoading(false); }
  }

  return (
    <main>
      {stage === "inicio" && (<>
        <div className="brand"><i>✦</i> Minha Rotina Certa</div>
        <div className="hero">
          <div>
            <span className="badge">Quiz grátis · 1 minuto</span>
            <h1>Você também <em>passa por isso?</em></h1>
            <p className="lead">Você se cuida, passa creme, tenta de tudo — mas na foto a pele
              parece <strong>apagada, áspera e sem viço</strong>? Responda {QUESTIONS.length} perguntas rápidas e descubra o que combina com a sua pele.</p>
          </div>
          <div className="hero-photo">
            <img src={HERO_IMAGE} alt="Mulher cuidando da pele, com a pele limpa, hidratada e luminosa" />
          </div>
        </div>
        <div className="duo">
          <div className="mini"><span className="tag">Grátis, na tela</span><strong>Modelo resumido</strong>
            <p>Seu tipo de pele provável e 3 erros da sua rotina, ao final do quiz.</p></div>
          <div className="mini"><span className="tag">PDF personalizado · 28 páginas</span>
            <strong>Modelo completo — {PRICE}</strong>
            <p>Rotina manhã e noite, ativo, calendário e lista de compras. Só paga se quiser.</p></div>
        </div>
        <button className="primary" onClick={() => { track("quiz_start"); setStage("quiz"); }}>
          Descobrir minha rotina →
          <small>Começar o quiz grátis · sem cadastro para começar</small></button>
        <div className="proof">
          <span className="tag">Exemplo de resultado</span>
          <strong>Pele mista e sensível — foco em tom irregular</strong>
          <p><b>Manhã:</b> limpeza suave → hidratante gel-creme → protetor FPS 30+<br />
            <b>Noite:</b> limpeza → niacinamida 2–5% para começar → hidratante</p>
          <p className="proof-note">No PDF completo ({PRICE}): calendário de 4 semanas, o que não misturar
            e lista de compras no seu orçamento. Exemplo ilustrativo — o seu é montado das suas
            respostas. Sugestão educativa, não é guia médico.</p>
        </div>
        <div className="trust"><span>Sem cadastro para começar</span><span>Resultado na hora</span><span>Feito para a sua pele</span></div>
        <div className="alert compact" role="note">
          <strong>⚠ Não é um guia médico.</strong>
          <p>Sugestão educativa a partir das suas respostas, com cosméticos de venda livre.
            Alergia, irritação ou qualquer problema de pele: interrompa o uso e consulte um médico.</p>
        </div>
        <p className="notice">Já pagou e não baixou? <a href="/recuperar">Recuperar meu PDF</a> — não pague de novo.</p>
      </>)}

      {stage === "quiz" && pendingAlert && (<>
        <span className="badge">Atenção antes de continuar</span>
        <div className="alert" role="alert">
          <strong>⚠ {pendingAlert.title}</strong>
          <p>{pendingAlert.text}</p>
          <p>Lembre: este quiz gera uma <strong>sugestão educativa a partir das suas respostas</strong>,
            não um guia médico. Na dúvida, consulte um médico ou dermatologista antes de usar qualquer produto novo.</p>
        </div>
        <button className="primary" onClick={() => { track("risk_alert_continue", { step: step + 1, question_id: q.id }); setPendingAlert(null); advance(step); }}>
          Entendi, continuar o quiz</button>
      </>)}

      {stage === "quiz" && !pendingAlert && (<>
        <span className="badge">Pergunta {step + 1} de {QUESTIONS.length}</span>
        <div className="progress"><div style={{ width: `${((step + 1) / QUESTIONS.length) * 100}%` }} /></div>
        <h2>{q.title}</h2>
        {q.options.map((o) => (
          <button key={o.value} className="option" onClick={() => answer(o.value)}>{o.label}</button>))}
        {step > 0 && <button className="option" onClick={() => { track("quiz_back", { step: step + 1, question_id: q.id }); setStep(step - 1); }}>← Voltar</button>}
        <p className="notice">Suas respostas geram uma sugestão educativa de rotina, não um diagnóstico.
          Alergia, irritação ou qualquer problema de pele: interrompa o uso e consulte um médico.</p>
      </>)}

      {stage === "captura" && (<>
        <span className="badge">Quase lá</span>
        <h2>Seu resultado está pronto</h2>
        <p className="lead">Informe seu e-mail para ver o modelo resumido grátis e receber o material.</p>
        <label>Seu nome (opcional)<input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Como podemos te chamar?" /></label>
        <label>Seu e-mail<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@email.com" /></label>
        <label className="check"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span>Aceito receber meu resultado e o material por e-mail e concordo com o uso das minhas respostas
            apenas para gerar minha rotina personalizada (LGPD). Posso pedir a exclusão a qualquer momento.</span></label>
        <MedicalAlert />
        <button className="primary" disabled={!email.includes("@") || !consent}
          onClick={() => setStage("resultado")}>Ver meu resultado grátis</button>
      </>)}

      {stage === "resultado" && (<>
        <span className="badge">Seu resultado parcial</span>
        <h2>{name.trim() ? `${name.trim().split(" ")[0]}, sua` : "Sua"} pele provável é {SKIN_LABEL[profile.skinType]}
          {profile.sensitive ? " e sensível" : ""}</h2>
        <div className="card"><strong>3 erros prováveis da sua rotina:</strong>
          <ul>{profile.errors.map((e) => <li key={e}>{e}</li>)}</ul>
          <p>A categoria de ativo que combina com o seu perfil é <strong>{profile.mainActive}</strong>.
            A frequência, o calendário de introdução e as combinações seguras estão no PDF completo.</p></div>
        <div className="card">
          <strong>Modelo super completo — PDF Minha Rotina Certa</strong>
          <div className="price">{PRICE}</div>
          <label className="check"><input type="checkbox" checked={bump} onChange={(e) => { track("bump_toggle", { bump: e.target.checked }); setBump(e.target.checked); }} />
            <span>Adicionar o <strong>Guia completo do que não misturar + controle de compras</strong> por mais {PRICE}</span></label>
          <div className="total"><span>Total</span><span>{bump ? "R$ 19,80" : PRICE}</span></div>
        </div>
        {profile.conservative && (
          <div className="alert" role="alert">
            <strong>⚠ Seu plano é conservador por segurança.</strong>
            <p>{profile.conservativeReason}. Por isso a sugestão começa pela base e pela barreira, sem ativo forte.
              Confirme com um médico antes de iniciar qualquer ativo novo e, diante de alergia, irritação
              ou qualquer problema, interrompa o uso e procure atendimento.</p>
          </div>)}
        <MedicalAlert>
          <p>Faça <strong>teste de contato</strong> de qualquer produto novo antes de usar no rosto todo
            e siga o rótulo do fabricante.</p>
        </MedicalAlert>
        {error && <div className="error">{error}</div>}
        <button className="primary" disabled={loading} onClick={checkout}>
          {loading ? "Abrindo pagamento seguro…" : "Pagar com Mercado Pago e baixar meu PDF"}</button>
        <p className="notice">Pagamento processado pelo Mercado Pago (Pix ou cartão). O PDF é liberado
          automaticamente após a confirmação do pagamento. Garantia de 7 dias.</p>
      </>)}
    </main>
  );
}
