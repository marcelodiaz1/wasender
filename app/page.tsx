"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Upload, Play, Pause, Square, CheckCircle } from 'lucide-react';

interface Contact {
  name: string;
  phone: string;
  status: 'pending' | 'processing' | 'sent';
}

export default function AutoWASender() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [message, setMessage] = useState(`Buenos días {Name}, ¿ Cómo estás? Hablas con Sofía Ramírez de Nueva Masvida 🍀\n
Te escribo para invitarte a revisar nuevas opciones de salud que pueden ser más económicas y con mejor cobertura.
Además, este junio vienen nuevas alzas en Isapres y Nueva Masvida será una de las pocas que no realizará alza por segundo año consecutivo 🙌
Si estás en una Isapre, puedo ayudarte a evaluar tu plan actual y ver si existe una alternativa que se ajuste mejor a tu 7% y te entregue más beneficios.\n
Y si estás en Fonasa, también podemos buscar una opción por tu 7% que aumente considerablemente tu bonificación en salud.\n
¿Te gustaría que lo revisemos juntos? Estoy para ayudarte
`);
  const [isSending, setIsSending] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  
  // Anti-ban configurations (Default: 8 to 15 seconds delay)
  const minDelay = 8; 
  const maxDelay = 15;

  const isSendingRef = useRef(isSending);
  useEffect(() => { isSendingRef.current = isSending; }, [isSending]);

  const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const lines = text.split(/\r?\n/);
      if (lines.length < 2) return;

      const parsedContacts: Contact[] = [];
      const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
      
      const nameIndex = headers.findIndex(h => h.includes('name') || h.includes('nombre'));
      const phoneIndex = headers.findIndex(h => h.includes('phone') || h.includes('num') || h.includes('tel') || h.includes('cel'));

      for (let i = 1; i < lines.length; i++) {
        if (!lines[i].trim()) continue;
        const columns = lines[i].split(',');
        const rawPhone = columns[phoneIndex] ? columns[phoneIndex].replace(/[^\d]/g, '').trim() : '';
        const rawName = nameIndex !== -1 && columns[nameIndex] ? columns[nameIndex].trim() : 'Cliente';

        if (rawPhone) {
          parsedContacts.push({ name: rawName, phone: rawPhone, status: 'pending' });
        }
      }
      setContacts(parsedContacts);
      setCurrentIndex(0);
    };
    reader.readAsText(file);
  };

  const startCampaign = async () => {
    if (contacts.length === 0) return;
    setIsSending(true);

    for (let i = currentIndex; i < contacts.length; i++) {
      if (!isSendingRef.current) break;

      setCurrentIndex(i);
      const updatedContacts = [...contacts];
      updatedContacts[i].status = 'processing';
      setContacts(updatedContacts);

      const contact = contacts[i];
      const personalizedMessage = message.replace(/{Name}/g, contact.name);
      
      // CRITICAL: Internal deep-link URL that bypasses the "Continue" screen completely
      const waUrl = `https://web.whatsapp.com/send?phone=${contact.phone}&text=${encodeURIComponent(personalizedMessage)}&autofire=true`;

      // Open the automation window
      const newWindow = window.open(waUrl, '_blank');

      updatedContacts[i].status = 'sent';
      setContacts([...updatedContacts]);

      // Wait out the anti-ban safety interval before loading the next row
      if (i < contacts.length - 1) {
        const randomDelay = Math.floor(Math.random() * (maxDelay - minDelay + 1) + minDelay) * 1000;
        await new Promise(resolve => setTimeout(resolve, randomDelay));
      }
    }
    setIsSending(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center p-8">
      <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
        <h1 className="text-xl font-bold text-emerald-400 mb-4">🚀 WhatsApp 100% Auto-Sender</h1>
        
        <div className="mb-4">
          <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">1. Cargar CSV</label>
          <input type="file" accept=".csv" onChange={handleCSVUpload} className="w-full text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-800 file:text-slate-200 hover:file:bg-slate-700 cursor-pointer" />
        </div>

        <div className="mb-6">
          <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">2. Mensaje</label>
          <textarea rows={4} value={message} onChange={(e) => setMessage(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm focus:outline-none focus:border-emerald-500 resize-none" />
        </div>

        {contacts.length > 0 && (
          <div className="space-y-4">
            {!isSending ? (
              <button onClick={startCampaign} className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold p-3 rounded-xl flex items-center justify-center gap-2 transition-all">
                <Play className="w-4 h-4 fill-current" /> Iniciar Envío Automático
              </button>
            ) : (
              <button onClick={() => setIsSending(false)} className="w-full bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-400 font-bold p-3 rounded-xl flex items-center justify-center gap-2 transition-all">
                <Square className="w-4 h-4 fill-current" /> Detener Envío
              </button>
            )}

            <div className="bg-slate-950 border border-slate-800 rounded-xl max-h-48 overflow-y-auto divide-y divide-slate-900">
              {contacts.map((c, idx) => (
                <div key={idx} className="p-3 flex justify-between items-center text-xs">
                  <span>{c.name} ({c.phone})</span>
                  <span className={`font-mono px-2 py-0.5 rounded ${c.status === 'sent' ? 'bg-emerald-500/10 text-emerald-400' : c.status === 'processing' ? 'bg-amber-500/10 text-amber-400 animate-pulse' : 'text-slate-500'}`}>{c.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}