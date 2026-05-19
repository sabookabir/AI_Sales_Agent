"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { X, Save, Settings, ShieldAlert, Cpu, Sparkles } from "lucide-react";

interface Props {
  onClose: () => void;
}

export default function SettingsModal({ onClose }: Props) {
  const [model, setModel] = useState("llama-3.1-8b-instant");
  const [temperature, setTemperature] = useState("0.7");
  const [apiKey, setApiKey] = useState("gsk_mock_key_5918738917293");
  const [systemPrompt, setSystemPrompt] = useState(
    "You are a consultative enterprise AI sales agent. Prioritize finding user pain points and recalling facts."
  );

  // Position state (Draggable)
  const [position, setPosition] = useState({ x: 300, y: 150 });
  const [size, setSize] = useState({ width: 440, height: 460 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  
  // Resizing state
  const [isResizing, setIsResizing] = useState(false);
  const [resizeStart, setResizeStart] = useState({ x: 0, y: 0 });
  const [startSize, setStartSize] = useState({ width: 0, height: 0 });

  const modalRef = useRef<HTMLDivElement>(null);

  // Dragging event handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest(".drag-handle")) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
      e.preventDefault();
    }
  };

  // Resizing event handlers
  const handleResizeMouseDown = (e: React.MouseEvent) => {
    setIsResizing(true);
    setResizeStart({ x: e.clientX, y: e.clientY });
    setStartSize({ width: size.width, height: size.height });
    e.preventDefault();
    e.stopPropagation();
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        setPosition({
          x: Math.max(10, Math.min(window.innerWidth - size.width - 10, e.clientX - dragStart.x)),
          y: Math.max(10, Math.min(window.innerHeight - size.height - 10, e.clientY - dragStart.y)),
        });
      } else if (isResizing) {
        const deltaX = e.clientX - resizeStart.x;
        const deltaY = e.clientY - resizeStart.y;
        setSize({
          width: Math.max(380, Math.min(700, startSize.width + deltaX)),
          height: Math.max(400, Math.min(650, startSize.height + deltaY)),
        });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
    };

    if (isDragging || isResizing) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    }

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, isResizing, dragStart, resizeStart, startSize, size]);

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return null;

  return createPortal(
    <div 
      ref={modalRef}
      style={{ 
        left: `${position.x}px`, 
        top: `${position.y}px`,
        width: `${size.width}px`,
        height: `${size.height}px`
      }}
      onMouseDown={handleMouseDown}
      className="fixed bg-card/95 border border-border rounded-xl shadow-2xl flex flex-col overflow-hidden z-50 select-none backdrop-blur-md animate-fade-in"
    >
      {/* Header */}
      <div className="drag-handle px-4 py-3 bg-background border-b border-border/50 flex items-center justify-between cursor-move shrink-0">
        <div className="flex items-center gap-2">
          <Settings className="h-4 w-4 text-primary animate-spin-slow" />
          <span className="font-semibold text-xs tracking-tight text-textMain">Agent Settings</span>
        </div>
        <button 
          onClick={onClose}
          className="p-1 rounded text-textMuted hover:bg-cardHover hover:text-textMain transition-colors"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 select-text custom-scrollbar">
        {/* Model config */}
        <div className="space-y-1.5">
          <label className="text-[10px] text-textMuted uppercase tracking-wider font-semibold flex items-center gap-1.5">
            <Cpu className="h-3 w-3 text-blue-400" /> Default LLM Model
          </label>
          <select 
            value={model} 
            onChange={(e) => setModel(e.target.value)}
            className="w-full bg-background border border-border rounded-md px-3 py-1.5 text-xs text-textMain focus:outline-none focus:border-primary/50 transition-all cursor-pointer"
          >
            <option value="llama-3.1-8b-instant">Llama 3.1 8B Instant (Low Latency)</option>
            <option value="llama-3.3-70b-versatile">Llama 3.3 70B Versatile (High Logic)</option>
          </select>
        </div>

        {/* Temperature */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-center">
            <label className="text-[10px] text-textMuted uppercase tracking-wider font-semibold">
              Temperature ({temperature})
            </label>
          </div>
          <input 
            type="range" 
            min="0.1" 
            max="1.2" 
            step="0.1"
            value={temperature}
            onChange={(e) => setTemperature(e.target.value)}
            className="w-full h-1 bg-background rounded-lg appearance-none cursor-pointer accent-primary"
          />
        </div>

        {/* System Prompt */}
        <div className="space-y-1.5 flex flex-col flex-1 min-h-[100px]">
          <label className="text-[10px] text-textMuted uppercase tracking-wider font-semibold flex items-center gap-1.5">
            <Sparkles className="h-3 w-3 text-purple-400" /> System Instructions
          </label>
          <textarea
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            className="w-full flex-1 bg-background border border-border rounded-md p-2.5 text-xs text-textMain focus:outline-none focus:border-primary/50 transition-all resize-none custom-scrollbar"
            rows={3}
          />
        </div>

        {/* API Key */}
        <div className="space-y-1.5">
          <label className="text-[10px] text-textMuted uppercase tracking-wider font-semibold flex items-center gap-1.5">
            <ShieldAlert className="h-3 w-3 text-yellow-500" /> Groq API Key
          </label>
          <input 
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            className="w-full bg-background border border-border rounded-md px-3 py-1.5 text-xs text-textMain focus:outline-none focus:border-primary/50 transition-all font-mono"
            placeholder="gsk_..."
          />
        </div>
      </div>

      {/* Footer */}
      <div className="p-3 bg-background border-t border-border/50 flex items-center justify-end gap-2 shrink-0">
        <button 
          onClick={onClose}
          className="px-3 py-1.5 rounded text-xs text-textMuted hover:text-textMain hover:bg-cardHover transition-colors"
        >
          Cancel
        </button>
        <button 
          onClick={onClose}
          className="flex items-center gap-1.5 bg-primary text-white hover:bg-primaryHover active:scale-95 transition-all py-1.5 px-3 rounded text-xs font-semibold shadow-sm"
        >
          <Save className="h-3 w-3" /> Save Changes
        </button>
      </div>

      {/* Resize Handle */}
      <div 
        onMouseDown={handleResizeMouseDown}
        className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize flex items-end justify-end p-[2px] z-50"
      >
        <div className="w-2 h-2 border-r-2 border-b-2 border-textMuted/50 rounded-br-[2px]" />
      </div>
    </div>,
    document.body
  );
}
