import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const Blog = () => {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
      <Card>
        <CardHeader>
          <CardTitle>Blog</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <h2 className="text-xl font-semibold mb-4">Blog & Articles</h2>
            <p className="text-muted-foreground mb-6">
              Read our latest articles, guides, and news from the Bor team.
            </p>
            <p className="text-sm text-muted-foreground">
              Blog content and articles will be available soon.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Blog;
