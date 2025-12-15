import { createContext, useContext, useState, ReactNode, useEffect } from 'react';

interface ViewedItem {
  id: number;
  title: string;
  price: number;
  image: string;
  timestamp: number;
}

interface ViewedItemsContextType {
  viewedItems: ViewedItem[];
  addViewedItem: (item: Omit<ViewedItem, 'timestamp'>) => void;
}

const ViewedItemsContext = createContext<ViewedItemsContextType | undefined>(undefined);

export const ViewedItemsProvider = ({ children }: { children: ReactNode }) => {
  const [viewedItems, setViewedItems] = useState<ViewedItem[]>(() => {
    const stored = localStorage.getItem('viewedItems');
    return stored ? JSON.parse(stored) : [];
  });

  useEffect(() => {
    localStorage.setItem('viewedItems', JSON.stringify(viewedItems));
  }, [viewedItems]);

  const addViewedItem = (item: Omit<ViewedItem, 'timestamp'>) => {
    setViewedItems(prev => {
      const filtered = prev.filter(i => i.id !== item.id);
      const newItem = { ...item, timestamp: Date.now() };
      return [newItem, ...filtered].slice(0, 10); // Keep last 10 items
    });
  };

  return (
    <ViewedItemsContext.Provider value={{ viewedItems, addViewedItem }}>
      {children}
    </ViewedItemsContext.Provider>
  );
};

export const useViewedItems = () => {
  const context = useContext(ViewedItemsContext);
  if (!context) throw new Error('useViewedItems must be used within ViewedItemsProvider');
  return context;
};
