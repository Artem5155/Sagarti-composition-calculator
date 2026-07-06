import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Sagarti — калькулятор подвесов",
    template: "%s — Sagarti",
  },
  description: "Расчёт длины подвесов декоративных интерьерных композиций.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body>
        {children}
      </body>
    </html>
  );
}
