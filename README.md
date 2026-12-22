# Minha Rotina Certa

Quiz de skincare para pessoas comuns + PDF personalizado (24–28 páginas), preço de
lançamento R$ 9,90 para o pixel aprender rápido e depois testar valores maiores.
Pagamento via Mercado Pago (Checkout Pro) com retorno de status controlando a
entrega: o PDF só é gerado após pagamento aprovado, reconfirmado no servidor
consultando a API do Mercado Pago.

## Rodar local

```bash
npm install
cp .env.example .env.local   # preencher só localmente, nunca commitar
npm run dev
```

Sem as chaves, o site abre normalmente e o checkout mostra
"aguardando configuração" em vez de quebrar.

## Variáveis de ambiente (Vercel → Settings → Environment Variables)

| Variável | O que é |
|---|---|
| `MERCADO_PAGO_ACCESS_TOKEN` | Access Token de produção da aplicação no painel de desenvolvedores do Mercado Pago |
| `MERCADO_PAGO_PUBLIC_KEY` | Public Key da mesma aplicação (reservada para checkout transparente futuro) |
| `MERCADO_PAGO_WEBHOOK_SECRET` | Chave secreta do webhook, gerada no painel do Mercado Pago ao cadastrar a URL de notificações |
| `APP_SECRET` | Frase longa e aleatória criada por você; assina o token do pedido |
| `NEXT_PUBLIC_SITE_URL` | URL pública de produção, sem barra no fim |
| `PRICE_CENTS` | Preço em centavos (990 = R$ 9,90) |
| `BUMP_PRICE_CENTS` | Preço do adicional em centavos |
| `NEXT_PUBLIC_META_PIXEL_ID` | ID do pixel Meta do produto (opcional) |

Nenhum segredo vai no código ou no repositório. Depois de preencher na Vercel,
faça redeploy para as variáveis valerem.

## Trocar o preço

Altere `PRICE_CENTS` (e `BUMP_PRICE_CENTS`) na Vercel e faça redeploy. Atenção:
o texto "R$ 9,90" da página inicial é exibição; ao mudar o preço de verdade,
atualize também `PRICE` em `app/page.tsx` para a tela e a cobrança baterem.

## Onde fica cada coisa

- `lib/profile.ts` — perguntas do quiz, classificação do perfil e matriz
  quiz → ativo recomendado (com regras de segurança: gravidez, medicamento
  tópico, alergia e pele sensibilizada geram plano conservador).
- `lib/pdf.ts` — geração do PDF personalizado por templates + regras
  (sem IA escrevendo a cada venda).
- `app/api/checkout` — cria a preferência no Mercado Pago.
- `app/api/webhook/mercadopago` — recebe notificações e valida a assinatura.
- `app/api/status` e `app/api/pdf` — reconfirmam o pagamento na API antes de
  liberar o download, consultando TODOS os pagamentos do pedido
  (`lib/order-payment.ts` + `lib/payment-status.ts`): tentativa recusada
  seguida de Pix aprovado libera; erro de consulta mostra "confirmando,
  não pague de novo", nunca "não concluído". O retorno do navegador nunca
  é prova de pagamento. Quem já pagou recupera em `/recuperar` (link do
  pedido salvo no navegador desde o checkout) ou reabrindo a página de
  retorno da compra.
- Pedido e respostas do quiz viajam em token assinado (HMAC) ligado ao
  `external_reference` do pagamento; não há banco de dados nesta versão.

## Webhook no Mercado Pago

No painel de desenvolvedores, cadastre a URL de notificações de produção:
`https://SEU-DOMINIO/api/webhook/mercadopago` (evento de pagamentos) e copie a
chave secreta gerada para `MERCADO_PAGO_WEBHOOK_SECRET` na Vercel.
Para testar: faça uma compra real de R$ 9,90 (ou use credenciais de teste em
ambiente Preview) e confira nos logs da Vercel a linha `[mercadopago webhook]`
com status `approved`; a página `/retorno` deve liberar o download sozinha.

## Conformidade

Material educativo de organização de rotina com cosméticos de venda livre.
Sem diagnóstico, sem promessa de tratar acne/manchas/rugas, sem antes/depois,
sem medicamento recomendado. Alertas médicos reforçados a pedido do Luis
(22/12/2026): caixa visível na landing, na captura, no resultado/oferta e na
página de retorno deixando claro que o material não é guia médico, é sugestão
montada a partir das respostas do quiz, e que alergia, irritação, ferida, dor,
coceira persistente, mancha que muda, acne inflamada ou qualquer problema
pedem interromper o uso e consultar um médico. No quiz, respostas de risco
(gravidez/amamentação, medicamento tópico, alergia, pele ferida/queimada,
menor de 18) disparam alerta específico na hora. No PDF: alerta na capa,
página 2 completa de alertas (teste de contato, sinais de alergia e conduta),
lembrete curto no rodapé das páginas de ativo/rotina e capítulo final de
sinais de alerta. Consentimento LGPD explícito antes do resultado; respostas
usadas só para gerar a rotina.

## Próximos passos

1. Preencher as variáveis na Vercel e redeployar.
2. Cadastrar o webhook no Mercado Pago.
3. Compra-teste real de R$ 9,90 e conferência do download.
4. Domínio próprio e pixel Meta novo, separado do Clube Despluga.
5. Teste de anúncio com teto definido; subir preço em degraus
   (R$ 14,90 → R$ 19,90) conforme o pixel aprender.
