import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { Answers, classify, CONCERN_LABEL, SKIN_LABEL } from "./profile";

const INK = rgb(0.13, 0.16, 0.2); const ACCENT = rgb(0.85, 0.36, 0.45);
const MUTED = rgb(0.4, 0.44, 0.5); const BG = rgb(0.99, 0.96, 0.94);

function clean(s: string): string {
  return s.replace(/[—–]/g, "-").replace(/[“”]/g, '"').replace(/’/g, "'").replace(/…/g, "...")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, (m, off, str) => {
      // keep latin-1 accents that WinAnsi supports; strip only combining marks we cannot map
      return "";
    });
}
// pdf-lib StandardFonts use WinAnsi: keep common pt-BR accents by composing before encode
function winAnsi(s: string): string {
  const composed = s.normalize("NFC").replace(/[—–]/g, "-").replace(/[“”]/g, '"').replace(/’/g, "'").replace(/…/g, "...");
  return composed.split("").filter((c) => c.charCodeAt(0) <= 255).join("");
}

interface Section { title: string; body: string[] }

export async function generatePdf(name: string, answers: Answers, bump: boolean): Promise<Uint8Array> {
  const p = classify(answers);
  const first = (name || "Você").split(" ")[0];
  const skin = SKIN_LABEL[p.skinType] || p.skinType;
  const concern = CONCERN_LABEL[p.concern] || p.concern;
  const texture = p.skinType === "oleosa" || p.skinType === "mista" ? "gel ou gel-creme leve" : "creme mais rico";
  const budgetText = p.budget === "200+" ? "acima de R$ 200/mês" : `até R$ ${p.budget}/mês`;
  const today = new Date().toLocaleDateString("pt-BR");

  const sections: Section[] = [
    { title: `Rotina personalizada de ${first}`, body: [
      `Gerado em ${today} a partir das suas respostas no quiz.`,
      `Tipo de pele provável: ${skin}${p.sensitive ? " e sensível" : ""}. Foco cosmético: ${concern}. Orçamento: ${budgetText}.`,
      "ATENÇÃO: este PDF NÃO é um guia médico. É uma sugestão educativa de rotina, montada a partir das suas respostas no quiz, com cosméticos de venda livre. Não é diagnóstico, prescrição ou tratamento e não substitui médico ou dermatologista. Leia a página seguinte de alertas antes de usar qualquer produto."] },
    { title: "Leia antes de começar: alertas importantes", body: [
      "O QUE ESTE PDF É: uma sugestão educativa de organização de rotina, gerada a partir das respostas que você deu no quiz. O QUE ELE NÃO É: guia médico, diagnóstico, prescrição ou tratamento. Ele não substitui a avaliação de um médico ou dermatologista, que é quem examina a sua pele de verdade.",
      "TESTE DE CONTATO OBRIGATÓRIO: antes de usar qualquer produto novo no rosto todo, aplique uma pequena quantidade numa área discreta (atrás da orelha ou na lateral do pescoço) por 2 a 3 dias seguidos. Só avance se não houver coceira, vermelhidão, inchaço ou ardência. Um produto novo por vez, sempre, e siga o rótulo do fabricante.",
      "SINAIS DE ALERGIA OU IRRITAÇÃO: coceira, vermelhidão crescente, inchaço (principalmente olhos e lábios), bolhas, ardência forte que não passa, descamação importante, dor ou secreção. Diante de qualquer um deles: INTERROMPA O USO imediatamente, lave com água, não tente 'acostumar' a pele e CONSULTE UM MÉDICO. Inchaço de lábios/língua, dificuldade para respirar ou febre pedem atendimento de urgência.",
      "PROCURE UM MÉDICO, sem esperar, se você tiver: ferida que não cicatriza, mancha que muda de cor, tamanho ou formato, lesão que sangra ou coça persistentemente, acne inflamada e dolorosa, coceira que não passa, dermatite ativa ou qualquer problema de pele que piore. Cosmético não trata doença.",
      "CUIDADO REDOBRADO: gravidez, tentativa de engravidar e amamentação; uso de medicamento na pele receitado por médico; alergia conhecida a cosmético; pele ferida, queimada de sol ou com dermatite; menores de 18 anos. Nesses casos este plano é conservador por segurança — e qualquer ativo novo só com confirmação do seu médico.",
      "Se algo neste guia conflitar com a orientação do seu médico, vale a orientação do seu médico. Na dúvida sobre um produto ou uma reação, pare e pergunte a um profissional de saúde."] },
    { title: "Como usar este guia em 10 minutos", body: [
      "1. Leia seu perfil e os 3 erros. 2. Compre só o essencial da lista (limpador suave, hidratante e protetor solar). 3. Comece pela base por uma semana. 4. Só então introduza o ativo principal, em baixa frequência. 5. Marque o diário de 30 dias e revise no dia 30.",
      "Regra de ouro: um produto novo por vez, com 10 a 14 dias de observação. Se irritar, você sabe exatamente quem foi o culpado."] },
    { title: "Seu perfil traduzido", body: [
      `Sua pele se comporta como ${skin}${p.sensitive ? ", com tendência a reagir a produtos novos" : ""}. Isso orienta textura, frequência de ativos e o que evitar — não é um diagnóstico de doença.`,
      `Seu incômodo principal é ${concern}. O plano trata isso como objetivo cosmético: aparência, conforto e constância, sem promessa de tratamento.`,
      p.conservative ? `Plano conservador aplicado: ${p.conservativeReason}. Por isso a recomendação começa pela base e pela barreira, sem ativo forte.` :
        "Nenhum alerta de segurança nas suas respostas: dá para introduzir um ativo principal com calma, um por vez."] },
    { title: "Diagnóstico de desperdício", body: [
      ...p.errors.map((e, i) => `Erro ${i + 1}: ${e}`),
      "A economia do plano vem de parar de comprar por impulso: essencial agora, opcional depois, e uma lista do que não comprar ainda."] },
    { title: "A base que sustenta tudo", body: [
      `Limpeza suave, sem repuxar: se a pele sai da pia repuxando, o limpador está forte demais para você. Hidratante em ${texture}, manhã e noite. Protetor solar FPS 30 ou mais, de amplo espectro, toda manhã.`,
      "Ativo nenhum compensa limpeza agressiva ou ausência de fotoproteção. A base bem feita já muda conforto, textura aparente e tolerância aos ativos."] },
    { title: "Protetor solar sem erro", body: [
      "Quantidade: cerca de uma colher de chá rasa para rosto, orelhas e pescoço. Menos que isso entrega menos proteção que o FPS do rótulo.",
      "Reaplique a cada 2 horas em exposição ao sol e após suor ou água. Maquiagem com FPS não substitui protetor; vitamina C também não.",
      `Para pele ${skin}, procure textura que você realmente usa todo dia: a melhor fórmula é a que não fica na gaveta.`] },
    { title: "Sua rotina da manhã", body: [
      "1. Limpeza suave ou só água, conforme oleosidade ao acordar. 2. Ativo da manhã, se o seu plano tiver (veja o capítulo do ativo). 3. Hidratante em " + texture + ". 4. Protetor solar FPS 30+ como último passo, antes da maquiagem.",
      p.routineSize === "minimo" ? "Versão mínima para dia corrido: hidratante + protetor solar. Constância vence rotina longa abandonada."
        : "Espere cada camada assentar por alguns segundos; não precisa cronometrar minutos entre produtos comuns."] },
    { title: "Sua rotina da noite", body: [
      "1. Remova protetor e maquiagem (limpador suave; dupla limpeza só se você usa maquiagem pesada). 2. Ativo noturno nos dias marcados no calendário. 3. Hidratante para fechar.",
      "Noites de descanso são parte do plano, não preguiça: são nelas que a barreira se recupera e a tolerância aumenta."] },
    { title: "Seu ativo principal", body: [
      `${p.mainActive}: ${p.mainActiveDetail}`,
      "Concentração maior não é automaticamente melhor. Fórmula, textura, pH e constância pesam tanto quanto a porcentagem do rótulo."] },
    { title: "Seu ativo de apoio ou próxima etapa", body: [
      p.supportActive,
      "Apoio só entra depois de 3 a 4 semanas de tolerância ao principal. Se a pele estiver confortável e a rotina constante, ele soma; se estiver irritada, ele espera."] },
    { title: "Biblioteca rápida dos ativos do seu plano", body: [
      "Niacinamida 2-5%: barreira, aparência de oleosidade e tom irregular; boa para iniciantes. Ácido salicílico 0,5-2%: poros congestionados e textura, 2-3 noites por semana. Vitamina C 10-15%: viço e tom, pela manhã. Retinol cosmético 0,1%: linhas finas e textura ao longo de meses, só à noite e nunca em gravidez. Ceramidas/pantenol/glicerina: hidratação e conforto da barreira. Ácido azelaico cosmético cerca de 10%: aparência de marcas e tom irregular, com fotoproteção.",
      "Fora deste plano: hidroquinona, tretinoína, adapaleno, antibióticos e corticoides são medicamento ou prescrição — não entram em recomendação automática."] },
    { title: "O que não misturar", body: [
      ...p.avoid.map((a) => `- ${a}.`),
      "Na prática: ácidos e retinol se alternam em noites diferentes no início; esfoliação física não entra no mesmo dia de ácido; produto novo nunca estreia em dia de praia ou evento importante."] },
    { title: "Calendário de introdução — semanas 1 a 4", body: [
      "Semana 1: só base (limpeza, hidratante, protetor). Semana 2: ativo principal em baixa frequência, nos dias marcados. Semana 3: manter e observar; nada novo. Semana 4: decisão — manter, reduzir frequência ou pausar, conforme conforto e diário.",
      "Ardência leve e passageira pode acontecer com alguns ativos; ardência forte, vermelhidão crescente, coceira, inchaço ou descamação importante são sinais para pausar."] },
    { title: "Calendário de consolidação — semanas 5 a 12", body: [
      "Se as 4 primeiras semanas foram confortáveis, aumente a frequência do ativo principal aos poucos, conforme o capítulo dele. Só então avalie o ativo de apoio.",
      "Não aumente concentração por ansiedade: textura, tom e linhas pedem semanas a meses. Trocar de produto a cada 7 dias impede qualquer leitura do que funciona."] },
    { title: `Capítulo do seu incômodo: ${concern}`, body: [
      concernChapter(p.concern),
      "Expectativa honesta: conforto e hidratação podem ser percebidos cedo; textura, tom e linhas pedem constância de semanas a meses, sem garantia de resultado."] },
    { title: "Erros que sabotam sua rotina", body: [
      "Trocar tudo de uma vez; esfoliar demais; copiar a rotina da influenciadora sem considerar seu tipo de pele; usar pouco protetor; desistir em 7 dias; comprar pela maior porcentagem; guardar produto aberto por anos; testar produto novo na véspera de evento.",
      "Cada erro tem o mesmo antídoto: um passo por vez, registro no diário e revisão no dia 30."] },
    { title: "Como ler rótulo e INCI sem ser química", body: [
      "Ingredientes vêm em ordem decrescente de quantidade. Procure os nomes: niacinamide, salicylic acid, ascorbic acid, retinol, panthenol, ceramide NP, glycerin, sodium hyaluronate.",
      "Observe validade e símbolo PAO (meses após abrir), guarde longe de calor e luz, e descarte vitamina C escurecida ou com cheiro alterado. Fragrância e álcool não são vilões universais, mas pele sensível costuma preferir fórmulas simples."] },
    { title: "Quanto usar de cada produto", body: [
      "Limpador: moeda pequena. Sérum: 2 a 4 gotas ou uma ervilha. Hidratante: moeda pequena, ajustando pela textura. Ativo noturno: ervilha para o rosto todo. Protetor solar: colher de chá rasa para rosto, orelhas e pescoço.",
      "Mais produto não significa mais efeito: significa mais irritação e mais gasto."] },
    { title: "Lista de compras inteligente", body: [
      `Essencial agora: limpador suave, hidratante em ${texture} e protetor solar FPS 30+. Depois, o ativo principal: ${p.mainActive}. Opcional mais tarde: o ativo de apoio. Não comprar ainda: kit completo, segundo ácido, esfoliante físico e qualquer produto por impulso de promoção.`,
      "Critério de prateleira: categoria certa, rótulo claro, regularização e preço dentro do seu orçamento. Marca específica muda de preço e disponibilidade; o critério fica."] },
    { title: `Rotina dentro do seu orçamento (${budgetText})`, body: [
      budgetChapter(p.budget),
      "Onde economizar sem perder o essencial: limpador e hidratante de linhas nacionais simples. Onde não economizar cortando: protetor solar que você usa todo dia."] },
    { title: "Dias reais: praia, academia, maquiagem e viagem", body: [
      "Praia: protetor antes de sair, reaplicação a cada 2 horas e após água; à noite, só base, sem ácido em pele sensibilizada pelo sol. Academia: limpeza suave depois do suor, sem esfregar. Maquiagem: protetor assenta alguns minutos antes da base; remoção completa à noite. Viagem: nécessaire mínima com limpador, hidratante, protetor e o ativo principal em frasco pequeno."] },
    { title: "Quando a pele reclama", body: [
      "Ardência leve que passa: observe e reduza a frequência. Vermelhidão crescente, descamação importante, coceira ou fissuras: pause o ativo por 7 a 14 dias e volte à base. Inchaço de olhos ou lábios, bolhas, dor importante, secreção ou febre: procure atendimento.",
      "Não force para acostumar. Pele irritada não absorve melhor; ela só reclama mais."] },
    { title: "Diário de 30 dias", body: [
      "Marque cada dia: manhã feita, noite feita, ativo usado, reação (nenhuma/leve/forte) e uma nota de contexto (sono, ciclo, estresse, sol). O diário transforma sensação em informação para a revisão do dia 30.",
      ...Array.from({ length: 10 }, (_, i) => `Dias ${i * 3 + 1}-${i * 3 + 3}: manhã [ ] noite [ ] ativo [ ] reação ______ nota ____________________`)] },
    { title: "Revisão em 30, 60 e 90 dias", body: [
      "Dia 30: conforto, tolerância e constância. Dia 60: textura aparente e necessidade do ativo de apoio. Dia 90: manter, ajustar categoria ou procurar dermatologista se o incômodo persistir ou piorar.",
      "Fotos de acompanhamento do jeito certo: mesma luz, mesmo ângulo, mesmo horário, sem filtro e sem maquiagem. Foto é registro pessoal para você comparar constância, não prova de tratamento nem material de antes/depois.",
      "Se nada mudou e a rotina foi constante, o próximo passo é avaliação profissional, não um ácido mais forte por conta própria."] },
    { title: "Sinais de alerta: quando parar e procurar um médico", body: [
      "PARE O PRODUTO E CONSULTE UM MÉDICO diante de qualquer um destes sinais: coceira persistente, vermelhidão que cresce em vez de passar, inchaço de olhos, lábios ou rosto, bolhas, ardência forte, descamação importante, fissuras, dor, secreção ou febre. Inchaço de lábios ou língua e dificuldade para respirar são urgência: procure atendimento imediato.",
      "CONSULTE UM DERMATOLOGISTA, sem tentar cosmético mais forte, diante de: lesão ou mancha que muda de cor, tamanho ou formato; ferida que sangra ou não cicatriza; acne inflamatória importante, profunda ou dolorosa; manchas novas ou que escurecem rápido; coceira que não passa; dermatite que volta sempre; qualquer problema que piore com o tempo.",
      "ALERGIA PODE APARECER MESMO COM PRODUTO QUE VOCÊ JÁ USAVA. Se uma reação começar, interrompa o item mais recente, volte à base suave, anote o que usou e quando — essa informação ajuda o médico. Não reintroduza o produto para 'testar se era ele' sem orientação profissional.",
      "LIMITES DESTE GUIA, sem letra miúda: ele é uma sugestão educativa montada a partir das suas respostas no quiz, com cosméticos de venda livre. Não é guia médico, não diagnostica, não prescreve e não trata doença. Gravidez, amamentação, medicamento tópico, alergia conhecida, pele ferida ou menor de 18 anos pedem confirmação médica antes de qualquer ativo novo. Se este guia conflitar com a orientação do seu médico, siga o seu médico."] },
    { title: "Resumo de bolso para o espelho", body: [
      `Manhã: limpeza suave, hidratante em ${texture}, protetor FPS 30+. Noite: limpeza, ativo nos dias marcados, hidratante. Ativo principal: ${p.mainActive}. Um produto novo por vez. Pausar se irritar forte. Revisar no dia 30.`] },
    { title: "Checklist final e próximos passos", body: [
      "[ ] Comprar só o essencial. [ ] Fotografar o início do jeito certo. [ ] Semana 1 só de base. [ ] Introduzir o ativo principal na semana 2. [ ] Marcar a revisão de 30 dias no calendário. [ ] Não estrear dois ativos juntos.",
      bump ? "Seu adicional está no capítulo seguinte: guia completo do que não misturar e controle de compras." :
        "Boa rotina, " + first + ". Constância simples vence prateleira cheia."] },
  ];
  if (bump) sections.push({ title: "Adicional: guia do que não misturar + controle de compras", body: [
    "Mapa rápido: salicílico e retinol alternam noites; AHA não entra na noite do retinol; vitamina C fica na manhã; niacinamida e hidratantes de barreira combinam com quase tudo, mas não estreiam no mesmo dia de um ácido para você saber o que irritou.",
    "Controle de compras: anote produto, categoria, preço, data de abertura e PAO. Antes de comprar o próximo, pergunte: substitui o quê, entra em qual passo, e o que sai da rotina? Se não tem resposta, não compra ainda."] });

  // Adensa cada capítulo: aplicação prática, sinais de ajuste e checklist.
  for (const sec of sections) {
    if (sec.title.startsWith("Diário") || sec.title.startsWith("Leia antes") ||
        sec.title.startsWith("Sinais de alerta")) continue;
    sec.body.push(
      "Como aplicar na prática: escolha um horário fixo e deixe os produtos deste capítulo visíveis na pia. Rotina escondida em gaveta é rotina esquecida. Comece pelo passo mais simples, marque no diário e só avance quando o passo atual estiver automático por pelo menos uma semana.",
      "Sinais para ajustar: ardência que não passa em poucos minutos, vermelhidão crescente, coceira, descamação importante ou espinhas novas repetidas pedem reduzir a frequência ou pausar o item mais recente e voltar à base por 7 a 14 dias. Conforto estável por duas semanas é o sinal verde para o próximo passo do calendário.",
      "Checklist deste capítulo: [ ] entendi o porquê deste passo  [ ] sei a quantidade e a ordem  [ ] sei em quais dias entra  [ ] sei o que observar  [ ] sei quando pausar. Se algum item ficou em branco, releia o capítulo antes de comprar qualquer produto novo.");
  }

  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const W = 595; const H = 842; const M = 56; const maxW = W - M * 2;

  function wrap(text: string, size: number, f = font): string[] {
    const words = winAnsi(text).split(/\s+/); const lines: string[] = []; let line = "";
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (f.widthOfTextAtSize(test, size) > maxW && line) { lines.push(line); line = w; } else line = test;
    }
    if (line) lines.push(line);
    return lines;
  }

  sections.forEach((sec, idx) => {
    const page = doc.addPage([W, H]);
    page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: BG });
    page.drawRectangle({ x: 0, y: H - 14, width: W, height: 14, color: ACCENT });
    let y = H - 84;
    for (const line of wrap(sec.title, 21, bold)) {
      page.drawText(line, { x: M, y, size: 21, font: bold, color: INK }); y -= 27;
    }
    y -= 8;
    for (const para of sec.body) {
      for (const line of wrap(para, 11.5)) {
        if (y < 80) break;
        page.drawText(line, { x: M, y, size: 11.5, font, color: INK }); y -= 17;
      }
      y -= 8;
    }
    if (/ativo|rotina|calendário|misturar|reclama|incômodo|biblioteca/i.test(sec.title)) {
      page.drawRectangle({ x: M, y: 52, width: maxW, height: 30, color: rgb(1, 0.97, 0.9),
        borderColor: rgb(0.91, 0.64, 0.24), borderWidth: 1 });
      const reminder = wrap("ALERTA: sugestão educativa a partir do quiz, não é guia médico. Teste de contato antes de produto novo; alergia, irritação ou qualquer problema: pare o uso e consulte um médico.", 8.5, bold);
      reminder.slice(0, 2).forEach((line, i) => {
        page.drawText(line, { x: M + 8, y: 70 - i * 11, size: 8.5, font: bold, color: rgb(0.54, 0.35, 0) });
      });
    }
    page.drawText(winAnsi(`Minha Rotina Certa - ${first} - pagina ${idx + 1} de ${sections.length}`),
      { x: M, y: 40, size: 9, font, color: MUTED });
  });

  return doc.save();
}

