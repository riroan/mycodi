"use client";
import { createContext, useCallback, useContext, useRef, useState } from "react";

interface ToastMsg {
  id: number;
  text: string;
  action?: { label: string; run: () => void };
}

const Ctx = createContext<(text: string, action?: ToastMsg["action"]) => void>(() => undefined);

export function useToast() {
  return useContext(Ctx);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [msg, setMsg] = useState<ToastMsg | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const show = useCallback((text: string, action?: ToastMsg["action"]) => {
    clearTimeout(timer.current);
    setMsg({ id: Date.now(), text, action });
    timer.current = setTimeout(() => setMsg(null), action ? 5000 : 2600);
  }, []);
  return (
    <Ctx.Provider value={show}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+84px)] z-50 flex justify-center px-4 lg:bottom-8 lg:left-64" aria-live="polite">
        {msg && (
          <div key={msg.id} className="toast-in pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl bg-ink py-3 pl-4 pr-2 text-[0.875rem] text-bg shadow-lg">
            <span className="min-w-0 flex-1">{msg.text}</span>
            {msg.action && (
              <button
                className="min-h-9 shrink-0 rounded-xl px-3 font-semibold text-[color:var(--acbg)]"
                onClick={() => {
                  msg.action!.run();
                  setMsg(null);
                }}
              >
                {msg.action.label}
              </button>
            )}
          </div>
        )}
      </div>
    </Ctx.Provider>
  );
}
