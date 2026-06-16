import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Link from 'next/link';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "HealthNexus | Clinical Prevention Intelligence",
  description:
    "HealthNexus is a premium disease prevention and health intelligence ecosystem powered by grounded retrieval-augmented medical reasoning.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#060814] text-slate-100">
        <div className="max-w-full">
          <header className="w-full border-b border-slate-800/40 bg-gradient-to-b from-[#060814]/70 to-[#060814]/40 backdrop-blur-sm px-6 py-4 flex items-center justify-between sticky top-0 z-50">
            <div className="flex items-center gap-4">
              <Link href="/" className="text-emerald-400 font-semibold tracking-wide uppercase hover:opacity-90">HealthNexus</Link>
              <nav className="hidden sm:flex gap-3 text-sm text-slate-400">
                <Link href="/ingest" className="px-3 py-1 rounded-lg hover:bg-slate-900/40">Ingestion</Link>
                <Link href="/advisor" className="px-3 py-1 rounded-lg hover:bg-slate-900/40">Advisor</Link>
              </nav>
            </div>
            <div className="text-sm text-slate-400">Enterprise Clinical Dashboard</div>
          </header>

          <main className="mx-auto w-full">{children}</main>

          <footer className="w-full border-t border-slate-800/40 py-4 text-center text-xs text-slate-500 mt-8">
            © {new Date().getFullYear()} HealthNexus — Built for Preventive Medicine
          </footer>
        </div>
      </body>
    </html>
  );
}
