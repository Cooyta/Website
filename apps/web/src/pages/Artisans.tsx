import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const Artisans = () => {
  return (
    <div className="container mx-auto p-4">
      <Card>
        <CardHeader>
          <CardTitle>Artisan Profiles</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Discover unique creations from talented artisans and independent creators.</p>
          <h3 className="text-lg font-semibold mt-4">Featured Artisans</h3>
          <ul className="list-disc pl-5 mt-2 space-y-1">
            <li>Sarah's Handmade Jewelry</li>
            <li>Custom Woodwork by John</li>
            <li>Digital Art by Emily</li>
            <li>Organic Soaps by Maria</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default Artisans;
