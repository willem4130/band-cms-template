/**
 * Notification Center - Centralized notification management
 * Handles all CMS notifications with proper animations and UX
 */

'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCMS } from '@/contexts/cms-provider';
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

const notificationVariants = {
  hidden: { 
    opacity: 0, 
    x: 100, 
    scale: 0.8 
  },
  visible: { 
    opacity: 1, 
    x: 0, 
    scale: 1,
    transition: {
      type: "spring" as const,
      stiffness: 300,
      damping: 30
    }
  },
  exit: { 
    opacity: 0, 
    x: 100, 
    scale: 0.8,
    transition: {
      duration: 0.2
    }
  }
};

const iconMap = {
  success: CheckCircle,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info
};

const colorMap = {
  success: {
    border: 'border-green-500/50',
    bg: 'bg-green-500/10',
    text: 'text-green-400',
    icon: 'text-green-500'
  },
  error: {
    border: 'border-red-500/50',
    bg: 'bg-red-500/10',
    text: 'text-red-400',
    icon: 'text-red-500'
  },
  warning: {
    border: 'border-yellow-500/50',
    bg: 'bg-yellow-500/10',
    text: 'text-yellow-400',
    icon: 'text-yellow-500'
  },
  info: {
    border: 'border-blue-500/50',
    bg: 'bg-blue-500/10',
    text: 'text-blue-400',
    icon: 'text-blue-500'
  }
};

interface NotificationProps {
  notification: {
    id: string;
    type: 'success' | 'error' | 'warning' | 'info';
    title: string;
    message: string;
    timestamp: Date;
  };
  onRemove: (id: string) => void;
}

function Notification({ notification, onRemove }: NotificationProps) {
  const Icon = iconMap[notification.type];
  const colors = colorMap[notification.type];
  
  // Store onRemove in ref to prevent useEffect dependency issues
  const onRemoveRef = React.useRef(onRemove);
  React.useEffect(() => {
    onRemoveRef.current = onRemove;
  }, [onRemove]);
  
  React.useEffect(() => {
    const timer = setTimeout(() => {
      onRemoveRef.current(notification.id);
    }, 5000);

    return () => clearTimeout(timer);
  }, [notification.id]); // Only depend on notification.id - stable dependency

  const timeAgo = React.useMemo(() => {
    const now = new Date();
    const diff = now.getTime() - notification.timestamp.getTime();
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return `${seconds}s ago`;
  }, [notification.timestamp]);

  return (
    <motion.div
      variants={notificationVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className={cn(
        "relative w-full max-w-sm p-4 rounded-lg border backdrop-blur-sm shadow-lg",
        colors.border,
        colors.bg
      )}
    >
      <div className="flex items-start space-x-3">
        <Icon className={cn("w-5 h-5 mt-0.5 flex-shrink-0", colors.icon)} />
        <div className="flex-1 min-w-0">
          <h4 className={cn("font-semibold text-sm", colors.text)}>
            {notification.title}
          </h4>
          <p className="text-sm text-gray-300 mt-1">
            {notification.message}
          </p>
          <p className="text-xs text-gray-500 mt-2">
            {timeAgo}
          </p>
        </div>
        <button
          onClick={() => onRemove(notification.id)}
          className="flex-shrink-0 p-1 rounded-full hover:bg-white/10 transition-colors text-gray-400 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Progress bar for auto-dismiss */}
      <motion.div
        className="absolute bottom-0 left-0 h-1 bg-white/20 rounded-b-lg overflow-hidden"
        initial={{ width: "100%" }}
        animate={{ width: "0%" }}
        transition={{ duration: 5, ease: "linear" }}
      />
    </motion.div>
  );
}

export function NotificationCenter() {
  const { state, actions } = useCMS();

  return (
    <div className="fixed top-4 right-4 z-[9999] space-y-2 pointer-events-none">
      <AnimatePresence mode="popLayout">
        {state.notifications.map((notification) => (
          <div key={notification.id} className="pointer-events-auto">
            <Notification
              notification={notification}
              onRemove={actions.removeNotification}
            />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}