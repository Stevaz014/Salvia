import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Salvia — Cura e benessere per endometriosi e adenomiosi",
  description:
    "Calendario controlli, referti, terapie con promemoria Telegram, spese mediche e alimentazione antinfiammatoria.",
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="it">
      <body className="antialiased min-h-screen">{children}</body>
    </html>
  );
}
