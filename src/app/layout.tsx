import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "今日なに着る？ 天気×コーデ提案",
  description: "天気と体感気温から今日のコーデを提案するアプリ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
