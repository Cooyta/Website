import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const CommunityForum = () => {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
      <Card>
        <CardHeader>
          <CardTitle>Community Forum</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <h2 className="text-xl font-semibold mb-4">Community Discussion</h2>
            <p className="text-muted-foreground mb-6">
              Join our community forums to discuss products, share ideas, and get support.
            </p>
            <p className="text-sm text-muted-foreground">
              Community forums and discussion boards will be available soon.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CommunityForum;
