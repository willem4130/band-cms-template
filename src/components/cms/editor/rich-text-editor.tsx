/**
 * Rich Text Editor - Professional WYSIWYG Editor
 * Production-ready editor with full formatting capabilities
 */

'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  Bold, 
  Italic, 
  Underline, 
  AlignLeft, 
  AlignCenter, 
  AlignRight,
  List,
  ListOrdered,
  Link,
  Image,
  Quote,
  Code,
  Heading1,
  Heading2,
  Heading3,
  Undo,
  Redo,
  Type,
  Palette
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCMS } from '@/contexts/cms-provider';

interface RichTextEditorProps {
  content: string;
  onChange: (content: string) => void;
  placeholder?: string;
  className?: string;
}

const formatButtons = [
  { 
    command: 'bold', 
    icon: Bold, 
    title: 'Bold (Ctrl+B)',
    shortcut: 'Ctrl+B'
  },
  { 
    command: 'italic', 
    icon: Italic, 
    title: 'Italic (Ctrl+I)',
    shortcut: 'Ctrl+I'
  },
  { 
    command: 'underline', 
    icon: Underline, 
    title: 'Underline (Ctrl+U)',
    shortcut: 'Ctrl+U'
  },
];

const alignButtons = [
  { 
    command: 'justifyLeft', 
    icon: AlignLeft, 
    title: 'Align Left'
  },
  { 
    command: 'justifyCenter', 
    icon: AlignCenter, 
    title: 'Align Center'
  },
  { 
    command: 'justifyRight', 
    icon: AlignRight, 
    title: 'Align Right'
  },
];

const listButtons = [
  { 
    command: 'insertUnorderedList', 
    icon: List, 
    title: 'Bullet List'
  },
  { 
    command: 'insertOrderedList', 
    icon: ListOrdered, 
    title: 'Numbered List'
  },
];

const headingButtons = [
  { 
    command: 'formatBlock', 
    value: 'h1',
    icon: Heading1, 
    title: 'Heading 1'
  },
  { 
    command: 'formatBlock', 
    value: 'h2',
    icon: Heading2, 
    title: 'Heading 2'
  },
  { 
    command: 'formatBlock', 
    value: 'h3',
    icon: Heading3, 
    title: 'Heading 3'
  },
];

