"use client";

import { useState, useRef, useEffect } from "react";
import { Client, Session, Message } from "@/lib/types";
import { sendChatMessage } from "@/lib/api";
import { FileText, CornerDownLeft, Loader2, User } from "lucide-react";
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
  
  // Streaming state
  const [streamingMessage, setStreamingMessage] = useState<string>("");
  const [isStreaming, setIsStreaming] = useState(false);

  useEffect(() => {
    setMessages([]);
  }, [client]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading, streamingMessage]);

  const simulateStreaming = async (fullText: string) => {
    setIsStreaming(true);
    let currentText = "";
    
    // Simulate high-speed Groq streaming (chunk sizes and small delays)
    for (let i = 0; i < fullText.length; i += 3) {
      currentText += fullText.substring(i, i + 3);
      setStreamingMessage(currentText);
      await new Promise(r => setTimeout(r, 10)); // very fast stream
    }
    
    setStreamingMessage("");
    setIsStreaming(false);
  };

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
      
      setIsLoading(false);
      
      // Simulate streaming the response before adding to messages array
      await simulateStreaming(data.response);
      
      const asstMsg: Message = {
        role: "assistant",
        content: data.response,
        model_used: data.model_used,
        latency_ms: data.latency_ms,
        cost_usd: data.cost_usd
      };
      
      setMessages(prev => [...prev, asstMsg]);
      
      if (!session) {
        onSessionUpdate({ id: data.session_id, client_id: client.id, started_at: new Date().toISOString() });
      }
      
      onActivity();
      onMemoryRefresh();
      
    } catch (e) {
      console.error(e);
      setIsLoading(false);
    }
  };

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 128)}px`;
    }
  }, [input]);

  if (!client) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-textMuted bg-background relative">
        <div className="w-16 h-16 mb-4 rounded bg-card border border-border flex items-center justify-center">
          <span className="text-xl opacity-50">✦</span>
        </div>
        <h2 className="text-sm font-semibold text-textMain tracking-tight">RecallOS Canvas</h2>
        <p className="mt-2 text-xs max-w-sm text-center leading-relaxed text-textMuted/80">
          Select a client from the sidebar or start a <strong className="text-primary font-medium">New Session</strong> to begin processing context and initiating interaction.
        </p>
      </div>
    );
  }

  const getModelBadgeColor = (model?: string) => {
    if (!model) return "";
    if (model.includes("70b")) return "text-danger bg-danger/10 border-danger/20 shadow-[0_0_6px_rgba(244,63,94,0.15)]";
    if (model.includes("mixtral")) return "text-warning bg-warning/10 border-warning/20 shadow-[0_0_6px_rgba(234,179,8,0.15)]";
    return "text-success bg-success/10 border-success/20 shadow-[0_0_6px_rgba(16,185,129,0.15)]"; // 8b
  };

  return (
    <div className="flex-1 flex flex-col relative bg-background min-h-0">

      {messages.length > 0 && session && (
        <div className="absolute top-4 right-4 z-30 hidden sm:block">
          <button 
            onClick={() => setShowFollowUp(true)}
            className="group flex items-center gap-2 bg-[#12141A]/80 hover:bg-[#161922] border border-primary/30 hover:border-primary/60 text-textMain px-3.5 py-1.5 rounded-lg shadow-[0_4px_12px_rgba(0,0,0,0.5),0_0_10px_rgba(108,99,255,0.15)] transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] text-xs font-semibold backdrop-blur"
          >
            <FileText className="h-3.5 w-3.5 text-primary group-hover:animate-pulse" />
            <span>Generate Follow-up</span>
          </button>
        </div>
      )}

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 md:px-12 py-5 space-y-6 z-10 custom-scrollbar">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-textMuted mt-16 space-y-4 animate-fade-in">
            <div className="w-10 h-10 rounded-full border border-border bg-card flex items-center justify-center shadow-sm">
              <User className="h-4 w-4 text-primary" />
            </div>
            <div className="text-center">
              <h3 className="text-sm font-semibold text-textMain tracking-tight">Active Context: {client.name}</h3>
              <p className="text-[11px] text-textMuted mt-1 font-medium">Memory router initialized.</p>
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <div 
            key={i} 
            className={`flex gap-4 max-w-4xl mx-auto p-4 rounded-xl border transition-all duration-300 hover:-translate-y-0.5 animate-slide-up ${
              m.role === 'user' 
                ? 'border-border/40 bg-[#12141A]/35 hover:bg-[#12141A]/55 hover:border-border/70 shadow-sm' 
                : 'border-primary/10 bg-primary/[0.015] hover:bg-primary/[0.03] hover:border-primary/20 shadow-sm'
            }`} 
            style={{ animationDelay: `${i * 0.05}s` }}
          >
            {/* Avatar */}
            <div className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center text-xs font-bold ${
              m.role === 'user' 
                ? 'bg-gradient-to-br from-primary to-blue-500 text-white shadow-[0_2px_8px_rgba(108,99,255,0.3)]' 
                : 'bg-card border border-border text-textMain shadow-sm'
            }`}>
              {m.role === 'user' ? 'U' : 'AI'}
            </div>
            
            <div className="flex-1 min-w-0 pt-0.5">
               <div className={`font-semibold text-xs mb-1 ${m.role === 'user' ? 'text-primary' : 'text-textMain'}`}>
                 {m.role === 'user' ? 'You' : 'RecallOS'}
               </div>
               <div className={`text-[14px] leading-relaxed whitespace-pre-wrap ${m.role === 'user' ? 'text-textMain' : 'text-textMain/90'}`}>
                 {m.content}
               </div>
               
               {m.role === 'assistant' && m.model_used && (
                 <div className="flex items-center gap-2 mt-3">
                   <span className={`text-[9px] px-1.5 py-0.5 rounded border font-mono font-bold uppercase tracking-wider ${getModelBadgeColor(m.model_used)}`}>
                     {m.model_used.replace("-8192", "").replace("-32768", "")}
                   </span>
                   <span className="text-[10px] text-textMuted font-mono">{m.latency_ms}ms</span>
                 </div>
               )}
            </div>
          </div>
        ))}
        
        {/* Loading / Thinking State */}
        {isLoading && (
          <div className="flex gap-4 max-w-4xl mx-auto p-4 rounded-xl border border-primary/10 bg-primary/[0.01] animate-pulse">
            <div className="w-8 h-8 rounded-lg shrink-0 flex items-center justify-center text-xs font-bold bg-card border border-border text-textMain animate-color-cycle shadow-[0_0_10px_rgba(108,99,255,0.2)]">
              AI
            </div>
            <div className="flex-1 min-w-0 pt-1.5 flex items-center gap-2 text-primary text-xs font-semibold animate-color-cycle">
               <Loader2 className="h-3.5 w-3.5 animate-spin" /> Thinking...
            </div>
          </div>
        )}
        
        {/* Streaming State */}
        {isStreaming && (
          <div className="flex gap-4 max-w-4xl mx-auto p-4 rounded-xl border border-primary/10 bg-primary/[0.02]">
            <div className="w-8 h-8 rounded-lg shrink-0 flex items-center justify-center text-xs font-bold bg-card border border-border text-textMain">
              AI
            </div>
            <div className="flex-1 min-w-0 pt-1">
               <div className="font-semibold text-xs text-textMain mb-1">RecallOS</div>
               <div className="text-[14px] leading-relaxed text-textMain/90 whitespace-pre-wrap">
                 {streamingMessage}<span className="inline-block w-1.5 h-3.5 ml-0.5 bg-primary animate-color-cycle shadow-[0_0_8px_rgba(108,99,255,0.8)]" />
               </div>
            </div>
          </div>
        )}
        <div className="h-10" /> {/* Bottom padding */}
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-border/50 bg-background/80 backdrop-blur z-20 shrink-0">
        <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="max-w-4xl mx-auto relative group">
          {/* Subtle gradient glow effect behind input */}
          <div className="absolute -inset-0.5 bg-gradient-to-r from-primary via-blue-500 to-purple-500 rounded-xl opacity-20 group-focus-within:opacity-100 blur-sm transition-all duration-500 pointer-events-none"></div>
          
          <div className="relative bg-card border border-border rounded-xl flex flex-col overflow-hidden focus-within:border-primary/50 transition-colors shadow-inner">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder={`Message ${client.name}...`}
              className="w-full bg-transparent text-textMain placeholder-textMuted/50 px-4 py-3 focus:outline-none resize-none text-[14px] leading-relaxed rounded-t-xl custom-scrollbar"
              rows={1}
              style={{ minHeight: "44px", height: "auto" }}
            />
            <div className="flex justify-between items-center p-2 bg-card/50 rounded-b-xl border-t border-border/30">
              <div className="text-[10px] text-textMuted flex items-center gap-1.5 ml-1">
                <span className="font-mono bg-cardHover px-1 rounded border border-border">Enter</span> to send
              </div>
              <button 
                type="submit"
                title="Send Message (Enter)"
                disabled={!input.trim() || isLoading || isStreaming}
                className="p-1.5 rounded bg-primary text-white hover:bg-primaryHover active:scale-95 disabled:active:scale-100 disabled:opacity-50 disabled:hover:bg-primary transition-all active:transition-none flex items-center justify-center"
              >
                <CornerDownLeft className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </form>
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
