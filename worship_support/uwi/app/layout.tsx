import type { Metadata, Viewport } from "next";

import Shell from "@/features/shell/Shell";
import Toaster from "@/ui/Toaster";

import "./globals.css";

export const metadata: Metadata = {
  title: "Worship",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f8fb" },
    { media: "(prefers-color-scheme: dark)", color: "#0c121b" },
  ],
};

const theme = `try{var t=localStorage.getItem("worship:theme");if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme="light"}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: theme }} />
      </head>
      <body>
        <Shell>{children}</Shell>
        <Toaster />
      </body>
    </html>
  );
}
