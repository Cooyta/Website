import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Users, MessageCircle } from "lucide-react";

const GroupsAndCommunities = () => {
  return (
    <div className="container mx-auto p-4">
      <Card>
        <CardHeader>
          <CardTitle>Groups & Communities</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4">Connect with like-minded individuals, discuss products, and engage with your favorite brands.</p>
          
          <div className="flex items-center space-x-2 mb-6">
            <Input placeholder="Search groups or communities..." className="flex-1" />
            <Button><Search className="h-4 w-4 mr-2" /> Search</Button>
          </div>

          <h3 className="text-lg font-semibold mt-4">Niche Shopping Communities</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-2">
            <Card className="p-4">
              <h4 className="font-semibold flex items-center gap-2"><Users className="h-4 w-4" /> Fashion Enthusiasts</h4>
              <p className="text-sm text-muted-foreground mt-1">Discuss the latest trends, share outfits, and discover new brands.</p>
            </Card>
            <Card className="p-4">
              <h4 className="font-semibold flex items-center gap-2"><Users className="h-4 w-4" /> Tech Gadget Lovers</h4>
              <p className="text-sm text-muted-foreground mt-1">Review new gadgets, compare specs, and get recommendations.</p>
            </Card>
            <Card className="p-4">
              <h4 className="font-semibold flex items-center gap-2"><Users className="h-4 w-4" /> Handmade Crafts</h4>
              <p className="text-sm text-muted-foreground mt-1">Share your creations, get feedback, and connect with artisans.</p>
            </Card>
          </div>

          <h3 className="text-lg font-semibold mt-6">Product Discussion & Recommendations</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-2">
            <Card className="p-4">
              <h4 className="font-semibold flex items-center gap-2"><MessageCircle className="h-4 w-4" /> Best Coffee Makers</h4>
              <p className="text-sm text-muted-foreground mt-1">Join the discussion on the best coffee makers for every budget.</p>
            </Card>
            <Card className="p-4">
              <h4 className="font-semibold flex items-center gap-2"><MessageCircle className="h-4 w-4" /> Sustainable Fashion</h4>
              <p className="text-sm text-muted-foreground mt-1">Find and share eco-friendly fashion brands and tips.</p>
            </Card>
          </div>

          <h3 className="text-lg font-semibold mt-6">Brand Fan Pages</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-2">
            <Card className="p-4">
              <h4 className="font-semibold flex items-center gap-2"><Users className="h-4 w-4" /> Acme Electronics Fans</h4>
              <p className="text-sm text-muted-foreground mt-1">Connect with other fans of Acme Electronics products.</p>
            </Card>
            <Card className="p-4">
              <h4 className="font-semibold flex items-center gap-2"><Users className="h-4 w-4" /> "Handmade by Sarah" Lovers</h4>
              <p className="text-sm text-muted-foreground mt-1">Support and discuss products from your favorite artisan.</p>
            </Card>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default GroupsAndCommunities;
