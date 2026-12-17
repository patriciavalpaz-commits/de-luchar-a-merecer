import type { Metadata } from "next";
import { Great_Vibes, Lato, Montserrat, Playfair_Display } from "next/font/google";
import "./globals.css";
import { MedirCheckout } from "@/components/medir/Medir";
import { VigiaErrores } from "@/components/medir/VigiaErrores";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const lato = Lato({
  variable: "--font-lato",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

const greatVibes = Great_Vibes({
  variable: "--font-greatvibes",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  title: "De Luchar a Merecer — Ya no sobrevivo, ahora recibo",
  description:
    "Un cuaderno de 21 pasos, con la voz de Lía, para dejar de poder con todo y aprender a descansar, pedir y recibir sin culpa.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      data-scroll-behavior="smooth"
      className={`${playfair.variable} ${montserrat.variable} ${greatVibes.variable} ${lato.variable} antialiased`}
    >
      <body className="min-h-dvh">
        {children}
        <MedirCheckout />
        <VigiaErrores />
      </body>
    </html>
  );
}
