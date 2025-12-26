import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const Artisans = () => {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
      <Card>
        <CardHeader>
          <CardTitle>Artisan Profiles</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <h2 className="text-xl font-semibold mb-4">Artisan Marketplace</h2>
            <p className="text-muted-foreground mb-6">
              Discover unique creations from talented artisans and independent creators.
            </p>
            <p className="text-sm text-muted-foreground">
              This feature is coming soon. Artisans will be able to showcase their profiles and connect with customers.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Artisans;
