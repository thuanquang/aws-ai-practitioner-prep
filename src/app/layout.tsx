import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";
import "katex/dist/katex.min.css";
import "./rich-text.css";

const manrope = Manrope({
  subsets: ["latin", "vietnamese"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AWS Certification Prep",
  description: "AWS AI Practitioner and Solutions Architect Associate courses, question banks, practice exams and saved learning progress.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={manrope.variable}>{children}</body>
    </html>
  );
}
