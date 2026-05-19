"use client";

import { Memory } from "@/lib/types";
import { Brain, Trash2, Tag, Activity } from "lucide-react";

interface Props {
  memories: Memory[];
  isLoading?: boolean;
}

export default function MemoryPanel({ memories, isLoading }: Props) {
  const getBadgeColor = (category: string) => {
    switch(category) {
      case "preference": return "text-primary bg-primary/10 border-primary/20";
      case "event": return "text-blue-400 bg-blue-500/10 border-blue-500/20";
      case "objection": return "text-danger bg-danger/10 border-danger/20";
      case "action_item": return "text-warning bg-warning/10 border-warning/20";
      default: return "text-textMuted bg-cardHover border-border";
    }
  };

  return (
    <div className="flex flex-col h-full bg-background text-textMain border-l border-border text-[13px]">
      <div className="p-3 border-b border-border flex items-center justify-between bg-background sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <Brain className="h-4 w-4 text-pink-500 drop-shadow-[0_0_8px_rgba(236,72,153,0.8)] animate-pulse" />
          <span className="font-semibold text-sm tracking-tight">Client Context</span>
        </div>
        <button className="text-textMuted hover:text-danger hover:bg-danger/10 active:scale-95 active:bg-danger/20 p-1.5 rounded transition-all active:transition-none flex items-center gap-1.5" title="Clear Memory">
          <Trash2 className="h-3.5 w-3.5" />
          <span className="text-[10px] uppercase font-semibold hidden xl:inline-block">Clear</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-6 custom-scrollbar">
        {/* Stage */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-textMuted uppercase tracking-wider">
            <Activity className="h-3 w-3" /> Relationship Stage
          </div>
          {isLoading ? (
            <div className="h-10 w-full bg-card rounded animate-shimmer"></div>
          ) : (
             <div className="bg-card border border-border rounded p-2 text-xs flex items-center justify-between">
                <span className="font-medium">Active Evaluation</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-success/10 text-success border border-success/20 font-medium animate-color-cycle">Warm</span>
             </div>
          )}
        </div>

        {/* Memories */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-textMuted uppercase tracking-wider mb-3">
            <Tag className="h-3 w-3" /> Extracted Memories
          </div>
          
          {isLoading ? (
             <div className="space-y-2">
               <div className="h-20 w-full bg-card rounded-lg animate-shimmer" style={{animationDelay: "0ms"}}></div>
               <div className="h-16 w-full bg-card rounded-lg animate-shimmer" style={{animationDelay: "100ms"}}></div>
               <div className="h-24 w-full bg-card rounded-lg animate-shimmer" style={{animationDelay: "200ms"}}></div>
             </div>
          ) : memories.length === 0 ? (
            <div className="text-center py-6 text-textMuted">
              <p className="text-xs">No context available yet.</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {memories.map((mem, i) => (
                <div key={mem.id} className="bg-card border border-border rounded-lg p-2.5 shadow-sm hover:border-textMuted hover:-translate-y-0.5 hover:shadow-md transition-all duration-300 ease-out group animate-slide-up" style={{ animationDelay: `${i * 0.1}s` }}>
                  <p className="text-[12px] leading-relaxed text-textMain mb-2.5">{mem.fact}</p>
                  <div className="flex items-center justify-between">
                    <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded border uppercase tracking-wider ${getBadgeColor(mem.category)}`}>
                      {mem.category.replace("_", " ")}
                    </span>
                    <div className="flex items-center gap-1.5" title={`Confidence: ${mem.confidence * 100}%`}>
                      <span className="text-[9px] text-textMuted font-mono group-hover:text-textMain transition-colors">{Math.round(mem.confidence * 100)}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>);
}
