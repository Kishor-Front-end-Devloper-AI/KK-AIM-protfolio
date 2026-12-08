import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { PortfolioProvider } from "@/components/PortfolioContext";
import { SceneCanvas } from "@/components/canvas/SceneCanvas";
import { Navbar } from "@/components/hud/Navbar";
import { StageSwitcher } from "@/components/hud/StageSwitcher";
import { ClassicResumeModal } from "@/components/hud/ClassicResumeModal";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Kamarthi Kishor — 3D Spatial AI & ML Engineer Portfolio",
  description:
    "Interactive Blender + React Three Fiber 3D portfolio showcasing SBTET AP C-23 AI & ML foundations, AURA IoT capstone, AIO OS, and live web deployments.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="bg-[#0B0E11] font-sans text-[#F8FAFC] antialiased">
        <PortfolioProvider>
          <SceneCanvas />
          <Navbar />
          {children}
          <StageSwitcher />
          <ClassicResumeModal />
        </PortfolioProvider>
      </body>
    </html>
  );
}
