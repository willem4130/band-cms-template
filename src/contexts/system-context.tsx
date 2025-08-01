/**
 * System Context Provider
 * Domain-specific state management for system operations, notifications, and global state
 */

'use client';

import React, { createContext, useContext, useReducer, useCallback, useEffect } from 'react';

// System Types
export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: Date;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
  persistent?: boolean;
}

export interface LoadingState {
  isLoading: boolean;
  operation?: string;
  progress?: number;
  message?: string;
}

export interface ErrorState {
  hasError: boolean;
  error?: Error;
  errorBoundary?: boolean;
  retry?: () => void;
}

export interface SaveState {
  lastSaved: Date | null;
  hasUnsavedChanges: boolean;
  isSaving: boolean;
  autoSaveEnabled: boolean;
  saveError?: string;
}

// System State Interface
export interface SystemState {
  notifications: Notification[];
  loading: LoadingState;
  error: ErrorState;
  save: SaveState;
  isOnline: boolean;
  systemHealth: {
    api: 'healthy' | 'degraded' | 'down';
    database: 'healthy' | 'degraded' | 'down';
    storage: 'healthy' | 'degraded' | 'down';
    lastCheck: Date | null;
  };
  performance: {
    renderTime: number;
    apiLatency: number;
    memoryUsage?: number;
  };
  accessibility: {
    reduceMotion: boolean;
    highContrast: boolean;
    fontSize: 'small' | 'medium' | 'large';
    screenReader: boolean;
  };
}

// System Actions
export type SystemAction = 
  | { type: 'ADD_NOTIFICATION'; payload: Omit<Notification, 'id' | 'timestamp'> }
  | { type: 'REMOVE_NOTIFICATION'; payload: string }
  | { type: 'CLEAR_NOTIFICATIONS' }
  | { type: 'UPDATE_NOTIFICATION'; payload: { id: string; updates: Partial<Notification> } }
  | { type: 'SET_LOADING'; payload: Partial<LoadingState> }
  | { type: 'CLEAR_LOADING' }
  | { type: 'SET_ERROR'; payload: Partial<ErrorState> }
  | { type: 'CLEAR_ERROR' }
  | { type: 'SET_SAVE_STATE'; payload: Partial<SaveState> }
  | { type: 'MARK_SAVED' }
  | { type: 'MARK_UNSAVED_CHANGES' }
  | { type: 'START_SAVING' }
  | { type: 'FINISH_SAVING'; payload?: { error?: string } }
  | { type: 'SET_ONLINE_STATUS'; payload: boolean }
  | { type: 'UPDATE_SYSTEM_HEALTH'; payload: Partial<SystemState['systemHealth']> }
  | { type: 'UPDATE_PERFORMANCE'; payload: Partial<SystemState['performance']> }
  | { type: 'UPDATE_ACCESSIBILITY'; payload: Partial<SystemState['accessibility']> }
  | { type: 'TOGGLE_AUTO_SAVE' }
  | { type: 'SYSTEM_RESET' };

// Initial State
const initialSystemState: SystemState = {
  notifications: [],
  loading: {
    isLoading: false,
  },
  error: {
    hasError: false,
  },
  save: {
    lastSaved: null,
    hasUnsavedChanges: false,
    isSaving: false,
    autoSaveEnabled: true,
  },
  isOnline: true,
  systemHealth: {
    api: 'healthy',
    database: 'healthy',
    storage: 'healthy',
    lastCheck: null,
  },
  performance: {
    renderTime: 0,
    apiLatency: 0,
  },
  accessibility: {
    reduceMotion: false,
    highContrast: false,
    fontSize: 'medium',
    screenReader: false,
  },
};

