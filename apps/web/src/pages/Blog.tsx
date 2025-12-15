import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const Blog = () => {
  return (
    <div className="container mx-auto p-4">
      <Card>
        <CardHeader>
          <CardTitle>Blog</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Read our latest articles, guides, and news from the Findora team.</p>
          <h3 className="text-lg font-semibold mt-4">Recent Posts</h3>
          <ul className="list-disc pl-5 mt-2 space-y-1">
            <li>The Future of AI in E-commerce</li>
            <li>Top 10 Handmade Gifts for the Holidays</li>
            <li>How to Sell Your Products on Findora</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default Blog;
