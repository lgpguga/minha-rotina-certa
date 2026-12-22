export type Answers = Record<string, string>;

export interface Question { id: string; title: string; options: { value: string; label: string }[] }

export const QUESTIONS: Question[] = [
  { id: "idade", title: "Qual é a sua faixa de idade?", options: [
    { value: "menor18", label: "Menos de 18 anos" }, { value: "18-24", label: "18 a 24 anos" },
    { value: "25-34", label: "25 a 34 anos" }, { value: "35-44", label: "35 a 44 anos" }, { value: "45+", label: "45 anos ou mais" }] },
  { id: "posLavagem", title: "Como seu rosto fica umas 2 horas depois de lavar, sem passar nada?", options: [
    { value: "seca", label: "Repuxa e fica áspero" }, { value: "normal", label: "Confortável, sem brilho" },
    { value: "mista", label: "Brilha só na testa, nariz e queixo" }, { value: "oleosa", label: "Brilha no rosto todo" }] },
  { id: "meioDia", title: "No meio do dia, sua pele costuma…", options: [
    { value: "seca", label: "Descamar em algum ponto" }, { value: "normal", label: "Ficar normal" },
    { value: "mista", label: "Ter brilho na zona T" }, { value: "oleosa", label: "Ficar oleosa, com poros visíveis" }] },
  { id: "sensibilidade", title: "Quando você testa um produto novo, sua pele…", options: [
    { value: "alta", label: "Arde ou fica vermelha com facilidade" }, { value: "media", label: "Às vezes reage" },
    { value: "baixa", label: "Raramente reage" }] },
  { id: "incomodo", title: "O que mais te incomoda hoje?", options: [
    { value: "oleosidade", label: "Oleosidade, cravos e poros aparentes" }, { value: "tom", label: "Manchas aparentes e tom irregular" },
    { value: "linhas", label: "Linhas finas e sinais de idade" }, { value: "ressecamento", label: "Ressecamento e repuxamento" },
    { value: "organizar", label: "Não sei, só quero organizar minha rotina" }] },
  { id: "parados", title: "Quantos produtos de rosto você tem parados ou usa sem saber se servem?", options: [
    { value: "0", label: "Nenhum" }, { value: "1-2", label: "1 ou 2" }, { value: "3-5", label: "3 a 5" }, { value: "5+", label: "Mais de 5" }] },
  { id: "rotinaAtual", title: "Hoje, sua rotina é…", options: [
    { value: "soLavo", label: "Só lavo o rosto" }, { value: "lavoCreme", label: "Lavo e passo um creme" },
    { value: "semOrdem", label: "Tenho vários passos, mas sem ordem" }, { value: "internet", label: "Uso o que vejo na internet" }] },
  { id: "protetor", title: "Você usa protetor solar no rosto…", options: [
    { value: "todoDia", label: "Todo dia" }, { value: "lembro", label: "Só quando lembro" },
    { value: "praia", label: "Só na praia ou piscina" }, { value: "nao", label: "Não uso" }] },
  { id: "passos", title: "Quantos passos você topa fazer de manhã e à noite, de verdade?", options: [
    { value: "minimo", label: "O mínimo: 2 ou 3" }, { value: "meio", label: "Um meio-termo: 4" }, { value: "completa", label: "Caprichada: 5 ou mais" }] },
  { id: "orcamento", title: "Quanto você quer gastar por mês com skincare, no total?", options: [
    { value: "50", label: "Até R$ 50" }, { value: "100", label: "Até R$ 100" }, { value: "200", label: "Até R$ 200" }, { value: "200+", label: "Acima de R$ 200" }] },
  { id: "gravidez", title: "Você está grávida, tentando engravidar ou amamentando?", options: [
    { value: "gravida", label: "Grávida" }, { value: "tentando", label: "Tentando engravidar" },
    { value: "amamentando", label: "Amamentando" }, { value: "nao", label: "Não" }, { value: "naoResponder", label: "Prefiro não responder" }] },
  { id: "medicamento", title: "Você usa algum medicamento na pele receitado por médico?", options: [
    { value: "sim", label: "Sim" }, { value: "nao", label: "Não" }, { value: "naoSei", label: "Não sei" }] },
  { id: "alergia", title: "Você já teve alergia ou reação forte a cosmético?", options: [
    { value: "fragrancia", label: "Sim, a fragrância/perfume" }, { value: "acido", label: "Sim, a ácido ou vitamina C" },
    { value: "retinol", label: "Sim, a retinol" }, { value: "outro", label: "Sim, a outro produto" },
    { value: "nunca", label: "Nunca" }, { value: "naoSei", label: "Não sei" }] },
  { id: "peleHoje", title: "Sua pele está hoje ferida, queimada de sol, descamando muito ou com dermatite ativa?", options: [
    { value: "sim", label: "Sim" }, { value: "asVezes", label: "Às vezes" }, { value: "nao", label: "Não" }] },
];

