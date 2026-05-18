"use client";

import { useState, useRef, useEffect } from "react";
import { Client, Session, Message } from "@/lib/types";
import { sendChatMessage } from "@/lib/api";
import { Send, FileText } from "lucide-react";
import FollowUpModal from "./FollowUpModal";

interface Props {
  client: Client | null;
  session: Session | null;
  onSessionUpdate: (s: Session) => void;
  onActivity: () => void;
  onMemoryRefresh: () => void;
}

export default function ChatPanel({ client, session, onSessionUpdate, onActivity, onMemoryRefresh }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showFollowUp, setShowFollowUp] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Reset messages when client changes.
    // In a real app we'd fetch message history, but for demo we start fresh or from context
    setMessages([]);
  }, [client]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || !client) return;

    const userMsg: Message = { role: "user", content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const data = await sendChatMessage({
        client_id: client.id,
        message: userMsg.content,
        session_id: session?.id
      });
      
      const asstMsg: Message = {
        role: "assistant",
        content: data.response,
        model_used: data.model_used,
        latency_ms: data.latency_ms,
        cost_usd: data.cost_usd
      };
      
      setMessages(prev => [...prev, asstMsg]);
      
      if (!session) {
        // If we didn't have a session, we now have one
        onSessionUpdate({ id: data.session_id, client_id: client.id, started_at: new Date().toISOString() });
      }
      
      onActivity();
      // Wait a bit for background memory extraction to finish
      setTimeout(() => onMemoryRefresh(), 2000);
      
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  if (!client) {
    return <div className="flex-1 flex items-center justify-center text-[#8B8FA8]">Select a client to start</div>;
  }

  const getModelBadgeColor = (model?: string) => {
    if (!model) return "";
    if (model.includes("70b")) return "bg-red-500/20 text-red-400 border-red-500/30";
    if (model.includes("mixtral")) return "bg-amber-500/20 text-amber-400 border-amber-500/30";
    return "bg-green-500/20 text-green-400 border-green-500/30"; // 8b
  };

  return (
    <div className="flex-1 flex flex-col relative">
      {/* Follow up button positioned absolute top right of the chat area */}
      {messages.length > 0 && session && (
        <div className="absolute top-4 right-4 z-10">
          <button 
            onClick={() => setShowFollowUp(true)}
            className="flex items-center gap-2 bg-[#1A1D27] border border-[#2A2D3E] hover:border-[#6C63FF] text-[#E8E9F0] px-3 py-1.5 rounded-md text-sm shadow-md transition-colors"
          >
            <FileText className="h-4 w-4 text-[#6C63FF]" /> Generate Follow-up
          </button>
        </div>
      )}

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.length === 0 && (
          <div className="text-center text-[#8B8FA8] mt-20">
            <div className="w-16 h-16 bg-[#1A1D27] rounded-full flex items-center justify-center mx-auto mb-4 border border-[#2A2D3E]">
              <span className="text-2xl">👋</span>
            </div>
            <h3 className="text-lg font-medium text-[#E8E9F0] mb-2">Start conversation with {client.name}</h3>
            <p className="text-sm">Hindsight will automatically recall past memories to personalize the chat.</p>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
            <span className="text-xs text-[#8B8FA8] mb-1 px-1">
              {m.role === 'user' ? 'You' : 'MemoryAI Assistant'}
            </span>
            <div 
              className={`max-w-[80%] rounded-xl p-4 ${
                m.role === 'user' 
                  ? 'bg-[#6C63FF] text-white rounded-tr-none' 
                  : 'bg-[#1A1D27] border border-[#2A2D3E] text-[#E8E9F0] rounded-tl-none'
              }`}
            >
              <p className="whitespace-pre-wrap text-sm leading-relaxed">{m.content}</p>
            </div>
            {m.role === 'assistant' && m.model_used && (
              <div className="flex items-center gap-2 mt-2">
                <span className={`text-[10px] px-2 py-0.5 rounded-full border ${getModelBadgeColor(m.model_used)}`}>
                  {m.model_used.replace("-8192", "").replace("-32768", "")}
                </span>
                <span className="text-[10px] text-[#8B8FA8]">{m.latency_ms}ms</span>
              </div>
            )}
          </div>
        ))}
        
        {isLoading && (
          <div className="flex flex-col items-start">
            <span className="text-xs text-[#8B8FA8] mb-1 px-1">MemoryAI Assistant</span>
            <div className="bg-[#1A1D27] border border-[#2A2D3E] rounded-xl rounded-tl-none p-4 flex gap-1.5 items-center">
              <div className="w-2 h-2 rounded-full bg-[#6C63FF] animate-bounce" style={{ animationDelay: "0ms" }} />
              <div className="w-2 h-2 rounded-full bg-[#6C63FF] animate-bounce" style={{ animationDelay: "150ms" }} />
              <div className="w-2 h-2 rounded-full bg-[#6C63FF] animate-bounce" style={{ animationDelay: "300ms" }} />
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-4 bg-[#0D0F14] border-t border-[#2A2D3E]">
        <div className="relative flex items-end gap-2 bg-[#1A1D27] border border-[#2A2D3E] rounded-xl p-2 focus-within:border-[#6C63FF] transition-colors shadow-sm max-w-4xl mx-auto">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={`Message regarding ${client.name}...`}
            className="w-full max-h-32 bg-transparent text-[#E8E9F0] placeholder-[#8B8FA8] p-2 focus:outline-none resize-none text-sm leading-relaxed"
            rows={1}
            style={{ minHeight: "44px" }}
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="p-2.5 rounded-lg bg-[#6C63FF] text-white hover:bg-[#5a52d5] disabled:opacity-50 disabled:hover:bg-[#6C63FF] transition-colors mb-0.5"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
        <div className="text-center mt-2 text-[10px] text-[#8B8FA8]">
          Responses are powered by Groq and routed via Cascadeflow based on task complexity.
        </div>
      </div>

      {showFollowUp && session && (
        <FollowUpModal 
          client={client} 
          session={session} 
          onClose={() => setShowFollowUp(false)} 
        />
      )}
    </div>
  );
}
