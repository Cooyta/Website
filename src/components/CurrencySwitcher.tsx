import React, { useState, useMemo } from 'react'
import { useCurrency, currencies, type Currency } from '@/contexts/CurrencyContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuLabel, DropdownMenuSeparator } from '@/components/ui/dropdown-menu'
import { DollarSign, Search } from 'lucide-react'

export function CurrencySwitcher() {
  const { currency, setCurrency } = useCurrency()
  const [searchQuery, setSearchQuery] = useState("")

  const handleCurrencyChange = (newCurrency: Currency) => {
    setCurrency(newCurrency.code)
    setSearchQuery("") // Clear search when selecting
  }

  const filteredCurrencies = useMemo(() => {
    if (!searchQuery.trim()) return currencies
    return currencies.filter(curr =>
      curr.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      curr.code.toLowerCase().includes(searchQuery.toLowerCase())
    )
  }, [searchQuery])

  const currentCurrency = currencies.find(c => c.code === currency)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-2">
          <DollarSign className="h-4 w-4" />
          <span className="hidden sm:inline">{currentCurrency?.symbol} {currentCurrency?.code}</span>
          <span className="sm:hidden">{currentCurrency?.symbol}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel>Select Currency</DropdownMenuLabel>
        <DropdownMenuSeparator />

        {/* Search Input */}
        <div className="px-2 py-1.5">
          <div className="relative">
            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search currencies..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 h-8"
              autoFocus
            />
          </div>
        </div>

        <DropdownMenuSeparator />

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
                className={`cursor-pointer ${currency === curr.code ? 'bg-accent' : ''}`}
              >
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{curr.symbol}</span>
                    <span className="font-mono text-sm">{curr.code}</span>
                  </div>
                  <span className="text-sm text-muted-foreground truncate max-w-48">
                    {curr.name}
                  </span>
                </div>
              </DropdownMenuItem>
            ))
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}