export interface Profile {
  skinType: string; sensitive: boolean; concern: string; budget: string; routineSize: string;
  conservative: boolean; conservativeReason: string; mainActive: string; mainActiveDetail: string;
  supportActive: string; errors: string[]; avoid: string[];
}

const ACTIVE = {
  niacinamida: { name: "Niacinamida 2–5%", detail: "sérum cosmético de venda livre, 1x ao dia para começar (manhã ou noite), após a limpeza e antes do hidratante. Apoia a barreira e ajuda na aparência de oleosidade e do tom irregular. Se tolerar bem por uma semana, pode ir a 2x ao dia conforme o rótulo." },
  salicilico: { name: "Ácido salicílico 0,5–2%", detail: "produto cosmético de venda livre, preferencialmente à noite, 2 a 3 noites por semana nas áreas congestionadas. Ajuda a soltar o acúmulo dentro do poro e a melhorar a aparência de cravos e textura. Não estreie na mesma noite que retinol ou outro ácido." },
  vitaminaC: { name: "Vitamina C 10–15%", detail: "sérum cosmético pela manhã, pele limpa e seca, antes do hidratante e do protetor solar. Antioxidante que ajuda no viço e na aparência do tom, sem substituir protetor solar. Se arder, use em manhãs alternadas no início." },
  retinol: { name: "Retinol cosmético 0,1%", detail: "somente à noite, pele seca, quantidade de uma ervilha para o rosto todo. Semanas 1–2: 2 noites por semana. Semanas 3–4: noites alternadas se estiver confortável. Ajuda, ao longo de meses, na aparência de linhas finas e textura. Protetor solar é obrigatório pela manhã." },
  barreira: { name: "Ceramidas, pantenol e glicerina", detail: "hidratante de barreira manhã e noite, na textura certa para a sua pele. Apoia hidratação e conforto enquanto a pele se recupera. Procure no rótulo: ceramide NP/AP/EOP, panthenol, glycerin e sodium hyaluronate." },
  azelaico: { name: "Ácido azelaico cosmético (cerca de 10%)", detail: "produto cosmético regularizado, noites alternadas por 2 semanas e depois 1x ao dia se tolerar e o rótulo permitir. Pode ajudar na aparência de marcas e tom irregular ao longo de semanas, junto com fotoproteção diária. Formigamento leve no início pode acontecer." },
};

