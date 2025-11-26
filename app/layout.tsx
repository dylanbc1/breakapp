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
    default: "BreakApp",
    template: "%s · BreakApp",
  },
  description:
    "BreakApp: App móvil de gestión de descansos y productividad para estudiantes y equipos corporativos. Control de actividad, reportes detallados y análisis de comportamiento.",
  keywords: [
    "productividad",
    "tiempo",
    "pomodoro",
    "descansos activos",
    "estudio",
    "trabajo",
    "corporativo",
    "estudiantes",
    "reportes",
    "análisis",
    "bienestar",
    "app móvil",
  ],
  openGraph: {
    title: "BreakApp",
    description:
      "App móvil de gestión de descansos y productividad para estudiantes y equipos corporativos.",
    url: "https://breakapp.local",
    siteName: "BreakApp",
    locale: "es_ES",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "BreakApp",
    description:
      "App móvil de gestión de descansos y productividad para estudiantes y equipos corporativos.",
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/favicon.ico",
  },
  manifest: "/manifest.json",
  viewport: {
    width: "device-width",
    initialScale: 1,
    maximumScale: 1,
    userScalable: false,
    viewportFit: "cover",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "BreakApp",
  },
  formatDetection: {
    telephone: false,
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
