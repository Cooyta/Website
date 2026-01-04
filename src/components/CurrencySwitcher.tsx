// src/components/CurrencySwitcher.tsx
// Currency selector with country flags, searchable dropdown, and type-to-scroll

import { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { useCurrency, type Currency } from '@/contexts/CurrencyContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger, 
  DropdownMenuLabel, 
  DropdownMenuSeparator 
} from '@/components/ui/dropdown-menu'
import { Check, Search, X } from 'lucide-react'
import { cn } from '@/lib/utils'

// Custom debounce hook
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => {
      clearTimeout(handler)
    }
  }, [value, delay])

  return debouncedValue
}

export function CurrencySwitcher() {
  const { currency, setCurrency, currencies, getCurrencyInfo } = useCurrency()
  const [open, setOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  // Debounce search query for performance
  const debouncedSearch = useDebounce(searchQuery, 150)

  const currentCurrency = getCurrencyInfo(currency)

  const handleCurrencyChange = useCallback((newCurrency: Currency) => {
    setCurrency(newCurrency.code)
    setOpen(false)
    setSearchQuery('')
  }, [setCurrency])

  // Filter currencies based on debounced search
  const filteredCurrencies = useMemo(() => {
    if (!debouncedSearch.trim()) return currencies
    
    const query = debouncedSearch.toLowerCase()
    return currencies.filter(c => 
      c.code.toLowerCase().includes(query) ||
      c.name.toLowerCase().includes(query) ||
      c.symbol.includes(query)
    )
  }, [debouncedSearch, currencies])

  // Focus input when dropdown opens
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 100)
    } else {
      setSearchQuery('')
    }
  }, [open])

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          size="sm" 
          className="gap-2 h-9"
          aria-label={`Currency: ${currentCurrency?.code || 'USD'}`}
        >
          <span className="text-lg">{currentCurrency?.flag || '🇺🇸'}</span>
          <span className="text-lg">{currentCurrency?.symbol || '$'}</span>
          <span className="hidden sm:inline font-medium">{currentCurrency?.code || 'USD'}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>Select Currency</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        {/* Search Input */}
        <div className="px-2 py-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              ref={inputRef}
              type="text"
              placeholder="Search currencies..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-8 h-9 text-sm"
              onKeyDown={(e) => {
                // Prevent dropdown from closing on key presses
                e.stopPropagation()
                // Select first result on Enter
                if (e.key === 'Enter' && filteredCurrencies.length > 0) {
                  handleCurrencyChange(filteredCurrencies[0])
                }
              }}
            />
            {searchQuery && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-6 w-6"
                onClick={() => setSearchQuery('')}
              >
                <X className="h-3 w-3" />
              </Button>
            )}
          </div>
        </div>

        {/* Currency List */}
        <div className="max-h-64 overflow-y-auto">
          {filteredCurrencies.length === 0 ? (
            <div className="px-2 py-4 text-center text-sm text-muted-foreground">
              No currencies found
            </div>
          ) : (
            filteredCurrencies.map((curr) => (
              <DropdownMenuItem
                key={curr.code}
                onClick={() => handleCurrencyChange(curr)}
                className={cn(
                  "cursor-pointer flex items-center justify-between py-2",
                  currency === curr.code && "bg-accent"
                )}
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg w-6 text-center">{curr.flag}</span>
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
            ))
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
