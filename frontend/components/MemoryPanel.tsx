"use client";

import { Memory } from "@/lib/types";
import { Brain, Trash2 } from "lucide-react";

export default function MemoryPanel({ memories }: { memories: Memory[] }) {
  const getBadgeColor = (category: string) => {
    switch(category) {
      case "preference": return "bg-purple-500/20 text-purple-400 border-purple-500/30";
      case "event": return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      case "objection": return "bg-red-500/20 text-red-400 border-red-500/30";
      case "action_item": return "bg-amber-500/20 text-amber-400 border-amber-500/30";
      default: return "bg-gray-500/20 text-gray-400 border-gray-500/30";
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#1A1D27] text-[#E8E9F0]">
      <div className="p-4 border-b border-[#2A2D3E] flex items-center justify-between sticky top-0 bg-[#1A1D27] z-10">
        <div className="flex items-center gap-2">
          <Brain className="h-4 w-4 text-[#6C63FF]" />
          <span className="font-semibold text-sm">Hindsight Memory</span>
        </div>
        <button className="text-[#8B8FA8] hover:text-red-400 transition-colors" title="Clear Memory">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {memories.length === 0 ? (
          <div className="text-sm text-[#8B8FA8] text-center mt-10">
            No memories extracted yet. Start a conversation to generate insights.
          </div>
        ) : (
          memories.map(mem => (
            <div key={mem.id} className="bg-[#0D0F14] border border-[#2A2D3E] rounded-md p-3 shadow-sm hover:border-[#6C63FF]/50 transition-colors">
              <div className="flex items-start justify-between gap-2 mb-2">
                <p className="text-sm leading-snug">{mem.fact}</p>
              </div>
              <div className="flex items-center justify-between mt-3">
                <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full border uppercase tracking-wider ${getBadgeColor(mem.category)}`}>
                  {mem.category.replace("_", " ")}
                </span>
                <div className="flex items-center gap-1.5" title={`Confidence: ${mem.confidence}%`}>
                  <div className="w-16 h-1.5 bg-[#2A2D3E] rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-[#6C63FF] to-[#00D4AA]" 
                      style={{ width: `${mem.confidence}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
