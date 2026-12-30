"use client";

import { X } from "lucide-react";
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { pageMessages } from "@/i18n";

interface Toast {
  id: number;
  message: string;
  action?: { label: string; run: () => void };
  leaving?: boolean;
}
type ShowToast = (message: string, action?: Toast["action"]) => void;

const ToastContext = createContext<ShowToast>(() => {});
export const useToast = () => useContext(ToastContext);

export function Toaster({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(0);
  // It animates out first (180 ms transition), then it is removed.
  const dismiss = useCallback((id: number) => {
    setToasts((all) => all.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
    setTimeout(() => setToasts((all) => all.filter((t) => t.id !== id)), 180);
  }, []);
  const show = useCallback<ShowToast>(
    (message, action) => {
      const id = nextId.current++;
      setToasts((all) => [...all.slice(-2), { id, message, action }]);
      setTimeout(() => dismiss(id), action ? 8000 : 5000);
    },
    [dismiss],
  );

  return (
    <ToastContext value={show}>
      {children}
      <div
        role="status"
        className="pointer-events-none fixed inset-x-3 bottom-24 z-50 flex flex-col items-center gap-2 md:bottom-6"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            data-leaving={toast.leaving}
            className="toast pointer-events-auto flex max-w-lg items-center gap-1 rounded-2xl bg-ink py-1.5 pr-1.5 pl-4 text-page shadow-lg"
          >
            <span className="py-2 pr-2">{toast.message}</span>
            {toast.action && (
              <button
                type="button"
                className="min-h-11 rounded-xl px-3 font-semibold underline underline-offset-4"
                onClick={() => {
                  toast.action?.run();
                  dismiss(toast.id);
                }}
              >
                {toast.action.label}
              </button>
            )}
            <button
              type="button"
              aria-label={pageMessages().common.dismiss}
              className="grid size-11 place-items-center rounded-xl"
              onClick={() => dismiss(toast.id)}
            >
              <X size={18} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext>
  );
}
