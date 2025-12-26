import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const Industries = () => {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
      <Card>
        <CardHeader>
          <CardTitle>Industries</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <h2 className="text-xl font-semibold mb-4">Industry Categories</h2>
            <p className="text-muted-foreground mb-6">
              This page is under development. Industry-specific categorization will be available soon.
            </p>
            <p className="text-sm text-muted-foreground">
              For now, browse products by our main categories in the navigation menu.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Industries;
