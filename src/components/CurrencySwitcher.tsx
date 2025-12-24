// src/components/CurrencySwitcher.tsx
// Currency selector with type-to-scroll and highlight functionality

import { useState, useRef, useEffect, useCallback } from 'react'
import { useCurrency, currencies, type Currency } from '@/contexts/CurrencyContext'
import { Button } from '@/components/ui/button'
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger, 
  DropdownMenuLabel, 
  DropdownMenuSeparator 
} from '@/components/ui/dropdown-menu'
import { DollarSign, Check } from 'lucide-react'
import { cn } from '@/lib/utils'

export function CurrencySwitcher() {
  const { currency, setCurrency } = useCurrency()
  const [open, setOpen] = useState(false)
  const [typeBuffer, setTypeBuffer] = useState('')
  const [highlightedIndex, setHighlightedIndex] = useState(-1)
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  const itemRefs = useRef<(HTMLDivElement | null)[]>([])

  const currentCurrency = currencies.find(c => c.code === currency)

  const handleCurrencyChange = (newCurrency: Currency) => {
    setCurrency(newCurrency.code)
    setOpen(false)
  }

  // Type-to-scroll functionality
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (!open) return
    
    // Only handle letter/number keys
    if (e.key.length === 1 && /[a-zA-Z0-9]/.test(e.key)) {
      const newBuffer = typeBuffer + e.key.toUpperCase()
      setTypeBuffer(newBuffer)
      
      // Find matching currency
      const matchIndex = currencies.findIndex(c => 
        c.code.toUpperCase().startsWith(newBuffer) ||
        c.name.toUpperCase().startsWith(newBuffer)
      )
      
      if (matchIndex !== -1) {
        setHighlightedIndex(matchIndex)
        // Scroll into view
        itemRefs.current[matchIndex]?.scrollIntoView({ 
          block: 'nearest', 
          behavior: 'smooth' 
        })
      }
      
      // Reset buffer after 1 second
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
      timeoutRef.current = setTimeout(() => {
        setTypeBuffer('')
        setHighlightedIndex(-1)
      }, 1000)
    }
  }, [open, typeBuffer])

  useEffect(() => {
    if (open) {
      window.addEventListener('keydown', handleKeyDown)
      return () => window.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, handleKeyDown])

  // Reset on close
  useEffect(() => {
    if (!open) {
      setTypeBuffer('')
      setHighlightedIndex(-1)
    }
  }, [open])

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          size="sm" 
          className="gap-2 h-9"
          aria-label={`Currency: ${currentCurrency?.code}`}
        >
          <span className="text-lg">{currentCurrency?.symbol}</span>
          <span className="hidden sm:inline font-medium">{currentCurrency?.code}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>Select Currency</span>
          {typeBuffer && (
            <span className="text-xs bg-muted px-2 py-0.5 rounded font-mono">
              {typeBuffer}
            </span>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        {/* Type hint */}
        <div className="px-2 py-1 text-xs text-muted-foreground">
          Type to search...
        </div>

        {/* Currency List */}
        <div className="max-h-64 overflow-y-auto">
          {currencies.map((curr, index) => (
            <DropdownMenuItem
              key={curr.code}
              ref={(el) => { itemRefs.current[index] = el }}
              onClick={() => handleCurrencyChange(curr)}
              className={cn(
                "cursor-pointer flex items-center justify-between",
                currency === curr.code && "bg-accent",
                highlightedIndex === index && "ring-2 ring-primary ring-inset"
              )}
            >
              <div className="flex items-center gap-2">
                <span className="text-lg w-6 text-center">{curr.symbol}</span>
                <span className="font-mono text-sm font-medium">{curr.code}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground truncate max-w-24">
                  {curr.name}
                </span>
                {currency === curr.code && (
                  <Check className="h-4 w-4 text-primary" />
                )}
              </div>
            </DropdownMenuItem>
          ))}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
