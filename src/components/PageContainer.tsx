// src/components/PageContainer.tsx
// Consistent page container with proper responsive padding
// Use this wrapper in ALL page components for consistent layout

import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface PageContainerProps {
  children: ReactNode
  /** Maximum width constraint - defaults to 'full' for no constraint */
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | '6xl' | '7xl' | 'full'
  /** Additional className */
  className?: string
  /** Remove default padding */
  noPadding?: boolean
  /** Center the container */
  centered?: boolean
}

const maxWidthClasses = {
  sm: 'max-w-screen-sm',
  md: 'max-w-screen-md', 
  lg: 'max-w-screen-lg',
  xl: 'max-w-screen-xl',
  '2xl': 'max-w-screen-2xl',
  '3xl': 'max-w-[1600px]',
  '4xl': 'max-w-[1800px]',
  '5xl': 'max-w-[2000px]',
  '6xl': 'max-w-[2200px]',
  '7xl': 'max-w-[2400px]',
  full: 'max-w-full'
}

export const PageContainer = ({ 
  children, 
  maxWidth = 'full',
  className,
  noPadding = false,
  centered = false
}: PageContainerProps) => {
  return (
    <div 
      className={cn(
        "w-full",
        // Responsive horizontal padding
        !noPadding && "px-4 sm:px-6 md:px-8 lg:px-10",
        // Responsive vertical padding
        !noPadding && "py-4 sm:py-6 md:py-8",
        // Max width
        maxWidthClasses[maxWidth],
        // Centering
        centered && "mx-auto",
        className
      )}
    >
      {children}
    </div>
  )
}

// Shorthand for commonly used layouts
export const FullWidthPage = ({ children, className }: { children: ReactNode, className?: string }) => (
  <PageContainer maxWidth="full" className={className}>{children}</PageContainer>
)

export const ContentPage = ({ children, className }: { children: ReactNode, className?: string }) => (
  <PageContainer maxWidth="7xl" centered className={className}>{children}</PageContainer>
)

export const NarrowPage = ({ children, className }: { children: ReactNode, className?: string }) => (
  <PageContainer maxWidth="4xl" centered className={className}>{children}</PageContainer>
)
