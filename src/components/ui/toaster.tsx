/**
 * Toast/Notification System
 * Production-ready toast component with proper animations
 */

"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useCMS, Notification } from "@/contexts/cms-provider";
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from "lucide-react";
import { cn } from "@/lib/utils";

const toastVariants = {
  hidden: {
    opacity: 0,
    x: 100,
    scale: 0.8,
  },
  visible: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: {
      type: "spring" as const,
      stiffness: 300,
      damping: 30,
    },
  },
  exit: {
    opacity: 0,
    x: 100,
    scale: 0.8,
    transition: {
      duration: 0.2,
    },
  },
};

const iconMap = {
  success: CheckCircle,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

const colorMap = {
  success: "border-green-500/50 bg-green-500/10 text-green-400",
  error: "border-red-500/50 bg-red-500/10 text-red-400",
  warning: "border-yellow-500/50 bg-yellow-500/10 text-yellow-400",
  info: "border-blue-500/50 bg-blue-500/10 text-blue-400",
};

interface ToastProps {
  notification: {
    id: string;
    type: "success" | "error" | "warning" | "info";
    title: string;
    message: string;
    timestamp: Date;
  };
  onRemove: (id: string) => void;
}

function Toast({ notification, onRemove }: ToastProps) {
  const Icon = iconMap[notification.type];

  React.useEffect(() => {
    const timer = setTimeout(() => {
      onRemove(notification.id);
    }, 5000);

    return () => clearTimeout(timer);
  }, [notification.id, onRemove]);

  return (
    <motion.div
      variants={toastVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className={cn(
        "relative w-full max-w-sm p-4 rounded-lg border backdrop-blur-sm shadow-lg",
        colorMap[notification.type],
      )}
    >
      <div className="flex items-start space-x-3">
        <Icon className="w-5 h-5 mt-0.5 flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-sm">{notification.title}</h4>
          <p className="text-sm opacity-90 mt-1">{notification.message}</p>
        </div>
        <button
          onClick={() => onRemove(notification.id)}
          className="flex-shrink-0 p-1 rounded-full hover:bg-white/10 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}

export function Toaster() {
  const { state, actions } = useCMS();

  return (
    <div className="fixed top-4 right-4 z-[9999] space-y-2 pointer-events-none">
      <AnimatePresence mode="popLayout">
        {state.notifications.map((notification: Notification) => (
          <div key={notification.id} className="pointer-events-auto">
            <Toast
              notification={notification}
              onRemove={actions.removeNotification}
            />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}
