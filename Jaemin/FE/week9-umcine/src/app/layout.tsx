import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Providers } from "./providers";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { FooterVisibility } from "@/components/layout/footer-visibility";
import "../index.css";

// oxlint-disable-next-line react/only-export-components -- Next.js reads metadata from this layout export.
export const metadata: Metadata = {
  title: "UMCine",
  description: "영화를 검색하고 나만의 영화 목록을 관리해 보세요.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body className="flex min-h-dvh flex-col bg-white font-[Arial,sans-serif] text-[#111111]">
        <Providers>
          <Header />
          {children}
          <FooterVisibility><Footer /></FooterVisibility>
        </Providers>
      </body>
    </html>
  );
}
