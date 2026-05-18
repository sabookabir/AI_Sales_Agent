"use client";

import { useState } from "react";
import { createClient } from "@/lib/api";
import { X, Save } from "lucide-react";

export default function NewClientModal({ onClose, onCreated }: { onClose: () => void, onCreated: () => void }) {
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    try {
      await createClient({ name, company, role, notes });
      onCreated();
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#1A1D27] border border-[#2A2D3E] rounded-xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col">
        
        <div className="p-4 border-b border-[#2A2D3E] flex items-center justify-between bg-[#0D0F14]">
          <h2 className="font-semibold text-[#E8E9F0]">New Client Profile</h2>
          <button onClick={onClose} className="text-[#8B8FA8] hover:text-white transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 p-6 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs text-[#8B8FA8] uppercase tracking-wider font-semibold">Name *</label>
            <input 
              required
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full bg-[#0D0F14] border border-[#2A2D3E] rounded-md px-3 py-2 text-sm text-[#E8E9F0] focus:outline-none focus:border-[#6C63FF]"
              placeholder="e.g. Sarah Chen"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-[#8B8FA8] uppercase tracking-wider font-semibold">Company</label>
            <input 
              value={company}
              onChange={e => setCompany(e.target.value)}
              className="w-full bg-[#0D0F14] border border-[#2A2D3E] rounded-md px-3 py-2 text-sm text-[#E8E9F0] focus:outline-none focus:border-[#6C63FF]"
              placeholder="e.g. Stripe"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-[#8B8FA8] uppercase tracking-wider font-semibold">Role</label>
            <input 
              value={role}
              onChange={e => setRole(e.target.value)}
              className="w-full bg-[#0D0F14] border border-[#2A2D3E] rounded-md px-3 py-2 text-sm text-[#E8E9F0] focus:outline-none focus:border-[#6C63FF]"
              placeholder="e.g. CTO"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-[#8B8FA8] uppercase tracking-wider font-semibold">Initial Notes</label>
            <textarea 
              value={notes}
              onChange={e => setNotes(e.target.value)}
              className="w-full bg-[#0D0F14] border border-[#2A2D3E] rounded-md px-3 py-2 text-sm text-[#E8E9F0] focus:outline-none focus:border-[#6C63FF] resize-none"
              placeholder="e.g. Met at SaaS conference."
              rows={3}
            />
          </div>
        </form>

        <div className="p-4 border-t border-[#2A2D3E] flex items-center justify-end gap-3 bg-[#0D0F14]">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-[#8B8FA8] hover:text-white transition-colors">
            Cancel
          </button>
          <button 
            onClick={handleSubmit}
            disabled={loading || !name.trim()}
            className="flex items-center gap-2 bg-[#6C63FF] hover:bg-[#5a52d5] text-white px-4 py-2 rounded-md text-sm font-medium transition-colors disabled:opacity-50"
          >
            <Save className="h-4 w-4" /> Save Profile
          </button>
        </div>

      </div>
    </div>
  );
}
