import type { Metadata } from "next";
import localFont from "next/font/local";

import { Providers } from "@/app/providers";

import "./globals.css";

const inter = localFont({
  variable: "--font-inter",
  display: "block",
  adjustFontFallback: false,
  src: [
    {
      path: "../shared/assets/fonts/inter-cyrillic-ext.woff2",
      weight: "400 600",
      style: "normal",
    },
    {
      path: "../shared/assets/fonts/inter-cyrillic.woff2",
      weight: "400 600",
      style: "normal",
    },
    {
      path: "../shared/assets/fonts/inter-latin-ext.woff2",
      weight: "400 600",
      style: "normal",
    },
    {
      path: "../shared/assets/fonts/inter-latin.woff2",
      weight: "400 600",
      style: "normal",
    },
  ],
});

const jetbrainsMono = localFont({
  variable: "--font-jetbrains-mono",
  display: "block",
  adjustFontFallback: false,
  src: [
    {
      path: "../shared/assets/fonts/jetbrains-mono-cyrillic-ext.woff2",
      weight: "400 500",
      style: "normal",
    },
    {
      path: "../shared/assets/fonts/jetbrains-mono-cyrillic.woff2",
      weight: "400 500",
      style: "normal",
    },
    {
      path: "../shared/assets/fonts/jetbrains-mono-latin-ext.woff2",
      weight: "400 500",
      style: "normal",
    },
    {
      path: "../shared/assets/fonts/jetbrains-mono-latin.woff2",
      weight: "400 500",
      style: "normal",
    },
  ],
});

const stixTwoText = localFont({
  variable: "--font-stix-two-text",
  display: "block",
  adjustFontFallback: false,
  src: [
    {
      path: "../shared/assets/fonts/STIXTwoText-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../shared/assets/fonts/STIXTwoText-Italic.woff2",
      weight: "400",
      style: "italic",
    },
  ],
});

export const metadata: Metadata = {
  title: "Luminescence",
  description: "Ассистент с пресетами для учебных и научных работ",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ru"
      className={`${inter.variable} ${jetbrainsMono.variable} ${stixTwoText.variable}`}
    >
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
