import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/Nav";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "hocker — NHL games, scores, Swedes",
  description: "NHL games, live scores, Swedish player stats and team standings.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-bg text-fg">
        <Nav />
        <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8">{children}</main>
        <footer className="border-t border-border mt-12 py-6 text-center text-xs text-muted">
          hocker · data from NHL public API · not affiliated with the NHL
        </footer>
      </body>
    </html>
  );
}
