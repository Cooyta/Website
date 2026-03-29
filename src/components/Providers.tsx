// src/components/Providers.tsx
// Consolidated providers to reduce nesting in main.tsx

import { ReactNode } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { TooltipProvider } from '@/components/ui/tooltip'
import { ThemeProvider } from '@/contexts/ThemeContext'
import { ResolutionProvider } from '@/contexts/ResolutionContext'
import { AuthProvider } from '@/contexts/AuthContext'
import { UserProvider } from '@/contexts/UserContext'
import { NotificationsProvider } from '@/contexts/NotificationsContext'
import { LikesProvider } from '@/contexts/LikesContext'
import { CurrencyProvider } from '@/contexts/CurrencyContext'
import { CartProvider } from '@/contexts/CartContext'
import { WishlistProvider } from '@/contexts/WishlistContext'
import { ViewedItemsProvider } from '@/contexts/ViewedItemsContext'
import { SubscriptionProvider } from '@/contexts/SubscriptionContext'
import { SidebarProvider } from '@/components/ui/sidebar'
import { queryClient } from '@/lib/queryClient'

interface ProvidersProps {
  children: ReactNode
}

export function Providers({ children }: ProvidersProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ThemeProvider>
          <ResolutionProvider>
            <AuthProvider>
              <UserProvider>
                <NotificationsProvider>
                  <LikesProvider>
                    <CurrencyProvider>
                      <CartProvider>
                        <WishlistProvider>
                          <ViewedItemsProvider>
                            <SubscriptionProvider>
                              <SidebarProvider>
                                {children}
                              </SidebarProvider>
                            </SubscriptionProvider>
                          </ViewedItemsProvider>
                        </WishlistProvider>
                      </CartProvider>
                    </CurrencyProvider>
                  </LikesProvider>
                </NotificationsProvider>
              </UserProvider>
            </AuthProvider>
          </ResolutionProvider>
        </ThemeProvider>
      </TooltipProvider>
    </QueryClientProvider>
  )
}
