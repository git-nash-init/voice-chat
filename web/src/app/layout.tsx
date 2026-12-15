import type { Metadata } from "next";
import { Rozha_One, Anek_Devanagari } from "next/font/google";
import "./globals.css";
import { TimeMachineScroll } from "../components/TimeMachineScroll";

const rozhaOne = Rozha_One({
  variable: "--font-rozha",
  subsets: ["latin"],
  weight: "400",
});

const anekDevanagari = Anek_Devanagari({
  variable: "--font-anek",
  subsets: ["latin", "devanagari"],
});

export const metadata: Metadata = {
  title: "Saanvi — AI Companion Voice Chat",
  description:
    "Natural Hindi, English and Hinglish voice conversations with AI companions. 18+. Built on open models.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${rozhaOne.variable} ${anekDevanagari.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-paper text-ink">
        <TimeMachineScroll />
        {children}
      </body>
    </html>
  );
}
