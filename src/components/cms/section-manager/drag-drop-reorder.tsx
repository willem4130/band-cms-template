/**
 * Drag & Drop Section Reordering UI Component
 * Professional drag-and-drop interface for section management
 */

"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from "@hello-pangea/dnd";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  GripVertical,
  Eye,
  EyeOff,
  Settings,
  Copy,
  Trash2,
  MoreVertical,
  CheckCircle,
  AlertCircle,
  Clock,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

// Section item interface
export interface SectionItem {
  id: string;
  type: string;
  title: string;
  isEnabled: boolean;
  sortOrder: number;
  status: "draft" | "published" | "needs-review";
  lastModified: Date;
  hasUnsavedChanges?: boolean;
  template?: string;
  estimatedSetupTime?: number;
  metadata?: Record<string, unknown>;
}

interface DragDropReorderProps {
  sections: SectionItem[];
  onReorder: (sections: SectionItem[]) => void;
  onToggleEnabled: (sectionId: string, enabled: boolean) => void;
  onEditSection: (sectionId: string) => void;
  onDuplicateSection: (sectionId: string) => void;
  onDeleteSection: (sectionId: string) => void;
  className?: string;
  disabled?: boolean;
  showPreview?: boolean;
}

// Section type icons mapping
const SECTION_ICONS = {
  hero: "🎯",
  about: "👥",
  music: "🎵",
  gallery: "📸",
  video: "🎬",
  tours: "📅",
  news: "📰",
  contact: "📧",
  store: "🛍️",
  press: "📄",
};

// Section status configurations
const STATUS_CONFIG = {
  draft: {
    icon: Clock,
    color: "text-yellow-600",
    bgColor: "bg-yellow-100",
    label: "Draft",
  },
  published: {
    icon: CheckCircle,
    color: "text-green-600",
    bgColor: "bg-green-100",
    label: "Published",
  },
  "needs-review": {
    icon: AlertCircle,
    color: "text-orange-600",
    bgColor: "bg-orange-100",
    label: "Needs Review",
  },
};

