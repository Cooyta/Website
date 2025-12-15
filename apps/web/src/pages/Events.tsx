import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const Events = () => {
  return (
    <div className="container mx-auto p-4">
      <Card>
        <CardHeader>
          <CardTitle>Events</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Stay updated on upcoming events, workshops, and product launches.</p>
          <h3 className="text-lg font-semibold mt-4">Upcoming Events</h3>
          <ul className="list-disc pl-5 mt-2 space-y-1">
            <li>Virtual Tech Expo - November 15, 2025</li>
            <li>Handmade Craft Fair - December 2, 2025</li>
            <li>Seasonal Product Launch - December 10, 2025</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default Events;