function concernChapter(concern: string): string {
  switch (concern) {
    case "oleosidade": return "Oleosidade aparente e poros congestionados respondem melhor a limpeza sem agressão, hidratante leve e um ativo de textura em baixa frequência. Lavar o rosto muitas vezes ao dia costuma piorar o desconforto. Poro não fecha: a aparência muda com sebo, limpeza e textura.";
    case "tom": return "Tom irregular pede, antes de qualquer ativo, protetor solar diário na quantidade certa: sem fotoproteção, o investimento em ativo perde sentido. Mancha que muda, cresce, coça ou sangra precisa de avaliação médica, não de cosmético mais forte.";
    case "linhas": return "Linhas finas e textura são um projeto de meses, não de dias. Constância, hidratação, fotoproteção e, quando o perfil permite, retinol cosmético em introdução lenta formam o caminho mais honesto. Desconfie de promessa de rejuvenescimento rápido.";
    case "ressecamento": return "Ressecamento e repuxamento pedem barreira primeiro: limpeza gentil, hidratante rico, menos esfoliação e paciência. Ativo forte em pele ressecada costuma irritar antes de ajudar.";
    default: return "Organizar é o objetivo mais subestimado: base certa, ordem clara e um ativo por vez já colocam você à frente da prateleira cheia sem critério.";
  }
}

function budgetChapter(budget: string): string {
  switch (budget) {
    case "50": return "Até R$ 50/mês: priorize protetor solar e hidratante nacional simples; o ativo entra a cada dois meses, um de cada vez. Limpador pode ser o item mais econômico da lista.";
    case "100": return "Até R$ 100/mês: base completa nacional e um ativo principal em sérum de faixa acessível, reposto a cada 2-3 meses.";
    case "200": return "Até R$ 200/mês: base confortável, ativo principal e, depois da adaptação, o ativo de apoio sem apertar o orçamento.";
    default: return "Acima de R$ 200/mês: o limite deixa de ser dinheiro e passa a ser tolerância da pele. Não compre a rotina inteira de uma vez mesmo podendo.";
  }
}
