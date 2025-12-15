import React from 'react'
import { useCurrency, currencies, type Currency } from '@/contexts/CurrencyContext'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { DollarSign } from 'lucide-react'

export function CurrencySwitcher() {
  const { currency, setCurrency } = useCurrency()

  const handleCurrencyChange = (newCurrency: Currency) => {
    setCurrency(newCurrency)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-2">
          <DollarSign className="h-4 w-4" />
          <span className="hidden sm:inline">{currency.symbol} {currency.code}</span>
          <span className="sm:hidden">{currency.symbol}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="max-h-64 overflow-y-auto">
        {currencies.map((curr) => (
          <DropdownMenuItem
            key={curr.code}
            onClick={() => handleCurrencyChange(curr)}
            className={`cursor-pointer ${currency.code === curr.code ? 'bg-accent' : ''}`}
          >
            <span className="mr-2">{curr.symbol}</span>
            <span className="mr-2">{curr.code}</span>
            <span className="text-sm text-muted-foreground">{curr.name}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}