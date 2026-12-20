import type { Metadata, Viewport } from "next";
import { Noto_Sans_TC } from "next/font/google";

import "./globals.css";
import { NextPageDecode } from "@/components/page-decode-next";

// Han characters outside Maple Mono's subset, in slices a page loads on use.
const notoSansTc = Noto_Sans_TC({
  display: "swap",
  preload: false,
  variable: "--font-noto-sans-tc",
});

// The home's title is the site's name alone; every other page is
// `<Page> | <Site>`. Safari tints its bars from theme-color: the page color.
export const metadata: Metadata = {
  title: { default: "Task", template: "%s | Task" },
  icons: "https://www.zyx.tw/favicon.ico",
};

export const viewport: Viewport = {
  themeColor: "#fdfdfc",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={notoSansTc.variable} suppressHydrationWarning>
      <head>
        <link
          rel="stylesheet"
          href="https://ui.zyx.tw/fonts/maple-mono-nf-cn.css"
        />
      </head>
      <body>
        <NextPageDecode />
        {children}
      </body>
    </html>
  );
}
