/**
 * WYSIWYG Content Editor - Professional Rich Text Editor
 * Advanced content editor with media integration, formatting, and real-time preview
 */

'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Bold,
  Italic,
  Underline,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Quote,
  Link,
  Unlink,
  Image,
  Video,
  Music,
  Code,
  Code2,
  Type,
  Palette,
  Undo,
  Redo,
  Save,
  Eye,
  EyeOff,
  Settings,
  Maximize2,
  Minimize2,
  Plus,
  Minus,
  RotateCcw,
  Download,
  Upload,
  Zap,
  Hash,
  AtSign,
  Star,
  Heart,
  Calendar,
  MapPin,
  Phone,
  Mail,
  ExternalLink,
  Copy,
  Scissors,
  FileText,
  Heading1,
  Heading2,
  Heading3,
  Users
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useCMS } from '@/contexts/cms-provider';

// Text formatting options
const fontSizes = [
  { label: 'Small', value: '14px', class: 'text-sm' },
  { label: 'Normal', value: '16px', class: 'text-base' },
  { label: 'Large', value: '18px', class: 'text-lg' },
  { label: 'X-Large', value: '20px', class: 'text-xl' },
  { label: 'XX-Large', value: '24px', class: 'text-2xl' },
  { label: 'XXX-Large', value: '32px', class: 'text-3xl' },
];

const headingLevels = [
  { label: 'Paragraph', tag: 'p', class: 'text-base', icon: Type },
  { label: 'Heading 1', tag: 'h1', class: 'text-4xl font-bold', icon: Heading1 },
  { label: 'Heading 2', tag: 'h2', class: 'text-3xl font-bold', icon: Heading2 },
  { label: 'Heading 3', tag: 'h3', class: 'text-2xl font-bold', icon: Heading3 },
  { label: 'Quote', tag: 'blockquote', class: 'text-lg italic border-l-4 border-orange-500 pl-4', icon: Quote },
  { label: 'Code', tag: 'code', class: 'font-mono bg-gray-800 px-2 py-1 rounded', icon: Code },
];

// Content templates for band websites
const contentTemplates = [
  {
    id: 'band-bio',
    name: 'Band Biography',
    category: 'about',
    icon: Users,
    content: `<h2>About [Band Name]</h2>
<p>Founded in [Year], [Band Name] has been pushing the boundaries of [Genre] music with their innovative sound and electrifying performances.</p>
<p>The band consists of:</p>
<ul>
  <li><strong>[Member Name]</strong> - Lead Vocals & Guitar</li>
  <li><strong>[Member Name]</strong> - Bass Guitar</li>
  <li><strong>[Member Name]</strong> - Drums</li>
  <li><strong>[Member Name]</strong> - Keyboards</li>
</ul>
<p>With [Number] albums released and countless shows performed worldwide, [Band Name] continues to captivate audiences with their unique blend of [Musical Elements].</p>`
  },
  {
    id: 'album-release',
    name: 'Album Release',
    category: 'news',
    icon: Music,
    content: `<h2>New Album: "[Album Title]" Now Available</h2>
<p>We're thrilled to announce the release of our latest album, "<strong>[Album Title]</strong>", now available on all major streaming platforms.</p>
<p>This [Number]-track journey explores themes of [Themes] while showcasing our evolution as artists. Recorded at [Studio Name] with producer [Producer Name], this album represents our most mature work to date.</p>
<h3>Track Listing:</h3>
<ol>
  <li>[Track 1]</li>
  <li>[Track 2]</li>
  <li>[Track 3]</li>
</ol>
<p><a href="#listen">Listen now</a> and let us know what you think!</p>`
  },
  {
    id: 'tour-announcement',
    name: 'Tour Announcement',
    category: 'events',
    icon: Calendar,
    content: `<h2>[Tour Name] - Coming to a City Near You!</h2>
<p>Get ready for an unforgettable experience! We're hitting the road this [Season] for our biggest tour yet.</p>
<blockquote>
  <p>"This tour is going to be special. We can't wait to connect with our fans and share these new songs live." - [Band Member]</p>
</blockquote>
<h3>Tour Dates:</h3>
<ul>
  <li><strong>[Date]</strong> - [Venue], [City] - <a href="#tickets">Get Tickets</a></li>
  <li><strong>[Date]</strong> - [Venue], [City] - <a href="#tickets">Get Tickets</a></li>
  <li><strong>[Date]</strong> - [Venue], [City] - <a href="#tickets">Get Tickets</a></li>
</ul>
<p>Pre-sale tickets available now for fan club members. General sale starts [Date].</p>`
  },
  {
    id: 'press-release',
    name: 'Press Release',
    category: 'news',
    icon: FileText,
    content: `<h2>FOR IMMEDIATE RELEASE</h2>
<h3>[Band Name] [Achievement/Announcement]</h3>
<p><strong>[City, Date]</strong> - [Band Name] today announced [main news/achievement]. This [milestone/event] marks a significant moment in the band's [timeframe] career.</p>
<p>"[Quote from band member about the news]," said [Member Name], [Title] of [Band Name].</p>
<h3>About [Band Name]</h3>
<p>[Brief band description and achievements]</p>
<h3>Media Contact</h3>
<p><strong>[Contact Name]</strong><br>
[Email] | [Phone]<br>
[Website]</p>`
  }
];

