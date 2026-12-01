import React, { useState, useCallback } from 'react';
import {
  IoCheckmarkCircleOutline,
  IoAlertCircleOutline,
  IoInformationCircleOutline,
  IoCloseOutline,
} from 'react-icons/io5';
import { ToastContext } from './useToast';

const VARIANT_STYLES = {
  success: {
    container: 'bg-white border-emerald-200 text-secondary',
    icon: <IoCheckmarkCircleOutline className="w-5 h-5 text-emerald-600 flex-shrink-0" />,
    bar: 'bg-emerald-500',
  },
  error: {
    container: 'bg-white border-red-200 text-secondary',
    icon: <IoAlertCircleOutline className="w-5 h-5 text-red-600 flex-shrink-0" />,
    bar: 'bg-red-500',
  },
  info: {
    container: 'bg-white border-btnColor/30 text-secondary',
    icon: <IoInformationCircleOutline className="w-5 h-5 text-btnColor flex-shrink-0" />,
    bar: 'bg-btnColor',
  },
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'info', duration = 3800) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      if (duration > 0) {
        setTimeout(() => removeToast(id), duration);
      }
    },
    [removeToast]
  );

  const toast = {
    success: (msg, duration) => showToast(msg, 'success', duration),
    error: (msg, duration) => showToast(msg, 'error', duration),
    info: (msg, duration) => showToast(msg, 'info', duration),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none no-print"
      >
        {toasts.map((t) => {
          const style = VARIANT_STYLES[t.type] || VARIANT_STYLES.info;
          return (
            <div
              key={t.id}
              role="status"
              className={`pointer-events-auto relative overflow-hidden flex items-start gap-3 px-4 py-3.5 rounded-xl border shadow-elevated animate-slideUp ${style.container}`}
            >
              <span className={`absolute left-0 top-0 bottom-0 w-1 ${style.bar}`} />
              {style.icon}
              <p className="text-sm font-medium leading-snug flex-1 pr-2">{t.message}</p>
              <button
                type="button"
                onClick={() => removeToast(t.id)}
                className="text-gray-400 hover:text-secondary transition-colors p-0.5 rounded"
                aria-label="Dismiss notification"
              >
                <IoCloseOutline className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};
