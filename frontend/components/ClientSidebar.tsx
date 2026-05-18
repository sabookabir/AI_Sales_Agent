"use client";

import { useState } from "react";
import { Client } from "@/lib/types";
import { Search, Plus, User, Building, Bug, MessageSquare, Shield } from "lucide-react";
import NewClientModal from "./NewClientModal";

interface Props {
  clients: Client[];
  selectedClient: Client | null;
  onSelectClient: (client: Client) => void;
  onRefresh: () => void;
}

export default function ClientSidebar({ clients, selectedClient, onSelectClient, onRefresh }: Props) {
  const [search, setSearch] = useState("");
  const [showNewClient, setShowNewClient] = useState(false);

  const filtered = clients.filter(c => c.name.toLowerCase().includes(search.toLowerCase()) || c.company?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="flex flex-col h-full bg-[#1A1D27] text-white">
      {/* Logo */}
      <div className="p-6 border-b border-[#2A2D3E] flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-[#6C63FF] flex items-center justify-center font-bold text-white shadow-lg">
          R
        </div>
        <span className="font-bold text-xl tracking-tight">RecallOS</span>
      </div>

      {/* Search & Actions */}
      <div className="p-4 space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#8B8FA8]" />
          <input
            type="text"
            placeholder="Search clients..."
            className="w-full bg-[#0D0F14] border border-[#2A2D3E] rounded-md pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#6C63FF] text-[#E8E9F0]"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
        <button 
          onClick={() => setShowNewClient(true)}
          className="w-full flex items-center justify-center gap-2 bg-[#6C63FF] hover:bg-[#5a52d5] transition-colors text-white py-2 rounded-md font-medium text-sm shadow-sm"
        >
          <Plus className="h-4 w-4" /> New Client
        </button>
      </div>

      {/* Client List */}
      <div className="flex-1 overflow-y-auto px-2 pb-4 space-y-1">
        {filtered.map(client => (
          <button
            key={client.id}
            onClick={() => onSelectClient(client)}
            className={`w-full text-left px-4 py-3 rounded-md flex flex-col transition-all ${selectedClient?.id === client.id ? "bg-[#2A2D3E] border-l-2 border-[#6C63FF]" : "hover:bg-[#0D0F14] text-[#8B8FA8]"}`}
          >
            <div className="font-semibold text-sm flex items-center gap-2 text-[#E8E9F0]">
              <User className="h-3 w-3" /> {client.name}
            </div>
            {client.company && (
              <div className="text-xs mt-1 flex items-center gap-1 opacity-80">
                <Building className="h-3 w-3" /> {client.company} {client.role ? `• ${client.role}` : ''}
              </div>
            )}
          </button>
        ))}
        {filtered.length === 0 && (
          <div className="text-center text-sm text-[#8B8FA8] py-8">
            No clients found.
          </div>
        )}
      </div>

      {/* Footer Links */}
      <div className="p-4 border-t border-[#2A2D3E] text-xs text-[#8B8FA8] space-y-3 bg-[#1A1D27]">
        <button className="flex items-center gap-2 hover:text-white transition-colors w-full text-left" onClick={() => alert("Bug report feature coming soon.")}>
          <Bug className="h-3.5 w-3.5" /> Report a Bug
        </button>
        <button className="flex items-center gap-2 hover:text-white transition-colors w-full text-left" onClick={() => alert("Feedback feature coming soon.")}>
          <MessageSquare className="h-3.5 w-3.5" /> Send Feedback
        </button>
        <button className="flex items-center gap-2 hover:text-white transition-colors w-full text-left" onClick={() => alert("Privacy Policy coming soon.")}>
          <Shield className="h-3.5 w-3.5" /> Privacy Policy
        </button>
      </div>

      {showNewClient && (
        <NewClientModal onClose={() => setShowNewClient(false)} onCreated={onRefresh} />
      )}
    </div>
  );
}
