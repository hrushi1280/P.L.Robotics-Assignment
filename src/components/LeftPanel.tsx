import React, { useCallback } from 'react';
import { Fruit } from '../types';

interface LeftPanelProps {
  selectedFruits: Fruit[];
  activeFruit: Fruit | null;
  onFruitClick: (fruit: Fruit) => void;
  onDrop: (fruit: Fruit) => void;
  onReorder: (fromIndex: number, toIndex: number) => void;
  onRemoveFruit?: (fruitId: string) => void;
  onCloseMobile?: () => void;
}

export const LeftPanel: React.FC<LeftPanelProps> = ({
  selectedFruits,
  activeFruit,
  onFruitClick,
  onDrop,
  onReorder,
  onRemoveFruit,
  onCloseMobile,
}) => {
  // Handle drag over for drop zone
  const handleDragOver = useCallback((event: React.DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  // Handle drop from header to left panel
  const handleDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>): void => {
      event.preventDefault();
      
      try {
        const jsonData = event.dataTransfer.getData('application/json');
        if (!jsonData) return;

        const data = JSON.parse(jsonData);
        
        if (data.source === 'header') {
          const fruit: Fruit = {
            id: data.id,
            name: data.name,
            class: data.class,
            colour: data.colour,
            speciality: data.speciality,
            image: data.image,
            displayColor: data.displayColor,
          };
          onDrop(fruit);
        }
      } catch (error) {
        console.error('Failed to parse drop data:', error);
      }
    },
    [onDrop]
  );

  // Handle drag start for reordering within left panel
  const handleDragStart = useCallback(
    (event: React.DragEvent<HTMLButtonElement>, index: number): void => {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData(
        'application/json',
        JSON.stringify({
          sourceIndex: index,
          source: 'leftPanel',
          fruitId: selectedFruits[index].id,
        })
      );
    },
    [selectedFruits]
  );

  // Handle drag over for reordering
  const handleDragOverButton = useCallback((event: React.DragEvent<HTMLButtonElement>): void => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  // Handle drop for reordering within left panel
  const handleDropButton = useCallback(
    (event: React.DragEvent<HTMLButtonElement>, targetIndex: number): void => {
      event.preventDefault();
      
      try {
        const jsonData = event.dataTransfer.getData('application/json');
        if (!jsonData) return;

        const data = JSON.parse(jsonData);

        if (data.source === 'leftPanel' && typeof data.sourceIndex === 'number') {
          const sourceIndex = data.sourceIndex;
          if (sourceIndex !== targetIndex) {
            onReorder(sourceIndex, targetIndex);
          }
        }
      } catch (error) {
        console.error('Failed to parse drop data:', error);
      }
    },
    [onReorder]
  );

  // Handle fruit click
  const handleButtonClick = useCallback(
    (fruit: Fruit) => {
      onFruitClick(fruit);
      if (onCloseMobile) {
        onCloseMobile();
      }
    },
    [onFruitClick, onCloseMobile]
  );

  // Handle remove fruit
  const handleRemoveClick = useCallback(
    (e: React.MouseEvent, fruitId: string) => {
      e.stopPropagation();
      if (onRemoveFruit) {
        onRemoveFruit(fruitId);
      }
    },
    [onRemoveFruit]
  );

  return (
    <aside className="w-80 h-full bg-gray-50 dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 flex flex-col transition-colors shadow-xl">
      {/* Header */}
      <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
              Selected Fruits
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-1">
              {selectedFruits.length} {selectedFruits.length === 1 ? 'fruit' : 'fruits'} selected
            </p>
          </div>
          
          {onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="md:hidden p-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              aria-label="Close menu"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2 sm:space-y-3"
        role="region"
        aria-label="Drop zone - drag and drop fruits here"
      >
        {selectedFruits.length === 0 ? (
          <div className="h-full flex items-center justify-center min-h-[200px]">
            <div className="text-center px-4">
              <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                <svg className="w-8 h-8 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <p className="text-gray-400 dark:text-gray-500 text-sm">
                Drag and drop fruits here
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                or click reset to start over
              </p>
            </div>
          </div>
        ) : (
          selectedFruits.map((fruit, index) => (
            <button
              key={fruit.id}
              draggable
              onDragStart={(event) => handleDragStart(event, index)}
              onDragOver={handleDragOverButton}
              onDrop={(event) => handleDropButton(event, index)}
              onClick={() => handleButtonClick(fruit)}
              className={`
                w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg font-medium text-white 
                transition-all hover:shadow-lg focus:outline-none focus:ring-2 
                focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900
                active:scale-[0.99] cursor-move text-sm sm:text-base group
                ${activeFruit?.id === fruit.id
                  ? 'ring-4 ring-blue-300 dark:ring-blue-700 shadow-lg scale-[1.02]'
                  : ''
                }
              `}
              style={{ backgroundColor: fruit.displayColor }}
              aria-label={`Select ${fruit.name}`}
              aria-pressed={activeFruit?.id === fruit.id}
            >
              <div className="flex items-center justify-between">
                <span>{fruit.name}</span>
                <div className="flex items-center gap-2">
                  {/* Drag indicator */}
                  <svg className="w-4 h-4 opacity-50 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  {/* Remove button */}
                  {onRemoveFruit && (
                    <button
                      onClick={(e) => handleRemoveClick(e, fruit.id)}
                      className="p-1 hover:bg-white/20 rounded-full transition-colors"
                      aria-label={`Remove ${fruit.name}`}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>
            </button>
          ))
        )}
      </div>

      {/* Footer with drag instructions */}
      {selectedFruits.length > 0 && (
        <div className="p-3 border-t border-gray-200 dark:border-gray-700">
          <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
            Drag fruits to reorder or drop new ones from header
          </p>
        </div>
      )}
    </aside>
  );
};

LeftPanel.displayName = 'LeftPanel';