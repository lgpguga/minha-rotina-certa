import "./globals.css";
import Script from "next/script";

export const metadata = { title: "Minha Rotina Certa — sua rotina de skincare personalizada",
  description: "Quiz de 2 minutos e PDF personalizado com rotina, ativo recomendado e lista de compras por orçamento." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const pixel = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  return (
    <html lang="pt-BR">
      <body>
        {pixel ? (
          <Script id="meta-pixel" strategy="afterInteractive">{`
            !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
            n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
            document,'script','https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${pixel}'); fbq('track', 'PageView');`}</Script>
        ) : null}
        {children}
      </body>
    </html>
  );
}
