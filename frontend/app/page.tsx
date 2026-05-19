"use client";

import { useState, useEffect } from "react";
import ClientSidebar from "@/components/ClientSidebar";
import ChatPanel from "@/components/ChatPanel";
import MemoryPanel from "@/components/MemoryPanel";
import RuntimeLogs from "@/components/RuntimeLogs";
import StatBar from "@/components/StatBar";
import SettingsModal from "@/components/SettingsModal";
import { getClients, getClientMemory, getStats, getLogs, getClientSessions, clearClientMemory } from "@/lib/api";
import { Client, Memory, Session, Log, Stats } from "@/lib/types";
import { ChevronUp, ChevronDown } from "lucide-react";

export default function Dashboard() {
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  
  const [memories, setMemories] = useState<Memory[]>([]);
  const [currentSession, setCurrentSession] = useState<Session | null>(null);
  const [isMemoryLoading, setIsMemoryLoading] = useState(false);
  
  const [logs, setLogs] = useState<Log[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const fetchClients = async () => {
    try {
      const data = await getClients();
      setClients(data);
      if (data.length > 0 && !selectedClient) {
        setSelectedClient(data[0]);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchStatsAndLogs = async () => {
    try {
      const s = await getStats();
      setStats(s);
      
      const l = await getLogs(selectedClient?.id);
      setLogs(l);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchClientData = async (client: Client) => {
    setIsMemoryLoading(true);
    try {
      const mems = await getClientMemory(client.id);
      setMemories(mems);
      
      const sessions = await getClientSessions(client.id);
      if (sessions && sessions.length > 0) {
        setCurrentSession(sessions[0]);
      } else {
        setCurrentSession(null);
      }
      
      fetchStatsAndLogs();
    } catch (e) {
      console.error(e);
    } finally {
      // Small simulated delay to show skeleton loaders
      setTimeout(() => setIsMemoryLoading(false), 800);
    }
  };

  useEffect(() => {
    fetchClients();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selectedClient) {
      fetchClientData(selectedClient);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedClient]);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background text-textMain">
      
      {/* Left Sidebar - 20% Desktop, hidden on mobile */}
      <div className="hidden md:flex flex-col w-1/4 lg:w-1/5 h-full border-r border-border bg-background z-10">
        <ClientSidebar 
          clients={clients} 
          selectedClient={selectedClient} 
          onSelectClient={setSelectedClient} 
          onRefresh={fetchClients}
          onSettingsClick={() => setShowSettings(true)}
        />
      </div>

      {showSettings && (
        <SettingsModal onClose={() => setShowSettings(false)} />
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col relative min-w-0">
        
        {/* Top Stat Bar */}
        <StatBar stats={stats} />
        
        <div className="flex-1 flex overflow-hidden">
          {/* Chat Panel - 60% Desktop, 100% Mobile/Tablet */}
          <div className="flex-1 flex flex-col relative h-full">
            <ChatPanel 
              client={selectedClient} 
              session={currentSession} 
              onSessionUpdate={setCurrentSession}
              onActivity={fetchStatsAndLogs}
              onMemoryRefresh={() => { if(selectedClient) fetchClientData(selectedClient) }}
            />
          </div>

          {/* Right Sidebar (Memory) - 20% Desktop, hidden on tablet/mobile */}
          <div className="hidden xl:flex flex-col w-[300px] 2xl:w-1/4 h-full border-l border-border bg-card">
             <MemoryPanel memories={memories} isLoading={isMemoryLoading} onClearMemory={async () => {
                if (selectedClient && confirm('Are you sure you want to clear all memory for this client?')) {
                  await clearClientMemory(selectedClient.id);
                  fetchClientData(selectedClient);
                }
             }} />
          </div>
        </div>

        {/* Collapsible Bottom Drawer for Logs */}
        <div 
          className={`bg-card border-t border-border transition-all duration-300 ease-in-out flex flex-col shadow-2xl z-20 shrink-0 ${
            isDrawerOpen ? 'h-1/2 md:h-2/5' : 'h-10'
          }`}
        >
          {/* Drawer Handle */}
          <button 
            onClick={() => setIsDrawerOpen(!isDrawerOpen)}
            className="h-10 w-full flex items-center justify-center hover:bg-cardHover active:bg-primary/10 active:text-primary transition-all active:transition-none border-b border-border/50 text-textMuted hover:text-textMain gap-2 text-xs font-medium uppercase tracking-wider"
          >
            {isDrawerOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
            Runtime Logs & Cost Metrics
          </button>
          
          <div className="flex-1 overflow-hidden opacity-100 transition-opacity duration-300">
             {isDrawerOpen && <RuntimeLogs logs={logs} sessionCost={stats?.total_cost_usd || 0} />}
          </div>
        </div>
      </div>
    </div>
  );
}
