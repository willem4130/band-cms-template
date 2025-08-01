/**
 * Content Context Provider
 * Domain-specific state management for content editing and component selection
 */

'use client';

import React, { createContext, useContext, useReducer, useCallback } from 'react';

// Content State Interface
export interface ContentState {
  selectedComponent: string | null;
  editingContent: boolean;
  draggedItem: any | null;
  componentHistory: string[];
  clipboardContent: any | null;
}

// Content Actions
export type ContentAction = 
  | { type: 'SELECT_COMPONENT'; payload: string | null }
  | { type: 'SET_EDITING_CONTENT'; payload: boolean }
  | { type: 'SET_DRAGGED_ITEM'; payload: any }
  | { type: 'ADD_TO_HISTORY'; payload: string }
  | { type: 'CLEAR_HISTORY' }
  | { type: 'SET_CLIPBOARD_CONTENT'; payload: any }
  | { type: 'CLEAR_CLIPBOARD' };

// Initial State
const initialContentState: ContentState = {
  selectedComponent: null,
  editingContent: false,
  draggedItem: null,
  componentHistory: [],
  clipboardContent: null,
};

// Reducer
function contentReducer(state: ContentState, action: ContentAction): ContentState {
  switch (action.type) {
    case 'SELECT_COMPONENT':
      return { 
        ...state, 
        selectedComponent: action.payload,
        // Add to history if it's a new selection
        componentHistory: action.payload && action.payload !== state.selectedComponent
          ? [...state.componentHistory.slice(-9), action.payload] // Keep last 10
          : state.componentHistory
      };
      
    case 'SET_EDITING_CONTENT':
      return { ...state, editingContent: action.payload };
      
    case 'SET_DRAGGED_ITEM':
      return { ...state, draggedItem: action.payload };
      
    case 'ADD_TO_HISTORY':
      return {
        ...state,
        componentHistory: [...state.componentHistory.slice(-9), action.payload]
      };
      
    case 'CLEAR_HISTORY':
      return { ...state, componentHistory: [] };
      
    case 'SET_CLIPBOARD_CONTENT':
      return { ...state, clipboardContent: action.payload };
      
    case 'CLEAR_CLIPBOARD':
      return { ...state, clipboardContent: null };
      
    default:
      return state;
  }
}

// Context
const ContentContext = createContext<{
  state: ContentState;
  dispatch: React.Dispatch<ContentAction>;
  actions: {
    selectComponent: (component: string | null) => void;
    setEditingContent: (editing: boolean) => void;
    setDraggedItem: (item: any) => void;
    addToHistory: (component: string) => void;
    clearHistory: () => void;
    copyToClipboard: (content: any) => void;
    clearClipboard: () => void;
    startEditing: (component: string) => void;
    stopEditing: () => void;
  };
} | null>(null);

// Provider Component
export function ContentProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(contentReducer, initialContentState);

  // Action creators
  const actions = {
    selectComponent: useCallback((component: string | null) => {
      dispatch({ type: 'SELECT_COMPONENT', payload: component });
    }, []),

    setEditingContent: useCallback((editing: boolean) => {
      dispatch({ type: 'SET_EDITING_CONTENT', payload: editing });
    }, []),

    setDraggedItem: useCallback((item: any) => {
      dispatch({ type: 'SET_DRAGGED_ITEM', payload: item });
    }, []),

    addToHistory: useCallback((component: string) => {
      dispatch({ type: 'ADD_TO_HISTORY', payload: component });
    }, []),

    clearHistory: useCallback(() => {
      dispatch({ type: 'CLEAR_HISTORY' });
    }, []),

    copyToClipboard: useCallback((content: any) => {
      dispatch({ type: 'SET_CLIPBOARD_CONTENT', payload: content });
    }, []),

    clearClipboard: useCallback(() => {
      dispatch({ type: 'CLEAR_CLIPBOARD' });
    }, []),

    // Composite actions
    startEditing: useCallback((component: string) => {
      dispatch({ type: 'SELECT_COMPONENT', payload: component });
      dispatch({ type: 'SET_EDITING_CONTENT', payload: true });
    }, []),

    stopEditing: useCallback(() => {
      dispatch({ type: 'SET_EDITING_CONTENT', payload: false });
      dispatch({ type: 'SELECT_COMPONENT', payload: null });
    }, []),
  };

  return (
    <ContentContext.Provider value={{ state, dispatch, actions }}>
      {children}
    </ContentContext.Provider>
  );
}

// Hook to use Content context
export function useContent() {
  const context = useContext(ContentContext);
  if (!context) {
    throw new Error('useContent must be used within a ContentProvider');
  }
  return context;
}

export default ContentProvider;