interface WYSIWYGEditorProps {
  initialContent?: string;
  onContentChange?: (content: string) => void;
  onSave?: (content: string) => void;
  placeholder?: string;
  className?: string;
}

export function WYSIWYGEditor({ 
  initialContent = '', 
  onContentChange, 
  onSave,
  placeholder = "Start writing your content...",
  className = "" 
}: WYSIWYGEditorProps) {
  const { actions } = useCMS();
  const editorRef = useRef<HTMLDivElement>(null);
  const [content, setContent] = useState(initialContent);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [currentFormat, setCurrentFormat] = useState<string>('');
  const [history, setHistory] = useState<string[]>([initialContent]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [showLinkDialog, setShowLinkDialog] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkText, setLinkText] = useState('');
  const [wordCount, setWordCount] = useState(0);
  const [characterCount, setCharacterCount] = useState(0);

  // Update content when it changes
  useEffect(() => {
    if (editorRef.current) {
      const text = editorRef.current.textContent || '';
      setWordCount(text.trim().split(/\s+/).filter(word => word.length > 0).length);
      setCharacterCount(text.length);
    }
  }, [content]);

  // Execute formatting command
  const executeCommand = useCallback((command: string, value?: string) => {
    document.execCommand(command, false, value);
    
    if (editorRef.current) {
      const newContent = editorRef.current.innerHTML;
      setContent(newContent);
      onContentChange?.(newContent);
      
      // Add to history
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(newContent);
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
    }
  }, [history, historyIndex, onContentChange]);

  // Undo/Redo functionality
  const undo = useCallback(() => {
    if (historyIndex > 0) {
      const prevIndex = historyIndex - 1;
      const prevContent = history[prevIndex];
      setContent(prevContent);
      setHistoryIndex(prevIndex);
      
      if (editorRef.current) {
        editorRef.current.innerHTML = prevContent;
      }
      
      onContentChange?.(prevContent);
    }
  }, [history, historyIndex, onContentChange]);

  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      const nextContent = history[nextIndex];
      setContent(nextContent);
      setHistoryIndex(nextIndex);
      
      if (editorRef.current) {
        editorRef.current.innerHTML = nextContent;
      }
      
      onContentChange?.(nextContent);
    }
  }, [history, historyIndex, onContentChange]);

  // Handle content changes
  const handleContentChange = useCallback(() => {
    if (editorRef.current) {
      const newContent = editorRef.current.innerHTML;
      setContent(newContent);
      onContentChange?.(newContent);
    }
  }, [onContentChange]);

  // Insert template
  const insertTemplate = useCallback((template: typeof contentTemplates[0]) => {
    if (editorRef.current) {
      editorRef.current.innerHTML = template.content;
      setContent(template.content);
      onContentChange?.(template.content);
      
      actions.addNotification({
        type: 'success',
        title: 'Template Inserted',
        message: `${template.name} template has been inserted.`,
      });
    }
  }, [onContentChange, actions]);

  // Insert link
  const insertLink = useCallback(() => {
    if (linkUrl && linkText) {
      executeCommand('insertHTML', `<a href="${linkUrl}" class="text-orange-400 hover:text-orange-300 underline">${linkText}</a>`);
      setShowLinkDialog(false);
      setLinkUrl('');
      setLinkText('');
    }
  }, [linkUrl, linkText, executeCommand]);

  // Insert media placeholder
  const insertMedia = useCallback((type: 'image' | 'video' | 'audio') => {
    const mediaHtml = {
      image: '<div class="media-placeholder bg-gray-800 border-2 border-dashed border-gray-600 rounded-lg p-8 text-center my-4"><div class="text-gray-400"><svg class="w-12 h-12 mx-auto mb-2" fill="currentColor" viewBox="0 0 24 24"><path d="M21 19V5c0-1.1-.9-2-2-2H5c0-1.1-.9-2-2-2v16c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg><p>Click to insert image</p></div></div>',
      video: '<div class="media-placeholder bg-gray-800 border-2 border-dashed border-gray-600 rounded-lg p-8 text-center my-4"><div class="text-gray-400"><svg class="w-12 h-12 mx-auto mb-2" fill="currentColor" viewBox="0 0 24 24"><path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/></svg><p>Click to insert video</p></div></div>',
      audio: '<div class="media-placeholder bg-gray-800 border-2 border-dashed border-gray-600 rounded-lg p-8 text-center my-4"><div class="text-gray-400"><svg class="w-12 h-12 mx-auto mb-2" fill="currentColor" viewBox="0 0 24 24"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg><p>Click to insert audio</p></div></div>'
    };
    
    executeCommand('insertHTML', mediaHtml[type]);
  }, [executeCommand]);

  // Handle save
  const handleSave = useCallback(() => {
    onSave?.(content);
    
    actions.addNotification({
      type: 'success',
      title: 'Content Saved',
      message: 'Your content has been saved successfully.',
    });
  }, [content, onSave, actions]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeydown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 's':
            e.preventDefault();
            handleSave();
            break;
          case 'z':
            e.preventDefault();
            if (e.shiftKey) {
              redo();
            } else {
              undo();
            }
            break;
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
        }
      }
    };

    document.addEventListener('keydown', handleKeydown);
    return () => document.removeEventListener('keydown', handleKeydown);
  }, [handleSave, undo, redo, executeCommand]);

  return (
    <div className={`h-full flex flex-col bg-gray-950 ${isFullscreen ? 'fixed inset-0 z-50' : ''} ${className}`} data-testid="wysiwyg-editor">
      {/* Toolbar */}
      <div className="flex-shrink-0 bg-gray-900 border-b border-gray-800 p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white flex items-center">
            <FileText className="w-5 h-5 mr-2 text-orange-400" />
            Content Editor
          </h2>
          
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="text-gray-400 text-xs">
              {wordCount} words, {characterCount} characters
            </Badge>
            
            <Button
              onClick={() => setIsPreviewMode(!isPreviewMode)}
              variant={isPreviewMode ? 'default' : 'ghost'}
              size="sm"
            >
              {isPreviewMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </Button>
            
            <Button
              onClick={() => setIsFullscreen(!isFullscreen)}
              variant="ghost"
              size="sm"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </Button>
          </div>
        </div>

        {/* Formatting Toolbar */}
        {!isPreviewMode && (
          <div className="space-y-3">
            {/* Row 1: History & Text Formatting */}
            <div className="flex items-center space-x-2">
              <Button
                onClick={undo}
                disabled={historyIndex <= 0}
                variant="ghost"
                size="sm"
              >
                <Undo className="w-4 h-4" />
              </Button>
              <Button
                onClick={redo}
                disabled={historyIndex >= history.length - 1}
                variant="ghost"
                size="sm"
              >
                <Redo className="w-4 h-4" />
              </Button>

              <Separator orientation="vertical" className="h-6" />

              <select
                onChange={(e) => {
                  const level = headingLevels.find(h => h.tag === e.target.value);
                  if (level) {
                    executeCommand('formatBlock', level.tag);
                  }
                }}
                className="px-3 py-1 bg-gray-800 border border-gray-700 rounded text-white text-sm"
              >
                {headingLevels.map((level) => (
                  <option key={level.tag} value={level.tag}>
                    {level.label}
                  </option>
                ))}
              </select>

              <Separator orientation="vertical" className="h-6" />

              <Button
                onClick={() => executeCommand('bold')}
                variant="ghost"
                size="sm"
                className="font-bold"
              >
                <Bold className="w-4 h-4" />
              </Button>
              <Button
                onClick={() => executeCommand('italic')}
                variant="ghost"
                size="sm"
                className="italic"
              >
                <Italic className="w-4 h-4" />
              </Button>
              <Button
                onClick={() => executeCommand('underline')}
                variant="ghost"
                size="sm"
                className="underline"
              >
                <Underline className="w-4 h-4" />
              </Button>
              <Button
                onClick={() => executeCommand('strikeThrough')}
                variant="ghost"
                size="sm"
              >
                <Strikethrough className="w-4 h-4" />
              </Button>
            </div>

            {/* Row 2: Alignment & Lists */}
            <div className="flex items-center space-x-2">
              <Button
                onClick={() => executeCommand('justifyLeft')}
                variant="ghost"
                size="sm"
              >
                <AlignLeft className="w-4 h-4" />
              </Button>
              <Button
                onClick={() => executeCommand('justifyCenter')}
                variant="ghost"
                size="sm"
              >
                <AlignCenter className="w-4 h-4" />
              </Button>
              <Button
                onClick={() => executeCommand('justifyRight')}
                variant="ghost"
                size="sm"
              >
                <AlignRight className="w-4 h-4" />
              </Button>
              <Button
                onClick={() => executeCommand('justifyFull')}
                variant="ghost"
                size="sm"
              >
                <AlignJustify className="w-4 h-4" />
              </Button>

              <Separator orientation="vertical" className="h-6" />

              <Button
                onClick={() => executeCommand('insertUnorderedList')}
                variant="ghost"
                size="sm"
              >
                <List className="w-4 h-4" />
              </Button>
              <Button
                onClick={() => executeCommand('insertOrderedList')}
                variant="ghost"
                size="sm"
              >
                <ListOrdered className="w-4 h-4" />
              </Button>
              <Button
                onClick={() => executeCommand('formatBlock', 'blockquote')}
                variant="ghost"
                size="sm"
              >
                <Quote className="w-4 h-4" />
              </Button>

              <Separator orientation="vertical" className="h-6" />

              <Button
                onClick={() => setShowLinkDialog(true)}
                variant="ghost"
                size="sm"
              >
                <Link className="w-4 h-4" />
              </Button>
              <Button
                onClick={() => executeCommand('unlink')}
                variant="ghost"
                size="sm"
              >
                <Unlink className="w-4 h-4" />
              </Button>
            </div>

            {/* Row 3: Media & Templates */}
            <div className="flex items-center space-x-2">
              <Button
                onClick={() => insertMedia('image')}
                variant="ghost"
                size="sm"
              >
                <Image className="w-4 h-4" />
              </Button>
              <Button
                onClick={() => insertMedia('video')}
                variant="ghost"
                size="sm"
              >
                <Video className="w-4 h-4" />
              </Button>
              <Button
                onClick={() => insertMedia('audio')}
                variant="ghost"
                size="sm"
              >
                <Music className="w-4 h-4" />
              </Button>

              <Separator orientation="vertical" className="h-6" />

              <select
                value={selectedTemplate || ''}
                onChange={(e) => {
                  const template = contentTemplates.find(t => t.id === e.target.value);
                  if (template) {
                    insertTemplate(template);
                  }
                }}
                className="px-3 py-1 bg-gray-800 border border-gray-700 rounded text-white text-sm"
              >
                <option value="">Insert Template...</option>
                {contentTemplates.map((template) => (
                  <option key={template.id} value={template.id}>
                    {template.name}
                  </option>
                ))}
              </select>

              <Separator orientation="vertical" className="h-6" />

              <Button
                onClick={handleSave}
                variant="ghost"
                size="sm"
                className="text-orange-400 hover:text-orange-300"
              >
                <Save className="w-4 h-4 mr-2" />
                Save
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Editor Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Templates Sidebar */}
        {!isPreviewMode && (
          <div className="w-80 bg-gray-900 border-r border-gray-800 p-4 overflow-auto">
            <h3 className="text-sm font-medium text-white mb-3">Content Templates</h3>
            <div className="space-y-2">
              {contentTemplates.map((template) => (
                <Card 
                  key={template.id}
                  className="bg-gray-800 border-gray-700 cursor-pointer hover:bg-gray-750 transition-colors"
                  onClick={() => insertTemplate(template)}
                >
                  <CardContent className="p-3">
                    <div className="flex items-start space-x-3">
                      <div className="w-8 h-8 bg-orange-500/20 rounded-lg flex items-center justify-center">
                        <template.icon className="w-4 h-4 text-orange-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-white">{template.name}</div>
                        <div className="text-xs text-gray-400 mt-1">{template.category}</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Main Editor Area */}
        <div className="flex-1 flex flex-col">
          {isPreviewMode ? (
            /* Preview Mode */
            <div className="flex-1 overflow-auto p-8 bg-white text-black">
              <div 
                className="max-w-4xl mx-auto prose prose-lg"
                dangerouslySetInnerHTML={{ __html: content }}
              />
            </div>
          ) : (
            /* Editor Mode */
            <div className="flex-1 overflow-auto p-8">
              <div
                ref={editorRef}
                contentEditable
                className="min-h-full max-w-4xl mx-auto p-8 bg-white text-black rounded-lg shadow-lg focus:outline-none focus:ring-2 focus:ring-orange-500 prose prose-lg max-w-none"
                style={{ minHeight: '600px' }}
                onInput={handleContentChange}
                onKeyUp={handleContentChange}
                dangerouslySetInnerHTML={{ __html: content }}
                data-placeholder={placeholder}
              />
            </div>
          )}
        </div>
      </div>

      {/* Link Dialog */}
      <AnimatePresence>
        {showLinkDialog && (
          <motion.div
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-gray-900 rounded-lg p-6 w-96 border border-gray-800"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              <h3 className="text-lg font-semibold text-white mb-4">Insert Link</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-gray-400 block mb-2">Link Text</label>
                  <Input
                    value={linkText}
                    onChange={(e) => setLinkText(e.target.value)}
                    placeholder="Enter link text..."
                    className="bg-gray-800 border-gray-700 text-white"
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-400 block mb-2">URL</label>
                  <Input
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    placeholder="https://example.com"
                    className="bg-gray-800 border-gray-700 text-white"
                  />
                </div>
                <div className="flex justify-end space-x-3">
                  <Button
                    onClick={() => setShowLinkDialog(false)}
                    variant="ghost"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={insertLink}
                    disabled={!linkUrl || !linkText}
                    className="bg-orange-500 hover:bg-orange-600"
                  >
                    Insert Link
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Status Bar */}
      <div className="flex-shrink-0 bg-gray-900 border-t border-gray-800 px-4 py-2">
        <div className="flex items-center justify-between text-xs text-gray-400">
          <div className="flex items-center space-x-4">
            <span>Words: {wordCount}</span>
            <span>Characters: {characterCount}</span>
            <span>Mode: {isPreviewMode ? 'Preview' : 'Edit'}</span>
          </div>
          
          <div className="flex items-center space-x-4">
            <span>Ctrl+S to save</span>
            <span>Ctrl+Z to undo</span>
            <div className="w-2 h-2 bg-green-400 rounded-full" title="Auto-saved" />
          </div>
        </div>
      </div>
    </div>
  );
}