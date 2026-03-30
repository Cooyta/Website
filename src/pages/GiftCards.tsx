import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/integrations/supabase/client'
import { useAuth } from '@/contexts/AuthContext'
import { useCurrency } from '@/contexts/CurrencyContext'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { EmptyState } from '@/components/EmptyState'
import { SEO } from '@/components/SEO'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { 
  Gift, 
  CreditCard, 
  Send, 
  Wallet, 
  Check, 
  Copy,
  Calendar,
  DollarSign,
  Mail,
  MessageSquare,
  Plus
} from 'lucide-react'
import { toast } from 'sonner'
import type { Database } from '@/supabase/types'

type GiftCardRow = Database['public']['Tables']['gift_cards']['Row']
type RedeemGiftCardResult = {
  success?: boolean
  error?: string
  amount?: number
  new_balance?: number
}

interface GiftCard {
  id: string
  code: string
  initial_amount: number
  current_balance: number
  purchaser_id: string | null
  recipient_email: string | null
  recipient_message: string | null
  status: 'active' | 'redeemed' | 'expired' | 'cancelled'
  purchased_at: string
  expires_at: string | null
  redeemed_by: string | null
  redeemed_at: string | null
}

const GIFT_CARD_AMOUNTS = [10, 25, 50, 100, 250, 500]
const giftCardPurchasesEnabled = false

function generateGiftCardCode() {
  return `BOR-GIFT-${crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase()}`
}

function toGiftCard(card: GiftCardRow): GiftCard {
  const isExpired = Boolean(card.expires_at && new Date(card.expires_at) < new Date())
  const isRedeemed = Boolean(card.is_redeemed || card.current_balance <= 0)

  return {
    id: card.id,
    code: card.code,
    initial_amount: card.initial_balance,
    current_balance: card.current_balance,
    purchaser_id: card.purchaser_id,
    recipient_email: card.recipient_email,
    recipient_message: card.message,
    status: isRedeemed ? 'redeemed' : isExpired ? 'expired' : 'active',
    purchased_at: card.created_at || new Date().toISOString(),
    expires_at: card.expires_at,
    redeemed_by: card.recipient_id,
    redeemed_at: card.redeemed_at,
  }
}

