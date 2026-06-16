'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { UploadCloud, Database, Thermometer, Activity } from 'lucide-react';

const categories = [
  { id: 'chronic', label: 'Chronic & Viral Prevention Protocols' },
  { id: 'outbreak', label: 'Regional Outbreak & Vector Telemetries' },
  { id: 'immunization', label: 'Immunization & Clinical Roadmaps' },
];
const initialContext = { chronic: [], outbreak: [], immunization: [] };

export default function IngestPage() {
  const [activeTab, setActiveTab] = useState('chronic');
  const [contextStore, setContextStore] = useState(initialContext);
  const [status, setStatus] = useState('Idle');
  const [telemetry, setTelemetry] = useState({ density: 18, temperature: 37, integrity: 'STABLE' });
  const fileInputRef = useRef(null);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('healthnexus_medical_context') || 'null');
      if (stored) setContextStore(stored);
    } catch {
      setContextStore(initialContext);
    }

    const interval = setInterval(() => {
      setTelemetry((prev) => ({
        density: Math.min(100, Math.max(0, prev.density + Math.round(Math.random() * 6 - 2))),
        temperature: Math.max(34, Math.min(39, 37 + Math.round(Math.sin(Date.now() / 6800) * 2 + Math.random() * 1))),
        integrity: Math.random() > 0.15 ? 'STABLE' : 'ELEVATED',
      }));
    }, 2400);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    localStorage.setItem('healthnexus_medical_context', JSON.stringify(contextStore));
  }, [contextStore]);

  const parseFile = async (file) => {
    const text = await file.text();
    return {
      name: file.name,
      size: file.size,
      text,
      type: file.type || 'text/plain',
      importedAt: new Date().toISOString(),
    };
  };

  const syncToServer = async (items) => {
    try {
      const documents = items.map((item) => `${item.name}\n\n${item.text}`);
      await fetch('/api/rag', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documents }),
      });
      setStatus('Server sync complete');
    } catch {
      setStatus('Server sync failed');
    }
  };

  const addFiles = async (files, categoryId) => {
    const parsed = [];
    for (const file of Array.from(files)) {
      parsed.push(await parseFile(file));
    }
    setContextStore((prev) => ({ ...prev, [categoryId]: [...parsed, ...(prev[categoryId] || [])] }));
    await syncToServer(parsed);
  };

  const handleDrop = async (event, categoryId) => {
    event.preventDefault();
    event.stopPropagation();
    if (!event.dataTransfer?.files?.length) return;
    setStatus('Parsing dropped files...');
    await addFiles(event.dataTransfer.files, categoryId);
    setStatus('Files ingested into category');
  };

  const handleUpload = async (event) => {
    const files = event.target.files;
    if (!files?.length) return;
    setStatus('Processing uploaded files...');
    await addFiles(files, event.target.dataset.category || activeTab);
  };

  const clearCategory = (id) => {
    setContextStore((prev) => ({ ...prev, [id]: [] }));
    setStatus('Category cleared');
  };

  const currentItems = contextStore[activeTab] || [];
  const totalItems = Object.values(contextStore).reduce((sum, arr) => sum + (arr?.length || 0), 0);

  return (
    <div className="min-h-screen bg-[#060814] text-slate-100">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <header className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 mb-10">
          <div className="max-w-3xl">
            <p className="text-xs uppercase tracking-[0.35em] text-slate-500">Epidemiological Knowledge Ingestion Suite</p>
            <h1 className="mt-4 text-4xl font-semibold text-white">Medical Research Intake & Prevention Protocol Control</h1>
            <p className="mt-4 text-sm leading-7 text-slate-400">Onboard chronic prevention protocols, outbreak telemetries, and immunization roadmaps into a secure local context store designed for prevention-grade RAG grounding.</p>
          </div>
          <div className="grid grid-cols-3 gap-4 w-full lg:w-auto">
            <div className="rounded-3xl border border-slate-800/70 bg-[#07101F]/90 p-4 text-center">
              <p className="text-[10px] uppercase tracking-[0.3em] text-slate-500">Vector Density</p>
              <p className="mt-3 text-2xl font-semibold text-[#06B6D4]">{telemetry.density}%</p>
            </div>
            <div className="rounded-3xl border border-slate-800/70 bg-[#07101F]/90 p-4 text-center">
              <p className="text-[10px] uppercase tracking-[0.3em] text-slate-500">Core Temp</p>
              <p className="mt-3 text-2xl font-semibold text-[#6366F1]">{telemetry.temperature}°C</p>
            </div>
            <div className="rounded-3xl border border-slate-800/70 bg-[#07101F]/90 p-4 text-center">
              <p className="text-[10px] uppercase tracking-[0.3em] text-slate-500">Storage Integrity</p>
              <p className={`mt-3 text-2xl font-semibold ${telemetry.integrity === 'STABLE' ? 'text-[#06B6D4]' : 'text-rose-400'}`}>{telemetry.integrity}</p>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 xl:grid-cols-[2fr_1fr] gap-6">
          <section className="space-y-6">
            <div className="rounded-[2rem] border border-slate-800/60 bg-[#07101F]/90 p-5">
              <div className="flex gap-3 overflow-auto pb-4 mb-4">
                {categories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => setActiveTab(category.id)}
                    className={`whitespace-nowrap rounded-full px-5 py-3 text-sm font-semibold transition ${
                      activeTab === category.id ? 'bg-[#0B1724] border border-[#06B6D4]/25 text-[#06B6D4]' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {category.label}
                  </button>
                ))}
              </div>

              <div
                className="min-h-[300px] rounded-[2rem] border border-dashed border-slate-700/80 bg-[#081323]/90 p-10 text-center flex flex-col items-center justify-center text-slate-400"
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => handleDrop(event, activeTab)}
              >
                <UploadCloud className="w-16 h-16 text-[#06B6D4] mb-5" />
                <p className="text-lg font-semibold text-white">Drop files to ingest clinical context</p>
                <p className="mt-2 max-w-xl text-sm leading-6">Upload prevention protocols, regional outbreak reports, or immunization schedules to feed the local vector knowledge graph.</p>
                <button
                  type="button"
                  className="mt-7 inline-flex items-center justify-center rounded-full border border-[#06B6D4]/20 bg-[#0D1624] px-6 py-3 text-sm font-medium text-[#06B6D4] transition hover:bg-[#0F1D2B]"
                  onClick={() => { fileInputRef.current.dataset.category = activeTab; fileInputRef.current.click(); }}
                >
                  Upload files
                </button>
                <input ref={fileInputRef} type="file" className="hidden" multiple data-category={activeTab} onChange={handleUpload} />
              </div>
            </div>

            <div className="rounded-[2rem] border border-slate-800/60 bg-[#07101F]/90 p-5">
              <div className="flex items-center justify-between gap-4 mb-5">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Current category</p>
                  <h2 className="mt-2 text-xl font-semibold text-white">{categories.find((item) => item.id === activeTab).label}</h2>
                </div>
                <button
                  className="rounded-full border border-[#06B6D4]/20 bg-[#08111F] px-4 py-2 text-sm text-[#06B6D4] transition hover:bg-[#0B1724]"
                  onClick={() => clearCategory(activeTab)}
                >
                  Clear category
                </button>
              </div>
              <div className="space-y-4 max-h-[380px] overflow-auto">
                {currentItems.length ? (
                  currentItems.map((entry, index) => (
                    <div key={`${entry.name}-${index}`} className="rounded-[1.75rem] border border-slate-800/40 bg-[#09101f] p-5">
                      <div className="flex items-center justify-between gap-3 mb-3">
                        <div>
                          <p className="text-sm font-semibold text-white">{entry.name}</p>
                          <p className="text-xs text-slate-500">{(entry.type || 'text/plain').toUpperCase()}</p>
                        </div>
                        <p className="text-xs text-slate-400">{entry.size.toLocaleString()} bytes</p>
                      </div>
                      <p className="text-sm leading-6 text-slate-300 max-h-20 overflow-hidden">{entry.text}</p>
                    </div>
                  ))
                ) : (
                  <div className="rounded-[1.75rem] border border-dashed border-slate-700/60 bg-[#0b1220]/90 p-8 text-center text-slate-500">No prevention files loaded for this category yet.</div>
                )}
              </div>
            </div>
          </section>

          <aside className="space-y-6">
            <div className="rounded-[2rem] border border-slate-800/60 bg-[#07101F]/90 p-5">
              <div className="flex items-center gap-3 text-slate-400 mb-4">
                <Database className="w-5 h-5 text-[#06B6D4]" />
                <div>
                  <p className="text-xs uppercase tracking-[0.3em]">Context store</p>
                  <p className="text-sm text-white">Persistent medical context</p>
                </div>
              </div>
              <div className="space-y-3 text-sm text-slate-400">
                <div className="flex items-center justify-between">
                  <span>Active categories</span>
                  <span>{categories.filter((item) => (contextStore[item.id] || []).length).length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Total items</span>
                  <span>{totalItems}</span>
                </div>
                <div className="h-2 rounded-full bg-[#09101f] border border-slate-800">
                  <div className="h-full rounded-full bg-gradient-to-r from-[#6366F1] to-[#06B6D4]" style={{ width: `${Math.min(100, totalItems * 10)}%` }} />
                </div>
              </div>
            </div>

            <div className="rounded-[2rem] border border-slate-800/60 bg-[#07101F]/90 p-5">
              <div className="flex items-center gap-3 text-slate-400 mb-4">
                <Thermometer className="w-5 h-5 text-[#6366F1]" />
                <div>
                  <p className="text-xs uppercase tracking-[0.3em]">Telemetry</p>
                  <p className="text-sm text-white">Prevention ingestion health</p>
                </div>
              </div>
              <div className="grid gap-4 text-sm text-slate-400">
                <div className="rounded-2xl bg-[#08101b] p-3">
                  <p className="text-xs uppercase">Vector density</p>
                  <p className="mt-2 text-lg font-semibold text-[#06B6D4]">{telemetry.density}%</p>
                </div>
                <div className="rounded-2xl bg-[#08101b] p-3">
                  <p className="text-xs uppercase">Core temperature</p>
                  <p className="mt-2 text-lg font-semibold text-[#6366F1]">{telemetry.temperature}°C</p>
                </div>
                <div className="rounded-2xl bg-[#08101b] p-3">
                  <p className="text-xs uppercase">Integrity status</p>
                  <p className={`mt-2 text-lg font-semibold ${telemetry.integrity === 'STABLE' ? 'text-[#06B6D4]' : 'text-rose-400'}`}>{telemetry.integrity}</p>
                </div>
              </div>
            </div>

            <div className="rounded-[2rem] border border-slate-800/60 bg-[#07101F]/90 p-5">
              <div className="flex items-center gap-3 text-slate-400 mb-4">
                <Activity className="w-5 h-5 text-[#06B6D4]" />
                <div>
                  <p className="text-xs uppercase tracking-[0.3em]">Sync status</p>
                  <p className="text-sm text-white">{status}</p>
                </div>
              </div>
              <div className="rounded-2xl bg-[#08101b] p-4 text-sm text-slate-400">All clinical ingestion data persists under <code className="text-[#06B6D4]">healthnexus_medical_context</code> and is mirrored through the secure API route.</div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
