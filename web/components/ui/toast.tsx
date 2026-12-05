"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { CheckCircle2, X } from "lucide-react"

type ShowToast = (message: string) => void

interface ToastMessage {
  id: number
  message: string
}

const ToastContext = createContext<ShowToast | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const nextId = useRef(0)

  const showToast = useCallback((message: string) => {
    nextId.current += 1
    setToast({ id: nextId.current, message })
  }, [])

  useEffect(() => {
    if (!toast) {
      return
    }

    const timeoutId = window.setTimeout(() => setToast(null), 4000)
    return () => window.clearTimeout(timeoutId)
  }, [toast])

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[100] w-[calc(100%-2rem)] sm:bottom-6 sm:right-6 sm:w-auto">
        {toast ? (
          <div
            className="pointer-events-auto flex min-w-64 max-w-sm items-center gap-3 rounded-sm border border-emerald-900/20 bg-[#07543f] px-4 py-3 text-sm text-white shadow-lg"
            key={toast.id}
            role="status"
          >
            <CheckCircle2 aria-hidden="true" className="shrink-0" size={18} />
            <p className="m-0 flex-1">{toast.message}</p>
            <button
              aria-label="Dismiss notification"
              className="grid size-8 shrink-0 place-items-center rounded-sm text-white/80 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              onClick={() => setToast(null)}
              type="button"
            >
              <X aria-hidden="true" size={16} />
            </button>
          </div>
        ) : null}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const showToast = useContext(ToastContext)
  if (!showToast) {
    throw new Error("useToast must be used within ToastProvider.")
  }

  return showToast
}
