"use client";

import { Stats } from "@/lib/types";
import { DollarSign, Activity, Zap, TrendingUp } from "lucide-react";

export default function StatBar({ stats }: { stats: Stats | null }) {
  if (!stats) {
    return (
      <div className="h-12 border-b border-border bg-background flex items-center px-6 gap-6">
        <div className="h-3 w-24 bg-card rounded animate-shimmer"></div>
        <div className="h-3 w-24 bg-card rounded animate-shimmer"></div>
      </div>
    );
  }

  return (
    <div className="h-11 min-h-[44px] border-b border-border/50 bg-[#12141A]/60 backdrop-blur-md flex items-center px-6 gap-6 text-[11px] text-textMain z-10 shadow-[0_1px_8px_rgba(0,0,0,0.25)]">
      <div className="flex items-center gap-1.5 group cursor-default px-2.5 py-1 rounded-md bg-background/40 border border-border/30 hover:border-blue-500/20 hover:bg-background/60 transition-all duration-300" title="Total accumulated cost of API inference">
        <DollarSign className="h-3.5 w-3.5 text-blue-400 group-hover:scale-110 group-hover:text-blue-300 transition-all duration-300" />
        <span className="text-textMuted font-medium">Total Cost:</span>
        <span className="font-mono text-textMain font-semibold">${stats.total_cost_usd.toFixed(4)}</span>
      </div>
      
      <div className="flex items-center gap-1.5 group cursor-default px-2.5 py-1 rounded-md bg-background/40 border border-border/30 hover:border-purple-500/20 hover:bg-background/60 transition-all duration-300" title="Total number of LLM invocations">
        <Activity className="h-3.5 w-3.5 text-purple-400 group-hover:scale-110 group-hover:text-purple-300 transition-all duration-300" />
        <span className="text-textMuted font-medium">Calls Made:</span>
        <span className="font-mono text-textMain font-semibold">{stats.total_calls}</span>
      </div>

      <div className="flex items-center gap-1.5 group cursor-default px-2.5 py-1 rounded-md bg-background/40 border border-border/30 hover:border-yellow-500/20 hover:bg-background/60 transition-all duration-300" title="Average response latency across all models">
        <Zap className="h-3.5 w-3.5 text-yellow-400 group-hover:scale-110 group-hover:text-yellow-300 transition-all duration-300" />
        <span className="text-textMuted font-medium">Avg Latency:</span>
        <span className="font-mono text-textMain font-semibold">{stats.avg_latency_ms.toFixed(0)}ms</span>
      </div>

      <div className="flex items-center gap-2 ml-auto group cursor-default px-3 py-1 rounded-full bg-success/5 border border-success/15 hover:border-success/30 transition-all duration-300" title="Estimated cost savings compared to using GPT-4">
        <TrendingUp className="h-3.5 w-3.5 text-success group-hover:-translate-y-0.5 transition-transform" />
        <span className="text-success/90 font-medium">Savings vs GPT-4:</span>
        <span className="font-mono text-success font-bold">${stats.estimated_savings_vs_gpt4.toFixed(4)}</span>
      </div>
    </div>
  );
}
