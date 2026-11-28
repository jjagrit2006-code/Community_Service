import React, { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = "success") => {
    const id = Date.now() + Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="adm-toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className={`adm-toast ${toast.type}`}>
            {toast.type === "success" && <CheckCircle2 size={18} style={{ color: "var(--adm-sage)", flexShrink: 0 }} />}
            {toast.type === "error" && <AlertCircle size={18} style={{ color: "var(--adm-danger)", flexShrink: 0 }} />}
            {toast.type === "info" && <Info size={18} style={{ color: "var(--adm-info)", flexShrink: 0 }} />}
            <span style={{ flex: 1 }}>{toast.message}</span>
            <button
              onClick={() => removeToast(toast.id)}
              style={{ background: "none", border: "none", padding: 0, cursor: "pointer", color: "var(--adm-text-subtle)" }}
            >
              <X size={15} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used within ToastProvider");
  return context;
}
