import React, { useEffect } from 'react';
import { Bell, MessageSquare, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function NotificationToast({ toast, onClose, onAction }) {
  // Auto-dismiss after 6 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 6000);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-sm w-full">
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="glass-card shadow-glass-glow border border-brand-ice border-opacity-40 p-4 rounded-xl flex items-start gap-3 cursor-pointer"
        onClick={onAction}
      >
        <div className="p-2 rounded-lg bg-brand-blue bg-opacity-70 text-brand-ice">
          {toast.senderId ? <MessageSquare size={18} /> : <Bell size={18} />}
        </div>
        
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white">{toast.title}</p>
          <p className="text-xs text-slate-300 mt-1 line-clamp-2">{toast.message}</p>
          {toast.senderId && (
            <p className="text-[10px] text-brand-ice mt-2 font-medium">Click to reply</p>
          )}
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className="text-slate-400 hover:text-slate-200 transition-colors"
        >
          <X size={16} />
        </button>
      </motion.div>
    </div>
  );
}
