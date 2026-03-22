"use client";

import { useState, useEffect, createContext, useContext, useCallback } from "react";
import { CheckCircle2, AlertTriangle, X, Info } from "lucide-react";

type ToastType = "success" | "error" | "info";

interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
}

interface ToastContextType {
  toast: (type: ToastType, title: string, message?: string) => void;
}

const ToastContext = createContext<ToastContextType>({ toast: () => {} });

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((type: ToastType, title: string, message?: string) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, type, title, message }]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toast: addToast }}>
      {children}
      {/* Toast Container */}
      <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 pointer-events-none">
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onDismiss={() => removeToast(t.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, 5000);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  const config = {
    success: { icon: <CheckCircle2 className="w-5 h-5" />, border: "border-primary/40", bg: "bg-primary/5", text: "text-primary" },
    error: { icon: <AlertTriangle className="w-5 h-5" />, border: "border-red-500/40", bg: "bg-red-500/5", text: "text-red-500" },
    info: { icon: <Info className="w-5 h-5" />, border: "border-blue-500/40", bg: "bg-blue-500/5", text: "text-blue-500" },
  }[toast.type];

  return (
    <div
      className={`pointer-events-auto flex items-start gap-3 min-w-[320px] max-w-md p-4 rounded-2xl border ${config.border} ${config.bg} bg-surface backdrop-blur-xl shadow-xl animate-slide-in-right`}
    >
      <div className={`${config.text} mt-0.5 shrink-0`}>{config.icon}</div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-semibold text-foreground">{toast.title}</div>
        {toast.message && <div className="text-xs text-text-muted mt-0.5">{toast.message}</div>}
      </div>
      <button onClick={onDismiss} className="text-text-muted hover:text-foreground transition-colors shrink-0">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
