import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Store, MessageCircle, Lightbulb } from "lucide-react";

const BrandPagesAndManufacturerHub = () => {
  return (
    <div className="container mx-auto p-4">
      <Card>
        <CardHeader>
          <CardTitle>Brand Pages & Manufacturer Hub</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4">Explore official brand stores, discover new manufacturers, and connect directly with representatives.</p>
          
          <div className="flex items-center space-x-2 mb-6">
            <Input placeholder="Search brands or manufacturers..." className="flex-1" />
            <Button><Search className="h-4 w-4 mr-2" /> Search</Button>
          </div>

          <h3 className="text-lg font-semibold mt-4">Official Brand Stores</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-2">
            <Card className="p-4">
              <h4 className="font-semibold flex items-center gap-2"><Store className="h-4 w-4" /> Tech Innovators Inc.</h4>
              <p className="text-sm text-muted-foreground mt-1">Explore the latest electronics and smart devices.</p>
            </Card>
            <Card className="p-4">
              <h4 className="font-semibold flex items-center gap-2"><Store className="h-4 w-4" /> Artisan Crafts Co.</h4>
              <p className="text-sm text-muted-foreground mt-1">Discover unique handmade goods and custom creations.</p>
            </Card>
            <Card className="p-4">
              <h4 className="font-semibold flex items-center gap-2"><Store className="h-4 w-4" /> Eco-Friendly Living</h4>
              <p className="text-sm text-muted-foreground mt-1">Shop sustainable products for a greener lifestyle.</p>
            </Card>
          </div>

          <h3 className="text-lg font-semibold mt-6">AI-Powered Recommendations for Brand Loyalty</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
            <Card className="p-4">
              <h4 className="font-semibold flex items-center gap-2"><Lightbulb className="h-4 w-4" /> Personalized Brand Suggestions</h4>
              <p className="text-sm text-muted-foreground mt-1">Discover brands tailored to your preferences and past purchases.</p>
            </Card>
            <Card className="p-4">
              <h4 className="font-semibold flex items-center gap-2"><Lightbulb className="h-4 w-4" /> Exclusive Brand Deals</h4>
              <p className="text-sm text-muted-foreground mt-1">Get notified about special offers from your favorite brands.</p>
            </Card>
          </div>

          <h3 className="text-lg font-semibold mt-6">Direct Chat with Brand Representatives</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
            <Card className="p-4">
              <h4 className="font-semibold flex items-center gap-2"><MessageCircle className="h-4 w-4" /> Tech Innovators Support</h4>
              <p className="text-sm text-muted-foreground mt-1">Chat directly with support for Tech Innovators Inc. products.</p>
            </Card>
            <Card className="p-4">
              <h4 className="font-semibold flex items-center gap-2"><MessageCircle className="h-4 w-4" /> Artisan Crafts Inquiries</h4>
              <p className="text-sm text-muted-foreground mt-1">Ask questions or request custom orders from Artisan Crafts Co.</p>
            </Card>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default BrandPagesAndManufacturerHub;
