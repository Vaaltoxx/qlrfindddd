// src/app/layout.tsx
import type { Metadata } from "next";
import { Inter, Fira_Code } from "next/font/google";
import { AuthProvider } from "@/context/AuthContext";
import NavBar from "@/components/NavBar";
import "./globals.css";

export const metadata: Metadata = {
  title: "QLRFind.me — QC Photos & Agent Comparison",
  description:
    "QLRFind.me is the ultimate free alternative to Finds.ly for viewing QC Photos, tracking reps, and comparing agents for Taobao, 1688, Weidian.",
};

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["300", "400", "500", "600", "700"],
});

const fira = Fira_Code({
  subsets: ["latin"],
  variable: "--font-fira",
  weight: ["400", "500"],
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${fira.variable}`}>
      <body className="antialiased bg-[#0E161D] min-h-screen">
        <AuthProvider>
          <NavBar />
          {/* On décale le contenu pour laisser l’espace de la navbar fixe (h-14 = 56px) */}
          <main className="pt-14">
            {children}
          </main>
        </AuthProvider>
      </body>
    </html>
  );
}