// Reducer
function systemReducer(state: SystemState, action: SystemAction): SystemState {
  switch (action.type) {
    case 'ADD_NOTIFICATION':
      return {
        ...state,
        notifications: [
          ...state.notifications,
          {
            ...action.payload,
            id: crypto.randomUUID(),
            timestamp: new Date(),
          }
        ],
      };
      
    case 'REMOVE_NOTIFICATION':
      return {
        ...state,
        notifications: state.notifications.filter(n => n.id !== action.payload),
      };
      
    case 'CLEAR_NOTIFICATIONS':
      return {
        ...state,
        notifications: [],
      };
      
    case 'UPDATE_NOTIFICATION':
      return {
        ...state,
        notifications: state.notifications.map(n =>
          n.id === action.payload.id ? { ...n, ...action.payload.updates } : n
        ),
      };
      
    case 'SET_LOADING':
      return {
        ...state,
        loading: { ...state.loading, ...action.payload },
      };
      
    case 'CLEAR_LOADING':
      return {
        ...state,
        loading: { isLoading: false },
      };
      
    case 'SET_ERROR':
      return {
        ...state,
        error: { ...state.error, ...action.payload },
      };
      
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: { hasError: false },
      };
      
    case 'SET_SAVE_STATE':
      return {
        ...state,
        save: { ...state.save, ...action.payload },
      };
      
    case 'MARK_SAVED':
      return {
        ...state,
        save: {
          ...state.save,
          lastSaved: new Date(),
          hasUnsavedChanges: false,
          isSaving: false,
          saveError: undefined,
        },
      };
      
    case 'MARK_UNSAVED_CHANGES':
      return {
        ...state,
        save: { ...state.save, hasUnsavedChanges: true },
      };
      
    case 'START_SAVING':
      return {
        ...state,
        save: { ...state.save, isSaving: true, saveError: undefined },
      };
      
    case 'FINISH_SAVING':
      return {
        ...state,
        save: {
          ...state.save,
          isSaving: false,
          saveError: action.payload?.error,
          lastSaved: action.payload?.error ? state.save.lastSaved : new Date(),
          hasUnsavedChanges: !!action.payload?.error,
        },
      };
      
    case 'SET_ONLINE_STATUS':
      return {
        ...state,
        isOnline: action.payload,
      };
      
    case 'UPDATE_SYSTEM_HEALTH':
      return {
        ...state,
        systemHealth: {
          ...state.systemHealth,
          ...action.payload,
          lastCheck: new Date(),
        },
      };
      
    case 'UPDATE_PERFORMANCE':
      return {
        ...state,
        performance: { ...state.performance, ...action.payload },
      };
      
    case 'UPDATE_ACCESSIBILITY':
      return {
        ...state,
        accessibility: { ...state.accessibility, ...action.payload },
      };
      
    case 'TOGGLE_AUTO_SAVE':
      return {
        ...state,
        save: { ...state.save, autoSaveEnabled: !state.save.autoSaveEnabled },
      };
      
    case 'SYSTEM_RESET':
      return initialSystemState;
      
    default:
      return state;
  }
}

// Context
const SystemContext = createContext<{
  state: SystemState;
  dispatch: React.Dispatch<SystemAction>;
  actions: {
    addNotification: (notification: Omit<Notification, 'id' | 'timestamp'>) => void;
    removeNotification: (id: string) => void;
    clearNotifications: () => void;
    updateNotification: (id: string, updates: Partial<Notification>) => void;
    setLoading: (loading: Partial<LoadingState>) => void;
    clearLoading: () => void;
    setError: (error: Partial<ErrorState>) => void;
    clearError: () => void;
    setSaveState: (save: Partial<SaveState>) => void;
    markSaved: () => void;
    markUnsavedChanges: () => void;
    startSaving: () => void;
    finishSaving: (error?: string) => void;
    setOnlineStatus: (isOnline: boolean) => void;
    updateSystemHealth: (health: Partial<SystemState['systemHealth']>) => void;
    updatePerformance: (performance: Partial<SystemState['performance']>) => void;
    updateAccessibility: (accessibility: Partial<SystemState['accessibility']>) => void;
    toggleAutoSave: () => void;
    systemReset: () => void;
    // Utility methods
    showSuccess: (title: string, message: string) => void;
    showError: (title: string, message: string) => void;
    showWarning: (title: string, message: string) => void;
    showInfo: (title: string, message: string) => void;
  };
} | null>(null);