export function RichTextEditor({ 
  content, 
  onChange, 
  placeholder = "Start writing...",
  className = ""
}: RichTextEditorProps) {
  const { actions } = useCMS();
  const [isEditorFocused, setIsEditorFocused] = useState(false);
  const editorRef = React.useRef<HTMLDivElement>(null);

  const executeCommand = useCallback((command: string, value?: string) => {
    document.execCommand(command, false, value);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
      actions.markUnsavedChanges();
    }
  }, [onChange, actions]);

  const handleInput = useCallback(() => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
      actions.markUnsavedChanges();
    }
  }, [onChange, actions]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    // Handle keyboard shortcuts
    if (e.ctrlKey || e.metaKey) {
      switch (e.key) {
        case 'b':
          e.preventDefault();
          executeCommand('bold');
          break;
        case 'i':
          e.preventDefault();
          executeCommand('italic');
          break;
        case 'u':
          e.preventDefault();
          executeCommand('underline');
          break;
        case 'z':
          e.preventDefault();
          if (e.shiftKey) {
            executeCommand('redo');
          } else {
            executeCommand('undo');
          }
          break;
      }
    }
  }, [executeCommand]);

  const insertLink = useCallback(() => {
    const url = prompt('Enter URL:');
    if (url) {
      executeCommand('createLink', url);
    }
  }, [executeCommand]);

  const insertImage = useCallback(() => {
    actions.toggleMediaLibrary(true);
  }, [actions]);

  const currentFormats = useMemo(() => {
    const formats = new Set<string>();
    
    if (document.queryCommandState('bold')) formats.add('bold');
    if (document.queryCommandState('italic')) formats.add('italic');
    if (document.queryCommandState('underline')) formats.add('underline');
    
    return formats;
  }, []);

  React.useEffect(() => {
    if (editorRef.current && content !== editorRef.current.innerHTML) {
      editorRef.current.innerHTML = content || '';
    }
  }, [content]);

  return (
    <div className={`bg-gray-900 rounded-lg border border-gray-700 overflow-hidden ${className}`}>
      {/* Toolbar */}
      <div className="flex items-center gap-1 p-3 border-b border-gray-700 bg-gray-950/50">
        {/* Undo/Redo */}
        <div className="flex items-center gap-1 pr-3 border-r border-gray-700">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => executeCommand('undo')}
            title="Undo (Ctrl+Z)"
            className="h-8 w-8 p-0 hover:bg-gray-800"
          >
            <Undo className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => executeCommand('redo')}
            title="Redo (Ctrl+Shift+Z)"
            className="h-8 w-8 p-0 hover:bg-gray-800"
          >
            <Redo className="w-4 h-4" />
          </Button>
        </div>

        {/* Headings */}
        <div className="flex items-center gap-1 pr-3 border-r border-gray-700">
          {headingButtons.map((button) => {
            const Icon = button.icon;
            return (
              <Button
                key={button.value}
                variant="ghost"
                size="sm"
                onClick={() => executeCommand(button.command, button.value)}
                title={button.title}
                className="h-8 w-8 p-0 hover:bg-gray-800"
              >
                <Icon className="w-4 h-4" />
              </Button>
            );
          })}
        </div>

        {/* Text Formatting */}
        <div className="flex items-center gap-1 pr-3 border-r border-gray-700">
          {formatButtons.map((button) => {
            const Icon = button.icon;
            const isActive = currentFormats.has(button.command);
            return (
              <Button
                key={button.command}
                variant="ghost"
                size="sm"
                onClick={() => executeCommand(button.command)}
                title={button.title}
                className={`h-8 w-8 p-0 hover:bg-gray-800 ${
                  isActive ? 'bg-orange-500/20 text-orange-400' : ''
                }`}
              >
                <Icon className="w-4 h-4" />
              </Button>
            );
          })}
        </div>

        {/* Alignment */}
        <div className="flex items-center gap-1 pr-3 border-r border-gray-700">
          {alignButtons.map((button) => {
            const Icon = button.icon;
            return (
              <Button
                key={button.command}
                variant="ghost"
                size="sm"
                onClick={() => executeCommand(button.command)}
                title={button.title}
                className="h-8 w-8 p-0 hover:bg-gray-800"
              >
                <Icon className="w-4 h-4" />
              </Button>
            );
          })}
        </div>

        {/* Lists */}
        <div className="flex items-center gap-1 pr-3 border-r border-gray-700">
          {listButtons.map((button) => {
            const Icon = button.icon;
            return (
              <Button
                key={button.command}
                variant="ghost"
                size="sm"
                onClick={() => executeCommand(button.command)}
                title={button.title}
                className="h-8 w-8 p-0 hover:bg-gray-800"
              >
                <Icon className="w-4 h-4" />
              </Button>
            );
          })}
        </div>

        {/* Insert */}
        <div className="flex items-center gap-1 pr-3 border-r border-gray-700">
          <Button
            variant="ghost"
            size="sm"
            onClick={insertLink}
            title="Insert Link"
            className="h-8 w-8 p-0 hover:bg-gray-800"
          >
            <Link className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={insertImage}
            title="Insert Image"
            className="h-8 w-8 p-0 hover:bg-gray-800"
          >
            <Image className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => executeCommand('formatBlock', 'blockquote')}
            title="Quote"
            className="h-8 w-8 p-0 hover:bg-gray-800"
          >
            <Quote className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => executeCommand('formatBlock', 'pre')}
            title="Code Block"
            className="h-8 w-8 p-0 hover:bg-gray-800"
          >
            <Code className="w-4 h-4" />
          </Button>
        </div>

        {/* Format Painter and Colors */}
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              const color = prompt('Enter hex color (e.g., #ff6b35):');
              if (color) {
                executeCommand('foreColor', color);
              }
            }}
            title="Text Color"
            className="h-8 w-8 p-0 hover:bg-gray-800"
          >
            <Palette className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Editor */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className={`relative ${isEditorFocused ? 'ring-2 ring-orange-500/20' : ''}`}
      >
        <div
          ref={editorRef}
          contentEditable
          onInput={handleInput}
          onFocus={() => setIsEditorFocused(true)}
          onBlur={() => setIsEditorFocused(false)}
          onKeyDown={handleKeyDown}
          className="min-h-[300px] max-h-[600px] overflow-y-auto p-4 text-white focus:outline-none"
          style={{
            lineHeight: '1.6',
            fontSize: '14px',
          }}
          suppressContentEditableWarning={true}
        />
        
        {/* Placeholder */}
        {!content && (
          <div className="absolute top-4 left-4 text-gray-500 pointer-events-none">
            {placeholder}
          </div>
        )}
      </motion.div>

      {/* Status Bar */}
      <div className="px-4 py-2 bg-gray-950/50 border-t border-gray-700 text-xs text-gray-400 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <span>Words: {content.replace(/<[^>]*>/g, '').split(/\s+/).filter(Boolean).length}</span>
          <span>Characters: {content.replace(/<[^>]*>/g, '').length}</span>
        </div>
        <div className="text-gray-500">
          Press Ctrl+S to save
        </div>
      </div>
    </div>
  );
}