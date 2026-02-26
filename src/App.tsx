import React, { useState, useCallback, useEffect } from 'react';
import { Fruit } from './types';
import { fruitsData } from './data/fruitsData';
import { FruitHeader } from './components/FruitHeader';
import { LeftPanel } from './components/LeftPanel';
import { RightPanel } from './components/RightPanel';
import { ThemeProvider } from './context/ThemeContext';
import { DndProvider } from './context/DndContext';

const AppContent: React.FC = () => {
  const [headerFruits, setHeaderFruits] = useState<Fruit[]>(fruitsData);
  const [selectedFruits, setSelectedFruits] = useState<Fruit[]>([]);
  const [activeFruit, setActiveFruit] = useState<Fruit | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  // Reorder fruits in header
  const handleHeaderReorder = useCallback((fromIndex: number, toIndex: number) => {
    setHeaderFruits(prev => {
      const newFruits = [...prev];
      const [movedFruit] = newFruits.splice(fromIndex, 1);
      newFruits.splice(toIndex, 0, movedFruit);
      return newFruits;
    });
  }, []);

  // Reorder fruits in left panel
  const handleLeftPanelReorder = useCallback((fromIndex: number, toIndex: number) => {
    setSelectedFruits(prev => {
      const newFruits = [...prev];
      const [movedFruit] = newFruits.splice(fromIndex, 1);
      newFruits.splice(toIndex, 0, movedFruit);
      return newFruits;
    });
  }, []);

  // Handle drop from header to left panel
  const handleDropToLeftPanel = useCallback((fruit: Fruit) => {
    setSelectedFruits(prev => {
      const exists = prev.some(f => f.id === fruit.id);
      if (!exists) {
        // If this is the first fruit added, set it as active
        if (prev.length === 0) {
          setActiveFruit(fruit);
        }
        return [...prev, fruit];
      }
      return prev;
    });
  }, []);

  // Handle fruit click in left panel
  const handleFruitClick = useCallback((fruit: Fruit) => {
    setActiveFruit(fruit);
    if (window.innerWidth < 768) {
      setIsMobileMenuOpen(false);
    }
  }, []);

  // Handle remove fruit from left panel
  const handleRemoveFromSelected = useCallback((fruitId: string) => {
    setSelectedFruits(prev => {
      const newFruits = prev.filter(f => f.id !== fruitId);
      if (activeFruit?.id === fruitId) {
        setActiveFruit(newFruits.length > 0 ? newFruits[0] : null);
      }
      return newFruits;
    });
  }, [activeFruit]);

  // Reset everything
  const handleReset = useCallback(() => {
    setHeaderFruits(fruitsData);
    setSelectedFruits([]);
    setActiveFruit(null);
    setIsMobileMenuOpen(false);
  }, []);

  // Toggle mobile menu
  const toggleMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(prev => !prev);
  }, []);

  // Close mobile menu
  const closeMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(false);
  }, []);

  return (
    <div className="h-screen flex flex-col bg-gray-100 dark:bg-gray-950 overflow-hidden">
      <FruitHeader
        fruits={headerFruits}
        onReorder={handleHeaderReorder}
        onReset={handleReset}
        isMobileMenuOpen={isMobileMenuOpen}
        onToggleMobileMenu={toggleMobileMenu}
      />

      <div className="flex-1 flex relative overflow-hidden">
        {/* Mobile Menu Overlay */}
        {isMobileMenuOpen && (
          <div 
            className="md:hidden fixed inset-0 bg-black/50 dark:bg-black/70 z-20 transition-opacity duration-300"
            onClick={closeMobileMenu}
            aria-label="Close menu overlay"
            role="button"
            tabIndex={-1}
          />
        )}

        {/* Left Panel */}
        <div
          className={`
            fixed md:relative z-30 h-full transition-all duration-300 ease-in-out
            ${isMobileMenuOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full md:translate-x-0'}
          `}
          onClick={(e) => e.stopPropagation()}
        >
          <LeftPanel
            selectedFruits={selectedFruits}
            activeFruit={activeFruit}
            onFruitClick={handleFruitClick}
            onDrop={handleDropToLeftPanel}
            onReorder={handleLeftPanelReorder}
            onRemoveFruit={handleRemoveFromSelected}
            onCloseMobile={closeMobileMenu}
          />
        </div>

        {/* Right Panel */}
        <div className="flex-1 overflow-hidden">
          <RightPanel fruit={activeFruit} />
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <DndProvider>
        <AppContent />
      </DndProvider>
    </ThemeProvider>
  );
};

export default App;