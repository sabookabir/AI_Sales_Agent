"use client";

import { useState, useEffect } from "react";
import { Client, Session, FollowUpResponse } from "@/lib/types";
import { generateFollowUp } from "@/lib/api";
import { X, Copy, Check, Sparkles } from "lucide-react";

export default function FollowUpModal({ client, session, onClose }: { client: Client, session: Session, onClose: () => void }) {
  const [data, setData] = useState<FollowUpResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchDraft = async () => {
      try {
        const res = await generateFollowUp({ client_id: client.id, session_id: session.id });
        setData(res);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchDraft();
  }, [client, session]);

  const copyToClipboard = () => {
    if (data) {
      navigator.clipboard.writeText(`Subject: ${data.subject}\n\n${data.body}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#1A1D27] border border-[#2A2D3E] rounded-xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        <div className="p-4 border-b border-[#2A2D3E] flex items-center justify-between bg-[#0D0F14]">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#00D4AA]" />
            <h2 className="font-semibold text-[#E8E9F0]">Draft Follow-up</h2>
          </div>
          <button onClick={onClose} className="text-[#8B8FA8] hover:text-white transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <div className="w-8 h-8 rounded-full border-2 border-[#6C63FF] border-t-transparent animate-spin"></div>
              <p className="text-[#8B8FA8] text-sm animate-pulse">Generating personalized follow-up with Hindsight memory...</p>
            </div>
          ) : data ? (
            <>
              <div className="space-y-2">
                <label className="text-xs text-[#8B8FA8] uppercase tracking-wider font-semibold">Subject</label>
                <div className="w-full bg-[#0D0F14] border border-[#2A2D3E] rounded-md p-3 text-sm text-[#E8E9F0] font-medium">
                  {data.subject}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs text-[#8B8FA8] uppercase tracking-wider font-semibold">Body</label>
                <div className="w-full bg-[#0D0F14] border border-[#2A2D3E] rounded-md p-4 text-sm text-[#E8E9F0] whitespace-pre-wrap leading-relaxed min-h-[200px]">
                  {data.body}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs text-[#8B8FA8] uppercase tracking-wider font-semibold">Memory Context Used</label>
                <div className="flex flex-wrap gap-2">
                  {data.memory_sources_used.length > 0 ? data.memory_sources_used.map((src, i) => (
                    <span key={i} className="text-xs bg-[#2A2D3E] text-[#E8E9F0] px-2 py-1 rounded">
                      {src}
                    </span>
                  )) : (
                    <span className="text-xs text-[#8B8FA8]">No past memories were injected into this draft.</span>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="text-red-400 text-center py-8">Failed to generate follow-up.</div>
          )}
        </div>

        <div className="p-4 border-t border-[#2A2D3E] flex items-center justify-end gap-3 bg-[#0D0F14]">
          <button onClick={onClose} className="px-4 py-2 text-sm text-[#8B8FA8] hover:text-white transition-colors">
            Cancel
          </button>
          <button 
            onClick={copyToClipboard}
            disabled={loading || !data}
            className="flex items-center gap-2 bg-[#6C63FF] hover:bg-[#5a52d5] text-white px-4 py-2 rounded-md text-sm font-medium transition-colors disabled:opacity-50"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copied!" : "Copy to Clipboard"}
          </button>
        </div>

      </div>
    </div>
  );
}
