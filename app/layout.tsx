import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Providers from "./providers";
import Background from "./components/Background";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Breakup",
    template: "%s · Breakup",
  },
  description:
    "Breakup: gestiona tu tiempo con bloques inteligentes, descansos activos y consejos semanales basados en tus hábitos.",
  keywords: [
    "productividad",
    "tiempo",
    "pomodoro",
    "descansos activos",
    "estudio",
    "trabajo",
    "hábitos",
  ],
  openGraph: {
    title: "Breakup",
    description:
      "Gestiona tu tiempo con bloques inteligentes, descansos activos y consejos semanales.",
    url: "https://breakup.local",
    siteName: "Breakup",
    locale: "es_ES",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Breakup",
    description:
      "Gestiona tu tiempo con bloques inteligentes, descansos activos y consejos semanales.",
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <Background />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
