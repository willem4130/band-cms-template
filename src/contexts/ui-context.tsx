/**
 * UI Context Provider
 * Domain-specific state management for UI navigation and display modes
 */

'use client';

import React, { createContext, useContext, useReducer, useCallback } from 'react';

// UI State Interface
export interface UIState {
  activeView: 'dashboard' | 'page-builder' | 'media' | 'theme' | 'content' | 'settings';
  sidebarCollapsed: boolean;
  previewMode: 'desktop' | 'tablet' | 'mobile';
  showPreview: boolean;
}

// UI Actions
export type UIAction = 
  | { type: 'SET_ACTIVE_VIEW'; payload: UIState['activeView'] }
  | { type: 'TOGGLE_SIDEBAR' }
  | { type: 'SET_PREVIEW_MODE'; payload: UIState['previewMode'] }
  | { type: 'TOGGLE_PREVIEW' };

// Initial State
const initialUIState: UIState = {
  activeView: 'dashboard',
  sidebarCollapsed: false,
  previewMode: 'desktop',
  showPreview: false,
};

// Reducer
function uiReducer(state: UIState, action: UIAction): UIState {
  switch (action.type) {
    case 'SET_ACTIVE_VIEW':
      return { ...state, activeView: action.payload };
      
    case 'TOGGLE_SIDEBAR':
      return { ...state, sidebarCollapsed: !state.sidebarCollapsed };
      
    case 'SET_PREVIEW_MODE':
      return { ...state, previewMode: action.payload };
      
    case 'TOGGLE_PREVIEW':
      return { ...state, showPreview: !state.showPreview };
      
    default:
      return state;
  }
}

// Context
const UIContext = createContext<{
  state: UIState;
  dispatch: React.Dispatch<UIAction>;
  actions: {
    setActiveView: (view: UIState['activeView']) => void;
    toggleSidebar: () => void;
    setPreviewMode: (mode: UIState['previewMode']) => void;
    togglePreview: () => void;
  };
} | null>(null);

// Provider Component
export function UIProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(uiReducer, initialUIState);

  // Action creators
  const actions = {
    setActiveView: useCallback((view: UIState['activeView']) => {
      dispatch({ type: 'SET_ACTIVE_VIEW', payload: view });
    }, []),

    toggleSidebar: useCallback(() => {
      dispatch({ type: 'TOGGLE_SIDEBAR' });
    }, []),

    setPreviewMode: useCallback((mode: UIState['previewMode']) => {
      dispatch({ type: 'SET_PREVIEW_MODE', payload: mode });
    }, []),

    togglePreview: useCallback(() => {
      dispatch({ type: 'TOGGLE_PREVIEW' });
    }, []),
  };

  return (
    <UIContext.Provider value={{ state, dispatch, actions }}>
      {children}
    </UIContext.Provider>
  );
}

// Hook to use UI context
export function useUI() {
  const context = useContext(UIContext);
  if (!context) {
    throw new Error('useUI must be used within a UIProvider');
  }
  return context;
}

export default UIProvider;