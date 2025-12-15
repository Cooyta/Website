import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { ReactNode } from "react";

interface ResolutionContextType {
  screenWidth: number;
  screenHeight: number;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  containerMaxWidth: string;
  cardPadding: string;
  fontSize: string;
  updateDimensions: () => void;
}

const ResolutionContext = createContext<ResolutionContextType | undefined>(undefined);

export const ResolutionProvider = ({ children }: { children: ReactNode }) => {
  const [screenWidth, setScreenWidth] = useState(window.innerWidth);
  const [screenHeight, setScreenHeight] = useState(window.innerHeight);

  // Load saved preferences from cookies
  const getCookieValue = (name: string): string | null => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(';').shift() || null;
    return null;
  };

  const setCookieValue = (name: string, value: string, days: number = 30) => {
    const expires = new Date();
    expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
    document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/`;
  };

  // Get saved dimensions or use defaults
  const getSavedDimensions = useCallback(() => {
    const savedWidth = getCookieValue('screenWidth');
    const savedHeight = getCookieValue('screenHeight');
    return {
      width: savedWidth ? parseInt(savedWidth) : window.innerWidth,
      height: savedHeight ? parseInt(savedHeight) : window.innerHeight,
    };
  }, []);

  const updateDimensions = useCallback(() => {
    const newWidth = window.innerWidth;
    const newHeight = window.innerHeight;
    setScreenWidth(newWidth);
    setScreenHeight(newHeight);

    // Save to cookies
    setCookieValue('screenWidth', newWidth.toString());
    setCookieValue('screenHeight', newHeight.toString());
  }, []);

  useEffect(() => {
    // Load saved dimensions on mount
    const saved = getSavedDimensions();
    setScreenWidth(saved.width);
    setScreenHeight(saved.height);

    // Set up resize listener
    const handleResize = () => {
      updateDimensions();
    };

    window.addEventListener('resize', handleResize);

    // Also listen for orientation changes on mobile
    window.addEventListener('orientationchange', () => {
      setTimeout(updateDimensions, 100);
    });

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, [getSavedDimensions, updateDimensions]);

  // Determine device type
  const isMobile = screenWidth < 768;
  const isTablet = screenWidth >= 768 && screenWidth < 1024;
  const isDesktop = screenWidth >= 1024;

  // Dynamic dimension calculations based on screen size
  const getContainerMaxWidth = () => {
    if (isMobile) return '100%';
    if (isTablet) return '90%';
    return '1200px';
  };

  const getCardPadding = () => {
    if (isMobile) return '1rem';
    if (isTablet) return '1.5rem';
    return '2rem';
  };

  const getFontSize = () => {
    if (isMobile) return '14px';
    if (isTablet) return '16px';
    return '18px';
  };

  const value: ResolutionContextType = {
    screenWidth,
    screenHeight,
    isMobile,
    isTablet,
    isDesktop,
    containerMaxWidth: getContainerMaxWidth(),
    cardPadding: getCardPadding(),
    fontSize: getFontSize(),
    updateDimensions,
  };

  return (
    <ResolutionContext.Provider value={value}>
      {children}
    </ResolutionContext.Provider>
  );
};

export const useResolution = () => {
  const context = useContext(ResolutionContext);
  if (!context) throw new Error('useResolution must be used within ResolutionProvider');
  return context;
};