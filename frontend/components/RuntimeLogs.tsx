"use client";

import { Log } from "@/lib/types";
import { Terminal, Download } from "lucide-react";
import { format } from "date-fns";

export default function RuntimeLogs({ logs, sessionCost }: { logs: Log[], sessionCost: number }) {
  const exportCSV = () => {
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
    <div className="flex flex-col h-full bg-background text-textMain relative">
      {/* Action button absolutely positioned so it's always visible if drawer is open */}
      <div className="absolute top-3 right-4 z-20">
        <button onClick={exportCSV} className="text-textMuted hover:text-textMain bg-card border border-border hover:border-textMuted active:scale-95 active:bg-primary/20 active:border-primary/50 px-2 py-1 rounded transition-all active:transition-none flex items-center gap-1.5 shadow-sm" title="Export CSV">
          <Download className="h-3 w-3" />
          <span className="text-[10px] uppercase font-semibold">Export Logs</span>
        </button>
      </div>

      <div className="flex-1 overflow-auto custom-scrollbar p-1">
        <table className="w-full text-left text-[11px]">
          <thead className="sticky top-0 bg-background text-textMuted z-10 border-b border-border/50">
            <tr>
              <th className="font-semibold p-2.5 pl-4 uppercase tracking-wider">Time</th>
              <th className="font-semibold p-2.5 uppercase tracking-wider">Model</th>
              <th className="font-semibold p-2.5 uppercase tracking-wider">Type</th>
              <th className="font-semibold p-2.5 text-right uppercase tracking-wider">Tokens</th>
              <th className="font-semibold p-2.5 text-right uppercase tracking-wider">Latency</th>
              <th className="font-semibold p-2.5 pr-4 text-right uppercase tracking-wider">Cost</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/30">
            {logs.map(log => (
              <tr key={log.id} className="hover:bg-card transition-colors group">
                <td className="p-2.5 pl-4 text-textMuted font-mono group-hover:text-textMain transition-colors">
                  {format(new Date(log.created_at), "HH:mm:ss")}
                </td>
                <td className="p-2.5 font-mono text-textMain" title={log.model_used}>
                  {log.model_used.replace("-8192", "").replace("-32768", "").replace("-instant", "").replace("-versatile", "")}
                </td>
                <td className="p-2.5">
                  <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold tracking-widest border uppercase ${log.task_complexity === 'COMPLEX' ? 'bg-danger/10 text-danger border-danger/20' : log.task_complexity === 'MEDIUM' ? 'bg-warning/10 text-warning border-warning/20' : 'bg-success/10 text-success border-success/20'}`}>
                    {log.task_complexity}
                  </span>
                </td>
                <td className="p-2.5 text-right text-textMuted font-mono group-hover:text-textMain transition-colors">{log.tokens_input + log.tokens_output}</td>
                <td className="p-2.5 text-right font-mono text-warning">{log.latency_ms}ms</td>
                <td className="p-2.5 pr-4 text-right font-mono text-success">${log.cost_usd.toFixed(4)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {logs.length === 0 && (
          <div className="flex flex-col items-center justify-center py-8 text-textMuted opacity-60">
            <Terminal className="h-6 w-6 mb-2" />
            <span className="text-[10px] uppercase tracking-widest">Awaiting execution...</span>
          </div>
        )}
      </div>
      
      <div className="p-3 border-t border-border bg-card flex justify-between items-center text-[11px]">
        <span className="text-textMuted uppercase tracking-widest font-semibold">Session Total Cost</span>
        <span className="font-mono text-success font-bold text-[13px]">${sessionCost.toFixed(5)}</span>
      </div>
    </div>
  );
}