export function classify(a: Answers): Profile {
  const votes: Record<string, number> = {};
  [a.posLavagem, a.meioDia].forEach((v) => { if (v) votes[v] = (votes[v] || 0) + 1; });
  const skinType = Object.entries(votes).sort((x, y) => y[1] - x[1])[0]?.[0] || "mista";
  const sensitive = a.sensibilidade === "alta";
  const reasons: string[] = [];
  if (a.idade === "menor18") reasons.push("menor de 18 anos: rotina básica, sem ativo anti-idade");
  if (["gravida", "tentando"].includes(a.gravidez)) reasons.push("gravidez ou tentativa: sem retinoides e sem iniciar ácidos sem confirmação profissional");
  if (a.gravidez === "amamentando") reasons.push("amamentação: não iniciar retinol ou ácidos sem confirmação profissional");
  if (a.gravidez === "naoResponder") reasons.push("resposta não informada: plano conservador por segurança");
  if (a.medicamento === "sim") reasons.push("medicamento tópico em uso: não somar ativo novo e não alterar o esquema prescrito");
  if (a.peleHoje === "sim") reasons.push("pele ferida, queimada ou com dermatite ativa: primeiro recuperar a barreira");
  const conservative = reasons.length > 0;

  let main = ACTIVE.niacinamida; let support = "Protetor solar FPS 30+ toda manhã, na quantidade certa — é o passo que protege todo o resto do plano.";
  if (conservative || a.incomodo === "ressecamento" || skinType === "seca") {
    main = ACTIVE.barreira;
    support = sensitive ? "Depois de 3–4 semanas de conforto, niacinamida 2–5% pode ser a próxima etapa, um produto novo por vez."
      : "Depois de 3–4 semanas de conforto, niacinamida 2–5% é a próxima etapa natural, um produto novo por vez.";
  } else if (a.incomodo === "oleosidade" && !sensitive && (skinType === "oleosa" || skinType === "mista")) {
    main = ACTIVE.salicilico; support = "Niacinamida 2–5% nas manhãs, como etapa seguinte após 2–4 semanas de tolerância ao salicílico.";
  } else if (a.incomodo === "tom" && !sensitive) {
    main = ACTIVE.vitaminaC; support = "Ácido azelaico cosmético à noite pode ser a etapa seguinte, após adaptação e sem estrear os dois juntos.";
  } else if (a.incomodo === "tom" && sensitive) {
    main = ACTIVE.niacinamida; support = "Ácido azelaico cosmético em baixa frequência pode ser avaliado depois, se não houver alerta e com tolerância comprovada.";
  } else if (a.incomodo === "linhas" && !sensitive && a.alergia !== "retinol" && ["35-44", "45+", "25-34"].includes(a.idade)) {
    main = ACTIVE.retinol; support = "Vitamina C pela manhã entra só depois da adaptação ao retinol, para você saber o que irritou se algo irritar.";
  }
  if (a.alergia === "acido" && (main === ACTIVE.salicilico || main === ACTIVE.vitaminaC)) main = ACTIVE.niacinamida;
  if (a.alergia === "retinol" && main === ACTIVE.retinol) main = ACTIVE.niacinamida;

  const errors: string[] = [];
  if (a.protetor !== "todoDia") errors.push("Protetor solar só de vez em quando: sem ele, qualquer ativo rende menos e o tom irregular tende a voltar.");
  if (["3-5", "5+"].includes(a.parados)) errors.push("Produtos parados na gaveta: sinal clássico de compra por indicação, sem critério de tipo de pele e ordem de uso.");
  if (a.rotinaAtual === "semOrdem" || a.rotinaAtual === "internet") errors.push("Passos sem ordem definida: ativo certo na hora errada irrita e parece que “não funciona”.");
  if (a.rotinaAtual === "soLavo") errors.push("Só lavar o rosto: falta hidratação na textura certa e fotoproteção, a base que sustenta qualquer rotina.");
  if (errors.length < 3) errors.push("Trocar tudo de uma vez: quando irrita, você não sabe qual produto causou — um novo por vez, com 10 a 14 dias de observação.");
  if (errors.length < 3) errors.push("Comprar pela porcentagem do rótulo: concentração maior nem sempre é melhor; fórmula, textura e constância pesam mais.");

  const avoid = ["Estrear dois ativos novos na mesma semana", "Esfoliar todo dia ou empilhar ácidos e retinol na mesma noite",
    "Misturinhas caseiras, limão, bicarbonato e pasta de dente no rosto", "Produto sem regularização ou de origem duvidosa"];
  if (sensitive) avoid.push("Fragrância forte e vitamina C ácida em alta concentração no início");
  if (conservative) avoid.push("Iniciar retinol ou ácidos por conta própria neste momento");

  return { skinType, sensitive, concern: a.incomodo || "organizar", budget: a.orcamento || "100",
    routineSize: a.passos || "meio", conservative, conservativeReason: reasons.join("; "),
    mainActive: main.name, mainActiveDetail: main.detail, supportActive: support,
    errors: errors.slice(0, 3), avoid };
}

export const SKIN_LABEL: Record<string, string> = { seca: "seca", normal: "normal", mista: "mista", oleosa: "oleosa" };
export const CONCERN_LABEL: Record<string, string> = {
  oleosidade: "oleosidade, cravos e poros aparentes", tom: "manchas aparentes e tom irregular",
  linhas: "linhas finas e sinais de idade", ressecamento: "ressecamento e repuxamento", organizar: "organizar a rotina" };
