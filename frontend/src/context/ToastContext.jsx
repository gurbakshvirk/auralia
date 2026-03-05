import { createContext, useContext, useState, useCallback } from "react";
import { UNSAFE_WithHydrateFallbackProps } from "react-router-dom";

const ToastContext = createContext();

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = "success", duration = 3000) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, duration);
  }, []);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}

      <div style={{
        position: "fixed",
        top: 20,
        right: 20,
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        zIndex: 99999,
        pointerEvents: "none",
        // border: " 1px solid white",
      }}>
        {toasts.map(t => (
          <div
            key={t.id}
            style={{
              minWidth: 200,
              padding: "12px 18px",
              borderRadius: 5,
              color: t.type === "warn" ? "black" : "white",
              backgroundColor: t.type === "success" ? "#28a745" :
                t.type === "error" ? "#ff0019ff" :
                  t.type === "info" ? "#0d6efd" :
                    "#ffc107",
              boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
              opacity: 0.95,
              pointerEvents: "auto",
              animation: "fadeIn 0.3s ease-out"
            }}
          >
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);
