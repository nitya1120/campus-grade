// app/layout.tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "CampusGrade - DDU SPI Calculator | Academic Intelligence Platform",
  description: "Calculate your SPI, CPI, and Percentage for Dharmsinh Desai University (DDU). Academic planning, analytics, and performance tracking for engineering students.",
  keywords: ["DDU SPI Calculator", "Dharmsinh Desai University CPI", "DDU Percentage Converter", "Academic Calculator", "Engineering GPA"],
  authors: [{ name: "CampusGrade" }],
  openGraph: {
    title: "CampusGrade - DDU SPI Calculator",
    description: "Professional academic dashboard for DDU students. Calculate SPI, CPI, and predict your future performance.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} bg-gray-950`}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}