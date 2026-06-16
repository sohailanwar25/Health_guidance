'use client';
import Link from 'next/link';
import { Sparkles, Shield, Cpu, ArrowRight, GraduationCap, Database } from 'lucide-react';

export default function MarketingLandingPage() {
  return (
    <div className="min-h-screen bg-[#060814] text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(16,185,129,0.16),transparent_18%),radial-gradient(circle_at_bottom_right,_rgba(6,182,212,0.14),transparent_20%)] pointer-events-none" />

      <nav className="relative max-w-7xl w-full mx-auto px-8 py-6 flex items-center justify-between border-b border-slate-800/50 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-[#071018] border border-[#10B981]/20 rounded-2xl text-[#10B981]">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-slate-500">HealthNexus</p>
            <p className="text-sm font-semibold text-white">Clinical Prevention Intelligence</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/advisor" className="text-xs font-medium text-slate-300 uppercase tracking-[0.25em] hover:text-white transition-colors">Patient Terminal</Link>
          <Link href="/ingest" className="rounded-2xl border border-[#0F1724] bg-[#071018]/80 px-4 py-2 text-xs uppercase tracking-[0.25em] text-[#06B6D4] hover:border-[#06B6D4]/40 transition-colors">Ingestion Hub</Link>
        </div>
      </nav>

      <main className="relative flex-1 max-w-6xl mx-auto px-6 pt-20 pb-16">
        <div className="relative rounded-[2.5rem] border border-slate-800/70 bg-[#06101b]/80 p-10 overflow-hidden shadow-[0_0_80px_rgba(6,182,212,0.08)]">
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(16,185,129,0.16),transparent_35%),linear-gradient(225deg,rgba(6,182,212,0.12),transparent_40%)]" />
          <div className="relative grid gap-12 lg:grid-cols-[1.3fr_0.9fr] items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-3 rounded-full border border-[#10B981]/20 bg-[#0A1722]/90 px-4 py-2 text-xs uppercase tracking-[0.3em] text-[#06B6D4]">
                <Sparkles className="w-4 h-4" /> Breakthrough Clinical Prevention
              </div>
              <div>
                <h1 className="text-5xl md:text-6xl font-semibold tracking-tight text-white max-w-3xl">HealthNexus delivers elite disease prevention intelligence with grounded medical reasoning.</h1>
                <p className="mt-6 max-w-2xl text-slate-400 leading-8">A luxury clinical dashboard built for risk stratification, preventive guidance, and secure contextual ingestion. Every inference is calibrated to local health context with zero-hallucination enforcement.</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/advisor" className="inline-flex items-center justify-center rounded-3xl bg-gradient-to-r from-[#10B981] to-[#06B6D4] px-8 py-4 text-sm font-semibold uppercase tracking-[0.2em] text-[#020617] shadow-xl shadow-[#10B981]/20 transition-all hover:scale-[1.01]">
                  Open Patient Terminal
                </Link>
                <Link href="/ingest" className="inline-flex items-center justify-center rounded-3xl border border-slate-700 bg-[#08111F]/90 px-8 py-4 text-sm font-semibold uppercase tracking-[0.2em] text-slate-200 transition-all hover:border-[#06B6D4]/40">
                  Open Ingestion Suite
                </Link>
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="rounded-[2rem] border border-slate-800/60 bg-[#08111F]/85 p-6 shadow-[0_15px_50px_rgba(16,185,129,0.06)]">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="rounded-2xl bg-[#0d1724] p-3 text-[#06B6D4]"><Cpu className="w-5 h-5" /></div>
                  <span className="text-[11px] uppercase tracking-[0.3em] text-slate-500">Layer</span>
                </div>
                <h3 className="text-lg font-semibold text-white">Grounded Medical Alignment</h3>
                <p className="mt-3 text-sm text-slate-400">Context injection is performed with strict medical retention and data fidelity.</p>
              </div>
              <div className="rounded-[2rem] border border-slate-800/60 bg-[#08111F]/85 p-6 shadow-[0_15px_50px_rgba(6,182,212,0.06)]">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="rounded-2xl bg-[#0d1724] p-3 text-[#06B6D4]"><Shield className="w-5 h-5" /></div>
                  <span className="text-[11px] uppercase tracking-[0.3em] text-slate-500">Guardrail</span>
                </div>
                <h3 className="text-lg font-semibold text-white">Zero-Hallucination Prevention</h3>
                <p className="mt-3 text-sm text-slate-400">All outputs are constrained to the local clinical corpus and evidence-based prevention principles.</p>
              </div>
              <div className="rounded-[2rem] border border-slate-800/60 bg-[#08111F]/85 p-6 shadow-[0_15px_50px_rgba(16,185,129,0.06)] sm:col-span-2">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="rounded-2xl bg-[#0d1724] p-3 text-[#10B981]"><Database className="w-5 h-5" /></div>
                  <span className="text-[11px] uppercase tracking-[0.3em] text-slate-500">Storage</span>
                </div>
                <h3 className="text-lg font-semibold text-white">Distributed Local Storage Records</h3>
                <p className="mt-3 text-sm text-slate-400">Clinical ingestion records persist securely in browser storage and synchronize with the backend routing API.</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
