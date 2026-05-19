"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { createClient } from "@/lib/api";
import { X, Save, UserPlus, Building, Briefcase, AlignLeft, GripHorizontal, Mail } from "lucide-react";

export default function NewClientModal({ onClose, onCreated }: { onClose: () => void, onCreated: () => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  // Draggable & Resizable State
  const [position, setPosition] = useState({ x: 270, y: 120 }); // Positioned to the right of the sidebar
  const [size, setSize] = useState({ width: 380, height: 450 });
  
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  
  const dragRef = useRef({ startX: 0, startY: 0, initialX: 0, initialY: 0 });
  const resizeRef = useRef({ startX: 0, startY: 0, initialW: 0, initialH: 0 });

  // Dragging logic
  const handleMouseDownDrag = (e: React.MouseEvent) => {
    setIsDragging(true);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initialX: position.x,
      initialY: position.y
    };
  };

  // Resizing logic
  const handleMouseDownResize = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsResizing(true);
    resizeRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initialW: size.width,
      initialH: size.height
    };
  };

  useEffect(() => {
    if (!isDragging && !isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        const dx = e.clientX - dragRef.current.startX;
        const dy = e.clientY - dragRef.current.startY;
        setPosition({
          x: dragRef.current.initialX + dx,
          y: dragRef.current.initialY + dy
        });
      } else if (isResizing) {
        const dx = e.clientX - resizeRef.current.startX;
        const dy = e.clientY - resizeRef.current.startY;
        setSize({
          width: Math.max(320, resizeRef.current.initialW + dx),
          height: Math.max(350, resizeRef.current.initialH + dy)
        });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, isResizing]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    try {
      await createClient({ name, email, company, role, notes });
      onCreated();
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return null;

  return createPortal(
    <div 
      style={{ 
        left: `${position.x}px`, 
        top: `${position.y}px`,
        width: `${size.width}px`,
        height: `${size.height}px`
      }}
      className={`fixed z-50 bg-card border border-border rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.4)] flex flex-col overflow-hidden animate-slide-up ${isDragging ? 'shadow-[0_20px_50px_rgba(108,99,255,0.2)]' : ''}`}
    >
      <div className="absolute top-0 right-0 w-full h-1 bg-gradient-to-r from-primary via-blue-500 to-purple-500 animate-gradient-x" />

      <div 
        className={`p-3 flex items-center justify-between bg-card border-b border-border relative z-10 ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        onMouseDown={handleMouseDownDrag}
      >
        <div className="flex items-center gap-2 pointer-events-none">
          <div className="w-6 h-6 rounded bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
            <UserPlus className="h-3.5 w-3.5" />
          </div>
          <div>
            <h2 className="font-medium text-textMain text-xs tracking-tight flex items-center gap-1.5">
              New Client Profile <GripHorizontal className="h-3 w-3 text-textMuted opacity-50" />
            </h2>
          </div>
        </div>
        <button 
          onClick={(e) => { e.stopPropagation(); onClose(); }} 
          className="text-textMuted hover:text-textMain hover:bg-cardHover active:scale-95 active:bg-primary/20 p-1 rounded-full transition-all active:transition-none cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex-1 p-4 space-y-4 bg-card relative z-10 flex flex-col overflow-y-auto custom-scrollbar">
        <div className="space-y-1.5 group">
          <label className="text-[10px] text-textMuted uppercase tracking-wider font-semibold flex items-center gap-1.5">
            Name <span className="text-primary">*</span>
          </label>
          <input 
            required
            value={name}
            onChange={e => setName(e.target.value)}
            className="w-full bg-background border border-border rounded-md px-3 py-1.5 text-xs text-textMain focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all placeholder-textMuted/40"
            placeholder="e.g. Sarah Chen"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5 group">
            <label className="text-[10px] text-textMuted uppercase tracking-wider font-semibold flex items-center gap-1.5">
              Company
            </label>
            <input 
              value={company}
              onChange={e => setCompany(e.target.value)}
              className="w-full bg-background border border-border rounded-md px-3 py-1.5 text-xs text-textMain focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all placeholder-textMuted/40"
              placeholder="e.g. Stripe"
            />
          </div>

          <div className="space-y-1.5 group">
            <label className="text-[10px] text-textMuted uppercase tracking-wider font-semibold flex items-center gap-1.5">
              Role
            </label>
            <input 
              value={role}
              onChange={e => setRole(e.target.value)}
              className="w-full bg-background border border-border rounded-md px-3 py-1.5 text-xs text-textMain focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all placeholder-textMuted/40"
              placeholder="e.g. CTO"
            />
          </div>
        </div>
        
        <div className="space-y-1.5 group mt-3">
          <label className="text-[10px] text-textMuted uppercase tracking-wider font-semibold flex items-center gap-1.5">
            <Mail className="h-3 w-3 text-green-400/70" /> Email
          </label>
          <input 
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="w-full bg-background border border-border rounded-md px-3 py-1.5 text-xs text-textMain focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all placeholder-textMuted/40"
            placeholder="e.g. sarah@stripe.com"
          />
        </div>

        <div className="space-y-1.5 group flex-1 flex flex-col min-h-[60px] mt-3">
          <label className="text-[10px] text-textMuted uppercase tracking-wider font-semibold flex items-center gap-1.5">
            Initial Notes
          </label>
          <textarea 
            value={notes}
            onChange={e => setNotes(e.target.value)}
            className="w-full flex-1 min-h-[60px] bg-background border border-border rounded-md px-3 py-2 text-xs text-textMain focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all placeholder-textMuted/40 resize-none custom-scrollbar"
            placeholder="e.g. Met at SaaS conference."
          />
        </div>
      </form>

      <div className="p-3 border-t border-border flex items-center justify-end gap-2 bg-card relative z-10 shrink-0">
        <button 
          type="button" 
          onClick={onClose} 
          className="px-3 py-1.5 text-xs font-medium text-textMuted hover:text-textMain active:scale-95 active:bg-primary/10 rounded transition-all active:transition-none"
        >
          Cancel
        </button>
        <button 
          onClick={handleSubmit}
          disabled={loading || !name.trim()}
          className="flex items-center gap-1.5 bg-textMain hover:bg-white text-background px-4 py-1.5 rounded text-xs font-semibold transition-all active:scale-95 disabled:active:scale-100 disabled:opacity-50 shadow-sm"
        >
          {loading ? <span className="animate-pulse">Saving...</span> : <><Save className="h-3 w-3" /> Save Client</>}
        </button>
      </div>

      {/* Custom Resize Handle in bottom right */}
      <div 
        className="absolute bottom-0 right-0 w-4 h-4 cursor-nwse-resize z-20 flex items-end justify-end p-1"
        onMouseDown={handleMouseDownResize}
      >
        <div className="w-2 h-2 border-r-2 border-b-2 border-textMuted/50 rounded-br-[2px]" />
      </div>
    </div>,
    document.body
  );
}
