# Deploy — estado em 22/12/2026

- Projeto Vercel criado: `minha-rotina-certa` (time LG PRADO), framework Next.js,
  variáveis PRICE_CENTS, BUMP_PRICE_CENTS e NEXT_PUBLIC_SITE_URL já preenchidas.
- Deploy de produção feito a partir dos arquivos locais (sem Git) para validar.
- GitHub: a integração do Muse não tem permissão para criar repositório novo
  (403 ao tentar criar `lgpguga/minha-rotina-certa`). Passo do Luis, 2 minutos:
  1. Criar repositório privado vazio `minha-rotina-certa` em github.com/new
     (sem README, sem .gitignore).
  2. Em Settings → Integrations/GitHub Apps do Muse, selecionar esse
     repositório para o Muse poder acessá-lo.
  3. Avisar o Muse: ele sobe o código, conecta o repositório ao projeto
     Vercel existente e confirma o deploy automático a cada push.
- Depois disso, preencher na Vercel as variáveis secretas listadas no README
  (Mercado Pago, APP_SECRET, pixel) e redeployar.
- 22/12/2026: alertas médicos reforçados no site, no quiz (alerta específico
  por resposta de risco) e no PDF (página 2 de alertas, lembretes de rodapé,
  capítulo final de sinais); redeploy de produção feito dos arquivos locais.
  Checkout segue aguardando as chaves.
- 22/12/2026 ~12:04: compra-teste real do Luis (Pix R$ 9,90) aprovada e
  webhook recebido/validado (pending → approved), mas a página de retorno
  mostrou "Pagamento não concluído (erro)". Causa: a consulta de status
  olhava um único pagamento (o payment_id da URL) e qualquer resposta sem
  campo status (token inválido, pagamento de outra tentativa recusada do
  mesmo pedido) caía no estado genérico "erro" da página, que mandava
  pagar de novo. Correção publicada no mesmo dia: status/PDF consultam
  TODOS os pagamentos do external_reference e decidem pelo conjunto
  (aprovado manda, mesmo com tentativas recusadas antes); erro de consulta
  vira "confirmando — não pague de novo" com polling contínuo; token sem
  assinatura válida só libera se o Mercado Pago confirmar pagamento
  aprovado daquele orderId/valor (recupera quem pagou se o APP_SECRET
  mudou); link de retorno salvo no navegador + página /recuperar.
  Recuperação do Luis: reabrir a página de retorno da compra (histórico do
  navegador) ou /recuperar no mesmo navegador — libera sem pagar de novo.
- 22/12/2026: código no GitHub em lgpguga/minha-rotina-certa (main) e
  projeto Vercel minha-rotina-certa conectado ao repositório; deploy de
  produção a partir do GitHub READY, variáveis e domínios preservados.
  Push na main publica automaticamente.
