"use client";

import { useState, useRef, useEffect } from "react";
import { Client } from "@/lib/types";
import { Search, Plus, User, Building, Settings, LayoutDashboard, History, Bug, MessageSquare, Shield } from "lucide-react";
import NewClientModal from "./NewClientModal";
import InfoModal from "./InfoModal";
import Image from "next/image";

interface Props {
  clients: Client[];
  selectedClient: Client | null;
  onSelectClient: (client: Client) => void;
  onRefresh: () => void;
  onSettingsClick: () => void;
}

export default function ClientSidebar({ clients, selectedClient, onSelectClient, onRefresh, onSettingsClick }: Props) {
  const [search, setSearch] = useState("");
  const [showNewClient, setShowNewClient] = useState(false);
  const [infoModalType, setInfoModalType] = useState<'bug' | 'feedback' | 'privacy' | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const filtered = clients.filter(c => c.name.toLowerCase().includes(search.toLowerCase()) || c.company?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="flex flex-col h-full bg-background text-textMain">
      {/* Brand Header */}
      <div className="p-3 flex items-center gap-2 border-b border-border">
        <div className="w-6 h-6 rounded flex items-center justify-center">
          <Image src="/logo.png" alt="RecallOS Logo" width={24} height={24} className="rounded" />
        </div>
        <span className="font-semibold text-[13px] tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-textMain to-textMuted animate-gradient-x">RecallOS</span>
      </div>

      <div className="p-3 space-y-3">
        <button
          onClick={() => setShowNewClient(true)}
          title="Create a new client session"
          className="w-full flex items-center justify-center gap-2 bg-textMain text-background hover:bg-white active:scale-[0.98] active:bg-primary/30 active:text-primary transition-all active:transition-none py-1.5 rounded font-medium text-xs shadow-sm"
        >
          <Plus className="h-3 w-3" /> New Session
        </button>

        <div className="relative group">
          <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-textMuted group-focus-within:text-primary transition-colors" />
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Search clients..."
            className="w-full bg-card border border-border rounded pl-8 pr-10 py-1.5 text-xs focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 text-textMain transition-all shadow-inner"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="absolute right-2 top-1.5 pointer-events-none hidden sm:flex items-center gap-0.5">
            <kbd className="bg-background border border-border rounded text-[9px] px-1 text-textMuted font-sans shadow-sm">⌘</kbd>
            <kbd className="bg-background border border-border rounded text-[9px] px-1 text-textMuted font-sans shadow-sm">K</kbd>
          </div>
        </div>
      </div>

      {/* Nav Links */}
      <div className="px-3 pb-2 space-y-0.5 border-b border-border mb-2">
        <button className="w-full text-left px-2 py-1.5 rounded text-xs flex items-center gap-2 text-textMuted hover:text-textMain hover:bg-card active:scale-[0.98] active:bg-primary/30 active:text-primary transition-all active:transition-none">
          <LayoutDashboard className="h-3.5 w-3.5" /> Dashboard
        </button>
        <button className="w-full text-left px-2 py-1.5 rounded text-xs flex items-center gap-2 text-textMuted hover:text-textMain hover:bg-card active:scale-[0.98] active:bg-primary/30 active:text-primary transition-all active:transition-none">
          <History className="h-3.5 w-3.5" /> Session History
        </button>
      </div>

      <div className="px-3 py-1.5 text-[10px] font-semibold text-textMuted uppercase tracking-wider">
        Clients
      </div>

      {/* Client List */}
      <div className="flex-1 overflow-y-auto px-2 pb-3 space-y-0.5 custom-scrollbar">
        {filtered.map((client, i) => (
          <button
            key={client.id}
            onClick={() => onSelectClient(client)}
            className={`w-full text-left px-2 py-1.5 rounded flex flex-col transition-all duration-300 ease-out active:transition-none border animate-slide-up hover:translate-x-1 active:scale-[0.98] relative overflow-hidden ${selectedClient?.id === client.id ? "bg-gradient-to-r from-primary/10 to-transparent border-transparent text-textMain" : "border-transparent hover:bg-cardHover text-textMuted hover:text-textMain"}`}
            style={{ animationDelay: `${i * 0.05}s` }}
          >
            {selectedClient?.id === client.id && (
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-primary via-blue-400 to-purple-500 rounded-l shadow-[0_0_10px_rgba(108,99,255,0.5)]"></div>
            )}
            <div className={`font-medium text-[13px] flex items-center gap-2 ${selectedClient?.id === client.id ? "pl-2" : "pl-1 transition-all duration-300 group-hover:pl-2"}`}>
              <User className={`h-3.5 w-3.5 ${selectedClient?.id === client.id ? 'text-primary drop-shadow-[0_0_8px_rgba(108,99,255,0.8)]' : 'text-textMuted'}`} /> {client.name}
            </div>
            {client.company && (
              <div className="text-[11px] mt-1 flex items-center gap-1.5 opacity-80 pl-5">
                <Building className="h-3 w-3" /> {client.company}
              </div>
            )}
          </button>
        ))}
        {filtered.length === 0 && (
          <div className="text-center text-xs text-textMuted py-8">
            No clients found.
          </div>
        )}
      </div>

      {/* Settings & Footer Links */}
      <div className="p-4 border-t border-border text-xs text-textMuted space-y-3 bg-card">
        <button 
          onClick={onSettingsClick}
          className="flex items-center gap-2 hover:text-textMain transition-colors w-full text-left font-medium"
        >
          <Settings className="h-3.5 w-3.5 text-primary" /> Settings
        </button>
        <button className="flex items-center gap-2 hover:text-textMain transition-colors w-full text-left" onClick={() => setInfoModalType('bug')}>
          <Bug className="h-3.5 w-3.5" /> Report a Bug
        </button>
        <button className="flex items-center gap-2 hover:text-textMain transition-colors w-full text-left" onClick={() => setInfoModalType('feedback')}>
          <MessageSquare className="h-3.5 w-3.5" /> Send Feedback
        </button>
        <button className="flex items-center gap-2 hover:text-textMain transition-colors w-full text-left" onClick={() => setInfoModalType('privacy')}>
          <Shield className="h-3.5 w-3.5" /> Privacy Policy
        </button>
      </div>

      {showNewClient && (
        <NewClientModal onClose={() => setShowNewClient(false)} onCreated={onRefresh} />
      )}
      {infoModalType && (
        <InfoModal type={infoModalType} onClose={() => setInfoModalType(null)} />
      )}
    </div>
  );
}
