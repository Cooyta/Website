import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const CommunityForum = () => {
  return (
    <div className="container mx-auto p-4">
      <Card>
        <CardHeader>
          <CardTitle>Community Forum</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Join our community forums to discuss products, share ideas, and get support.</p>
          <h3 className="text-lg font-semibold mt-4">Popular Topics</h3>
          <ul className="list-disc pl-5 mt-2 space-y-1">
            <li>Product Reviews & Feedback</li>
            <li>Buying & Selling Tips</li>
            <li>Feature Requests</li>
            <li>General Discussion</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default CommunityForum;
