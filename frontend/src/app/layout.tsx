import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "데이터 분석 자동화",
  description: "CSV, Excel, JSON 파일을 업로드하면 자동으로 데이터를 분석해 드립니다.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
