import React, { useCallback, useRef } from 'react';
import { Fruit } from '../types';
import { useTheme } from '../context/ThemeContext';

interface FruitHeaderProps {
  fruits: Fruit[];
  onReorder: (fromIndex: number, toIndex: number) => void;
  onReset: () => void;
  isMobileMenuOpen?: boolean;
  onToggleMobileMenu?: () => void;
}

export const FruitHeader: React.FC<FruitHeaderProps> = ({
  fruits,
  onReorder,
  onReset,
  isMobileMenuOpen,
  onToggleMobileMenu,
}) => {
  const { theme, toggleTheme } = useTheme();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Handle drag start from header
  const handleDragStart = useCallback(
    (event: React.DragEvent<HTMLDivElement>, fruit: Fruit, index: number): void => {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('application/json', JSON.stringify({
        id: fruit.id,
        name: fruit.name,
        class: fruit.class,
        colour: fruit.colour,
        speciality: fruit.speciality,
        image: fruit.image,
        displayColor: fruit.displayColor,
        sourceIndex: index,
        source: 'header',
      }));
      
      // Set drag image style
      event.dataTransfer.effectAllowed = 'move';
      
      // Optional: Set custom drag cursor
      if (event.dataTransfer.setDragImage) {
        const dragElement = event.currentTarget.cloneNode(true) as HTMLElement;
        dragElement.style.position = 'absolute';
        dragElement.style.top = '-1000px';
        dragElement.style.opacity = '0.8';
        dragElement.style.transform = 'scale(1.1)';
        document.body.appendChild(dragElement);
        event.dataTransfer.setDragImage(dragElement, 20, 20);
        setTimeout(() => document.body.removeChild(dragElement), 0);
      }
    },
    []
  );

  // Handle drag over for reordering
  const handleDragOver = useCallback((event: React.DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  // Handle drop for reordering within header
  const handleDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>, targetIndex: number): void => {
      event.preventDefault();
      
      try {
        const jsonData = event.dataTransfer.getData('application/json');
        if (!jsonData) return;

        const data = JSON.parse(jsonData);
        
        if (data.source === 'header' && typeof data.sourceIndex === 'number') {
          const sourceIndex = data.sourceIndex;
          if (sourceIndex !== targetIndex) {
            onReorder(sourceIndex, targetIndex);
          }
        }
      } catch (error) {
        console.error('Failed to parse drag data:', error);
      }
    },
    [onReorder]
  );

  return (
    <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm transition-colors flex-shrink-0">
      <div className="px-4 sm:px-6 py-4 sm:py-6">
        {/* Header Top Bar */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            {/* Mobile Menu Button */}
            <button
              onClick={onToggleMobileMenu}
              className="md:hidden p-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              aria-label="Toggle menu"
              type="button"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {isMobileMenuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>

            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">
              <span className="hidden sm:inline">Drag fruits to reorder or drop into left panel</span>
              <span className="sm:hidden">Drag to reorder</span>
            </p>
          </div>
          
          <div className="flex gap-2">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              type="button"
            >
              {theme === 'light' ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              )}
            </button>

            {/* Reset Button */}
            <button
              onClick={onReset}
              className="px-3 sm:px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 flex items-center gap-1 sm:gap-2 text-sm sm:text-base"
              type="button"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <span className="hidden xs:inline">Reset</span>
            </button>
          </div>
        </div>

        {/* Fruits Container */}
        <div 
          ref={scrollContainerRef}
          className="relative overflow-x-auto pb-2 sm:pb-0 scrollbar-hide"
        >
          <div className="flex gap-2 sm:gap-3 sm:flex-wrap">
            {fruits.map((fruit, index) => (
              <div
                key={fruit.id}
                draggable
                onDragStart={(event) => handleDragStart(event, fruit, index)}
                onDragOver={handleDragOver}
                onDrop={(event) => handleDrop(event, index)}
                className="flex-shrink-0 px-4 sm:px-6 py-2 sm:py-3 rounded-full font-medium text-white cursor-move transition-all hover:scale-105 hover:shadow-lg active:scale-95 select-none text-sm sm:text-base shadow-md"
                style={{ backgroundColor: fruit.displayColor }}
                role="button"
                tabIndex={0}
                aria-label={`Drag ${fruit.name} to reorder`}
              >
                {fruit.name}
              </div>
            ))}
          </div>
          
          {/* Gradient fade for scroll indicator */}
          <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-white dark:from-gray-800 to-transparent pointer-events-none sm:hidden" />
        </div>
      </div>
    </header>
  );
};

FruitHeader.displayName = 'FruitHeader';