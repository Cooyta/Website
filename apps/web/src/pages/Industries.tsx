import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const Industries = () => {
  return (
    <div className="container mx-auto p-4">
      <Card>
        <CardHeader>
          <CardTitle>Industries</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Explore products and services categorized by industry.</p>
          <h3 className="text-lg font-semibold mt-4">Featured Industries</h3>
          <ul className="list-disc pl-5 mt-2 space-y-1">
            <li>Technology</li>
            <li>Fashion</li>
            <li>Automotive</li>
            <li>Home Goods</li>
            <li>Digital Services</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default Industries;
