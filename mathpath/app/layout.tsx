import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { MathPathProvider } from "@/context/MathPathContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MathPath – Tutor adaptativo de matemáticas",
  description: "Tutor adaptativo de álgebra y geometría analítica con gráficas en vivo, práctica, examen y calendario de repaso.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col"><MathPathProvider>{children}</MathPathProvider></body>
    </html>
  );
}
