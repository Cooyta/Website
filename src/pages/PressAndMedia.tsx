import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const PressAndMedia = () => {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
      <Card>
        <CardHeader>
          <CardTitle>Press & Media</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Welcome to our Press & Media hub. Here you will find our latest news, announcements, and press releases.</p>
          <h3 className="text-lg font-semibold mt-4">Latest News & Announcements</h3>
          <p>Stay up-to-date with the latest developments, product launches, and partnerships from our AI-powered marketplace.</p>
          <h3 className="text-lg font-semibold mt-4">Press Releases</h3>
          <p>Access our official press releases for detailed information on significant company milestones and achievements.</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default PressAndMedia;
