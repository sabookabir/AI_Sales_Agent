"use client";

import { Stats } from "@/lib/types";
import { DollarSign, Activity, Zap, TrendingUp } from "lucide-react";

export default function StatBar({ stats }: { stats: Stats | null }) {
  if (!stats) {
    return (
      <div className="h-16 border-b border-[#2A2D3E] bg-[#1A1D27] flex items-center px-6 gap-8 animate-pulse">
        <div className="h-4 w-32 bg-[#2A2D3E] rounded"></div>
        <div className="h-4 w-32 bg-[#2A2D3E] rounded"></div>
        <div className="h-4 w-32 bg-[#2A2D3E] rounded"></div>
      </div>
    );
  }

  return (
    <div className="h-16 min-h-[64px] border-b border-[#2A2D3E] bg-[#1A1D27] flex items-center px-6 gap-8 text-sm text-[#E8E9F0]">
      <div className="flex items-center gap-2">
        <DollarSign className="h-4 w-4 text-[#00D4AA]" />
        <span className="text-[#8B8FA8]">Total Cost:</span>
        <span className="font-mono font-medium">${stats.total_cost_usd.toFixed(4)}</span>
      </div>
      
      <div className="flex items-center gap-2">
        <Activity className="h-4 w-4 text-[#6C63FF]" />
        <span className="text-[#8B8FA8]">Calls Made:</span>
        <span className="font-medium">{stats.total_calls}</span>
      </div>

      <div className="flex items-center gap-2">
        <Zap className="h-4 w-4 text-amber-400" />
        <span className="text-[#8B8FA8]">Avg Latency:</span>
        <span className="font-medium">{stats.avg_latency_ms.toFixed(0)} ms</span>
      </div>

      <div className="flex items-center gap-2 ml-auto">
        <TrendingUp className="h-4 w-4 text-[#00D4AA]" />
        <span className="text-[#8B8FA8]">Est. Savings vs GPT-4:</span>
        <span className="font-mono font-medium text-[#00D4AA]">${stats.estimated_savings_vs_gpt4.toFixed(4)}</span>
      </div>
    </div>
  );
}
