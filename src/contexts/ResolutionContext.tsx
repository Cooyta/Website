// src/contexts/ResolutionContext.tsx

import { createContext, useContext, useEffect, useState, ReactNode } from "react";

interface ResolutionContextType {
  width: number;
  height: number;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
}

const ResolutionContext = createContext<ResolutionContextType | undefined>(undefined);

// Safe default values for SSR
const getInitialWidth = () => typeof window !== 'undefined' ? window.innerWidth : 1024;
const getInitialHeight = () => typeof window !== 'undefined' ? window.innerHeight : 768;

export function ResolutionProvider({ children }: { children: ReactNode }) {
  const [width, setWidth] = useState(getInitialWidth);
  const [height, setHeight] = useState(getInitialHeight);

  const isMobile = width <= 640;
  const isTablet = width > 640 && width <= 1024;
  const isDesktop = width > 1024;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const handleResize = () => {
      setWidth(window.innerWidth);
      setHeight(window.innerHeight);
    };

    window.addEventListener("resize", handleResize);
    handleResize();

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <ResolutionContext.Provider
      value={{
        width,
        height,
        isMobile,
        isTablet,
        isDesktop,
      }}
    >
      {children}
    </ResolutionContext.Provider>
  );
}

export function useResolution(): ResolutionContextType {
  const ctx = useContext(ResolutionContext);
  if (!ctx) {
    throw new Error("useResolution must be used inside ResolutionProvider");
  }
  return ctx;
}
