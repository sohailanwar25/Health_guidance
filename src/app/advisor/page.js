'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Sparkles, ArrowLeft, User, Plus, MessageSquare, Trash2, Database, HeartPulse } from 'lucide-react';

export default function PremiumAdvisorTerminal() {
  const STORAGE_KEY = 'healthnexus_patient_threads';
  const CONTEXT_KEY = 'healthnexus_medical_context';

  const [conversations, setConversations] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [patientQuery, setPatientQuery] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [latencyTime, setLatencyTime] = useState('0ms');
  const [statusMsg, setStatusMsg] = useState('Workspace Synchronized');

  useEffect(() => {
    try {
      const savedChats = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (savedChats && Array.isArray(savedChats) && savedChats.length) {
        setConversations(savedChats);
        setActiveChatId(savedChats[0].id);
        return;
      }
    } catch {}

    const starterId = 'chat_' + Date.now();
    const starterChat = [{ id: starterId, title: 'Initial Consultation', messages: [] }];
    setConversations(starterChat);
    setActiveChatId(starterId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(starterChat));
  }, []);

  const saveToLocalStorage = (updated) => {
    setConversations(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {}
  };

  const createChat = () => {
    const id = 'chat_' + Date.now();
    const newChat = { id, title: `Session Node #${conversations.length + 1}`, messages: [] };
    const updated = [newChat, ...conversations];
    saveToLocalStorage(updated);
    setActiveChatId(id);
  };

  const deleteChat = (id, e) => {
    e.stopPropagation();
    const updated = conversations.filter((c) => c.id !== id);
    if (updated.length === 0) {
      const starterId = 'chat_' + Date.now();
      const starterChat = [{ id: starterId, title: 'Initial Consultation', messages: [] }];
      saveToLocalStorage(starterChat);
      setActiveChatId(starterId);
      return;
    }
    saveToLocalStorage(updated);
    if (activeChatId === id) setActiveChatId(updated[0].id);
  };

  const handleAskAdvisor = async () => {
    if (!patientQuery.trim() || !activeChatId) return;

    setIsProcessing(true);
    setStatusMsg('Executing Retrieval Matrix...');
    const start = performance.now();

    const current = conversations.find((c) => c.id === activeChatId) || { messages: [] };
    const userMessage = { role: 'user', content: patientQuery };
    const updatedMessages = [...current.messages, userMessage];

    let updatedConvos = conversations.map((c) => (c.id === activeChatId ? { ...c, messages: updatedMessages, title: patientQuery.substring(0, 28) + '...' } : c));
    setConversations(updatedConvos);
    setPatientQuery('');

    try {
      const medicalContext = localStorage.getItem(CONTEXT_KEY) || '';
      const res = await fetch('/api/rag', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: patientQuery, context: medicalContext }),
      });
      const data = await res.json();
      const end = performance.now();
      setLatencyTime(`${Math.round(end - start)}ms`);

      if (data.payloadResponse) {
        const assistantMsg = { role: 'assistant', content: data.payloadResponse };
        const finalMessages = [...updatedMessages, assistantMsg];
        updatedConvos = conversations.map((c) => (c.id === activeChatId ? { ...c, messages: finalMessages } : c));
        saveToLocalStorage(updatedConvos);
        setStatusMsg('Response Ingested');
      } else {
        const assistantMsg = { role: 'assistant', content: `PIPELINE EXCEPTION: ${data.error || 'Unknown error'}` };
        const finalMessages = [...updatedMessages, assistantMsg];
        updatedConvos = conversations.map((c) => (c.id === activeChatId ? { ...c, messages: finalMessages } : c));
        saveToLocalStorage(updatedConvos);
        setStatusMsg('Inference Blocked');
      }
    } catch (err) {
      setStatusMsg('Gateway Fault');
    } finally {
      setIsProcessing(false);
    }
  };

  const activeConversation = conversations.find((c) => c.id === activeChatId) || { messages: [] };

  return (
    <div className="min-h-screen bg-[#060814] text-slate-100 font-sans antialiased selection:bg-emerald-500 selection:text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.06),transparent_18%),radial-gradient(circle_at_bottom_right,_rgba(6,182,212,0.05),transparent_20%)] pointer-events-none" />

      <header className="border-b border-slate-800/60 bg-[#060814]/80 backdrop-blur px-6 py-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2 rounded-xl text-slate-400 hover:text-white"><ArrowLeft className="w-4 h-4" /></Link>
          <div className="flex items-center gap-3 border-l border-slate-800 pl-3">
            <div className="rounded-2xl bg-[#08131f] p-2 text-[#10B981]"><Database className="w-5 h-5" /></div>
            <h1 className="text-xs font-bold tracking-widest font-mono uppercase text-white">HealthNexus Preventive Advisor</h1>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-3 font-mono text-[10px] text-slate-400 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-900">Latency: <span className="text-[#06B6D4] font-bold">{latencyTime}</span></div>
          <div className="text-xs font-mono text-slate-300 bg-[#07121a]/50 border border-[#08303a]/40 px-4 py-2 rounded-xl">Pipeline: <span className="text-emerald-400 font-bold">{statusMsg}</span></div>
        </div>
      </header>

      <div className="flex-1 w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-0 overflow-hidden relative z-10 px-4 py-6">
        <aside className="md:col-span-3 border-r border-slate-800/50 bg-[#07101b]/60 p-4 space-y-4 flex flex-col justify-between rounded-2xl">
          <div className="space-y-4">
            <button onClick={createChat} className="w-full bg-gradient-to-r from-[#0f9f6a]/10 to-[#06b6d4]/10 text-emerald-400 border border-emerald-500/20 font-medium py-3 rounded-xl text-xs tracking-wider uppercase transition flex items-center justify-center gap-2">
              <Plus className="w-4 h-4" /> New Session Node
            </button>

            <div className="space-y-1 overflow-y-auto max-h-[56vh] pr-1">
              <span className="block text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest px-2 mb-2">ACTIVE SESSION NODES</span>
              {conversations.map((chat) => (
                <div key={chat.id} onClick={() => setActiveChatId(chat.id)} className={`group w-full flex items-center justify-between px-3 py-3 rounded-xl text-xs font-medium tracking-wide cursor-pointer border transition ${activeChatId === chat.id ? 'bg-[#0F1724] border-slate-700/60 text-emerald-400 shadow-sm' : 'bg-transparent text-slate-400 hover:bg-slate-900/30 hover:text-slate-200'}`}>
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <MessageSquare className={`w-3.5 h-3.5 flex-shrink-0 ${activeChatId === chat.id ? 'text-emerald-400' : 'text-slate-500'}`} />
                    <span className="truncate pr-2 font-sans">{chat.title}</span>
                  </div>
                  <button onClick={(e) => deleteChat(chat.id, e)} className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-400 p-1 rounded">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <Link href="/ingest" className="w-full bg-[#07101F]/60 hover:bg-[#081826] border border-slate-800 p-3 rounded-xl flex items-center gap-2.5 text-xs text-slate-400 hover:text-slate-200">
            <Database className="w-4 h-4 text-slate-400" />
            <div className="text-left font-sans">
              <span className="block font-bold text-[10px] uppercase text-slate-400">Context Storage</span>
              <span className="text-[10px] text-slate-500">Manage ingestion</span>
            </div>
          </Link>
        </aside>

        <section className="md:col-span-9 p-6 flex flex-col justify-between min-h-[60vh]">
          <div className="mb-6 rounded-3xl border border-slate-800/60 bg-[#071622]/80 p-5 shadow-inner">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-3xl bg-[#081726]/90 p-4 border border-slate-800/60">
                <p className="text-[10px] uppercase tracking-[0.3em] text-slate-500">Retrieval Speed</p>
                <p className="mt-3 text-2xl font-semibold text-[#06B6D4]">{latencyTime}</p>
              </div>
              <div className="rounded-3xl bg-[#081726]/90 p-4 border border-slate-800/60">
                <p className="text-[10px] uppercase tracking-[0.3em] text-slate-500">Memory Blocks</p>
                <p className="mt-3 text-2xl font-semibold text-[#10B981]">{activeConversation.messages.length}</p>
              </div>
              <div className="rounded-3xl bg-[#081726]/90 p-4 border border-slate-800/60">
                <p className="text-[10px] uppercase tracking-[0.3em] text-slate-500">Routing Status</p>
                <p className="mt-3 text-2xl font-semibold text-[#06B6D4]">GROUND/SECURE</p>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto mb-6 bg-[#071522]/80 border border-slate-800/50 rounded-3xl p-6 shadow-inner space-y-4 max-h-[56vh]">
            {activeConversation.messages && activeConversation.messages.length > 0 ? (
              activeConversation.messages.map((msg, idx) => (
                <div key={idx} className={`rounded-3xl p-5 border transition ${msg.role === 'user' ? 'border-slate-800/70 bg-[#06101a]' : 'border-emerald-500/20 bg-[#05221a] shadow-[0_0_40px_rgba(16,185,129,0.06)]'}`}>
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`rounded-2xl p-2 ${msg.role === 'user' ? 'bg-slate-900 text-slate-400' : 'bg-[#10B981]/10 text-[#10B981]'}`}>
                      {msg.role === 'user' ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                    </div>
                    <div>
                      <p className={`text-[10px] uppercase tracking-[0.3em] font-semibold ${msg.role === 'user' ? 'text-slate-500' : 'text-[#06B6D4]'}`}>{msg.role === 'user' ? 'PATIENT_SYMPTOM_LOG' : 'GROUNDED_PREVENTIVE_RESPONSE'}</p>
                    </div>
                  </div>
                  <p className="text-sm leading-7 text-slate-200 whitespace-pre-wrap">{msg.content}</p>
                </div>
              ))
            ) : (
              <div className="flex min-h-[320px] flex-col items-center justify-center rounded-[1.75rem] border border-dashed border-slate-700/80 bg-[#05101a] p-12 text-center">
                <div className="mb-5 rounded-3xl bg-[#03202a] p-5 text-[#06B6D4] shadow-[0_0_30px_rgba(6,182,212,0.06)]">
                  <HeartPulse className="w-6 h-6" />
                </div>
                <p className="text-sm uppercase tracking-[0.3em] text-slate-500">HealthNexus Preventive Advisor</p>
                <p className="mt-4 max-w-xl text-sm leading-7 text-slate-400">Start a consultation with symptom input to receive grounded preventive guidance and clinical milestones.</p>
              </div>
            )}
          </div>

          <div className="rounded-[2rem] border border-slate-800/70 bg-[#06111a]/90 p-4 flex flex-col gap-4">
            <div className="flex gap-4">
              <input type="text" value={patientQuery} onChange={(e) => setPatientQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleAskAdvisor()} className="flex-1 rounded-3xl border border-slate-800/70 bg-[#071318] px-5 py-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#06B6D4]" placeholder="Enter symptoms, exposure history, or prevention concerns..." />
              <button disabled={isProcessing} onClick={handleAskAdvisor} className="inline-flex items-center justify-center rounded-3xl bg-gradient-to-r from-[#10B981] to-[#06B6D4] px-8 py-4 text-sm font-semibold uppercase tracking-[0.2em] text-[#020617] shadow-lg shadow-[#10B981]/20 transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-60">{isProcessing ? 'PROCESSING' : 'DISPATCH'}</button>
            </div>
            <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Local threads persist under <span className="text-[#06B6D4]">healthnexus_patient_threads</span> across browser refresh.</p>
          </div>
        </section>
      </div>
    </div>
  );
}
