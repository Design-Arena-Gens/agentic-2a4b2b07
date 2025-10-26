import type { Metadata } from "next";
import { Geist, Geist_Mono, Roboto } from "next/font/google";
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
  title: "Voice Assistant – Agentic",
  description:
    "Personalized voice assistant for tasks, coding help, APK guidance, and knowledge.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen bg-[var(--background)] text-[var(--foreground)]`}>
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus-ring rounded bg-indigo-600 px-3 py-1.5 text-white">Skip to content</a>
        <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <a href="/" className="text-sm font-semibold text-zinc-800">Agentic</a>
          <div className="flex items-center gap-4">
            <a href="/settings" className="text-sm text-zinc-700 hover:text-zinc-900">Settings</a>
            <a href="/login" className="text-sm text-zinc-700 hover:text-zinc-900">Login</a>
          </div>
        </nav>
        <main id="main">{children}</main>
      </body>
    </html>
  );
}
