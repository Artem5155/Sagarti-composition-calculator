import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "Sagarti — калькулятор подвесов",
  description: "Расчёт длины подвесов декоративных композиций.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