export function DragDropReorder({
  sections,
  onReorder,
  onToggleEnabled,
  onEditSection,
  onDuplicateSection,
  onDeleteSection,
  className,
  disabled = false,
  showPreview = true,
}: DragDropReorderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [localSections, setLocalSections] = useState(sections);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const reorderTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Update local state when props change
  useEffect(() => {
    setLocalSections(sections);
    setHasUnsavedChanges(false);
  }, [sections]);

  // Auto-save changes after a delay
  useEffect(() => {
    if (hasUnsavedChanges) {
      if (reorderTimeoutRef.current) {
        clearTimeout(reorderTimeoutRef.current);
      }

      reorderTimeoutRef.current = setTimeout(() => {
        onReorder(localSections);
        setHasUnsavedChanges(false);
      }, 500); // 500ms delay for auto-save
    }

    return () => {
      if (reorderTimeoutRef.current) {
        clearTimeout(reorderTimeoutRef.current);
      }
    };
  }, [hasUnsavedChanges, localSections, onReorder]);

  const handleDragStart = useCallback(() => {
    setIsDragging(true);
  }, []);

  const handleDragEnd = useCallback(
    (result: DropResult) => {
      setIsDragging(false);

      const { destination, source } = result;

      // No destination or dropped in same position
      if (!destination || destination.index === source.index) {
        return;
      }

      // Reorder sections
      const newSections = Array.from(localSections);
      const [removed] = newSections.splice(source.index, 1);
      newSections.splice(destination.index, 0, removed);

      // Update sort orders
      const updatedSections = newSections.map((section, index) => ({
        ...section,
        sortOrder: index,
        hasUnsavedChanges: true,
      }));

      setLocalSections(updatedSections);
      setHasUnsavedChanges(true);
    },
    [localSections],
  );

  const handleToggleEnabled = useCallback(
    (sectionId: string, enabled: boolean) => {
      onToggleEnabled(sectionId, enabled);

      // Update local state immediately for responsive UI
      setLocalSections((prev) =>
        prev.map((section) =>
          section.id === sectionId
            ? { ...section, isEnabled: enabled, hasUnsavedChanges: true }
            : section,
        ),
      );
    },
    [onToggleEnabled],
  );

  const formatLastModified = (date: Date): string => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString();
  };

  const SectionCard = ({
    section,
    index,
  }: {
    section: SectionItem;
    index: number;
  }) => {
    const statusConfig = STATUS_CONFIG[section.status];
    const StatusIcon = statusConfig.icon;
    const sectionIcon =
      SECTION_ICONS[section.type as keyof typeof SECTION_ICONS] || "📄";

    return (
      <Draggable
        draggableId={section.id}
        index={index}
        isDragDisabled={disabled}
      >
        {(provided, snapshot) => (
          <Card
            ref={provided.innerRef}
            {...provided.draggableProps}
            className={cn(
              "transition-all duration-200 hover:shadow-md",
              snapshot.isDragging && "shadow-lg rotate-1 scale-105",
              !section.isEnabled && "opacity-60",
              section.hasUnsavedChanges &&
                "ring-2 ring-blue-500 ring-opacity-50",
              className,
            )}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {/* Drag handle */}
                  <div
                    {...provided.dragHandleProps}
                    className={cn(
                      "p-1 rounded cursor-grab active:cursor-grabbing",
                      "hover:bg-gray-100 transition-colors",
                      disabled && "cursor-not-allowed opacity-50",
                    )}
                  >
                    <GripVertical className="h-4 w-4 text-gray-500" />
                  </div>

                  {/* Section icon */}
                  <div className="text-lg">{sectionIcon}</div>

                  {/* Section info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <h3 className="font-medium text-sm truncate">
                        {section.title}
                      </h3>

                      {section.hasUnsavedChanges && (
                        <Badge variant="outline" className="text-xs">
                          Unsaved
                        </Badge>
                      )}
                    </div>

                    <div className="flex items-center space-x-2 mt-1">
                      <Badge variant="secondary" className="text-xs">
                        {section.type}
                      </Badge>

                      <div
                        className={cn(
                          "flex items-center space-x-1 px-2 py-0.5 rounded-full text-xs",
                          statusConfig.bgColor,
                        )}
                      >
                        <StatusIcon
                          className={cn("h-3 w-3", statusConfig.color)}
                        />
                        <span className={statusConfig.color}>
                          {statusConfig.label}
                        </span>
                      </div>

                      {section.template && (
                        <Badge variant="outline" className="text-xs">
                          Template: {section.template}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center space-x-2">
                  {/* Visibility toggle */}
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={section.isEnabled}
                      onCheckedChange={(checked) =>
                        handleToggleEnabled(section.id, checked)
                      }
                      disabled={disabled}
                    />
                    {section.isEnabled ? (
                      <Eye className="h-4 w-4 text-green-600" />
                    ) : (
                      <EyeOff className="h-4 w-4 text-gray-400" />
                    )}
                  </div>

                  {/* More actions menu */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => onEditSection(section.id)}
                        className="flex items-center space-x-2"
                      >
                        <Settings className="h-4 w-4" />
                        <span>Edit Section</span>
                      </DropdownMenuItem>

                      <DropdownMenuItem
                        onClick={() => onDuplicateSection(section.id)}
                        className="flex items-center space-x-2"
                      >
                        <Copy className="h-4 w-4" />
                        <span>Duplicate</span>
                      </DropdownMenuItem>

                      <DropdownMenuSeparator />

                      <DropdownMenuItem
                        onClick={() => onDeleteSection(section.id)}
                        className="flex items-center space-x-2 text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                        <span>Delete</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </CardHeader>

            {showPreview && (
              <CardContent className="pt-0">
                <Separator className="mb-3" />
                <div className="text-xs text-gray-500 space-y-1">
                  <div>
                    Last modified: {formatLastModified(section.lastModified)}
                  </div>
                  {section.estimatedSetupTime && (
                    <div>Setup time: ~{section.estimatedSetupTime} min</div>
                  )}
                  <div>Order: {section.sortOrder + 1}</div>
                </div>
              </CardContent>
            )}
          </Card>
        )}
      </Draggable>
    );
  };

  return (
    <div className={cn("space-y-4", className)}>
      {/* Header with status */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <h2 className="text-lg font-semibold">Section Order</h2>
          <Badge variant="outline">
            {localSections.filter((s) => s.isEnabled).length} of{" "}
            {localSections.length} active
          </Badge>
        </div>

        {hasUnsavedChanges && (
          <div className="flex items-center space-x-2 text-sm text-blue-600">
            <Clock className="h-4 w-4" />
            <span>Auto-saving...</span>
          </div>
        )}
      </div>

      {/* Drag and drop container */}
      <DragDropContext onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <Droppable droppableId="sections">
          {(provided, snapshot) => (
            <div
              {...provided.droppableProps}
              ref={provided.innerRef}
              className={cn(
                "space-y-3 min-h-[200px] p-4 rounded-lg border-2 border-dashed",
                snapshot.isDraggingOver
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-200 bg-gray-50",
                isDragging && "bg-blue-50",
                disabled && "opacity-50 pointer-events-none",
              )}
            >
              {localSections.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <div className="text-4xl mb-2">📄</div>
                  <p>No sections yet</p>
                  <p className="text-sm">
                    Add sections to start building your website
                  </p>
                </div>
              ) : (
                localSections.map((section, index) => (
                  <SectionCard
                    key={section.id}
                    section={section}
                    index={index}
                  />
                ))
              )}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>

      {/* Instructions */}
      {!disabled && localSections.length > 0 && (
        <div className="text-xs text-gray-500 text-center">
          Drag sections to reorder • Toggle visibility with switches • Use menu
          for more options
        </div>
      )}
    </div>
  );
}

// Utility function to create a section item from raw data
export function createSectionItem(
  rawSection: Partial<SectionItem> & { id?: string },
): SectionItem {
  return {
    id: rawSection.id || `section-${Date.now()}`,
    type: rawSection.type || "about",
    title: rawSection.title || "Untitled Section",
    isEnabled: rawSection.isEnabled ?? true,
    sortOrder: rawSection.sortOrder || 0,
    status: rawSection.status || "draft",
    lastModified: rawSection.lastModified
      ? new Date(rawSection.lastModified)
      : new Date(),
    hasUnsavedChanges: rawSection.hasUnsavedChanges || false,
    template: rawSection.template,
    estimatedSetupTime: rawSection.estimatedSetupTime,
    metadata: rawSection.metadata || {},
  };
}

// Hook for managing section reordering state
export function useSectionReordering(initialSections: SectionItem[]) {
  const [sections, setSections] = useState(initialSections);
  const [isReordering, setIsReordering] = useState(false);

  const reorderSections = useCallback((newSections: SectionItem[]) => {
    setSections(newSections);
  }, []);

  const toggleSectionEnabled = useCallback(
    (sectionId: string, enabled: boolean) => {
      setSections((prev) =>
        prev.map((section) =>
          section.id === sectionId
            ? { ...section, isEnabled: enabled }
            : section,
        ),
      );
    },
    [],
  );

  const addSection = useCallback((newSection: SectionItem) => {
    setSections((prev) => [
      ...prev,
      {
        ...newSection,
        sortOrder: prev.length,
      },
    ]);
  }, []);

  const removeSection = useCallback((sectionId: string) => {
    setSections((prev) => {
      const filtered = prev.filter((section) => section.id !== sectionId);
      // Reorder remaining sections
      return filtered.map((section, index) => ({
        ...section,
        sortOrder: index,
      }));
    });
  }, []);

  const duplicateSection = useCallback((sectionId: string) => {
    setSections((prev) => {
      const sectionToDuplicate = prev.find((s) => s.id === sectionId);
      if (!sectionToDuplicate) return prev;

      const duplicated: SectionItem = {
        ...sectionToDuplicate,
        id: `${sectionToDuplicate.id}-copy-${Date.now()}`,
        title: `${sectionToDuplicate.title} (Copy)`,
        sortOrder: sectionToDuplicate.sortOrder + 1,
        status: "draft",
        lastModified: new Date(),
        hasUnsavedChanges: true,
      };

      // Insert after original section
      const newSections = [...prev];
      newSections.splice(sectionToDuplicate.sortOrder + 1, 0, duplicated);

      // Update sort orders
      return newSections.map((section, index) => ({
        ...section,
        sortOrder: index,
      }));
    });
  }, []);

  return {
    sections,
    isReordering,
    setIsReordering,
    reorderSections,
    toggleSectionEnabled,
    addSection,
    removeSection,
    duplicateSection,
  };
}
