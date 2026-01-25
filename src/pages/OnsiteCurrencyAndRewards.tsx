import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SEO } from "@/components/SEO"
import { supabase } from "@/integrations/supabase/client"
import { useAuth } from "@/contexts/AuthContext"
import { 
  Coins, 
  Gift, 
  Star, 
  Award, 
  Package, 
  TrendingUp,
  History,
  Loader2,
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react"
import { format } from "date-fns"

interface BCWallet {
  id: string
  balance_cents: number
  lifetime_earned_cents: number
  lifetime_spent_cents: number
}

interface BCTransaction {
  id: string
  type: string
  amount_cents: number
  description: string | null
  created_at: string
}

const OnsiteCurrencyAndRewards = () => {
  const { user } = useAuth()
  const [wallet, setWallet] = useState<BCWallet | null>(null)
  const [transactions, setTransactions] = useState<BCTransaction[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      fetchWalletData()
    } else {
      setLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  const fetchWalletData = async () => {
    setLoading(true)
    
    const timeoutId = setTimeout(() => {
      setLoading(false)
    }, 10000)

    try {
      // Fetch wallet
      const { data: walletData, error: walletError } = await supabase
        .from('bc_wallets')
        .select('*')
        .eq('user_id', user?.id)
        .single()

      if (walletError && walletError.code !== 'PGRST116' && walletError.code !== '42P01') {
        console.warn('[Rewards] Wallet fetch error:', walletError.message)
      }
      
      if (walletData) {
        setWallet(walletData as BCWallet)
        
        // Fetch recent transactions
        const { data: txData } = await supabase
          .from('bc_transactions')
          .select('*')
          .eq('user_id', user?.id)
          .order('created_at', { ascending: false })
          .limit(10)
        
        if (txData) {
          setTransactions(txData as BCTransaction[])
        }
      }
    } catch (err) {
      console.error('[Rewards] Error:', err)
    } finally {
      clearTimeout(timeoutId)
      setLoading(false)
    }
  }

  const formatCoins = (cents: number) => {
    return (cents / 100).toLocaleString()
  }

  return (
    <>
      <SEO title="Bor Coins & Rewards | Bor" description="Earn and redeem Bor Coins for exclusive rewards" />
      
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Bor Coins & Rewards</h1>
        
        {/* Balance Card */}
        <Card className="mb-6 bg-gradient-to-r from-primary/10 to-primary/5">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/20 rounded-full">
                  <Coins className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Your Balance</p>
                  {loading ? (
                    <Loader2 className="h-6 w-6 animate-spin" />
                  ) : (
                    <p className="text-3xl font-bold">
                      {wallet ? formatCoins(wallet.balance_cents) : '0'} <span className="text-lg">BC</span>
                    </p>
                  )}
                </div>
              </div>
              
              {wallet && (
                <div className="flex gap-6">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">Lifetime Earned</p>
                    <p className="text-lg font-semibold text-green-600">
                      +{formatCoins(wallet.lifetime_earned_cents)}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">Lifetime Spent</p>
                    <p className="text-lg font-semibold text-orange-600">
                      -{formatCoins(wallet.lifetime_spent_cents)}
                    </p>
                  </div>
                </div>
              )}
              
              <Button size="lg" className="md:ml-auto">
                <Gift className="h-4 w-4 mr-2" />
                Redeem Rewards
              </Button>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="earn" className="space-y-6">
          <TabsList>
            <TabsTrigger value="earn">How to Earn</TabsTrigger>
            <TabsTrigger value="redeem">Redemption</TabsTrigger>
            <TabsTrigger value="history">Transaction History</TabsTrigger>
          </TabsList>

          <TabsContent value="earn">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <Card className="p-5">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
                    <Star className="h-5 w-5 text-yellow-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold">Product Reviews</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      Earn 50 BC for every approved product review
                    </p>
                    <Badge variant="secondary" className="mt-2">+50 BC</Badge>
                  </div>
                </div>
              </Card>
              
              <Card className="p-5">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                    <Award className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold">Shopping Challenges</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      Complete weekly challenges for bonus coins
                    </p>
                    <Badge variant="secondary" className="mt-2">Up to +500 BC</Badge>
                  </div>
                </div>
              </Card>
              
              <Card className="p-5">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                    <Gift className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold">Referral Program</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      Earn 100 BC when friends make their first purchase
                    </p>
                    <Badge variant="secondary" className="mt-2">+100 BC</Badge>
                  </div>
                </div>
              </Card>
              
              <Card className="p-5">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                    <Package className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold">Purchase Rewards</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      Earn 1 BC for every $1 spent on purchases
                    </p>
                    <Badge variant="secondary" className="mt-2">1% back</Badge>
                  </div>
                </div>
              </Card>
              
              <Card className="p-5">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
                    <TrendingUp className="h-5 w-5 text-orange-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold">Seller Bonus</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      Top sellers earn bonus BC monthly
                    </p>
                    <Badge variant="secondary" className="mt-2">Up to +1000 BC</Badge>
                  </div>
                </div>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="redeem">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <Card className="p-5 border-2 hover:border-primary transition-colors cursor-pointer">
                <h4 className="font-semibold mb-2">Product Discounts</h4>
                <p className="text-sm text-muted-foreground mb-4">
                  Use BC to get discounts on any product
                </p>
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold">100 BC = $1</span>
                  <Button size="sm">Redeem</Button>
                </div>
              </Card>
              
              <Card className="p-5 border-2 hover:border-primary transition-colors cursor-pointer">
                <h4 className="font-semibold mb-2">Free Shipping</h4>
                <p className="text-sm text-muted-foreground mb-4">
                  Redeem for free shipping on your next order
                </p>
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold">500 BC</span>
                  <Button size="sm">Redeem</Button>
                </div>
              </Card>
              
              <Card className="p-5 border-2 hover:border-primary transition-colors cursor-pointer">
                <h4 className="font-semibold mb-2">VIP Membership</h4>
                <p className="text-sm text-muted-foreground mb-4">
                  1 month of VIP perks and exclusive deals
                </p>
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold">2000 BC</span>
                  <Button size="sm">Redeem</Button>
                </div>
              </Card>
              
              <Card className="p-5 border-2 hover:border-primary transition-colors cursor-pointer">
                <h4 className="font-semibold mb-2">Gift Cards</h4>
                <p className="text-sm text-muted-foreground mb-4">
                  Convert BC to Bor gift cards
                </p>
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold">1000 BC = $10</span>
                  <Button size="sm">Redeem</Button>
                </div>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="history">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <History className="h-5 w-5" />
                  Recent Transactions
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin" />
                  </div>
                ) : transactions.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Coins className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No transactions yet</p>
                    <p className="text-sm">Start earning Bor Coins by shopping and engaging!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {transactions.map((tx) => (
                      <div key={tx.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                        <div className="flex items-center gap-3">
                          {tx.amount_cents > 0 ? (
                            <ArrowUpRight className="h-5 w-5 text-green-600" />
                          ) : (
                            <ArrowDownRight className="h-5 w-5 text-orange-600" />
                          )}
                          <div>
                            <p className="font-medium">{tx.description || tx.type}</p>
                            <p className="text-sm text-muted-foreground">
                              {format(new Date(tx.created_at), 'PPp')}
                            </p>
                          </div>
                        </div>
                        <span className={`font-semibold ${tx.amount_cents > 0 ? 'text-green-600' : 'text-orange-600'}`}>
                          {tx.amount_cents > 0 ? '+' : ''}{formatCoins(tx.amount_cents)} BC
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </>
  )
}

export default OnsiteCurrencyAndRewards