// Provider Component
export function SystemProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(systemReducer, initialSystemState);

  // Auto-save functionality
  useEffect(() => {
    if (state.save.hasUnsavedChanges && state.save.autoSaveEnabled) {
      const autoSaveTimer = setTimeout(() => {
        dispatch({ type: 'START_SAVING' });
        // Auto-save logic would go here
        setTimeout(() => {
          dispatch({ type: 'MARK_SAVED' });
        }, 1000);
      }, 5000); // Auto-save after 5 seconds

      return () => clearTimeout(autoSaveTimer);
    }
  }, [state.save.hasUnsavedChanges, state.save.autoSaveEnabled]);

  // Online status monitoring
  useEffect(() => {
    const handleOnline = () => dispatch({ type: 'SET_ONLINE_STATUS', payload: true });
    const handleOffline = () => dispatch({ type: 'SET_ONLINE_STATUS', payload: false });

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Auto-remove notifications
  useEffect(() => {
    const timers = state.notifications
      .filter(n => n.duration && !n.persistent)
      .map(n => 
        setTimeout(() => {
          dispatch({ type: 'REMOVE_NOTIFICATION', payload: n.id });
        }, n.duration)
      );

    return () => timers.forEach(clearTimeout);
  }, [state.notifications]);

  // Action creators
  const actions = {
    addNotification: useCallback((notification: Omit<Notification, 'id' | 'timestamp'>) => {
      dispatch({ type: 'ADD_NOTIFICATION', payload: notification });
    }, []),

    removeNotification: useCallback((id: string) => {
      dispatch({ type: 'REMOVE_NOTIFICATION', payload: id });
    }, []),

    clearNotifications: useCallback(() => {
      dispatch({ type: 'CLEAR_NOTIFICATIONS' });
    }, []),

    updateNotification: useCallback((id: string, updates: Partial<Notification>) => {
      dispatch({ type: 'UPDATE_NOTIFICATION', payload: { id, updates } });
    }, []),

    setLoading: useCallback((loading: Partial<LoadingState>) => {
      dispatch({ type: 'SET_LOADING', payload: loading });
    }, []),

    clearLoading: useCallback(() => {
      dispatch({ type: 'CLEAR_LOADING' });
    }, []),

    setError: useCallback((error: Partial<ErrorState>) => {
      dispatch({ type: 'SET_ERROR', payload: error });
    }, []),

    clearError: useCallback(() => {
      dispatch({ type: 'CLEAR_ERROR' });
    }, []),

    setSaveState: useCallback((save: Partial<SaveState>) => {
      dispatch({ type: 'SET_SAVE_STATE', payload: save });
    }, []),

    markSaved: useCallback(() => {
      dispatch({ type: 'MARK_SAVED' });
    }, []),

    markUnsavedChanges: useCallback(() => {
      dispatch({ type: 'MARK_UNSAVED_CHANGES' });
    }, []),

    startSaving: useCallback(() => {
      dispatch({ type: 'START_SAVING' });
    }, []),

    finishSaving: useCallback((error?: string) => {
      dispatch({ type: 'FINISH_SAVING', payload: error ? { error } : undefined });
    }, []),

    setOnlineStatus: useCallback((isOnline: boolean) => {
      dispatch({ type: 'SET_ONLINE_STATUS', payload: isOnline });
    }, []),

    updateSystemHealth: useCallback((health: Partial<SystemState['systemHealth']>) => {
      dispatch({ type: 'UPDATE_SYSTEM_HEALTH', payload: health });
    }, []),

    updatePerformance: useCallback((performance: Partial<SystemState['performance']>) => {
      dispatch({ type: 'UPDATE_PERFORMANCE', payload: performance });
    }, []),

    updateAccessibility: useCallback((accessibility: Partial<SystemState['accessibility']>) => {
      dispatch({ type: 'UPDATE_ACCESSIBILITY', payload: accessibility });
    }, []),

    toggleAutoSave: useCallback(() => {
      dispatch({ type: 'TOGGLE_AUTO_SAVE' });
    }, []),

    systemReset: useCallback(() => {
      dispatch({ type: 'SYSTEM_RESET' });
    }, []),

    // Utility methods for common notification types
    showSuccess: useCallback((title: string, message: string) => {
      dispatch({ 
        type: 'ADD_NOTIFICATION', 
        payload: { type: 'success', title, message, duration: 5000 }
      });
    }, []),

    showError: useCallback((title: string, message: string) => {
      dispatch({ 
        type: 'ADD_NOTIFICATION', 
        payload: { type: 'error', title, message, persistent: true }
      });
    }, []),

    showWarning: useCallback((title: string, message: string) => {
      dispatch({ 
        type: 'ADD_NOTIFICATION', 
        payload: { type: 'warning', title, message, duration: 8000 }
      });
    }, []),

    showInfo: useCallback((title: string, message: string) => {
      dispatch({ 
        type: 'ADD_NOTIFICATION', 
        payload: { type: 'info', title, message, duration: 6000 }
      });
    }, []),
  };

  return (
    <SystemContext.Provider value={{ state, dispatch, actions }}>
      {children}
    </SystemContext.Provider>
  );
}

// Hook to use System context
export function useSystem() {
  const context = useContext(SystemContext);
  if (!context) {
    throw new Error('useSystem must be used within a SystemProvider');
  }
  return context;
}

export default SystemProvider;