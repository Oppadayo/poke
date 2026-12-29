import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { messages } from "@/shared/i18n";
import { preferencesScript } from "@/shared/preferences/preferences";
import { PreferencesSync } from "@/shared/preferences/preferences-sync";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: messages.app.name, template: `%s · ${messages.app.name}` },
  description: messages.app.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: preferencesScript }} />
      </head>
      <body>
        <PreferencesSync />
        {children}
      </body>
    </html>
  );
}
