"use client";

import { X } from "lucide-react";
import { useState } from "react";

interface InfoModalProps {
  type: 'bug' | 'feedback' | 'privacy';
  onClose: () => void;
}

export default function InfoModal({ type, onClose }: InfoModalProps) {
  const [submitted, setSubmitted] = useState(false);
  
  const getTitle = () => {
    switch(type) {
      case 'bug': return 'Report a Bug';
      case 'feedback': return 'Provide Feedback';
      case 'privacy': return 'Privacy Policy';
    }
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      onClose();
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-4 border-b border-border/50 bg-background/50">
          <h2 className="text-lg font-semibold text-textMain">{getTitle()}</h2>
          <button 
            onClick={onClose}
            className="text-textMuted hover:text-textMain p-1 rounded-md hover:bg-cardHover transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        
        <div className="p-6">
          {type === 'privacy' ? (
            <div className="space-y-4 text-sm text-textMuted h-64 overflow-y-auto custom-scrollbar pr-2">
              <h3 className="font-semibold text-textMain text-base">Your Data, Your Control</h3>
              <p>At RecallOS, we take your privacy and the security of your client data seriously.</p>
              <h4 className="font-medium text-textMain mt-4">1. Data Collection</h4>
              <p>We collect only the information necessary to provide the AI Sales Assistant services, including chat context, meeting notes, and analytics metrics.</p>
              <h4 className="font-medium text-textMain mt-4">2. AI Processing</h4>
              <p>Data processed by our AI models (including Groq and fallback services) is transmitted securely. We do not use your proprietary client data to train public models.</p>
              <h4 className="font-medium text-textMain mt-4">3. Data Retention</h4>
              <p>You can delete any client memory or session data at any time using the clear functions in the dashboard. Deleted data is permanently removed from our active databases.</p>
            </div>
          ) : submitted ? (
            <div className="text-center py-8 space-y-3">
              <div className="mx-auto w-12 h-12 rounded-full bg-success/20 flex items-center justify-center text-success mb-4">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-textMain">Thank You!</h3>
              <p className="text-sm text-textMuted">Your {type === 'bug' ? 'bug report' : 'feedback'} has been submitted successfully.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-textMain">
                  {type === 'bug' ? 'Describe the issue' : 'How can we improve?'}
                </label>
                <textarea 
                  required
                  rows={4}
                  className="w-full bg-background border border-border rounded-lg p-3 text-sm text-textMain placeholder:text-textMuted focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 resize-none"
                  placeholder={type === 'bug' ? 'Steps to reproduce the bug...' : 'Share your thoughts or feature requests...'}
                />
              </div>
              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary hover:bg-primary/90 text-white text-sm font-medium rounded-lg transition-colors shadow-lg shadow-primary/25"
                >
                  Submit {type === 'bug' ? 'Report' : 'Feedback'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
