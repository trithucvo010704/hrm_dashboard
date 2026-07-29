import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "@fontsource/material-symbols-outlined";
import "./globals.css";
import { AppProviders } from "@/components/Providers/AppProviders";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "VTT Careers",
  description: "AI-Powered Precision",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans antialiased`}>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
