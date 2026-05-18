"use client";

import { Log } from "@/lib/types";
import { Terminal, Download } from "lucide-react";
import { format } from "date-fns";

export default function RuntimeLogs({ logs, sessionCost }: { logs: Log[], sessionCost: number }) {
  const exportCSV = () => {
    // Basic CSV export
    const headers = "timestamp,model,complexity,tokens_in,tokens_out,cost,latency_ms\n";
    const rows = logs.map(l => 
      `${l.created_at},${l.model_used},${l.task_complexity},${l.tokens_input},${l.tokens_output},${l.cost_usd},${l.latency_ms}`
    ).join("\n");
    
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'runtime_logs.csv';
    a.click();
  };

  return (
    <div className="flex flex-col h-full bg-[#0D0F14] text-[#E8E9F0]">
      <div className="p-3 border-b border-[#2A2D3E] flex items-center justify-between sticky top-0 bg-[#0D0F14] z-10">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-[#8B8FA8]" />
          <span className="font-semibold text-xs text-[#8B8FA8] uppercase tracking-wider">Cascadeflow Logs</span>
        </div>
        <button onClick={exportCSV} className="text-[#8B8FA8] hover:text-white transition-colors" title="Export CSV">
          <Download className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full text-left text-xs">
          <thead className="sticky top-0 bg-[#1A1D27] text-[#8B8FA8]">
            <tr>
              <th className="font-medium p-2 pl-4">Time</th>
              <th className="font-medium p-2">Model</th>
              <th className="font-medium p-2">Type</th>
              <th className="font-medium p-2 text-right">Tokens</th>
              <th className="font-medium p-2 text-right">Latency</th>
              <th className="font-medium p-2 pr-4 text-right">Cost</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2A2D3E]">
            {logs.map(log => (
              <tr key={log.id} className="hover:bg-[#1A1D27] transition-colors">
                <td className="p-2 pl-4 text-[#8B8FA8] whitespace-nowrap">
                  {format(new Date(log.created_at), "HH:mm:ss")}
                </td>
                <td className="p-2 truncate max-w-[80px]" title={log.model_used}>
                  {log.model_used.replace("-8192", "").replace("-32768", "")}
                </td>
                <td className="p-2">
                  <span className={`px-1.5 py-0.5 rounded text-[10px] ${log.task_complexity === 'COMPLEX' ? 'bg-red-500/20 text-red-400' : log.task_complexity === 'MEDIUM' ? 'bg-amber-500/20 text-amber-400' : 'bg-green-500/20 text-green-400'}`}>
                    {log.task_complexity.substring(0, 3)}
                  </span>
                </td>
                <td className="p-2 text-right text-[#8B8FA8]">{log.tokens_input + log.tokens_output}</td>
                <td className="p-2 text-right">{log.latency_ms}ms</td>
                <td className="p-2 pr-4 text-right font-mono">${log.cost_usd.toFixed(4)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {logs.length === 0 && (
          <div className="text-xs text-[#8B8FA8] text-center mt-6">
            No runtime logs available.
          </div>
        )}
      </div>
      
      <div className="p-3 border-t border-[#2A2D3E] bg-[#1A1D27] flex justify-between items-center text-xs">
        <span className="text-[#8B8FA8]">Session Cost Total:</span>
        <span className="font-mono text-[#00D4AA] font-semibold">${sessionCost.toFixed(5)}</span>
      </div>
    </div>
  );
}