const GiftCards = () => {
  const { user } = useAuth()
  const { formatPrice } = useCurrency()
  const navigate = useNavigate()
  
  const [purchasedCards, setPurchasedCards] = useState<GiftCard[]>([])
  const [receivedCards, setReceivedCards] = useState<GiftCard[]>([])
  const [loading, setLoading] = useState(true)
  const [purchasing, setPurchasing] = useState(false)
  const [redeeming, setRedeeming] = useState(false)
  
  // Purchase form state
  const [selectedAmount, setSelectedAmount] = useState<number>(50)
  const [customAmount, setCustomAmount] = useState('')
  const [recipientEmail, setRecipientEmail] = useState('')
  const [recipientMessage, setRecipientMessage] = useState('')
  const [showPurchaseDialog, setShowPurchaseDialog] = useState(false)
  
  // Redeem form state
  const [redeemCode, setRedeemCode] = useState('')
  const [showRedeemDialog, setShowRedeemDialog] = useState(false)

  useEffect(() => {
    if (!user) {
      navigate('/login')
      return
    }
    fetchGiftCards()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, navigate])

  const fetchGiftCards = async () => {
    if (!user) return
    
    setLoading(true)
    try {
      const normalizedEmail = user.email?.trim().toLowerCase()
      const [purchasedResponse, receivedResponse, emailedResponse] = await Promise.all([
        supabase
          .from('gift_cards')
          .select('*')
          .eq('purchaser_id', user.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('gift_cards')
          .select('*')
          .eq('recipient_id', user.id)
          .order('created_at', { ascending: false }),
        normalizedEmail
          ? supabase
              .from('gift_cards')
              .select('*')
              .ilike('recipient_email', normalizedEmail)
              .order('created_at', { ascending: false })
          : Promise.resolve({ data: [], error: null }),
      ])

      if (purchasedResponse.error) throw purchasedResponse.error
      if (receivedResponse.error) throw receivedResponse.error
      if (emailedResponse.error) throw emailedResponse.error

      const purchased = (purchasedResponse.data || []).map(toGiftCard)
      const receivedById = (receivedResponse.data || []).map(toGiftCard)
      const receivedByEmail = (emailedResponse.data || []).map(toGiftCard)

      const uniqueReceived = [...receivedById, ...receivedByEmail].filter(
        (card, index, array) =>
          card.purchaser_id !== user.id && array.findIndex(candidate => candidate.id === card.id) === index
      )

      setPurchasedCards(purchased)
      setReceivedCards(uniqueReceived)
    } catch (error) {
      console.error('Error fetching gift cards:', error)
      toast.error('Failed to load gift cards')
    } finally {
      setLoading(false)
    }
  }

  const handlePurchase = async () => {
    if (!user) {
      toast.error('Please log in to purchase gift cards')
      return
    }

    const amount = customAmount ? parseFloat(customAmount) : selectedAmount
    if (!amount || amount < 5) {
      toast.error('Minimum gift card amount is $5')
      return
    }

    if (recipientEmail && !recipientEmail.includes('@')) {
      toast.error('Please enter a valid email address')
      return
    }

    setPurchasing(true)
    try {
      const code = generateGiftCardCode()

      console.info('Gift card purchase blocked until checkout is connected', {
        userId: user.id,
        amount,
        recipientEmail,
        code,
      })
      toast.error('Gift card checkout is not live yet. Connect the payment flow before enabling purchases.')
    } catch (error) {
      console.error('Error purchasing gift card:', error)
      toast.error('Failed to purchase gift card')
    } finally {
      setPurchasing(false)
    }
  }

  const handleRedeem = async () => {
    if (!user) {
      toast.error('Please log in to redeem gift cards')
      return
    }

    if (!redeemCode.trim()) {
      toast.error('Please enter a gift card code')
      return
    }

    setRedeeming(true)
    try {
      const { data, error } = await supabase.rpc('redeem_gift_card', {
        p_code: redeemCode.trim(),
      })

      if (error) {
        throw error
      }

      const result = (data || {}) as RedeemGiftCardResult
      if (!result.success) {
        throw new Error(result.error || 'Gift card redemption failed')
      }

      toast.success(`Gift card redeemed. ${formatPrice(result.amount || 0)} was added to your wallet.`)
      setShowRedeemDialog(false)
      setRedeemCode('')
      await fetchGiftCards()
    } catch (error) {
      console.error('Error redeeming gift card:', error)
      toast.error(error instanceof Error ? error.message : 'Invalid or expired gift card code')
    } finally {
      setRedeeming(false)
    }
  }

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code)
      toast.success('Gift card code copied!')
    } catch {
      toast.error('Failed to copy code')
    }
  }

  const getStatusBadge = (status: GiftCard['status']) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-500">Active</Badge>
      case 'redeemed':
        return <Badge className="bg-blue-500">Redeemed</Badge>
      case 'expired':
        return <Badge variant="secondary">Expired</Badge>
      case 'cancelled':
        return <Badge variant="destructive">Cancelled</Badge>
      default:
        return null
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <SEO title="Gift Cards" description="Purchase and manage gift cards for Bor marketplace." />
        <div className="flex items-center justify-center min-h-[60vh]">
          <EmptyState
            title="Sign in required"
            description="Please sign in to purchase and manage gift cards."
            icon={Gift}
            action={{
              label: "Sign In",
              href: "/login"
            }}
          />
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <SEO title="Gift Cards" description="Purchase and manage gift cards for Bor marketplace." />
        <LoadingSpinner size="lg" text="Loading gift cards..." />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <SEO title="Gift Cards" description="Purchase and manage gift cards for Bor marketplace." />
      
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Gift className="h-7 w-7 text-primary" />
              <h1 className="text-3xl font-bold">Gift Cards</h1>
            </div>
            <p className="text-muted-foreground">
              Purchase, send, and redeem gift cards
            </p>
          </div>
          <div className="flex gap-3">
            <Dialog open={showRedeemDialog} onOpenChange={setShowRedeemDialog}>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <Wallet className="h-4 w-4 mr-2" />
                  Redeem Code
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Redeem Gift Card</DialogTitle>
                  <DialogDescription>
                    Enter your gift card code to add the balance to your account.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="redeem-code">Gift Card Code</Label>
                    <Input
                      id="redeem-code"
                      placeholder="BOR-GIFT-XXXXXX"
                      value={redeemCode}
                      onChange={(e) => setRedeemCode(e.target.value.toUpperCase())}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setShowRedeemDialog(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleRedeem} disabled={redeeming}>
                    {redeeming ? 'Redeeming...' : 'Redeem'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Dialog open={showPurchaseDialog} onOpenChange={setShowPurchaseDialog}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Buy Gift Card
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Purchase Gift Card</DialogTitle>
                  <DialogDescription>
                    Choose an amount and optionally send it to someone.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-6 py-4">
                  {/* Amount Selection */}
                  <div className="space-y-3">
                    <Label>Select Amount</Label>
                    <div className="grid grid-cols-3 gap-2">
                      {GIFT_CARD_AMOUNTS.map((amount) => (
                        <Button
                          key={amount}
                          variant={selectedAmount === amount && !customAmount ? 'default' : 'outline'}
                          onClick={() => {
                            setSelectedAmount(amount)
                            setCustomAmount('')
                          }}
                        >
                          {formatPrice(amount)}
                        </Button>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">or</span>
                      <div className="flex-1 relative">
                        <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          type="number"
                          placeholder="Custom amount"
                          className="pl-8"
                          value={customAmount}
                          onChange={(e) => setCustomAmount(e.target.value)}
                          min={5}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Recipient (Optional) */}
                  <div className="space-y-3">
                    <Label className="flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      Recipient Email (Optional)
                    </Label>
                    <Input
                      type="email"
                      placeholder="friend@example.com"
                      value={recipientEmail}
                      onChange={(e) => setRecipientEmail(e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground">
                      Leave empty to keep for yourself. Purchases stay disabled until checkout is connected.
                    </p>
                  </div>

                  {/* Message (Optional) */}
                  {recipientEmail && (
                    <div className="space-y-3">
                      <Label className="flex items-center gap-2">
                        <MessageSquare className="h-4 w-4" />
                        Personal Message
                      </Label>
                      <Textarea
                        placeholder="Add a personal message..."
                        value={recipientMessage}
                        onChange={(e) => setRecipientMessage(e.target.value)}
                        rows={3}
                      />
                    </div>
                  )}
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setShowPurchaseDialog(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handlePurchase} disabled={purchasing || !giftCardPurchasesEnabled}>
                    <CreditCard className="h-4 w-4 mr-2" />
                    {giftCardPurchasesEnabled
                      ? purchasing
                        ? 'Checking...'
                        : `Pay ${formatPrice(customAmount ? parseFloat(customAmount) || 0 : selectedAmount)}`
                      : 'Unavailable'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Gift Cards Tabs */}
        <Tabs defaultValue="purchased" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="purchased" className="gap-2">
              <Send className="h-4 w-4" />
              Purchased ({purchasedCards.length})
            </TabsTrigger>
            <TabsTrigger value="received" className="gap-2">
              <Gift className="h-4 w-4" />
              Received ({receivedCards.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="purchased" className="mt-6">
            {purchasedCards.length === 0 ? (
              <EmptyState
                title="No gift cards purchased"
                description="Purchase a gift card to share the joy of shopping!"
                icon={Gift}
                action={{
                  label: "Buy Gift Card",
                  onClick: () => setShowPurchaseDialog(true)
                }}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {purchasedCards.map((card) => (
                  <Card key={card.id} className="overflow-hidden">
                    <div className="h-2 bg-gradient-to-r from-primary to-accent" />
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg font-mono">{card.code}</CardTitle>
                        <Button variant="ghost" size="icon" onClick={() => handleCopyCode(card.code)}>
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                      <CardDescription className="flex items-center gap-2">
                        {getStatusBadge(card.status)}
                        {card.recipient_email && (
                          <span className="text-xs">Sent to {card.recipient_email}</span>
                        )}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Balance</span>
                        <span className="text-2xl font-bold text-primary">
                          {formatPrice(card.current_balance)}
                        </span>
                      </div>
                      {card.current_balance < card.initial_amount && (
                        <p className="text-xs text-muted-foreground">
                          Original: {formatPrice(card.initial_amount)}
                        </p>
                      )}
                      {card.recipient_message && (
                        <div className="bg-muted p-3 rounded-lg text-sm italic">
                          "{card.recipient_message}"
                        </div>
                      )}
                    </CardContent>
                    <CardFooter className="text-xs text-muted-foreground flex items-center gap-2">
                      <Calendar className="h-3 w-3" />
                      Purchased {new Date(card.purchased_at).toLocaleDateString()}
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="received" className="mt-6">
            {receivedCards.length === 0 ? (
              <EmptyState
                title="No gift cards received"
                description="Gift cards you receive from others will appear here."
                icon={Gift}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {receivedCards.map((card) => (
                  <Card key={card.id} className="overflow-hidden">
                    <div className="h-2 bg-gradient-to-r from-green-500 to-emerald-500" />
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg font-mono">{card.code}</CardTitle>
                        {getStatusBadge(card.status)}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Available</span>
                        <span className="text-2xl font-bold text-green-600">
                          {formatPrice(card.current_balance)}
                        </span>
                      </div>
                      {card.current_balance < card.initial_amount && (
                        <div className="w-full bg-muted rounded-full h-2">
                          <div 
                            className="bg-green-500 h-2 rounded-full"
                            style={{ width: `${(card.current_balance / card.initial_amount) * 100}%` }}
                          />
                        </div>
                      )}
                      {card.recipient_message && (
                        <div className="bg-muted p-3 rounded-lg text-sm italic">
                          "{card.recipient_message}"
                        </div>
                      )}
                    </CardContent>
                    <CardFooter className="text-xs text-muted-foreground flex items-center gap-2">
                      <Check className="h-3 w-3 text-green-500" />
                      Redeemed {card.redeemed_at ? new Date(card.redeemed_at).toLocaleDateString() : 'N/A'}
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Info Section */}
        <Card className="bg-gradient-to-br from-primary/5 to-accent/5">
          <CardContent className="py-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <Gift className="h-10 w-10 mx-auto mb-3 text-primary" />
                <h3 className="font-semibold mb-1">Perfect Gift</h3>
                <p className="text-sm text-muted-foreground">
                  Give the gift of choice with Bor gift cards
                </p>
              </div>
              <div className="text-center">
                <Send className="h-10 w-10 mx-auto mb-3 text-primary" />
                <h3 className="font-semibold mb-1">Instant Delivery</h3>
                <p className="text-sm text-muted-foreground">
                  Send gift cards directly to anyone's email
                </p>
              </div>
              <div className="text-center">
                <Wallet className="h-10 w-10 mx-auto mb-3 text-primary" />
                <h3 className="font-semibold mb-1">Never Expires</h3>
                <p className="text-sm text-muted-foreground">
                  Our gift cards have a full year validity
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default GiftCards
