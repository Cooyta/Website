import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DollarSign, Gift, Star, Award, Package } from "lucide-react";

const OnsiteCurrencyAndRewards = () => {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
      <Card>
        <CardHeader>
          <CardTitle>Onsite Currency & Rewards</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4">Earn and redeem Bor Coins for exclusive discounts, free shipping, and VIP benefits!</p>

          <div className="flex items-center justify-between mb-6 p-4 bg-muted rounded-md">
            <div className="flex items-center gap-3">
              <DollarSign className="h-8 w-8 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Your Balance</p>
                <p className="text-2xl font-bold">1,250 Bor Coins</p>
              </div>
            </div>
            <Button>Redeem Rewards</Button>
          </div>

          <h3 className="text-lg font-semibold mt-4 mb-3">Earning Bor Coins</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="p-4">
              <h4 className="font-semibold flex items-center gap-2"><Star className="h-4 w-4" /> Product Reviews</h4>
              <p className="text-sm text-muted-foreground mt-1">Earn 50 coins for every approved product review.</p>
            </Card>
            <Card className="p-4">
              <h4 className="font-semibold flex items-center gap-2"><Award className="h-4 w-4" /> Shopping Challenges</h4>
              <p className="text-sm text-muted-foreground mt-1">Complete weekly challenges to earn bonus coins.</p>
            </Card>
            <Card className="p-4">
              <h4 className="font-semibold flex items-center gap-2"><Gift className="h-4 w-4" /> Referral Program</h4>
              <p className="text-sm text-muted-foreground mt-1">Invite friends and earn 100 coins when they make their first purchase.</p>
            </Card>
          </div>

          <h3 className="text-lg font-semibold mt-6 mb-3">Redemption Options</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="p-4">
              <h4 className="font-semibold flex items-center gap-2"><DollarSign className="h-4 w-4" /> Discounts on Products</h4>
              <p className="text-sm text-muted-foreground mt-1">Use your coins to get discounts on your favorite items.</p>
            </Card>
            <Card className="p-4">
              <h4 className="font-semibold flex items-center gap-2"><Package className="h-4 w-4" /> Free Shipping</h4>
              <p className="text-sm text-muted-foreground mt-1">Redeem coins for free shipping on unknown order.</p>
            </Card>
            <Card className="p-4">
              <h4 className="font-semibold flex items-center gap-2"><Star className="h-4 w-4" /> VIP Membership Benefits</h4>
              <p className="text-sm text-muted-foreground mt-1">Unlock exclusive VIP perks with your accumulated coins.</p>
            </Card>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default OnsiteCurrencyAndRewards;
