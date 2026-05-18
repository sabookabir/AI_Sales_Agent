"use client";

import { useState, useEffect } from "react";
import ClientSidebar from "@/components/ClientSidebar";
import ChatPanel from "@/components/ChatPanel";
import MemoryPanel from "@/components/MemoryPanel";
import RuntimeLogs from "@/components/RuntimeLogs";
import StatBar from "@/components/StatBar";
import { getClients, getClientMemory, getStats, getLogs, getClientSessions } from "@/lib/api";
import { Client, Memory, Session, Log, Stats } from "@/lib/types";

export default function Dashboard() {
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  
  const [memories, setMemories] = useState<Memory[]>([]);
  const [currentSession, setCurrentSession] = useState<Session | null>(null);
  
  const [logs, setLogs] = useState<Log[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);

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
    try {
      const mems = await getClientMemory(client.id);
      setMemories(mems);
      
      // we just get the latest session or leave it null for a new one
      const sessions = await getClientSessions(client.id);
      if (sessions && sessions.length > 0) {
        setCurrentSession(sessions[0]);
      } else {
        setCurrentSession(null);
      }
      
      fetchStatsAndLogs();
    } catch (e) {
      console.error(e);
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
    <div className="flex h-screen w-full overflow-hidden bg-background">
      {/* Left Sidebar - 20% */}
      <div className="w-1/5 h-full border-r border-border bg-card">
        <ClientSidebar 
          clients={clients} 
          selectedClient={selectedClient} 
          onSelectClient={setSelectedClient} 
          onRefresh={fetchClients}
        />
      </div>

      {/* Center Panel - 60% */}
      <div className="w-3/5 h-full flex flex-col relative bg-background">
        <StatBar stats={stats} />
        <ChatPanel 
          client={selectedClient} 
          session={currentSession} 
          onSessionUpdate={setCurrentSession}
          onActivity={fetchStatsAndLogs}
          onMemoryRefresh={() => { if(selectedClient) fetchClientData(selectedClient) }}
        />
      </div>

      {/* Right Sidebar - 20% */}
      <div className="w-1/5 h-full flex flex-col border-l border-border bg-card">
        <div className="flex-1 overflow-y-auto">
          <MemoryPanel memories={memories} />
        </div>
        <div className="h-[40%] border-t border-border bg-background">
          <RuntimeLogs logs={logs} sessionCost={stats?.total_cost_usd || 0} />
        </div>
      </div>
    </div>
  );
}
