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
    <div className="h-10 min-h-[40px] border-b border-border bg-background flex items-center px-4 gap-6 text-[11px] text-textMain z-10 shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
      <div className="flex items-center gap-1.5 group cursor-default" title="Total accumulated cost of API inference">
        <DollarSign className="h-3.5 w-3.5 text-blue-400 group-hover:scale-110 group-hover:text-blue-300 transition-all duration-300" />
        <span className="text-textMuted font-medium">Total Cost:</span>
        <span className="font-mono text-textMain">${stats.total_cost_usd.toFixed(4)}</span>
      </div>
      
      <div className="flex items-center gap-1.5 group cursor-default" title="Total number of LLM invocations">
        <Activity className="h-3.5 w-3.5 text-purple-400 group-hover:scale-110 group-hover:text-purple-300 transition-all duration-300" />
        <span className="text-textMuted font-medium">Calls Made:</span>
        <span className="font-mono text-textMain">{stats.total_calls}</span>
      </div>

      <div className="flex items-center gap-1.5 group cursor-default" title="Average response latency across all models">
        <Zap className="h-3.5 w-3.5 text-yellow-400 group-hover:scale-110 group-hover:text-yellow-300 transition-all duration-300" />
        <span className="text-textMuted font-medium">Avg Latency:</span>
        <span className="font-mono text-textMain">{stats.avg_latency_ms.toFixed(0)}ms</span>
      </div>

      <div className="flex items-center gap-2 ml-auto group cursor-default" title="Estimated cost savings compared to using GPT-4">
        <TrendingUp className="h-3.5 w-3.5 text-success" />
        <span className="text-textMuted font-medium">Savings vs GPT-4:</span>
        <span className="font-mono text-success">${stats.estimated_savings_vs_gpt4.toFixed(4)}</span>
      </div>
    </div>
  );
}
