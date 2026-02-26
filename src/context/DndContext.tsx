import React, { createContext, useContext, useState, useCallback, ReactNode, useRef } from 'react';

interface DragItem {
  id: string;
  type: 'header' | 'leftPanel';
  index: number;
  data: Record<string, unknown>;
}

interface DropTarget {
  type: 'leftPanel' | 'header';
  index: number;
  element: HTMLElement;
}

interface DndContextType {
  // State
  draggedItem: DragItem | null;
  isDragging: boolean;
  dragStartPosition: { x: number; y: number } | null;
  
  // Actions
  setDraggedItem: (item: DragItem | null) => void;
  startDrag: (e: React.DragEvent | React.TouchEvent, item: DragItem) => void;
  updateDrag: (e: React.DragEvent | React.TouchEvent) => void;
  endDrag: (e?: React.DragEvent | React.TouchEvent) => void;
  
  // Drop target registration
  registerDropTarget: (target: DropTarget) => void;
  unregisterDropTarget: (target: DropTarget) => void;
  
  // Touch specific
  handleTouchStart: (e: React.TouchEvent, item: DragItem) => void;
  handleTouchMove: (e: React.TouchEvent) => void;
  handleTouchEnd: () => void;
}

const DndContext = createContext<DndContextType | undefined>(undefined);

interface DndProviderProps {
  children: ReactNode;
}

export const DndProvider: React.FC<DndProviderProps> = ({ children }) => {
  const [draggedItem, setDraggedItem] = useState<DragItem | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartPosition, setDragStartPosition] = useState<{ x: number; y: number } | null>(null);
  
  const dropTargetsRef = useRef<DropTarget[]>([]);
  const touchMoveHandlerRef = useRef<((e: TouchEvent) => void) | null>(null);
  const touchEndHandlerRef = useRef<(() => void) | null>(null);

  // Register drop targets
  const registerDropTarget = useCallback((target: DropTarget) => {
    dropTargetsRef.current.push(target);
  }, []);

  const unregisterDropTarget = useCallback((target: DropTarget) => {
    dropTargetsRef.current = dropTargetsRef.current.filter(
      t => !(t.type === target.type && t.index === target.index)
    );
  }, []);

  // Find drop target at position
  const findDropTargetAtPosition = useCallback((x: number, y: number): DropTarget | null => {
    const elements = document.elementsFromPoint(x, y);
    
    for (const element of elements) {
      const htmlElement = element as HTMLElement;
      const dropTarget = dropTargetsRef.current.find(target => 
        target.element.contains(htmlElement) || target.element === htmlElement
      );
      if (dropTarget) return dropTarget;
    }
    
    return null;
  }, []);

  // Mouse drag handlers
  const startDrag = useCallback((e: React.DragEvent | React.TouchEvent, item: DragItem) => {
    if ('dataTransfer' in e) {
      // Mouse drag
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('application/json', JSON.stringify({
        ...item.data,
        sourceIndex: item.index,
        source: item.type,
      }));
    }
    
    setDraggedItem(item);
    setIsDragging(true);
    
    if ('touches' in e) {
      // Touch start
      const touch = e.touches[0];
      setDragStartPosition({ x: touch.clientX, y: touch.clientY });
    }
  }, []);

  const updateDrag = useCallback((e: React.DragEvent | React.TouchEvent) => {
    if (!isDragging) return;
    
    if ('touches' in e) {
      // Touch move
      e.preventDefault();
      const touch = e.touches[0];
      
      // Find drop target under touch point
      const target = findDropTargetAtPosition(touch.clientX, touch.clientY);
      
      // Highlight drop target
      dropTargetsRef.current.forEach(t => {
        t.element.classList.remove('drop-zone-active');
      });
      
      if (target) {
        target.element.classList.add('drop-zone-active');
      }
    }
  }, [isDragging, findDropTargetAtPosition]);

  const endDrag = useCallback((e?: React.DragEvent | React.TouchEvent) => {
    if (!isDragging || !draggedItem) return;
    
    if (e && 'touches' in e) {
      // Touch end - find drop target and handle drop
      const touch = e.changedTouches[0];
      const target = findDropTargetAtPosition(touch.clientX, touch.clientY);
      
      if (target) {
        // Dispatch custom drop event
        const dropEvent = new CustomEvent('dnd-drop', {
          detail: {
            sourceItem: draggedItem,
            targetType: target.type,
            targetIndex: target.index,
          },
        });
        target.element.dispatchEvent(dropEvent);
      }
    }
    
    // Remove highlights
    dropTargetsRef.current.forEach(t => {
      t.element.classList.remove('drop-zone-active');
    });
    
    setIsDragging(false);
    setDraggedItem(null);
    setDragStartPosition(null);
  }, [isDragging, draggedItem, findDropTargetAtPosition]);

  // Touch handlers
  const handleTouchStart = useCallback((e: React.TouchEvent, item: DragItem) => {
    e.preventDefault();
    startDrag(e, item);
    
    // Setup global touch handlers
    const touchMoveHandler = (touchEvent: TouchEvent) => {
      touchEvent.preventDefault();
      updateDrag(touchEvent as unknown as React.TouchEvent);
    };
    
    const touchEndHandler = () => {
      endDrag();
      document.removeEventListener('touchmove', touchMoveHandler);
      document.removeEventListener('touchend', touchEndHandler);
      document.removeEventListener('touchcancel', touchEndHandler);
    };
    
    document.addEventListener('touchmove', touchMoveHandler, { passive: false });
    document.addEventListener('touchend', touchEndHandler);
    document.addEventListener('touchcancel', touchEndHandler);
    
    touchMoveHandlerRef.current = touchMoveHandler;
    touchEndHandlerRef.current = touchEndHandler;
  }, [startDrag, updateDrag, endDrag]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    updateDrag(e);
  }, [updateDrag]);

  const handleTouchEnd = useCallback(() => {
    endDrag();
    
    // Cleanup
    if (touchMoveHandlerRef.current) {
      document.removeEventListener('touchmove', touchMoveHandlerRef.current);
    }
    if (touchEndHandlerRef.current) {
      document.removeEventListener('touchend', touchEndHandlerRef.current);
      document.removeEventListener('touchcancel', touchEndHandlerRef.current);
    }
  }, [endDrag]);

  const value = {
    draggedItem,
    isDragging,
    dragStartPosition,
    setDraggedItem,
    startDrag,
    updateDrag,
    endDrag,
    registerDropTarget,
    unregisterDropTarget,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
  };

  return (
    <DndContext.Provider value={value}>
      {children}
    </DndContext.Provider>
  );
};

export const useDnd = (): DndContextType => {
  const context = useContext(DndContext);
  if (!context) {
    throw new Error('useDnd must be used within a DndProvider');
  }
  return context;
};