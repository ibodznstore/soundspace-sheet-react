"use client";

import { createContext, useContext, useState, useCallback } from "react";
import styled, { keyframes } from "styled-components";

const slideIn = keyframes`
  from { transform: translateX(100%); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
`;

const slideOut = keyframes`
  from { transform: translateX(0); opacity: 1; }
  to { transform: translateX(100%); opacity: 0; }
`;

const Container = styled.div`
  position: fixed;
  bottom: 1.5rem;
  right: 1.5rem;
  z-index: 9999;
  display: flex;
  flex-direction: column-reverse;
  gap: 0.5rem;
  max-width: 360px;
  width: 100%;
  pointer-events: none;

  @media (max-width: 480px) {
    right: 0.75rem;
    bottom: 0.75rem;
    max-width: calc(100vw - 1.5rem);
  }
`;

const ToastItem = styled.div`
  pointer-events: auto;
  display: flex;
  align-items: flex-start;
  gap: 0.6rem;
  padding: 0.75rem 1rem;
  border-radius: 12px;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.bgCard};
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  font-size: 0.85rem;
  color: ${({ theme }) => theme.text};
  animation: ${({ $exiting }) => ($exiting ? slideOut : slideIn)} 0.25s ease forwards;
`;

const Icon = styled.span`
  font-size: 1rem;
  flex-shrink: 0;
  line-height: 1.4;
`;

const Message = styled.span`
  flex: 1;
  line-height: 1.4;
`;

const CloseBtn = styled.button`
  background: none;
  border: none;
  color: ${({ theme }) => theme.textSecondary};
  cursor: pointer;
  font-size: 1rem;
  padding: 0;
  line-height: 1;
  flex-shrink: 0;

  &:hover {
    color: ${({ theme }) => theme.text};
  }
`;

const ICONS = {
  success: "✓",
  error: "✕",
  info: "ℹ",
};

const ToastContext = createContext();

export function useToast() {
  return useContext(ToastContext);
}

let toastId = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, exiting: true } : t))
    );
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 250);
  }, []);

  const addToast = useCallback(
    (message, type = "info", duration = 3000) => {
      const id = ++toastId;
      setToasts((prev) => [...prev, { id, message, type, exiting: false }]);
      if (duration > 0) {
        setTimeout(() => removeToast(id), duration);
      }
      return id;
    },
    [removeToast]
  );

  const toast = useCallback(
    (message, type, duration) => addToast(message, type, duration),
    [addToast]
  );
  toast.success = (msg, d) => addToast(msg, "success", d);
  toast.error = (msg, d) => addToast(msg, "error", d ?? 5000);
  toast.info = (msg, d) => addToast(msg, "info", d);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <Container role="region" aria-label="Notifications" aria-live="polite">
        {toasts.map((t) => (
          <ToastItem key={t.id} $exiting={t.exiting}>
            <Icon>{ICONS[t.type] || ICONS.info}</Icon>
            <Message>{t.message}</Message>
            <CloseBtn onClick={() => removeToast(t.id)} aria-label="Dismiss">×</CloseBtn>
          </ToastItem>
        ))}
      </Container>
    </ToastContext.Provider>
  );
}
